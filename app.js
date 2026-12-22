// KeyWord interface: keyboard-driven question loop, feedback marking, voice, word lists and settings.
(function () {
  'use strict';
  // The game's texts in the player's language (ui-de.js): English unless the course says otherwise.
  const T = window.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  // The course being learned (course.js): German, or Hebrew for an English speaker. Until a
  // flag has been picked on a first visit, nothing starts.
  const CO = window.KW_COURSE || { id: 'de', he: false, name: 'German', store: 'keyword.v1' };
  if (CO.pending) return;
  const HE = !!CO.he, ES = CO.id === 'es', HEB = window.Hebrew, FL = CO.id || 'de';   // FL: the language code of the foreign side
  const EL = FL === 'el', RU = FL === 'ru', PL = FL === 'pl';
  const SCRIPT = HE || EL || RU;   // its own alphabet: its own keys on the phone
  // FLC: the language code of the foreign side (FL is the course: 'eh', English for Hebrew speakers, learns 'en')
  const FLC = CO.lang || FL;
  const VLANG = { de: 'de-DE', es: 'es-ES', he: 'he-IL', el: 'el-GR', ru: 'ru-RU', pl: 'pl-PL', en: 'en-GB' }[FLC];
  // ML: the language of the meanings. English, except in the English course for German speakers (course.js: KW_UI_LANG 'de'),
  // where the meanings are German, and in the one for Hebrew speakers (CO.ml 'he'). In the code the meaning side keeps its
  // name 'en'; only its sound, its box and its keys follow ML.
  const ML = CO.ml || (FL === 'en' ? 'de' : 'en'), MLV = { de: 'de-DE', he: 'he-IL' }[ML] || 'en-US';
  const MHE = ML === 'he';   // the meanings are Hebrew: typed from the right, on the Hebrew keys
  const HEKB = HE || MHE;    // the phone keyboard has Hebrew rows
  // A letter typed without its mark still counts (á as a, ά as α, ё as е, ł as l): the plain letter it stands for.
  const MARK_BASE = ES ? { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ü': 'u', 'ñ': 'n' }
    : EL ? { 'ά': 'α', 'έ': 'ε', 'ή': 'η', 'ί': 'ι', 'ό': 'ο', 'ύ': 'υ', 'ώ': 'ω', 'ϊ': 'ι', 'ϋ': 'υ', 'ΐ': 'ι', 'ΰ': 'υ', 'ς': 'σ' }
    : RU ? { 'ё': 'е' }
    : PL ? { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' } : null;
  // The articles a noun is typed with, and where the recordings of this course are.
  const ARTS = ES ? ['el', 'la', 'los', 'las'] : EL ? ['ο', 'η', 'το', 'οι', 'τα'] : ['der', 'die', 'das'], ARTX = ARTS.join('|');
  const ARTKEYS = EL ? [] : ARTS;   // keys that type an article (Greek ο and η are letters too: typed as letters)
  const ART_ONE = ES ? /^(el|la)$/ : EL ? /^(ο|η|το)$/ : /^(der|die|das)$/;   // a singular article: the noun may get an article card
  const ART_SP = new RegExp('^(' + ARTX + ') '), ART_ONLY = new RegExp('^(' + ARTX + ')$', 'i'), ART_LEAD = new RegExp('^(' + ARTX + ')\\s+', 'i'), ART_SPLIT = new RegExp('^(' + ARTX + ')\\s+(.+)$');
  const AUDIO_DIR = window.AUDIO_DIR || 'audio/', AUDIO_EN_DIR = window.AUDIO_EN_DIR || 'audio-en/';
  const LNAME = CO.name || 'German', MNAME = { de: 'German', he: 'Hebrew' }[ML] || 'English';   // the language learned, and the one of the meanings
  const ONE = FL !== 'de';   // a course with one list (no class words); its sentences, grammar and levels: features.js
  // What this course has (features.js: the one table of who has what)
  function has(feature) { return !window.KW_FEATURES || window.KW_FEATURES.has(CO.id || 'de', feature); }
  // [levels] the A1 / A2 modes (F4): German, and each course features.js gives levels (Hebrew: he-levels.js); the class mode only with class words
  const LEVELS = has('levels'), CLASSW = has('classWords');
  const E = window.Engine, BASE = window.WORDS;
  const L = window.KW_LADDER;   // ladder.js: what comes next, its type and its form (the game's one scheduler)
  const LZ = window.KW_LAZY;   // the lazy list and the lazy vocabulary (lazyvocab.js): the Lazy Lagoon's bonus round
  // the lagoon's grammar cards (lazygram.js): German, and the courses it has data for (es, el, ru, pl, he, eh)
  const LG = window.KW_LAZYGRAM && window.KW_LAZYGRAM.has(FL) ? window.KW_LAZYGRAM : null;
  // The first words of the course (core.js): level 0. Abstract words a beginner cannot picture: level 2 at least.
  (function () {
    const core = (window.KW_CORE || {})[CO.id || 'de'];
    if (!core) return;
    const first = {}, later = {};
    (core.first || []).forEach(function (id) { first[id] = true; });
    (core.later || []).forEach(function (id) { later[id] = true; });
    BASE.forEach(function (w) {
      if (first[w.id]) w.diff = 0;
      else if (later[w.id] && !w.alike) w.diff = Math.max(2, typeof w.diff === 'number' ? w.diff : E.difficulty(w));
    });
  })();
  // The class textbook's words (he-book.js): A1 words, level 1 at the latest
  (function () {
    const book = (window.KW_BOOK || {})[CO.id || 'de'];
    if (!book) return;
    const has = {};
    book.forEach(function (id) { has[id] = true; });
    BASE.forEach(function (w) {
      if (!has[w.id]) return;
      w.book = true;
      if (w.diff !== 0) w.diff = Math.min(1, typeof w.diff === 'number' ? w.diff : 1);
    });
  })();
  // [levels] a word that looks like its meaning in the player's language comes lower (alike.js: very close 2 levels, fairly 1;
  // A1 to the first words). Before the level pools (LVS, lvOf) are made.
  if (window.KW_ALIKE && window.KW_FEATURES && window.KW_FEATURES.has(CO.id || 'de', 'levels')) window.KW_ALIKE.apply(CO.id || 'de', BASE);
  // A new game's ladder (ladder.js). level: where new words start (0 the first words, 1 A1, 2 A2; the level question sets it)
  function freshLad(level) { const S = L.newState(); S.level = EL || PL ? 0 : level || 0; S.order = null; S.t = Date.now(); return S; }
  const STORE = CO.store;
  const RESET_V = window.KW_RESET || 1;
  // Texts of the game name the language that is learned; the German-only remarks go.
  function tx(s, spoken) {   // spoken: said by an English voice, never translated
    if (typeof s === 'string' && !spoken) s = T(s);
    if (ML !== 'en' && typeof s === 'string') return s.replace(/German|English|GERMAN|ENGLISH/g, function (m) { return { German: 'English', English: MNAME, GERMAN: 'ENGLISH', ENGLISH: MNAME.toUpperCase() }[m]; })   // the English courses: the meanings are German or Hebrew
      .replace(/\(der, die, das\)/, '').replace(/: article, capitals and umlauts,/, ',').replace(/ \(umlauts included, capitals aside\)/, '');
    return !ONE || typeof s !== 'string' ? s : s.replace(/German/g, LNAME).replace(/GERMAN/g, LNAME.toUpperCase()).replace(/\(der, die, das\)/, ES ? '(el, la)' : EL ? '(ο, η, το)' : '')
      .replace(/: article, capitals and umlauts,/, ',').replace(/ \(umlauts included, capitals aside\)/, '');
  }
  // Letters as they are compared while typing: small, and in Hebrew a final letter as its regular one.
  function lo(s) { s = String(s).toLowerCase(); return HEKB ? HEB.unfinal(s) : (EL || RU) ? Array.from(s).map(function (c) { return MARK_BASE[c] || c; }).join('') : s; }   // Greek and Russian: a stress mark and ё are optional
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const COARSE = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);   // a phone or tablet
  const $ = function (id) { return document.getElementById(id); };
  let WORDS = BASE, byId = {}, prio = {}, lvPool = {}, literal = null;
  // [range] the course's word levels: A1 and A2, and B1 and B2 where the course has words of them (Spanish)
  // (a level of its own from 100 words: German's few B1 class words stay where they were)
  const LVS = ['a1', 'a2'].concat(['b1', 'b2'].filter(function (m) { return BASE.filter(function (w) { return w.lvl === m.toUpperCase(); }).length >= 100; }));
  // [range] a word's level: 'a1' (the A1 list, or a word the A2 list did not bring in), 'a2', 'b1' or 'b2' (where the course has it)
  function lvOf(w) { const b = w.lvl === 'B1' ? 'b1' : w.lvl === 'B2' ? 'b2' : ''; return b && LVS.indexOf(b) >= 0 ? b : w.a2new ? 'a2' : 'a1'; }

  // Settings shown in the panel. pct: stored as 0..1, edited as a percentage.
  const FIELDS = [
    { key: 'quickNext', label: 'Seconds before the next card after a right answer', min: 0, max: 10, step: 0.1,
      hint: 'Only for a plain right answer on a word card. 0 = wait like after any other answer.' },
    { key: 'autoNext', label: 'Seconds before the next card comes by itself', min: 0, max: 60, step: 1,
      hint: 'Counted from the moment the answer is shown. Enter still moves on at once. 0 waits for Enter.' },
    { key: 'fastSeconds', label: 'Seconds that make a right answer to a short word a fast one', min: 0, max: 30, step: 0.5,
      hint: 'A fast answer gets a racing car. More time for longer words (next setting). 0 switches it off.' },
    { key: 'fastPerLetter', label: 'Seconds more for each further letter', min: 0, max: 5, step: 0.1 },
    { key: 'voiceSilence', label: 'Seconds of silence that mean “I don’t know” in voice mode', min: 2, max: 30, step: 1 }
  ];

  // ------------------------------------------------------------ saved data
  // Everything is kept in this browser's local storage: confidence of every
  // card, the pool, settings, the chosen voice and the class words.

  let data = load();
  if (HEB) HEB.points = !!(HE && data.points);
  // Words merged into one (eh-words.js: שנים עשר into שתים עשרה, both "twelve"): a saved game's progress moves to the word kept
  (function () {
    const M = BASE.merged, S = data.lad;
    if (!M || !S || !S.words || !S.items) return;
    Object.keys(M).forEach(function (from) {
      const to = M[from];
      if (S.words[from]) { if (!S.words[to]) S.words[to] = S.words[from]; delete S.words[from]; }
      E.DIRS.forEach(function (d) {
        const a = S.items[from + '|' + d];
        if (!a) return;
        if (!S.items[to + '|' + d]) S.items[to + '|' + d] = Object.assign({}, a, { id: to });
        delete S.items[from + '|' + d];
      });
      if (S.park) delete S.park[from];
    });
  })();
  rebuildWords();

  function cleanCustom(list) {
    const out = [];
    (Array.isArray(list) ? list : []).forEach(function (w) {
      if (!w || typeof w.de !== 'string' || !Array.isArray(w.en) || !w.en.length) return;
      out.push({ id: w.de, de: w.de, art: w.art || '', en: w.en.map(String), lvl: '', deAlt: [], topic: 'From class', custom: true });
    });
    return out;
  }
  function load() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORE)); } catch (e) { saved = null; }
    const out = { pv: 15, lad: freshLad(1), params: Object.assign({}, E.DEFAULTS), voiceURI: '', muted: false, sound: true, points: false, mode: 'class', voiceMode: false, custom: [], classIds: {},
      sent: { queue: [], total: 0, right: 0, recent: [], flagged: [], summary: '' },
      gram: { queue: [], total: 0, right: 0, summary: '' },
      groupIds: {}, groupDone: {}, vsort: {}, group: null, ignored: {}, debug: false, resetV: RESET_V, lazy: LZ ? LZ.clean() : {} };
    const old = saved && !saved.lad && saved.state && saved.state.cards ? saved.state : null;   // a game saved before the ladder
    if (saved && (saved.lad || old)) {
      out.custom = cleanCustom(saved.custom);
      out.classIds = saved.classIds && typeof saved.classIds === 'object' ? saved.classIds : {};
      FIELDS.forEach(function (f) {
        const v = saved.params && saved.params[f.key];
        if (typeof v === 'number' && isFinite(v)) out.params[f.key] = v;
      });
      out.lad = old ? migrateOld(saved, out.custom) : L.fix(saved.lad);
      if (typeof out.lad.level !== 'number') out.lad.level = 1;
      out.voiceURI = saved.voiceURI || '';
      out.muted = !!saved.muted;
      out.sound = saved.sound !== false;
      out.points = saved.points === true;   // Hebrew: show vowel points (nikud) on the words
      if (typeof saved.voiceMode === 'boolean') out.voiceMode = saved.voiceMode;
      if (saved.sent && Array.isArray(saved.sent.recent)) {
        out.sent.recent = saved.sent.recent.map(String).slice(-200);
        out.sent.flagged = Array.isArray(saved.sent.flagged) ? saved.sent.flagged.map(String) : [];
      }
      const obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
      out.groupIds = obj(saved.groupIds);
      out.groupDone = obj(saved.groupDone);
      out.vsort = obj(saved.vsort);   // the warm-up steps of a verb's tenses done (which tense? who says it?)
      if (old && saved.verbs) out.oldVerbs = obj(saved.verbs);   // the tense forms practised before: moved onto the ladder once (tenseMigrate)
      out.games = {};   // the arcade's mini-games: best stars and plays, per game
      Object.keys(obj(saved.games)).forEach(function (k) { const g = saved.games[k]; if (g && typeof g === 'object') out.games[k] = { best: Math.max(0, Math.min(3, +g.best || 0)), plays: +g.plays || 0 }; });
      out.matchHint = !!saved.matchHint;
      out.typed = saved.typed === undefined ? true : !!saved.typed;   // the first typing cards' arrows all done (a save from before them: yes) (tapWatch)
      out.day = saved.day && typeof saved.day === 'object' && Array.isArray(saved.day.fr0) && Array.isArray(saved.day.met0) ? saved.day : null;   // the day's start (KW_DAY)
      out.tapL = obj(saved.tapL);   // the languages typed in so far, while those arrows are under way
      if (LZ) out.lazy = LZ.clean(saved.lazy);   // the lagoon's grammar cards and rounds played
      if (saved.pics && Array.isArray(saved.pics.recent)) out.pics = { recent: saved.pics.recent.map(String).slice(-10) };   // the pictures shown last, not again soon
      out.resetV = +saved.resetV || 0;
      if (out.resetV < RESET_V || saved.needStart) out.needStart = true;   // a major version: the words stay, the start (level and steps) comes again
      out.ss = obj(saved.ss);
      if (saved.me && typeof saved.me === 'object') out.me = { name: typeof saved.me.name === 'string' ? saved.me.name.slice(0, 30) : '' };
      if (saved.starter && typeof saved.starter === 'object') out.starter = { done: !!saved.starter.done, lv: +saved.starter.lv || 0, eased: obj(saved.starter.eased), endAt: +saved.starter.endAt || 0 };
      if (saved.start && typeof saved.start === 'object') out.start = startClean(saved.start);   // the level check's words (intro.js): new first, known kept out of warm-ups and the lagoon
      out.ignored = obj(saved.ignored);
      if (saved.sus) out.sus = susClean(saved.sus);   // [suspect] the lineup cards' count and last results
      if (saved.story) out.story = storyClean(saved.story);   // [story] the stories read
      if (saved.intros && typeof saved.intros === 'object') out.intros = { swipe: +saved.intros.swipe || 0, sus: +saved.intros.sus || 0, match: +saved.intros.match || 0 };   // how often the Swipe card, a case's cover and the matching board's intro were shown (full, then short)
      out.tenseUp = obj(saved.tenseUp);   // the tense parts offered on a new friend's unlock card ("verb#part": 1), each once
      out.debug = !!saved.debug;
      if (saved.warm && Array.isArray(saved.warm.ids)) out.warm = { ids: saved.warm.ids.filter(function (x) { return typeof x === 'string'; }).slice(0, 8), base: obj(saved.warm.base) };   // the welcome back warm-up's words
      if (saved.group && saved.group.kind === 'words' && typeof saved.group.id === 'string') out.group = { kind: 'words', id: saved.group.id, last: null, at: +saved.group.at || 0, matched: !!saved.group.matched, sing: obj(saved.group.sing) };
      if (out.group) {   // the matching in two waves: which wave, and its first words (an older save already matched: all its words are met)
        const wv = saved.group.wave;
        if (wv === 0 || wv === 1 || wv === 2) out.group.wave = wv; else if (out.group.matched) out.group.wave = 0;
        if (Array.isArray(saved.group.w1)) out.group.w1 = saved.group.w1.filter(function (x) { return typeof x === 'string'; });
        if (out.group.wave === 1 && !(out.group.w1 && out.group.w1.length)) out.group.wave = 0;
        if (old) out.group = null;   // a round under way in a game from before the ladder: it starts again from the map
      }
      out.mode = LVS.indexOf(saved.mode) >= 0 || saved.mode === 'class' ? saved.mode : (saved.classMode ? 'class' : 'a1');
    }
    if (!LEVELS) out.mode = 'he';   // one mode: the whole list of the course
    else if (!CLASSW && LVS.indexOf(out.mode) < 0) out.mode = 'a1';   // [levels] no class mode; a game from before the levels: A1 (the words it met stay, a1Pool)
    // the sticker book (stickers.js), kept for good; a save from before it is filled from what the player knows, quietly
    out.stickers = window.KW_STICKERS ? window.KW_STICKERS.clean(saved && saved.stickers, !!(saved && (saved.lad || old))) : null;
    return out;
  }
  // A game saved before the ladder (engine.js confidences): each card to its step (ladder.js migrate: below 12% the tiles,
  // then the half word, typed, a friend from 50%, mastered from 85%, faded by its days), the sentences and questions to their
  // forms, the lagoon's own words (swiped right) into play, the level found so far kept.
  function migrateOld(saved, custom) {
    const st = saved.state, ok = {}, fn = {}, DAY = 864e5, now = Date.now();
    BASE.concat(custom).forEach(function (w) { ok[w.id] = true; if (w.fn) fn[w.id] = true; });
    st.introduced = (Array.isArray(st.introduced) ? st.introduced : []).filter(function (id) { return ok[id]; });
    const obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
    const sc = obj(saved.sent && saved.sent.conf), qc = obj(saved.sent && saved.sent.qa && saved.sent.qa.conf), sents = {}, qas = {}, lag = {};
    Object.keys(sc).forEach(function (k) { if (sc[k] && typeof sc[k].v === 'number') sents[k] = L.fromSentConf(sc[k].v, false); });
    Object.keys(qc).forEach(function (k) { if (qc[k] && typeof qc[k].v === 'number') qas[k] = L.fromSentConf(qc[k].v, true); });
    const lz = saved.lazy && saved.lazy.lagoon, cards = lz && obj(lz.cards);
    if (cards) Object.keys(cards).forEach(function (k) {   // the lagoon bank: each word's own confidence, faded by its days
      const id = k.split('|')[0], c = cards[k];
      if (!ok[id] || !c || typeof c.c !== 'number') return;
      lag[id] = c.t && c.h > 0 ? c.c * Math.pow(0.5, Math.max(0, (now - c.t) / DAY) / c.h) : c.c;
    });
    const S = L.migrate(st, null, null, { now: now, oneWay: fn, sents: sents, qas: qas, lagoon: lag });
    const sk = typeof st.skill === 'number' ? st.skill : 1;
    S.level = sk < 0.75 ? 0 : sk < 1.5 ? 1 : 2;
    S.order = null;
    S.t = now;
    return S;
  }
  // The whole game is written at once, as one text. A tap may ask for it several times (an answer, then the next card's
  // tries at the ladder): the asks of one moment are written together once, right after the frame they belong to, so a
  // tap never waits for the writing. Whoever reads the save (rounds.js), and leaving or hiding the page, writes it at once
  // (saveNow): nothing is ever lost.
  let saveAsk = null;
  let wipedAll = false;   // (Start over: nothing is written once the page is erased and going)
  function saveNow() {
    if (wipedAll) return;
    if (saveAsk) { clearTimeout(saveAsk.t); saveAsk = null; }
    try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }
  function save() {
    if (saveAsk) return;
    const ask = saveAsk = { t: setTimeout(function () { if (saveAsk === ask) saveNow(); }, 250) };   // (a page that draws no frames)
    requestAnimationFrame(function () { setTimeout(function () { if (saveAsk === ask) saveNow(); }, 0); });   // after the frame
  }
  window.KW_SAVE_NOW = function () { if (saveAsk) saveNow(); };   // rounds.js: the save as it is now, before it is read
  window.addEventListener('pagehide', function () { if (saveAsk) saveNow(); });
  window.addEventListener('beforeunload', function () { if (saveAsk) saveNow(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && saveAsk) saveNow(); });
  // Priority words: the owner's notes plus anything marked as a class word.
  // A line of notes that is a sentence, not a word or a short phrase: four
  // words or more (an article aside), or three with a common verb form in them.
  function sentenceLike(de) {
    const ws = String(de || '').trim().replace(/^(der|die|das)\s+/i, '').split(/\s+/).filter(Boolean);
    return ws.length >= 4 || (ws.length >= 3 && ws.some(function (x) { return /^(ist|bin|bist|sind|seid|war|hat|habe|hast|haben|kann|muss|will|geht|gehe|macht|mache)$/i.test(x); }));
  }
  function rebuildWords() {
    const taken = {};
    BASE.forEach(function (w) { taken[w.id] = true; });
    // A whole sentence that was once taken from pasted notes as a "word" is dropped, unless it is already being learned.
    const met = {};
    Object.keys((data.lad && data.lad.words) || {}).forEach(function (id) { met[id] = true; });
    data.custom = data.custom.filter(function (w) { return !taken[w.id] && (met[w.id] || !sentenceLike(w.de)); });
    WORDS = BASE.concat(data.custom);
    byId = {}; prio = {}; lvPool = {}; literal = null;
    LVS.forEach(function (m) { lvPool[m] = {}; });
    const a1Pool = lvPool.a1;
    WORDS.forEach(function (w) {
      byId[w.id] = w;
      w.oneWay = !!w.fn;   // a function word: its meaning side only (ladder.js)
      const lagoon = !!(data.lad && data.lad.words[w.id] && data.lad.words[w.id].from === 'lagoon');   // a word that joined from the Lazy Lagoon: asked in every mode
      w.priority = !!(w.mine || w.core || data.classIds[w.id] || data.groupIds[w.id] || lagoon);   // a practiced group stays in the vocabulary
      // An ignored word ("I know it already") is in no mode: never asked, never brought in.
      const out = !!data.ignored[w.id];
      if (w.priority && !out) prio[w.id] = true;
      // The normal mode leaves out the words that only the A2 list brought in,
      // unless one of them was marked as a class word.
      if ((!w.a2new || w.priority) && !out) a1Pool[w.id] = true;
      else if (!out && !has('classWords') && data.lad && data.lad.words[w.id]) a1Pool[w.id] = true;   // [levels] the courses without class words (he, en, eh): an A2 word already met stays in the A1 mode
      // [level-pool] the A2 mode brings in the A2 words only (not the A1 words, which an A2 player knows); a word already met stays
      // [range] B1 and B2 the same way: their own words only; a word already met stays
      if (!out) LVS.forEach(function (m) { if (m !== 'a1' && (lvOf(w) === m || lagoon || (data.lad && data.lad.words[w.id]))) lvPool[m][w.id] = true; });
      // A function word is asked German -> English only: a card the other way, from before, goes.
      if (w.fn && data.lad && data.lad.items) delete data.lad.items[w.id + '|e2d'];
    });
  }

  // ----------------------------------------------------------------- voice

  const FEMALE = /katja|hedda|amala|seraphina|elke|gisela|klarissa|louisa|maja|tanja|ingrid|leni|anna|petra|marlene|vicki|helena|google deutsch/i;
  const MALE = /stefan|conrad|killian|florian|bernd|christoph|kasper|klaus|ralf|markus|jonas|\bjan\b|hans|yannick|martin|viktor|daniel/i;
  const synth = window.speechSynthesis || null;
  let voices = [];

  function voiceScore(v) {
    let s = 0;
    if (FEMALE.test(v.name)) s += 100;
    if (MALE.test(v.name)) s -= 100;
    if (/natural|online|neural/i.test(v.name)) s += 20;
    if (new RegExp('^' + VLANG.replace('-', '[-_]') + '$', 'i').test(v.lang)) s += 10;
    return s;
  }
  function currentVoice() {
    if (!voices.length) return null;
    const picked = voices.filter(function (v) { return v.voiceURI === data.voiceURI; })[0];
    return picked || voices[0];
  }
  function loadVoices() {
    if (!synth) return;
    // Only voices marked as German, so an English voice never reads German text.
    voices = synth.getVoices().filter(function (v) { return (HE ? /^(he|iw)([-_]|$)/i : new RegExp('^' + FLC + '([-_]|$)', 'i')).test(v.lang); });
    voices.sort(function (a, b) { return voiceScore(b) - voiceScore(a); });
    const select = $('voice');
    select.textContent = '';
    voices.forEach(function (v) {
      const o = document.createElement('option');
      o.value = v.voiceURI;
      o.textContent = v.name + ' (' + v.lang + ')' + T(v.localService ? ' · on this PC, starts at once' : ' · online, short delay');
      select.appendChild(o);
    });
    const v = currentVoice();
    if (v) select.value = v.voiceURI;
    select.disabled = !voices.length;
    $('testVoice').disabled = !voices.length;
    $('voiceNote').textContent = voices.length ? '' :
      tx('No German voice was found in this browser, so words are not spoken. Adding German under Windows Settings → Time & language → Speech installs one.');
  }
  // For tests: every try at saying a word or a sentence is written down in
  // window.KW_SOUNDS, an array a test makes (the game itself never makes it).
  function sndLog(via, text, url, id) {
    const log = window.KW_SOUNDS;
    if (!log || typeof log.push !== 'function') return null;
    const e = { via: via, text: String(text || ''), url: url || '', id: id || '', at: Date.now(), mode: mode };
    log.push(e);
    return e;
  }
  function speak(text) {
    const v = currentVoice();
    if (!synth || data.muted) return;
    sndLog('speech', text);
    if (!v) return;
    // Cancelling when nothing is playing only delays the next word.
    if (synth.speaking || synth.pending) synth.cancel();
    if (playing) playing.pause();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v;
    u.lang = v.lang;
    u.rate = 0.9;
    afterFx(function () { synth.speak(u); });
  }

  // Recorded pronunciations (audio/*.mp3) start without the wait of the
  // browser's voice. A word without a recording, or a file that fails to
  // play, falls back to that voice.
  const AUDIO = window.AUDIO || {}, clips = {};
  let playing = null;
  function clip(word) {
    const file = AUDIO[word.id];
    if (!file) return null;
    if (!clips[file]) {
      const a = new Audio(AUDIO_DIR + file + '.mp3');
      a.preload = 'auto';
      clips[file] = a;
    }
    return clips[file];
  }
  // A word without a recording (one added from class): Google's voice, fetched as it is needed.
  function liveUrl(text, lang) {
    return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' + lang + '&q=' + encodeURIComponent(text);
  }
  // A word asked for while another is still being said waits its turn, so
  // two voices never overlap: the card itself has moved on already.
  let sayWait = null;
  function say(word) {
    if (sayWait) { clearInterval(sayWait); sayWait = null; }
    if (data.muted || window.KW_QUIET) return;   // KW_QUIET: the first-minute tips cover the card (intro.js)
    if (!speaking() && !partyOn) { sayNow(word); return; }
    const until = Date.now() + (partyOn ? 15000 : 4000);   // a new friend's celebration: after it
    sayWait = setInterval(function () {
      if ((speaking() || partyOn) && Date.now() < until) return;
      clearInterval(sayWait);
      sayWait = null;
      if (current && current.word === word && !anyDialogOpen()) sayNow(word);   // still the card on screen
    }, 60);
  }
  // What the voice reads: a Hebrew word with its nikud (the dictionary spelling), so it is said right.
  function voiced(word) { return word.he || E.display(word); }
  function sayNow(word) {
    if (data.muted || window.KW_QUIET) return;
    if (!AUDIO[word.id] && navigator.onLine !== false) {
      playUrl(liveUrl(voiced(word), FLC), E.display(word), word.id).then(function (ok) { if (ok === false) speak(voiced(word)); });
      return;
    }
    // On a phone every clip goes through the one player a touch has started.
    if (COARSE && AUDIO[word.id]) {
      playUrl(AUDIO_DIR + AUDIO[word.id] + '.mp3', E.display(word), word.id).then(function (ok) { if (ok === false) speak(voiced(word)); });
      return;
    }
    const a = clip(word), text = voiced(word);
    if (!a) { speak(text); return; }
    sndLog('clip', text, a.src, word.id);
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    if (playing && playing !== a) playing.pause();
    playing = a;
    a.onerror = function () { delete AUDIO[word.id]; speak(text); };
    try { a.currentTime = 0; } catch (e) { /* not loaded yet */ }
    afterFx(function () {
      if (playing !== a) return;   // another word came meanwhile
      const p = a.play();
      if (p && p.catch) p.catch(function (err) { if (err && err.name !== 'AbortError') speak(text); });
    });
  }

  // A short, soft two-note chime for a correct answer, made in the browser
  // (no audio file). It only ever plays for "correct".
  let audio = null;
  // On a phone the two answer sounds are small recordings made here and
  // played by an audio element of their own: a phone lets that sound once a
  // touch has started it, and keeps it sounding where tones made live are
  // silenced (the ring switch of an iPhone mutes those).
  const fx = { els: {}, pending: null, until: 0, keep: false };   // keep: a game's answer sound leaves the word being said alone
  // 16-bit mono samples as a WAV file in a data address
  function wavUri(pcm, rate) {
    const n = pcm.length, head = new DataView(new ArrayBuffer(44)), put = function (at, s) { for (let i = 0; i < s.length; i++) head.setUint8(at + i, s.charCodeAt(i)); };
    put(0, 'RIFF'); head.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 1, true);
    head.setUint32(24, rate, true); head.setUint32(28, rate * 2, true); head.setUint16(32, 2, true); head.setUint16(34, 16, true); put(36, 'data'); head.setUint32(40, n * 2, true);
    const bytes = new Uint8Array(44 + n * 2);
    bytes.set(new Uint8Array(head.buffer), 0);
    bytes.set(new Uint8Array(pcm.buffer), 44);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return 'data:audio/wav;base64,' + btoa(bin);
  }
  function fxClip(notes, shape, len, peak) {
    const rate = 22050, n = Math.floor(rate * len), pcm = new Int16Array(n);
    notes.forEach(function (note) {
      const from = Math.floor(note[1] * rate), dur = len - note[1] - 0.02;
      for (let i = from; i < n; i++) {
        const t = (i - from) / rate, ph = t * note[0];
        const wave = shape === 'triangle' ? 4 * Math.abs(ph - Math.floor(ph + 0.5)) - 1 : Math.sin(2 * Math.PI * ph);
        const env = t < 0.012 ? t / 0.012 : Math.pow(0.001, (t - 0.012) / dur);   // quick in, long fade
        pcm[i] = Math.max(-32767, Math.min(32767, pcm[i] + wave * env * peak * (note[2] || 1) * 32767));   // note[2]: its own loudness (1 if not given)
      }
    });
    return wavUri(pcm, rate);
  }
  // The card flicked off the deck: a short breath of noise through a band that slides down (1800 → 600 Hz), very soft.
  // The same sound as swish() makes live, as a recording for a phone (fxClip only knows tones).
  function swishClip() {
    const rate = 22050, len = 0.28, n = Math.floor(rate * len), pcm = new Int16Array(n);
    let low = 0, band = 0, seed = 7;
    for (let i = 0; i < n; i++) {
      const t = i / rate, fc = 1800 * Math.pow(600 / 1800, t / len), f = 2 * Math.sin(Math.PI * fc / rate);
      seed = (seed * 16807) % 2147483647;   // the same noise every time (a fixed seed)
      const x = seed / 1073741823.5 - 1, high = x - low - 0.8 * band;
      band += f * high; low += f * band;
      const env = t < 0.05 ? t / 0.05 : Math.pow(0.001, (t - 0.05) / (len - 0.05));
      pcm[i] = Math.max(-32767, Math.min(32767, band * env * 0.09 * 32767));
    }
    return wavUri(pcm, rate);
  }
  window.kwClip = fxClip;   // for tests
  window.kwClass = function (text) { return loadDict().then(function () { return analyseClassText(text); }); };   // for tests
  // Each answer sound has an audio element of its own with a fixed source,
  // made ready ("primed") by the first touches. A phone only lets a sound
  // start from the lift of a finger, and the keys of the game's keyboard act
  // on the press: so a sound that was refused there is kept for a moment and
  // started by the lift that follows.
  const FX_MORE = { fw: { uri: function () { return fwClip(); }, dur: 1800 } };   // more sounds made as they are first needed: name → { uri(), dur } (blending in; fw: a circle's fireworks)
  function fxEl(name) {
    if (fx.els[name]) return fx.els[name];
    const uri = FX_MORE[name] ? FX_MORE[name].uri() : name === 'swish' ? swishClip() : name === 'fast' ? fxClip([[1046.5, 0], [1318.5, 0.07], [1568, 0.14], [2093, 0.21], [2637, 0.3]], 'sine', 0.85, 0.22)   // a fast answer: a bright run up
      : name === 'sticker' ? fxClip(STICKER_NOTES, 'sine', 0.62, 0.3)   // a new sticker in the book (the lagoon's showcase)
      : name === 'tick' ? fxClip([[1318.5, 0]], 'sine', 0.14, 0.22)
      : name === 'miss' ? fxClip([[261.6, 0], [207.7, 0.05]], 'sine', 0.2, 0.2)   // a wrong key on the faded keyboard: a small, soft low step down
      : name === 'win' ? fxClip(WIN_NOTES, 'triangle', 0.95, 0.36) : name === 'joined' ? fxClip(JOIN_NOTES, 'triangle', 2.6, 0.13) : name === 'pop' ? fxClip(POP_NOTES, 'sine', 0.16, 0.34)   // the arcade: a game won, a tile burst
      : name === 'chime' ? fxClip([[880, 0], [1318.5, 0.07]], 'sine', 0.42, 0.42) : name === 'nope' ? fxClip([[392, 0], [293.7, 0.07]], 'sine', 0.3, 0.3) : fxClip([[311.1, 0], [233.1, 0.14]], 'triangle', 0.5, 0.4);
    let src = uri;
    try {
      const bin = atob(uri.split(',')[1]), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      src = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    } catch (e) { /* the data address will do */ }
    const el = new Audio();
    el.preload = 'auto';
    el.src = src;
    fx.els[name] = el;
    return el;
  }
  function fxStart(name) {
    if (document.hidden) return;   // the page put away: no sound (none kept to ring out on its return)
    const el = fxEl(name);
    el.real = true;
    el.muted = false;
    const rate = name === 'chime' ? fx.rate || 1 : 1;   // the lagoon's combo: the chime a little higher with each right swipe
    try { el.preservesPitch = el.webkitPreservesPitch = el.mozPreservesPitch = false; el.playbackRate = rate; } catch (e) { /* a plain chime */ }
    try { el.currentTime = 0; } catch (e) { /* not loaded yet */ }
    el.began = false;   // (the owner: one reward sound) set once it really plays, so a lift of the finger after it ended does not ring it again
    if (!el.beganOn) { el.beganOn = true; el.addEventListener('playing', function () { if (el.real) el.began = true; }); }
    const p = el.play();
    if (p && p.then) p.then(function () { el.primed = true; el.began = true; }, function () {});
  }
  // A word said next waits for the answer sound to ring out (the sound first, then the word), on every device
  function fxDur(name) { return FX_MORE[name] ? FX_MORE[name].dur : name === 'swish' ? 0 : name === 'chime' ? 150 : name === 'nope' ? 320 : name === 'fast' ? 290 :   // the word follows the right-answer sound quickly (a third of the old pause)
     name === 'tick' ? 150 : name === 'miss' ? 210 : name === 'win' ? 900 : name === 'pop' ? 140 : name === 'joined' ? 2300 : 520; }
  function afterFx(fn) {
    const w = (fx.until || 0) - Date.now();
    if (w > 0) setTimeout(fn, Math.min(w, 2400) + 20); else fn();
  }
  function fxPlay(name) {
    fx.until = Math.max(fx.until || 0, Date.now() + fxDur(name));
    if (!COARSE) return false;
    try {
      if (name !== 'tick' && name !== 'miss' && name !== 'pop' && name !== 'nfpop' && name !== 'nfland' && !fx.keep) { try { if (playFin) playFin('stop'); if (player && !player.paused) player.pause(); if (synth && synth.speaking) synth.cancel(); } catch (e) { /* nothing playing */ } }   // the answer sound wins over a word still being said
      fxStart(name);
      sndLog('fx', name);
      fx.pending = { name: name, at: Date.now() };
      fx.until = Date.now() + fxDur(name);   // a word spoken next waits for it: a phone plays one sound at a time
      return true;
    } catch (e) { return false; }
  }
  // A real lift of the finger is what a phone accepts as the start of sound.
  function fxWake() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) window.KW_SND.wake();
      if (!COARSE) return;
      // the sound of the press that came just before this lift, if the phone did not let it start
      const pend = fx.pending;
      if (pend && Date.now() - pend.at < 900) {
        // refused at the press: now; but not over the answer already being said (a phone would stop the word for it)
        const pe = fxEl(pend.name);
        if (pe.paused && !pe.began && !(playFin && !player.paused)) { fxStart(pend.name); fx.until = Date.now() + 520; }   // (never started: refused; one that rang and ended is not played again)
        else fx.pending = null;   // it is sounding
        return;
      }
      fx.pending = null;
      if (Date.now() < (fx.until || 0)) return;   // one is sounding: leave it
      ['chime', 'buzz', 'nope', 'fast', 'tick', 'miss', 'joined', 'win', 'pop', 'sticker', 'swish', 'fw', 'nfpop', 'nfland'].forEach(function (name) {   // every answer sound made ready by a touch: a phone refuses an unready one started a moment after the finger left (the lagoon's celebration)
        const el = fxEl(name);
        if (el.primed || el.priming) return;
        el.priming = true;
        el.real = false;
        el.muted = true;
        const p = el.play();
        const after = function (ok) {
          el.priming = false;
          if (el.real) return;   // a real sound took over meanwhile
          try { el.pause(); el.currentTime = 0; } catch (e) { /* ignore */ }
          el.muted = false;
          if (ok) el.primed = true;
        };
        if (p && p.then) p.then(function () { after(true); }, function () { after(false); }); else after(true);
      });
    } catch (e) { /* no sound available */ }
  }
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (t) { document.addEventListener(t, fxWake, true); });
  // step: the lagoon's combo (0 = the first right swipe): each one a note higher on a major scale, up to a fifth
  const CHIME_STEPS = [0, 2, 4, 5, 7];
  // the right answers in a row (winChime): a step higher each, up to six steps (a major sixth), then it stays there
  const RUN_STEPS = [0, 2, 4, 5, 7, 9];
  function chime(step, scale) {
    if (!data.sound || document.hidden) return;
    scale = scale || CHIME_STEPS;
    const rate = step > 0 ? Math.pow(2, scale[Math.min(step, scale.length - 1)] / 12) : 1;
    fx.rate = rate;
    try { if (fxPlay('chime')) return; } finally { fx.rate = 1; }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const now = audio.currentTime;
      [[880, 0], [1318.5, 0.07]].forEach(function (note) {   // A5, then E6
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = note[0] * rate;
        const t = now + note[1];
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.25, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
        osc.connect(gain);
        gain.connect(window.KW_SND.out(audio));
        osc.start(t);
        osc.stop(t + 0.34);
      });
    } catch (e) { /* no sound available */ }
  }
  // A right answer's chime at once, with the tap, over a word still being said (a phone: the word is not cut off for it).
  // The sound of a right answer is never held back until the words or an animation end.
  function chimeNow() { fx.keep = true; try { chime(); } finally { fx.keep = false; } }
  // Right answers in a row (ladAnswer counts them): each one rings a step higher, and from three on the card says so.
  // A wrong answer or "I don't know" starts again from nothing; a helped one ('almost') neither adds nor breaks it.
  let rightRun = 0, runFresh = false;   // runFresh: the latest answer was a clean right one
  function winChime() { chime(runFresh ? Math.min(rightRun, RUN_STEPS.length) - 1 : 0, RUN_STEPS); }
  // A right answer's little win, about half a second: its chime, and on the card a soft green ring pulsing out from its edge,
  // with a small "🔥 3 in a row" from three right in a row. What is written on the card stays still; the ring fades by itself, the chip leaves with the card.
  function rightAnswer() { winChime(); winCard(); }
  // The card's size, kept by a watcher as it changes (read by winCard without asking the page for a layout)
  const cardBox = { w: 0, h: 0 };
  (function () {
    const c = document.getElementById('card');
    if (!c) return;
    if (!window.ResizeObserver) { cardBox.w = 0; return; }
    new ResizeObserver(function (es) {
      const e = es[es.length - 1], b = e.borderBoxSize && (e.borderBoxSize[0] || e.borderBoxSize);
      if (b && b.inlineSize) { cardBox.w = b.inlineSize; cardBox.h = b.blockSize; } else { cardBox.w = c.offsetWidth; cardBox.h = c.offsetHeight; }
    }).observe(c);
  })();
  function winCard() {
    const card = $('card');
    card.querySelectorAll('.win-ring, .win-run').forEach(function (n) { n.remove(); });
    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      // over the card's own edge (index.html .win-ring: its borders are not all the same width), growing about 7 px outward on
      // every side. The card's size comes from a watcher (cardBox), never asked of the page here: no style or layout pass forced.
      const ring = el('i', 'win-ring'), w = cardBox.w || 300, h = cardBox.h || 400;
      ring.setAttribute('aria-hidden', 'true');
      ring.style.cssText = '--rx:' + (1 + 14 / w).toFixed(4) + ';--ry:' + (1 + 14 / h).toFixed(4);
      card.appendChild(ring);
      const gone = function () { ring.remove(); };
      ring.addEventListener('animationend', gone);
      setTimeout(gone, 900);   // a page that draws no frames still loses it
    }
    if (false && runFresh && rightRun >= 3) {   // (the owner) no "N in a row" on the cards any more
      // in the label, so it leaves with the card's label (a new card writes its own); it stands in the card's top corner
      const chip = el('span', 'win-run', '🔥 ' + T('{n} in a row', { n: rightRun }));
      chip.setAttribute('aria-hidden', 'true');
      $('label').appendChild(chip);
    }
  }
  // The card flicked off the deck: a very soft swish (a phone: its recording, only when no word is being said; one sound at a time there)
  function wakeAudio() {
    if (!data.sound || document.hidden || data.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      window.KW_SND.wake();   // (sound.js: the shared engine, woken by every tap)
    } catch (e) { /* no sound */ }
  }
  ['touchend', 'click', 'keydown'].forEach(function (t) { document.addEventListener(t, wakeAudio, { capture: true, passive: true }); });
  function swish() {
    return;   // the card change makes no sound (the owner's ask); kept for a sound that may come back
    // eslint-disable-next-line no-unreachable
    if (!data.sound || document.hidden || data.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const now = audio.currentTime, len = 0.28;
      const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * len), audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const noise = audio.createBufferSource(), band = audio.createBiquadFilter(), g = audio.createGain();
      noise.buffer = buf;
      band.type = 'bandpass'; band.Q.value = 1.2;
      band.frequency.setValueAtTime(1800, now);
      band.frequency.exponentialRampToValueAtTime(600, now + len);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.07, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, now + len);
      noise.connect(band); band.connect(g); g.connect(window.KW_SND.out(audio));
      noise.start(now); noise.stop(now + len);
    } catch (e) { /* no sound available */ }
  }

  // The arcade's own sounds: a little fanfare for a game won, a short bright pop for a burst
  const WIN_NOTES = [[523.25, 0], [659.25, 0.1], [783.99, 0.2], [1046.5, 0.32], [1318.5, 0.44]], POP_NOTES = [[1567.98, 0], [2349.3, 0.025]];
  // A word check passed: a rising run (C E G C E G), a full chord held over a low C, and a long sparkle of high notes: about 2.6 s
  const JOIN_NOTES = [[523.25, 0], [659.25, 0.09], [783.99, 0.18], [1046.5, 0.27], [1318.5, 0.36, 0.9], [1567.98, 0.45, 0.9],
    [261.63, 0.6, 0.7], [523.25, 0.6, 0.8], [659.25, 0.6, 0.7], [783.99, 0.6, 0.7], [1046.5, 0.6, 0.8],
    [2093, 0.7, 0.5], [3136, 0.82, 0.4], [2637, 0.95, 0.45], [4186, 1.08, 0.3], [3136, 1.22, 0.35], [2637, 1.38, 0.3], [3520, 1.55, 0.25], [4186, 1.75, 0.2]];
  function tones(name, notes, shape, peak, len) {
    if (!data.sound || document.hidden || fxPlay(name)) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const now = audio.currentTime;
      notes.forEach(function (note) {
        const osc = audio.createOscillator(), gain = audio.createGain(), t = now + note[1];
        osc.type = shape;
        osc.frequency.value = note[0];
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(peak * (note[2] || 1), t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc.connect(gain);
        gain.connect(window.KW_SND.out(audio));
        osc.start(t);
        osc.stop(t + len + 0.02);
      });
    } catch (e) { /* no sound available */ }
  }
  function fanfare() { tones('win', WIN_NOTES, 'triangle', 0.2, 0.5); }
  function joinedFx() { tones('joined', JOIN_NOTES, 'triangle', 0.09, 1.6); }   // a word check passed (the lagoon): the word joins the vocabulary
  function pop() { tones('pop', POP_NOTES, 'sine', 0.16, 0.1); }
  // A new sticker: a soft bell-like G, D, G with a little sparkle on top (about half a second)
  const STICKER_NOTES = [[783.99, 0, 0.8], [1174.66, 0.06], [1567.98, 0.12, 0.8], [2349.32, 0.2, 0.35], [3135.96, 0.26, 0.2]];
  function stickerFx() { tones('sticker', STICKER_NOTES, 'sine', 0.13, 0.45); }

  // A soft, low two-note tone for a wrong answer.
  function buzz() {
    if (!data.sound || document.hidden) return;
    if (fxPlay('buzz')) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const now = audio.currentTime;
      [[311.1, 0], [233.1, 0.14]].forEach(function (note) {   // E flat 4, then B flat 3
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = 'triangle';
        osc.frequency.value = note[0];
        const t = now + note[1];
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(gain);
        gain.connect(window.KW_SND.out(audio));
        osc.start(t);
        osc.stop(t + 0.32);
      });
    } catch (e) { /* no sound available */ }
  }

  // A softer, shorter "not this": a wrong guess at a new word, a copy that is not the word yet.
  function nope() {
    if (!data.sound || document.hidden) return;
    if (fxPlay('nope')) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const now = audio.currentTime;
      [[392, 0], [293.7, 0.07]].forEach(function (note) {   // G4, then D4
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = note[0];
        const t = now + note[1];
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.16, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
        osc.connect(gain);
        gain.connect(window.KW_SND.out(audio));
        osc.start(t);
        osc.stop(t + 0.22);
      });
    } catch (e) { /* no sound available */ }
  }

  // A fast answer: a short rising whoosh with a bright ping on top.
  function zoom() {
    if (!data.sound || document.hidden) return;
    if (fxPlay('fast')) return;   // a phone: the clip (tones made live stay silent there)
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const now = audio.currentTime, len = 0.42;
      const buf = audio.createBuffer(1, Math.ceil(audio.sampleRate * len), audio.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const noise = audio.createBufferSource(), band = audio.createBiquadFilter(), ng = audio.createGain();
      noise.buffer = buf;
      band.type = 'bandpass'; band.Q.value = 1.4;
      band.frequency.setValueAtTime(350, now);
      band.frequency.exponentialRampToValueAtTime(4200, now + len * 0.8);
      ng.gain.setValueAtTime(0.0001, now);
      ng.gain.exponentialRampToValueAtTime(0.22, now + len * 0.55);
      ng.gain.exponentialRampToValueAtTime(0.0001, now + len);
      noise.connect(band); band.connect(ng); ng.connect(window.KW_SND.out(audio));
      noise.start(now); noise.stop(now + len);
      [[1046.5, 0.16], [1318.5, 0.23], [1568, 0.3], [2093, 0.37], [2637, 0.46]].forEach(function (n) {   // C6 E6 G6 C7 E7: a bright run up
        const osc = audio.createOscillator(), g = audio.createGain(), t = now + n[1];
        osc.type = 'sine'; osc.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(g); g.connect(window.KW_SND.out(audio));
        osc.start(t); osc.stop(t + 0.32);
      });
    } catch (e) { /* no sound available */ }
  }

  // And a racing car that shoots from right to left just below the card.
  function raceCar() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.race-car').forEach(function (c) { c.remove(); });
    const r = $('card').getBoundingClientRect(), size = 72;
    // under the bar that stands below the card (group progress, or momentum)
    const under = !$('momBar').hidden ? $('momBar') : null;
    const top = under ? under.getBoundingClientRect().bottom - 6 : r.bottom + 2;
    const car = document.createElement('img');
    car.className = 'race-car';
    car.alt = '';
    car.src = 'icons/racing-car.png';
    car.style.cssText = 'position:fixed;pointer-events:none;z-index:4;width:' + size + 'px;height:' + size + 'px;left:' + r.right + 'px;top:' + top + 'px;';
    car.onerror = function () { car.remove(); };
    document.body.appendChild(car);
    if (!car.animate) { setTimeout(function () { car.remove(); }, 900); return; }
    const far = -(r.width + size * 2);
    const run = car.animate([
      { transform: 'translateX(0) skewX(0deg)', opacity: 0 },
      { transform: 'translateX(' + far * 0.1 + 'px) skewX(10deg)', opacity: 1, offset: 0.12 },
      { transform: 'translateX(' + far * 0.85 + 'px) skewX(10deg)', opacity: 1, offset: 0.85 },
      { transform: 'translateX(' + far + 'px) skewX(0deg)', opacity: 0 }
    ], { duration: 850, easing: 'cubic-bezier(.3, .1, .3, 1)', fill: 'forwards' });
    run.onfinish = run.oncancel = function () { car.remove(); };
    setTimeout(function () { car.remove(); }, 1100);
  }

  // A word just became mastered: a rising arpeggio with a soft tail, about
  // 1.4 seconds, in place of the short chime.
  function fanfare() {
    if (!data.sound || document.hidden) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const now = audio.currentTime;
      const tone = function (freq, at, peak, len, type) {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        const t = now + at;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(peak, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc.connect(gain);
        gain.connect(window.KW_SND.out(audio));
        osc.start(t);
        osc.stop(t + len + 0.05);
      };
      // C5 E5 G5 C6 E6 going up, then a C major chord that rings out.
      [[523.25, 0], [659.25, 0.09], [783.99, 0.18], [1046.5, 0.27], [1318.5, 0.37]].forEach(function (n, i) {
        tone(n[0], n[1], 0.2, 0.55 + i * 0.05, 'sine');
        tone(n[0] * 2, n[1], 0.035, 0.3, 'triangle'); // a little sparkle on top
      });
      [523.25, 783.99, 1046.5, 1568].forEach(function (f) { tone(f, 0.5, 0.09, 0.95, 'sine'); });
    } catch (e) { /* no sound available */ }
  }

  // Confetti from both sides of the card, drawn on a throwaway canvas.
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.confetti').forEach(function (c) { c.remove(); });
    const cv = document.createElement('canvas');
    cv.className = 'confetti';
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;';
    const dpr = window.devicePixelRatio || 1, W = window.innerWidth, H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    document.body.appendChild(cv);
    const g = cv.getContext('2d');
    g.scale(dpr, dpr);
    const r = $('card').getBoundingClientRect();
    const colors = ['#e0b040', '#3fae6a', '#8b6fd6', '#e0708a', '#4aa3df', '#f2d675'];
    const bits = [];
    [[r.left + 20, 1], [r.right - 20, -1]].forEach(function (side) {
      for (let i = 0; i < 70; i++) {
        const angle = -Math.PI / 2 + side[1] * (0.15 + Math.random() * 0.9), speed = 7 + Math.random() * 11;
        bits.push({
          x: side[0], y: r.top + 60, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, rot: Math.random() * 6.3, spin: (Math.random() - 0.5) * 0.5,
          sway: Math.random() * 6.3, color: colors[i % colors.length]
        });
      }
    });
    const start = performance.now(), life = 2800;
    setTimeout(function () { cv.remove(); }, life + 400); // in case frames stop coming (hidden tab)
    let last = start;
    (function frame(t) {
      const k = Math.min(3, (t - last) / 16.7), age = t - start;
      last = t;
      g.clearRect(0, 0, W, H);
      bits.forEach(function (b) {
        b.vx *= Math.pow(0.985, k); b.vy = b.vy * Math.pow(0.985, k) + 0.32 * k;
        b.sway += 0.1 * k;
        b.x += (b.vx + Math.sin(b.sway) * 0.8) * k; b.y += b.vy * k; b.rot += b.spin * k;
        g.save();
        g.globalAlpha = Math.max(0, Math.min(1, (life - age) / 600));
        g.translate(b.x, b.y);
        g.rotate(b.rot);
        g.scale(1, Math.cos(b.sway)); // flutter
        g.fillStyle = b.color;
        g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      });
      if (age < life && cv.isConnected) requestAnimationFrame(frame); else cv.remove();
    })(start);
  }

  // After a guess the card moves on by itself: 3 seconds after a freshly
  // mastered word, otherwise after the time set in the settings. Enter moves
  // on at once. Nothing moves while a copy box or a dialog is open.
  const CELEBRATE_MS = 3000;
  // (the owner) the word's picture uncovered under the keys (kbFold): once it is fully in sight it is seen a full 2 s
  // before anything moves on (the next card, the same card's next box, the keys coming back for a copy): picHeld()
  // holds next() and the waits that end in it, and lets it go by itself when the time is up
  // (the owner) on the same card (the keys back for its practice): a slight pause only, PIC_SAME_MS
  const PIC_SEE_MS = 2000, PIC_SAME_MS = 400;
  let kbPicHold = 0, kbPicT = null, kbPicCard = null;
  function picHeld(go) {
    const left = kbPicHold - Date.now();
    if (left <= 0) return false;
    const cur = current, m = mode;
    clearTimeout(kbPicT);
    if (go) kbPicT = setTimeout(function () { kbPicT = null; if (current === cur && mode === m) go(); }, left + 20);
    return true;
  }
  window.kwPicHold = function () { return Math.max(0, kbPicHold - Date.now()); };   // for tests
  // A card that goes on by itself (a timer or a sound that ends in next(), or in the card's next stage): its wide
  // Continue / Skip button (the phone's #gkGo, a tablet's #touchGo, the Enter hint on a computer) is not shown meanwhile;
  // Enter still goes on at once. autoGo(ms): called where the move is set up, ms the longest the wait can take. It holds
  // for that card in that mode only (a new card, or another mode, and the button is back), and past ms (and a margin) the
  // button comes back by itself: no card is ever left without a way on. autoGoEnd(): the move came on the same card (its
  // next stage follows): the button is back at once.
  function autoGo(ms, cur) {
    cur = cur || current;
    if (!cur) return;
    cur.autoGo = { mode: mode, until: Date.now() + (ms > 0 ? ms : 8000) + 1500 };
    goSync();
  }
  function autoGoEnd(cur) {
    cur = cur || current;
    if (!cur || !cur.autoGo) return;
    cur.autoGo = null;
    goSync();
  }
  function autoGoing() { const a = current && current.autoGo; return !!a && a.mode === mode && Date.now() < a.until; }
  window.kwAutoGo = autoGoing;   // for tests
  let holdTimer = null;
  function endHold() { clearTimeout(holdTimer); holdTimer = null; }
  function autoNext(ms, typed) {
    endHold();
    if (!voiceOn() && !typed) return;   // typing: the card waits for Enter (a right answer moves on by typedNext)
    if (mode !== 'feedback' || !(ms > 0)) return;
    ms = Math.max(ms, frStampEnd - Date.now());   // a friend's stamp to its end, and its moment after
    autoGo(ms);   // (a dialog open when the time is up: it stays, and the button comes back)
    holdTimer = setTimeout(function () {
      holdTimer = null;
      if (mode === 'feedback' && !anyDialogOpen()) next();
    }, ms);
  }
  function celebrate() {
    fanfare();
    confetti();
    autoNext(CELEBRATE_MS, true);   // a celebration has its full time, then the card moves on (typing too)
  }
  // A right typed answer: the lines turn green with a soft glow at the reward sound, and the next card comes by itself
  // 1.5 s after that moment (never sooner); a word or sentence still being said then is let finish first, and the card
  // moves on as soon as it ends (8 s at the very most). extra: a new name in the corner is given its time first.
  function typedNext(cap, extra) {
    endHold();
    if (voiceOn() || mode !== 'feedback') return;
    const cur = current, t0 = Date.now(), min = 1500 + (extra || 0), most = SAID_MOST + (extra || 0);
    autoGo(most);
    let calm = 0;
    const poll = setInterval(function () {
      const age = Date.now() - t0;
      if (current !== cur || mode !== 'feedback') { clearInterval(poll); return; }
      if (quiet() && !cur.saying) { if (!calm) calm = Date.now(); } else calm = 0;
      if (anyDialogOpen() || age < min || Date.now() < frStampEnd || (age < most && (!calm || Date.now() - calm < SPEECH_BREATH))) return;   // the voice to its end, and a breath (a friend's stamp to its end too)
      clearInterval(poll);
      next();
    }, 100);
  }
  // A question's (or a sentence's) answer shown: on by itself once it has been said, no press needed: at least `least` ms
  // after this call (a moment to see it; a miss a little longer), and at most SAID_MOST ms after the saying starts. later:
  // a function given the saying function, for an answer said once something else has ended (ordThen); else said now.
  // The button is hidden meanwhile (autoGo); muted or offline, the saying ends at once and only `least` counts.
  const SAID_MOST = 12000;   // a long fallback only: the card waits for the voice to end (afterSpeech), never cuts it off
  // The voice done: the saying's promise settled AND nothing is being said any more (a clip, the device's voice, a word still
  // waiting its turn, the order tiles' words), then a short breath. cap: the longest it waits, so a stuck voice never holds the game.
  const SPEECH_BREATH = 400;
  function quiet() { return !speaking() && !sayWait && !ordPending() && !sentTalking; }
  window.kwQuiet = function () { return quiet(); };   // for tests
  function afterSpeech(p, cap) {
    const t0 = Date.now();
    cap = cap || SAID_MOST;
    return new Promise(function (res) {
      let settled = !p, calm = 0;
      if (p) Promise.resolve(p).then(function () { settled = true; }, function () { settled = true; });
      const poll = setInterval(function () {
        const now = Date.now();
        if (settled && quiet()) { if (!calm) calm = now; } else calm = 0;
        if ((calm && now - calm >= SPEECH_BREATH) || now - t0 > cap) { clearInterval(poll); res(); }
      }, 50);
    });
  }
  function saidNext(say, least, later) {
    const cur = current, m = mode, t0 = Date.now();
    autoGo((later ? 15000 : 0) + SAID_MOST + least);   // (ordThen waits up to 15 s for words still being said)
    const on = function () {
      setTimeout(function () { if (current === cur && mode === m && !anyDialogOpen()) next(); }, Math.max(0, least - (Date.now() - t0)));
    };
    const start = function () {
      if (current !== cur) return;
      let said;
      try { said = say(); } catch (e) { said = null; }
      afterSpeech(said, SAID_MOST).then(on, on);   // the voice to its end, and a breath
    };
    if (later) later(start); else start();
  }
  // A card whose result is shown (a step's sentence, a word's tiles, a board): on by itself, no button: at least `least` ms
  // to see it, longer while a word or sentence is still being said (at most `most` ms)
  function shownNext(least, most) {
    const cur = current, m = mode, t0 = Date.now();
    most = Math.max(most || 6000, least, SAID_MOST);
    autoGo(most);
    let calm = 0;
    const poll = setInterval(function () {
      const age = Date.now() - t0;
      if (current !== cur || mode !== m) { clearInterval(poll); return; }
      if (quiet() && !cur.saying) { if (!calm) calm = Date.now(); } else calm = 0;
      if (anyDialogOpen() || age < least || (age < most && (!calm || Date.now() - calm < SPEECH_BREATH))) return;   // the voice to its end, and a breath
      clearInterval(poll);
      next();
    }, 100);
  }
  // A miss shown (the right answer in gold in its box): time to read it, longer for a longer answer, then on by itself
  function missRead(text) { return Math.max(2800, Math.min(7000, 2000 + 55 * Array.from(String(text || '')).length)); }
  // A copy typed right (the German word after a meaning, a form copied): the same green moment and sound, then on a
  // 1.5 s later (after the word, if it is being said); an empty box just goes on
  function abRight(fn) {
    const input = $('answer');
    if (!input.value.trim() || !input.parentNode.classList.contains('lined')) { if (input.value.trim()) okLine(); fn(); return; }
    abWave();   // (the line around the card too)
    chime();
    $('answerArea').hidden = true;   // nothing more to type while it shows
    const cur = current, t0 = Date.now();
    cur.abDone = true;   // its green moment: a second Enter changes nothing
    autoGo(SAID_MOST, cur);
    let calm = 0;
    const poll = setInterval(function () {
      if (current !== cur) { clearInterval(poll); return; }
      const age = Date.now() - t0;
      if (quiet()) { if (!calm) calm = Date.now(); } else calm = 0;
      if (anyDialogOpen() || age < 1500 || (age < SAID_MOST && (!calm || Date.now() - calm < SPEECH_BREATH))) return;   // the voice to its end, and a breath
      clearInterval(poll);
      // fn first: the next card (next) comes in with the button still hidden, so it never shows for a moment on the card
      // sliding away; fn the same card's next stage: its button is back then (unless that stage hides it again itself)
      const was = cur.autoGo, st0 = cur.stage;
      fn();
      if (current !== cur || cur.autoGo !== was) return;
      if (cur.stage !== st0) { autoGoEnd(cur); return; }   // the same card's next stage: its own button
      // the card is done but did not move on (a friend's pop, a ride's screen held it): no Continue on it (the owner: never
      // after a copy); it goes on by itself once nothing covers it, the button back only if it truly cannot (10 s)
      let tries = 0;
      const again = setInterval(function () {
        if (current !== cur) { clearInterval(again); return; }
        if (++tries > 50) { clearInterval(again); autoGoEnd(cur); return; }
        if (anyDialogOpen() || document.querySelector('.fp, .kwg, .kw-intro-full') || (document.body.classList.contains('kr-ov-on'))) return;
        fn();
      }, 200);
    }, 100);
  }

  // ------------------------------------------------------------ game state

  let mode = 'idle';      // 'intro' | 'question' | 'feedback' | 'idle'
  let current = null;     // { word, dir }
  let flash = '';
  // (the owner) no wide Continue / Skip / Check button at all: it is not on the page. These two are never put in it;
  // the code that kept them in step still runs on them, so nothing else changes. Every card goes on by itself.
  var GKGO = document.createElement('button'), TOUCHGO = document.createElement('button');
  let goEn = 'check';   // the go button's word in English (it is shown in the player's language)

  // A class whose CSS animation plays again: the page is made to draw the element without it first only when it still has it
  // (a second flash before the first one ended). Mostly it has not, and adding it is enough: no forced style and layout pass.
  function replay(node, cls) {
    if (node.classList.contains(cls)) { node.classList.remove(cls); void node.offsetWidth; }
    node.classList.add(cls);
  }
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function meanings(word) { return word.en.join(' / '); }
  // The word as the prompt shows it; its note (the English courses: "twelve" · masculine, en-words.js / eh-words.js) small
  // beside it, never part of what is typed
  function promptWord(word) {
    const p = $('prompt');
    p.textContent = E.display(word);
    if (word.note) p.appendChild(el('span', 'prompt-note', word.note));
  }
  function anyDialogOpen() { return $('settings').open || $('words').open || $('menu').open || !!(CO.isOpen && CO.isOpen()); }
  function typing() { return mode === 'question' || mode === 'intro' || mode === 'copy' || (mode === 'story' && !!current && !!current.story && current.story.typing); }
  function verbCard() { return !!(current && current.gram && current.gram.verb); }   // a card of a verb's tenses (its group round)
  function germanVisible() {
    return mode === 'intro' || mode === 'feedback' || mode === 'copy' || (mode === 'question' && current.dir === 'd2e');
  }
  // (never while a game is open: a click in the game would put the keys into the answer box behind it)
  function focusAnswer() { if (typing() && !anyDialogOpen() && !document.body.classList.contains('kwg-on')) { try { $('answer').focus({ preventScroll: true }); } catch (e) { $('answer').focus(); } } }

  let friendsShown = null;   // the friends count last seen (a new friend: a small "+1")
  let metShown = null;   // the words met last shown (a hop when they grow)
  let frHold = null, frBump = false;   // a new friend's pop on its way: the header keeps the count from before (frHold) until it lands, then hops (frBump)
  function frRelease() { if (frHold) clearTimeout(frHold.t); frHold = null; frBump = true; renderStats(); }
  // the top bar's bottom edge, for the full-screen scenes that start under it (index.html --kw-head)
  function headTop() {
    const h = document.querySelector('header'); if (!h) return;
    const b = Math.max(0, Math.round(h.getBoundingClientRect().bottom));
    const de = document.documentElement;
    if (de.style.getPropertyValue('--kw-head') !== b + 'px') de.style.setProperty('--kw-head', b + 'px');
    de.classList.toggle('kw-headed', b > 0);
  }
  (function () {
    const h = document.querySelector('header');
    if (h && window.ResizeObserver) new ResizeObserver(headTop).observe(h);
    addEventListener('resize', headTop); addEventListener('orientationchange', headTop); addEventListener('scroll', headTop, { passive: true });
    headTop();
  })();
  // ---- (the owner) the daily goal: 3 new friends a day. A day starts at 4 a.m. local time. At its start the friends and the
  // words in play are noted (data.day); today's are the ones not in those lists. rides.js shows the goal's scene
  const DAY_GOAL = 3;
  function dayKey() { const d = new Date(Date.now() - 4 * 3600000); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dayIds() {
    const S = data.lad, fr = [], inp = [];
    Object.keys(S.words).forEach(function (id) { if (!byId[id] || S.words[id].from === 'known') return; inp.push(id); if (isFriend(id)) fr.push(id); });
    return { fr: fr, met: inp };
  }
  function dayNow() {
    const k = dayKey(), n = dayIds();
    if (!data.day || data.day.k !== k) { data.day = { k: k, fr0: n.fr, met0: n.met }; save(); }
    const f0 = {}, m0 = {};
    data.day.fr0.forEach(function (x) { f0[x] = 1; }); data.day.met0.forEach(function (x) { m0[x] = 1; });
    return { k: k, goal: DAY_GOAL, friends: n.fr.filter(function (id) { return !f0[id]; }), met: n.met.filter(function (id) { return !m0[id]; }) };
  }
  window.KW_DAY = dayNow;
  function goalTip(anchor, n) {   // a tap on the dots: one short line under them
    document.querySelectorAll('.kw-gd-tip').forEach(function (x) { x.remove(); });
    const r = anchor.getBoundingClientRect(), t = el('div', 'kw-gd-tip', n >= DAY_GOAL ? T('Today’s goal reached: {n} new friends', { n: n }) : T('Today: {a} of {b} new friends', { a: n, b: DAY_GOAL }));
    t.style.top = Math.round(r.bottom + 8) + 'px';
    t.style.left = Math.round(r.left + r.width / 2) + 'px';
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('out'); setTimeout(function () { t.remove(); }, 300); }, 2200);
  }
  // (the owner) a new friend today: the goal grows out of the header's dots into a glowing panel (three big gold places), the
  // new one fills with its check and a burst, then the panel shrinks back into the dots (done: what the dots show now)
  function goalPop(gd, from, dn, done) {
    document.querySelectorAll('.kw-gp').forEach(function (x) { x.remove(); });
    const r = gd.getBoundingClientRect(), W = 236, full = dn >= DAY_GOAL;
    const p = el('div', 'kw-gp' + (full ? ' full' : ''));
    p.setAttribute('aria-hidden', 'true');
    const ttl = el('div', 'kw-gp-t', T('Today’s goal'));
    p.appendChild(ttl);
    const row = el('div', 'kw-gp-r'), cs = [];
    for (let i = 0; i < DAY_GOAL; i++) { const c = el('i', i < from ? 'on' : ''); c.appendChild(el('b', '', '✓')); row.appendChild(c); cs.push(c); }
    p.appendChild(row);
    const n = el('div', 'kw-gp-n', T('{a} of {b} new friends', { a: from, b: DAY_GOAL }));
    p.appendChild(n);
    const left = Math.max(10, Math.min(innerWidth - W - 10, r.left + r.width / 2 - W / 2));
    p.style.left = left + 'px'; p.style.top = Math.round(r.bottom + 10) + 'px'; p.style.width = W + 'px';
    p.style.transformOrigin = Math.round(r.left + r.width / 2 - left) + 'px -10px';
    document.body.appendChild(p);
    tones('gpup', [[783.99, 0], [1174.66, 0.06, 0.3]], 'sine', 0.07, 0.3);
    setTimeout(function () {   // the new places fill, one after another
      for (let i = from; i < Math.min(dn, DAY_GOAL); i++) (function (i, k) {
        setTimeout(function () {
          const c = cs[i]; c.classList.add('on', 'new');
          for (let j = 0; j < 8; j++) { const sp = el('u'); sp.style.setProperty('--a', (j * 45) + 'deg'); c.appendChild(sp); }
          n.textContent = T('{a} of {b} new friends', { a: i + 1, b: DAY_GOAL });
          tones('gdcheck', [[1318.5, 0], [1760, 0.07], [2637, 0.14, 0.4]], 'sine', 0.1, 0.45);
        }, k * 260);
      })(i, i - from);
      if (full) setTimeout(function () { p.classList.add('shine'); ttl.textContent = T('Today’s goal reached!'); tones('gddone', [[1046.5, 0], [1318.5, 0.08], [1567.98, 0.16], [2093, 0.26, 0.6]], 'sine', 0.11, 0.5); }, (dn - from) * 260 + 450);
    }, 520);
    gd.kwT = setTimeout(function () { p.classList.add('out'); setTimeout(function () { p.remove(); done(); }, 420); }, full ? 3300 : 2500);
  }
  function renderStats() {
    if (window.KW_RIDES) window.KW_RIDES.bar();   // [rides] the train bar under the header
    const S = data.lad, box = $('stats');
    const hdMin = !!(window.KW_RIDES && window.KW_RIDES.on());   // [rides] the minimal header (the owner's pick, E): a K mark and one capsule, "12 met · 7 friends"
    if (document.body.classList.contains('hd-min') !== hdMin) document.body.classList.toggle('hd-min', hdMin);
    const pulse = function (c) { if (!hdMin) return; box.classList.remove('pulse-m', 'pulse-f'); void box.offsetWidth; box.classList.add(c); };
    // One small tile per count: the number, and under it what it counts. The tiles are made once and kept: each drawing
    // only writes what changed (their numbers), so nothing in the header is built again and styled anew on every answer.
    const kept = renderStats.tiles || (renderStats.tiles = {});
    let at = 0;
    const put = function (node, text) { if (node.textContent !== text) node.textContent = text; };
    const tile = function (num, label, cls, title, click) {
      let d = kept[cls];
      if (!d) {
        d = kept[cls] = el(click ? 'button' : 'span', 'stat ' + cls);
        if (click) { d.type = 'button'; d.addEventListener('click', click); }
        d.appendChild(d.kwNum = el('b', '', ''));
        d.appendChild(d.kwLabel = el('span', '', ''));
      }
      put(d.kwNum, String(num));
      put(d.kwLabel, label);
      if (d.title !== (title || '')) d.title = title || '';
      if (box.children[at] !== d) box.insertBefore(d, box.children[at] || null);
      at++;
      return d;
    };
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // a count that grew: its number gives a little hop (a transform animation played again: no class to take off and put back)
    const hop = function (node, ms, ease) { if (!still && node.animate) node.animate([{ transform: 'none' }, { transform: 'scale(1.45)', offset: 0.35 }, { transform: 'none' }], { duration: ms, easing: ease }); };
    let fr = 0, mastered = 0, inPlay = 0;
    Object.keys(S.words).forEach(function (id) {
      if (!byId[id] || S.words[id].from === 'known') return;   // the words a level (A1, A2) assumes known: neither met nor friends in the counts
      inPlay++;
      if (isFriend(id)) fr++;
      if (isMastered(id)) mastered++;
    });
    // a new friend: its pop (friendPop) flies into the tile first, so the count from before stays until it lands (frHold)
    if (friendsShown !== null && fr > friendsShown && !frHold && !popStill()) frHold = { from: friendsShown, t: setTimeout(frRelease, 1400) };
    const grew = frBump || (!frHold && friendsShown !== null && fr > friendsShown), held = frHold ? Math.max(0, fr - frHold.from) : 0;
    frBump = false;
    friendsShown = fr;
    fr -= held;
    // (no close-friends tile in the header: the owner's call)
    // Every word met so far: the words in play and the ones swiped in the Lazy Lagoon (not counted twice)
    let met = inPlay;
    const metAlso = {};   // (the Lazy Lagoon's words, and words looked up in a story or a sentence, waiting for their first card)
    Object.keys(S.bank || S.lag || {}).filter(function (id) { return !S.bank || S.bank[id].n > 0; }).concat(S.wanted || []).forEach(function (id) { if (byId[id] && !S.words[id] && !metAlso[id]) { metAlso[id] = true; met++; } });
    const mt = tile(met, T('met'), 's-met', T('Every word you have met: the words in play, the ones from Speed Dating and the ones you looked up'));
    if (metShown !== null && met > metShown) { hop(mt.kwNum, 550, 'cubic-bezier(.3, 1.6, .5, 1)'); pulse('pulse-m'); }   // the count gives a little hop
    metShown = met;
    const ft = tile(fr, T(fr === 1 ? 'friend' : 'friends'), 's-friends', T('Words whose meaning you know well: the size of your vocabulary'));
    ft.querySelectorAll(':scope > .plus1').forEach(function (n) { n.remove(); });
    if (grew) pulse('pulse-f');
    if (grew) {   // a new friend: the count gives a little hop and a "+1" floats up from it; a soft glow round the tile (a layer of its own, by opacity)
      hop(ft.kwNum, 550, 'cubic-bezier(.3, 1.6, .5, 1)');
      let glow = ft.querySelector(':scope > .fr-glow');
      if (!glow) { glow = el('i', 'fr-glow'); glow.setAttribute('aria-hidden', 'true'); ft.insertBefore(glow, ft.firstChild); }
      if (!still && glow.animate) glow.animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 1000, easing: 'ease-out' });
      ft.appendChild(el('i', 'plus1', '+1'));
    }
    // (the owner) the daily goal: three small dots after "friends", one filled for each new friend today; all three: a gold ✓
    let gd = ft.querySelector(':scope > .kw-gd');
    if (hdMin && window.KW_RIDES && window.KW_RIDES.goalOn && window.KW_RIDES.goalOn()) {
      const dn = Math.min(DAY_GOAL, Math.max(0, dayNow().friends.length - held));
      if (!gd) {
        gd = el('span', 'kw-gd'); gd.setAttribute('role', 'button');
        for (let i = 0; i < DAY_GOAL; i++) gd.appendChild(el('i'));
        gd.appendChild(el('em', 'kw-gd-ok', '✓'));
        gd.addEventListener('click', function (e) { e.stopPropagation(); goalTip(gd, Math.max(0, dayNow().friends.length)); });
        ft.appendChild(gd);
        gd.kwN = dn;
      }
      // (the owner) a new friend today: the dots open up into three gold-check places, the new one fills with its check, then they
      // fold back; the third: all three shine, then become one gold check
      const dots = Array.from(gd.querySelectorAll('i')), grewN = dn > gd.kwN && gd.kwN != null;
      const fill = function () {
        dots.forEach(function (d, i) {
          const nw = i < dn && i >= gd.kwN;
          d.classList.toggle('on', i < dn);
          if (nw && grewN && !still && d.animate) d.animate([{ transform: 'scale(.4) rotate(-25deg)' }, { transform: 'scale(1.45) rotate(8deg)', offset: 0.5 }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.3, 1.6, .5, 1)', delay: (i - gd.kwN) * 160 });
        });
      };
      if (grewN && !still) {
        clearTimeout(gd.kwT);
        gd.classList.remove('done');
        dots.forEach(function (d, i) { d.classList.toggle('on', i < gd.kwN); });
        const from = gd.kwN;
        gd.kwN = dn;
        gd.kwPop = true;
        goalPop(gd, from, dn, function () { gd.kwPop = false; gd.kwN = from; fill(); gd.kwN = dn; gd.classList.toggle('done', dn >= DAY_GOAL); });
      } else {
        if (!gd.kwPop) { dots.forEach(function (d, i) { d.classList.toggle('on', i < dn); }); gd.classList.toggle('done', dn >= DAY_GOAL); }
        gd.kwN = dn;
      }
    } else if (gd) gd.remove();
    // How far the vocabulary of the current mode is known: its friends out of all its words (a count, never a percentage)
    const only = modeOnly(), ids = Object.keys(only).filter(function (id) { return only[id] && byId[id] && !data.ignored[id] && (data.mode !== 'a1' || !LEVELS || byId[id].lvl === 'A1' || !byId[id].lvl); });
    const done = ids.filter(function (id) { return S.words[id] && isFriend(id); }).length;
    const what = !LEVELS ? (T.on && T.on() ? 'vocabulary' : LNAME + ' vocabulary') : data.mode === 'class' ? 'class vocabulary' : (MODE_NAME[data.mode] || 'A1') + ' vocabulary';
    tile(done + '/' + ids.length, T('of ' + what), 's-share', T('Friends and close friends out of all words of this mode'));
    while (box.children.length > at) box.children[box.children.length - 1].remove();
    $('barFill').style.width = (ids.length ? Math.min(100, 100 * done / ids.length) : 0) + '%';

    const pool = $('pool');
    pool.textContent = '';
    if (flash) { debugLog('Message', [flash]); flash = ''; }   // messages of the game go to the details pane only
    pool.appendChild(document.createTextNode(T(inPlay === 1 ? 'Playing vocabulary of {n} word' : 'Playing vocabulary of {n} words', { n: inPlay })));
    renderMeters();
    renderOffer();
    $('openSettings').textContent = T(data.group ? 'leave the round' : 'settings');
    $('keyIgnore').hidden = !ignorable();
    if (data.debug) { const at = $('debug').scrollTop; renderDebug(); $('debug').scrollTop = at; }
  }

  // ---- blending in: the bar over the cards of every group round and warm-up (the same look and progression for all):
  // "BLENDING IN · <group>" (a warm-up: "WARMING UP"), "k of N feel at home", and under it one thick glossy bar that fills
  // as the round's cards get done (groupInfo: every side of every word asked once, each to the light level; the bar is the
  // mean of the words' shares). A right answer sends glowing sparks from the answer into the bar's leading edge (rounds.js
  // KW_SPARKS); as they land the bar grows with a little bounce, a glow and a spark. The bar never goes back within a round.
  let bsLast = { key: '', v: {}, p: 0 }, gbHit = null;
  function groupHitMark(id) { if (data.group) gbHit = id || true; }   // a right answer: the next drawing of the bar sparks
  function stripWords(g) {   // { id: 0..1 } for each word of the round
    const run = data.group && data.group.again, out = {};
    g.words.forEach(function (id) {
      const cs = g.cards.filter(function (c) { return c.id === id && c.ss === undefined; });
      if (run) { const left = run.q.filter(function (c) { return c.id === id; }).length; out[id] = cs.length ? Math.max(0, 1 - left / cs.length) : 1; }
      else out[id] = cs.length ? cs.reduce(function (a, c) { return a + Math.min(1, c.v); }, 0) / cs.length : 1;
    });
    return out;
  }
  function stripWarm(id) { return id === 'welcome' || INTRO_STEP.test(id) || WARM.some(function (x) { return x.id === id; }); }   // the warm-ups and the introductions: "Warming up"
  function barTo(p, grow) {
    const tr = $('bbTrack');
    p = Math.max(0, Math.min(1, p));
    tr.style.setProperty('--p', p.toFixed(4));
    tr.setAttribute('aria-valuenow', String(Math.round(p * 100)));
    tr.classList.toggle('full', p >= 0.999);
    if (grow) replay(tr, 'grew');
  }
  function renderMeters() {
    $('meters').hidden = true;   // no meters under the card: the ladder decides, and nothing shows a percentage
    $('momBar').hidden = true;
    const ag = activeGroup(), g = ag && ag.kind !== 'verb' ? ag : null;   // tenses show no bar (their warm-ups included)
    const strip = $('blendStrip');
    const hit = gbHit;
    gbHit = null;
    const was = strip.hidden, onCircle = !!(g && window.KW_RIDES && window.KW_RIDES.riding() === 'circle');   // [rides] the Blend-in ride: its train line of stations instead (rides.js circleBar, from bsLast.p)
    strip.hidden = !g || onCircle;
    if (was !== strip.hidden && matchOn()) matchFit();   // the bar over the cards takes room from a matching board
    if (!g) { bsLast = { key: '', v: {}, p: 0 }; return; }
    const run = data.group && data.group.again, key = g.key + (run ? '|again' : '');
    const same = bsLast.key === key, real = stripWords(g), v = {};
    g.words.forEach(function (id) { v[id] = same && bsLast.v[id] !== undefined ? Math.max(bsLast.v[id], real[id]) : real[id]; });
    const tr = $('bbTrack');
    if (!same) { tr.classList.add('jump'); barTo(0); void tr.offsetWidth; tr.classList.remove('jump'); }   // a new round: from empty, without sliding back
    $('bsName').textContent = T(stripWarm(g.id) ? 'Warming up' : 'Blending in') + ' · ' + T(g.title).replace(/^(Step|Schritt|שלב) \d+ · |^(Warm-up|Aufwärmen|חימום) · /, '');
    const home = g.words.filter(function (id) { return v[id] >= 0.999; }).length;
    const p = g.words.length ? g.words.reduce(function (a, id) { return a + Math.max(0, Math.min(1, v[id])); }, 0) / g.words.length : 0;
    const count = $('bsCount'), text = T('{a} of {b} feel at home', { a: home, b: g.words.length });
    strip.classList.toggle('full', home === g.words.length);
    const grows = p > bsLast.p + 0.0005;
    const from = !$('feedback').hidden ? $('feedback') : !$('picCard').hidden ? $('picCard') : !$('answerArea').hidden ? $('answerArea') : $('prompt');
    const land = hit && same && !onCircle && window.KW_SPARKS ? window.KW_SPARKS($('bbHead'), 0.5, { quick: true, center: true, from: from, small: !grows }) : 0;
    if (land) setTimeout(function () { barTo(p, grows); count.textContent = text; }, Math.round(land * 0.8));   // it grows as the sparks land
    else { barTo(p, same && grows); count.textContent = text; }
    bsLast = { key: key, v: v, p: p };
    if (onCircle && window.KW_RIDES) window.KW_RIDES.bar();   // (its stations from this round's share, now drawn)
  }
  window.kwStrip = function () {   // for tests: the bar as drawn (and the round's words with their shares)
    const st = $('blendStrip'), tr = $('bbTrack'), v = bsLast.v;
    return { shown: !st.hidden, name: $('bsName').textContent, count: $('bsCount').textContent, p: parseFloat(tr.style.getPropertyValue('--p')) || 0,
      faces: Object.keys(v).map(function (id) { return { id: id, off: v[id].toFixed(2), home: v[id] >= 0.999, pic: true }; }) };
  };
  window.kwStripHit = function (id) { groupHitMark(id); renderStats(); };   // for tests: a right answer of this word in the round

  // Three modes share one set of cards and confidences and differ only in
  // which words they practice and bring in: A1 (the normal list), A2 (the
  // words of the Goethe A2 list) and class (the notes plus pasted words).
  const MODES = CLASSW ? LVS.concat(['class']) : LVS, MODE_NAME = { a1: 'A1', a2: 'A2', b1: 'B1', b2: 'B2', class: 'class' };
  function modeOnly() { return data.mode === 'class' ? prio : lvPool[data.mode] || lvPool.a1; }
  function showClassMode() {
    if (!LEVELS) { const b = document.querySelector('.brand'); if (b) b.setAttribute('data-mode', MHE ? T(LNAME) : LNAME); return; }
    const btn = $('toggleClassMode');
    btn.textContent = T('mode: {m}', { m: T(MODE_NAME[data.mode]) });
    btn.title = T(CLASSW ? 'Switch between A1, A2 and class words' : LVS.length > 2 ? 'Switch between A1, A2, B1 and B2 words' : 'Switch between A1 and A2 words');
    btn.className = data.mode !== 'a1' ? 'on' : '';
    const brand = document.querySelector('.brand');
    if (brand && FL !== 'de') brand.setAttribute('data-mode', (MHE ? T(LNAME) : LNAME) + ' · ' + MODE_NAME[data.mode]);   // [levels] another course: its name and its level
    else if (brand) { if (data.mode === 'a1') brand.removeAttribute('data-mode'); else brand.setAttribute('data-mode', MODE_NAME[data.mode] + ' mode'); }
  }
  function toggleClassMode() {
    if (!LEVELS) return;
    data.mode = MODES[(MODES.indexOf(data.mode) + 1) % MODES.length];
    courseC = null;
    save();
    showClassMode();
    next();
  }

  // A short, soft head-shake for a wrong answer, no drama: four small swings
  // that die out in about a third of a second.
  function shake(node) {
    if (node && node.id === 'answer') node = node.parentNode;   // with the hint that stands in front of it
    if (!node || !node.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    node.animate([
      { transform: 'translateX(0)' }, { transform: 'translateX(-6px)', offset: 0.2 }, { transform: 'translateX(5px)', offset: 0.4 },
      { transform: 'translateX(-3px)', offset: 0.6 }, { transform: 'translateX(2px)', offset: 0.8 },
      { transform: 'translateX(0)' }
    ], { duration: 360, easing: 'ease-in-out' });
  }

  function days(n) { n = Math.round(n * 10) / 10; return n + (n === 1 ? ' day' : ' days'); }
  // The thin bar at the bottom of a card: full at first, emptying from the
  // left over the seconds in which an answer still counts as fast.
  function fastBar(seconds) {
    const bar = $('fastBar'), fill = bar.firstChild;
    bar.hidden = true;   // (the owner) no bar for a fast guess any more: the time still counts, nothing shows it
    return;
    fill.style.transition = 'none';
    fill.style.transform = 'scaleX(1)';
    if (!(seconds > 0)) return;
    void fill.offsetWidth;   // restart from full
    fill.style.transition = 'transform ' + seconds + 's linear';
    fill.style.transform = 'scaleX(0)';
  }
  // The prompt takes the colour of its article whenever it shows the German noun of the card.
  (function () {
    const p = document.getElementById('prompt');
    if (!p || !window.MutationObserver) return;
    const paint = function () {
      const w = current && current.word, g = w && !current.sent && !current.gram && p.textContent === E.display(w) ? gCls(w) : '';
      ['g-der', 'g-die', 'g-das'].forEach(function (c) { p.classList.toggle(c, c === g); });   // article and noun in the colour of the gender
    };
    new MutationObserver(paint).observe(p, { childList: true, characterData: true, subtree: true });
  })();
  function setCard(cls) { promptPopClose(); delete $('prompt').dataset.full; $('card').querySelectorAll('.win-ring, .win-run, .meet-spark').forEach(function (n) { n.remove(); }); $('wordIcon').classList.remove('meet-pop'); $('answerArea').classList.remove('meet-in'); $('sub').classList.remove('meet-shine'); $('feedback').classList.remove('box-only'); $('feedback').style.marginTop = ''; $('sub').style.minHeight = ''; $('sub').style.marginTop = ''; fastBar(0); nudge(false); hintSync(cls); if (!cls) rankTab(''); $('card').className = 'card' + (cls ? ' ' + cls : ''); $('wordIcon').hidden = true; $('prompt').classList.remove('heard-right', 'listening', 'sentence', 'tap-line'); if (HE) $('prompt').dir = $('correctRow').dir = ''; }   // [he-sent] the sentence cards set them
  // The picture of a word, for the moments its answer is on screen. Call it
  // after setCard, which hides it again.
  const ICONS = window.ICONS || {};
  function iconSrc(f) { return /^pics\//.test(f) ? f + '.webp' : 'icons/' + f + '.png'; }   // an emoji, or a drawn picture (pics/s/…)
  function showIcon(word) {
    const file = ICONS[word.id] || (window.TOPIC_ICONS || {})[word.topic] || window.DEFAULT_ICON, img = $('wordIcon');
    if (!file) return;
    img.onerror = function () { img.hidden = true; $('card').classList.remove('has-icon'); };
    img.classList.toggle('lt-pic', /^pics\//.test(file));   // a drawn picture has its rounded frame (the letter tiles card shows one there too)
    img.src = iconSrc(file);
    img.hidden = false;
    $('card').classList.add('has-icon');
  }
  // The line over the answer. A plain right answer, a right second try and
  // an answer that was only shown need no words: the colour of the card and
  // the green answer say it. The full wording is kept for the details panel.
  let verdictFull = '';
  function setVerdict(full) {
    verdictFull = full;
    $('verdict').textContent = '';   // no words on the card at all: the answer lines and their colours say it
  }
  function addVerdict(more) {
    verdictFull += ' · ' + more;   // the details panel only
  }
  // How well a card is known, as a name on it (the numbers are in the details pane).
  const RANK = { stranger: 'Stranger', familiar: 'Familiar face', friend: 'Friend', close: 'Close friend', old: 'Old friend', trouble: 'Drifting apart', rusty: 'Lost touch', catching: 'Catching up' };
  const RANK_MARK = { close: '★', old: '★', trouble: '!', rusty: '↻', catching: '↗' };
  const RANK_TIP = {
    stranger: 'You have only just met', familiar: 'You have seen it around', friend: 'Nearly there',
    close: 'You know it in both directions', old: 'A close friend for a long time: it hardly fades any more',
    trouble: 'Low, and missed several times in a row: it is asked more often', rusty: 'A close friend once, faded since', catching: 'A close friend once, on its way back: it gains faster than a new word'
  };
  // The name stands in the bottom left corner of the card, set into it like the flag.
  // When the name changes, the old one stays for half a second; then the new
  // one travels in from the left edge of the card and pushes it out of the corner.
  // step: the side's step on the ladder, shown as six small bars after the name (to a close friend); grew: a right answer
  // just moved it up, and the bar it filled pops in with a few tiny sparks (after the new name has come in, if it changed).
  // The friend's stamp: "Almost friends" lifts off, a "★ Friend" stamp comes down on its place with a thud, an ink ring and
  // a few gold sparks, the card gives a little under it; a soft swoosh, the thud, a snap and a bright chord
  let frStampT = null, frStampEnd = 0;
  function friendStamp(tab) {
    const card = $('card'), rot = document.documentElement.dir === 'rtl' ? 3 : -3, R = function (x) { return 'rotate(' + (rot + x) + 'deg)'; };
    const gh = tab.cloneNode(true); gh.removeAttribute('id'); gh.classList.remove('rank-wait'); gh.style.pointerEvents = 'none';
    tab.parentNode.insertBefore(gh, tab);
    gh.animate([{ opacity: 1, transform: R(0) }, { opacity: 0, transform: R(0) + ' translateY(-12px) scale(1.12)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { gh.remove(); };
    tab.className = 'rank-tab rank-fr'; tab.textContent = '★ ' + T('Friend');
    const DROP = 380, LAND = 170 + DROP * .62;
    tab.animate([{ opacity: 0, transform: R(-14) + ' scale(2.6)' }, { opacity: 1, transform: R(0) + ' scale(.9)', offset: .62 }, { transform: R(0) + ' scale(1.07)', offset: .8 }, { opacity: 1, transform: R(0) + ' scale(1)' }],
      { duration: DROP, delay: 170, easing: 'cubic-bezier(.55,0,.7,1)', fill: 'backwards' });
    setTimeout(function () {
      if (!tab.isConnected) return;
      const x = tab.offsetLeft + tab.offsetWidth / 2, y = tab.offsetTop + tab.offsetHeight / 2;
      const ring = el('i', 'rank-ink'); ring.style.left = x + 'px'; ring.style.top = y + 'px'; card.appendChild(ring);
      ring.animate([{ opacity: .8, transform: 'scale(.35)' }, { opacity: 0, transform: 'scale(1.9)' }], { duration: 620, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).onfinish = function () { ring.remove(); };
      [[-1, -.7], [.9, -.9], [1.2, .1], [-1.2, .2], [.3, -1.3], [-.4, -1.2]].forEach(function (v, i) {
        const k = el('i', 'rank-spk'); k.style.left = x + 'px'; k.style.top = y + 'px'; if (i % 2) k.style.background = '#b197fc'; card.appendChild(k);
        k.animate([{ opacity: 1, transform: 'translate(0,0) scale(1)' }, { opacity: 0, transform: 'translate(' + v[0] * 46 + 'px,' + v[1] * 40 + 'px) scale(.3)' }], { duration: 640, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).onfinish = function () { k.remove(); };
      });
      // (the owner, tuned in the mock: strength 3.5px, length 520ms, twist 1deg, press 3.5px, 2 wobbles) the card shakes with the stamp's thump
      const SH = { amp: 3.5, rot: rot < 0 ? 1 : -1, dip: 3.5, n: 2 }, sf = [{ transform: 'none' }];
      for (let i = 0; i < SH.n * 2; i++) { const k = 1 - i / (SH.n * 2), sg = i % 2 ? -1 : 1; sf.push({ transform: 'translate(' + (sg * SH.amp * k).toFixed(2) + 'px,' + (i === 0 ? SH.dip : SH.dip * k * .3).toFixed(2) + 'px) rotate(' + (-sg * SH.rot * k).toFixed(2) + 'deg)' }); }
      sf.push({ transform: 'none' });
      card.animate(sf, { duration: 520, easing: 'ease-out' });
    }, LAND);
    stampSound(LAND / 1000);
  }
  function stampSound(at) {
    if (!data.sound || document.hidden || data.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const t0 = audio.currentTime;
      const nz = function (t, len, vol, type, f0, f1, q) {
        const b = audio.createBuffer(1, Math.ceil(audio.sampleRate * len), audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = b; f.type = type; f.Q.value = q || 1;
        f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        s.connect(f); f.connect(g); g.connect(window.KW_SND.out(audio)); s.start(t); s.stop(t + len + .02);
      };
      const tn = function (t, h0, h1, len, vol, type) {
        const o = audio.createOscillator(), g = audio.createGain(); o.type = type || 'sine';
        o.frequency.setValueAtTime(h0, t); if (h1) o.frequency.exponentialRampToValueAtTime(h1, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        o.connect(g); g.connect(window.KW_SND.out(audio)); o.start(t); o.stop(t + len + .05);
      };
      const t = t0 + at;
      nz(t0 + .1, at - .08, .05, 'bandpass', 600, 3000, 1);   // the swoosh as it comes down
      tn(t, 150, 50, .3, .5);   // the rubber's thud
      nz(t, .05, .35, 'bandpass', 1500, 0, 1.2);   // the snap of it on the paper
      tn(t, 230, 0, .08, .15, 'triangle');
      nz(t + .1, .25, .03, 'highpass', 4000);   // a paper whisper
      [[783.99, .12], [987.77, .18], [1174.66, .24], [1567.98, .32]].forEach(function (n) { tn(t + n[1], n[0], 0, .55, .05); tn(t + n[1], n[0] * 2, 0, .3, .012); });   // a bright little chord
    } catch (e) { /* no sound available */ }
  }
  // (the owner) "Almost friends" means this right answer makes a friend: once it is helped (the keys narrowed or lit, a
  // hint, a second try), it would not, so the tag goes (fading); the card still knows it was almost (alWas: say it out loud)
  function rankHelped() {
    const t = $('rankTab'), c = current;
    if (!c || t.hidden || t.dataset.st !== 'al' || t.classList.contains('rank-wait') || c.practice || (mode !== 'question' && mode !== 'copy')) return;
    if (!(c.fadeUsed || c.keyHelp || (c.hint && !c.freeHint) || c.second)) return;
    t.dataset.st = '';
    c.alWas = true;
    if (!t.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { t.hidden = true; return; }
    t.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: 'ease-in' }).onfinish = function () { if (t.dataset.st === '') t.hidden = true; };
  }
  function rankTab(rk, changed, step, grew) {
    const tab = $('rankTab'), card = $('card');
    card.querySelectorAll('.rank-wrap, .rank-ghost').forEach(function (g) { g.remove(); });
    rankRun = null;
    if (rankSlide) { rankSlide.cancel(); rankSlide = null; }
    if (rankBreath) { rankBreath.cancel(); rankBreath = null; }   // (the tab's only animation is its breath, below: cancelled without asking the page for all its animations, which costs a style pass on every card)
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const old = changed && !tab.hidden && tab.animate && !still ? tab.cloneNode(true) : null;
    // (the owner: a quiet stamp in the corner from the card's start: a friend (the word, both sides), or "almost friends":
    // this side's right answer makes it a friend; no other names, no bars)
    const cw = rk && current && current.word, cd = current && current.dir;
    let st = '';
    if (cw && !(data.lad.words[cw.id] && data.lad.words[cw.id].from === 'known')) {
      if (isFriend(cw.id)) st = 'fr';
      else {
        const d = stepOf(cw.id, 'd2e'), e = data.lad.items[cw.id + '|e2d'];
        if (cd === 'e2d' ? (e && e.step === 4 && d >= 5) : (d === 4 && (!e || e.step >= 5))) st = 'al';
      }
    }
    const was = tab.hidden ? '' : tab.dataset.st || '';
    tab.hidden = !st;
    tab.dataset.st = st;
    if (!st) return;
    tab.className = 'rank-tab rank-fr' + (st === 'al' ? ' rank-al' : '');
    tab.textContent = st === 'fr' ? '★ ' + T('Friend') : T('Almost friends');
    tab.title = st === 'fr' ? T('You know it in both directions') : T('Get this one right: a new friend');
    if (was === 'al' && st === 'fr' && tab.animate && !still) {   // (the owner) almost → friend: the friend's pop first (on a ride its medallion flies up to FRIENDS), then the stamp lands
      tab.className = 'rank-tab rank-fr rank-al rank-wait'; tab.textContent = T('Almost friends');
      const cur = current, at = window.KW_RIDES && window.KW_RIDES.riding && window.KW_RIDES.riding() ? 2650 : 1100;   // (the owner) 0.4 s after the friend has flown up into the bar
      clearTimeout(frStampT); frStampEnd = Date.now() + at + 900 + 2800;   // (the owner) the new stamp stays a while: 1.5 s longer than the card used to (2.8 s after it lands, was about 1.3)
      frStampT = setTimeout(function () { if (current === cur && tab.isConnected && !tab.hidden) friendStamp(tab); }, at);
    }
    return;
    tab.title = T(RANK_TIP[rk]);
    if (step != null) tab.appendChild(rankPips(step, grew, changed ? 0.85 : 0.05));
    if (!old) return;
    old.removeAttribute('id');
    old.classList.add('rank-ghost');
    // One movement with one easing: the new name glides in from the left edge and, from the moment it touches the old one,
    // pushes it out of the corner. Then it breathes once. Both are transform animations (the GPU's), their paths worked out
    // here once (sampled along the easing); the old name is cut at the card's edge by a box around it that hides what
    // leaves it (overflow), not by a clip redrawn on every frame.
    card.insertBefore(old, tab);
    const ro = old.getBoundingClientRect(), wOld = old.offsetWidth, far = Math.max(0, card.clientWidth - tab.offsetWidth), wait = 300, run = 520;   // (read together: one layout)
    const wrap = el('div', 'rank-wrap');
    wrap.setAttribute('aria-hidden', 'true');
    wrap.style.width = Math.ceil(ro.width) + 'px'; wrap.style.height = Math.ceil(ro.height) + 'px';
    card.insertBefore(wrap, tab);
    wrap.appendChild(old);
    const ease = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
    const token = rankRun = {}, N = 26, inK = [], outK = [];
    for (let i = 0; i <= N; i++) {
      const p = i / N, x = -far * (1 - ease(p)), ox = Math.max(0, x + wOld);
      inK.push({ transform: 'translate3d(' + x.toFixed(2) + 'px, 0, 0)', opacity: Math.min(1, p * 5), offset: p });
      outK.push({ transform: 'translate3d(' + ox.toFixed(2) + 'px, 0, 0)', offset: p });
    }
    // (the opacity's own corner, at a fifth of the way, as before)
    inK.splice(Math.ceil(N / 5), 0, { transform: 'translate3d(' + (-far * (1 - ease(0.2))).toFixed(2) + 'px, 0, 0)', opacity: 1, offset: 0.2 });
    inK.sort(function (a, b) { return a.offset - b.offset; });
    rankSlide = tab.animate(inK, { duration: run, delay: wait, easing: 'linear', fill: 'backwards' });
    old.animate(outK, { duration: run, delay: wait, easing: 'linear', fill: 'both' });
    const done = function () {
      if (rankRun !== token) return;
      rankRun = null; rankSlide = null;
      wrap.remove();
      rankBreath = tab.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.45, 0, .55, 1)' });
    };
    rankSlide.onfinish = done;
    setTimeout(done, wait + run + 250);   // a page that draws no frames (a hidden tab) still ends with the name in place
  }
  let rankRun = null, rankBreath = null, rankSlide = null;
  // The bars are drawn by CSS: a still screen (or reduced motion) shows the new bar simply filled, the sparks never.
  function rankPips(step, grew, delay) {
    const box = el('span', 'rank-pips'), n = Math.min(6, Math.max(0, step));
    box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 6; i++) {
      const pip = el('i', i < n ? 'on' : '');
      if (grew && step <= 6 && i === n - 1) {
        pip.className = 'on new';
        pip.style.animationDelay = delay + 's';
        for (let j = 0; j < 6; j++) {
          const a = j / 6 * Math.PI * 2, spark = el('b', 'spark');
          spark.style.cssText = '--x:' + Math.round(Math.cos(a) * 11) + 'px;--y:' + Math.round(Math.sin(a) * 7) + 'px;animation-delay:' + delay + 's';
          pip.appendChild(spark);
        }
      }
      box.appendChild(pip);
    }
    return box;
  }
  // The flag in the corner of the card: the language of what is shown on it.
  function flag(lang) { $('flag').className = 'lang-flag' + (lang ? ' ' + (lang === 'de' ? FLC : lang === 'en' ? ML : lang) : ''); rankTab(''); translit(null); }   // a new card: no name until it is given one
  // Hebrew: how the word on the card is said, in Latin letters, in a line under it. Only where
  // the answer is on the card already (a new word, the feedback): never before an answer.
  function translit(word) {
    if (!SCRIPT) return;
    let line = $('translit');
    if (!line) { line = el('div', 'translit'); line.id = 'translit'; $('prompt').insertAdjacentElement('afterend', line); }
    line.textContent = word && word.tr ? word.tr : '';
    line.hidden = !line.textContent;
  }
  // The foreign word as the notes under an answer show it: in Hebrew with its transliteration.
  // The colour of a noun's article: der blue, die pink, das teal, wherever a German noun stands.
  function gCls(word) {
    if (!word || !word.art || HE) return '';
    if (ES) return word.fem ? 'g-die' : 'g-der';
    if (EL) return /^(το|τα)$/.test(word.art) ? 'g-das' : word.fem ? 'g-die' : 'g-der';   // ο blue, η pink, το teal   // el and los blue, la and las pink (el agua is feminine: pink)
    return /^(der|die|das)$/.test(word.art) ? 'g-' + word.art : '';
  }
  // German only: the same colour on every other place a noun stands (tiles, answer line, word lists, the map)
  function nounCls(word) { return FL === 'de' ? gCls(word) : ''; }
  window.kwNounCls = nounCls;   // rounds.js and map.js colour their word lists with it
  // A tile of a sentence that is a known noun (its word without the article): its colour; one spelled the same with two genders stays plain
  let nounTok = null;
  function tokCls(text) {
    if (FL !== 'de') return '';
    if (!nounTok) {
      nounTok = {};
      WORDS.forEach(function (w) {
        const g = gCls(w), k = w.art && w.de;
        if (!g || !k || /\s/.test(k)) return;
        nounTok[k] = nounTok[k] === undefined || nounTok[k] === g ? g : '';
      });
    }
    return nounTok[text] || '';
  }
  function setSub(text, retry) {
    if (document.body.classList.contains('phone') && typeof text === 'string') text = text.replace(/press Enter on an empty box to see the answer/g, "press I don't know").replace(/,? ?(or )?press Enter\b[^.·]*/g, '');
    text = tx(text);
    delete $('sub').dataset.full;
    $('sub').textContent = text;
    $('sub').className = 'sub' + (retry ? ' retry' : '');
  }

  // Card change, as in the approved prototype: a copy of the old card lies on top of the real one and slides out to the
  // side (50 px, a small turn, fading: 300 ms, easing in); the real card, already holding the new content and the live text
  // box, slides in from the other side (46 px, a small turn the other way) with a little spring (550 ms), starting as the old
  // one is mostly gone (220 ms). It is mostly in about a quarter second later, and answers are taken from then on (cardAt).
  // A page read from the right (the Hebrew interface) slides the mirrored way: the cards go out to the right and come in
  // from the left, the way its pages turn. Transform and opacity only, so a phone keeps it smooth; nothing stays
  // see-through or moved when it ends. Typing is never blocked by it.
  let cardAt = 0;   // when the card on screen came: Enter does nothing until it is mostly in
  let slideFromX = 0;   // phone: the old card leaves from where a swipe left it
  const SLIDE_OUT = 300, SLIDE_AT = 220, SLIDE_IN = 550, SLIDE_READY = 420;
  function slideCard() {
    cardAt = performance.now();
    const card = $('card');
    delete card.dataset.slide;
    if (mode === 'idle' || !card.animate || anyDialogOpen()) return;
    document.querySelectorAll('.card-ghost').forEach(function (g) { g.remove(); });
    // a card still sliding in from the change before is put in its place first: the copy is taken where it rests
    card.getAnimations().forEach(function (an) { if (an.id === 'slide') an.cancel(); });
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out', id: 'slide' });   // still: only a quick fade
      return;
    }
    const r = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    card.querySelectorAll(':scope > .ab-ghost').forEach(function (n) { n.remove(); });   // a green wave still playing: it goes on in the copy (abGhostsLeave)
    // the copy keeps its ids, so the card's own looks (#card, #prompt …) stay on it: without them it drew smaller and plainer.
    // It is put after the card, so getElementById still finds the real card's parts first.
    ghost.querySelectorAll('.win-ring').forEach(function (n) { n.remove(); });
    // the wide Continue / Skip never shows on the copy sliding away (index.html .card-ghost #gkGo): it was pressed, or the card
    // went on by itself; its place is kept, so nothing on the copy moves
    ['gkGo', 'touchGo', 'keyEnter'].forEach(function (id) {
      const gg = ghost.querySelector('#' + id);
      if (gg) gg.style.setProperty('visibility', 'hidden', 'important');
    });
    ghost.classList.add('card-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.style.cssText = 'position:fixed;margin:0;box-sizing:border-box;pointer-events:none;z-index:3;flex:none;will-change:transform,opacity;' +
      'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;';
    card.parentNode.insertBefore(ghost, card.nextSibling);
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1, swiped = slideFromX;
    // swiped away: the finger already moved it, so it goes on from where it was left, the way it was swiped
    const sd = swiped ? (swiped < 0 ? 1 : -1) : dir;
    const from = swiped ? 'translate3d(' + swiped + 'px, 0, 0) rotate(' + (swiped / 60).toFixed(2) + 'deg)' : 'none';
    const out = ghost.animate([{ transform: from, opacity: 1 },
      { transform: 'translate3d(' + (swiped - sd * 50) + 'px, 0, 0) rotate(' + (swiped / 60 - sd * 1.5).toFixed(2) + 'deg)', opacity: 0 }],
      { duration: SLIDE_OUT, easing: 'cubic-bezier(.6, 0, .8, .4)', fill: 'forwards' });
    out.onfinish = out.oncancel = function () { ghost.remove(); };
    setTimeout(function () { ghost.remove(); }, SLIDE_OUT + 150);   // in case the animation never reports back
    if (swiped) swish(); else setTimeout(swish, 170);
    // the new card, waiting under it (unseen), slides in from the other side once the old one is mostly gone
    const rise = card.animate(
      [{ transform: 'translate3d(' + (sd * 46) + 'px, 0, 0) rotate(' + (sd * 1.5) + 'deg)', opacity: 0 },
       { transform: 'translate3d(0, 0, 0) rotate(0deg)', opacity: 1 }],
      { duration: SLIDE_IN, delay: SLIDE_AT, easing: 'cubic-bezier(.2, 1.25, .35, 1)', fill: 'backwards', id: 'slide' });
    // (the owner) the slide is the card's one entrance, an intro card's too: its word's own arrival (index.html meetArrive)
    // only where no slide brings it (data-slide while it slides)
    card.dataset.slide = '1';   // (kept until the next card change: taken off at its end, the word's arrival would start then)
    // a page that runs no animations (put aside, or a test browser) still ends with the card whole and in its place
    setTimeout(function () { if (rise.playState !== 'finished' && rise.playState !== 'idle') try { rise.finish(); } catch (e) { rise.cancel(); } }, SLIDE_AT + SLIDE_IN + 200);
  }

  // ------------------------------------------------ der, die or das?
  function artPick(a) {
    if (mode !== 'article' || !current || !current.artq) return;
    const word = current.word, ok = a === word.art, cur = current;
    // A wrong tap only takes that article away: the choice goes on between the ones that are left.
    if (!ok) {
      const b = $('artPick').querySelector('button[data-a="' + a + '"]');
      if (!b || b.disabled) return;
      b.disabled = true;
      b.className = 'ap-' + (b.dataset.c || a) + ' wrong';
      current.artMiss = (current.artMiss || 0) + 1;
      buzz(); shake($('card'));
      save();
      return;
    }
    mode = 'feedback';
    setCard(current.artMiss ? 'is-almost was-art' : 'is-correct was-art');
    $('label').textContent = T(ES ? 'el or la?' : EL ? 'ο, η or το?' : 'der, die or das?');
    $('artPick').querySelectorAll('button').forEach(function (b) {
      b.disabled = true;
      b.className = 'ap-' + (b.dataset.c || b.dataset.a) + (b.dataset.a === word.art ? ' right' : / wrong/.test(b.className) ? ' wrong' : ' off');
    });
    $('prompt').textContent = E.display(word);
    setSub(meanings(word));
    $('sub').className = 'sub gold';
    clampTwo($('sub'));   // (the owner) a long meaning: two lines and the dots
    showIcon(word);
    chime();
    say(word);
    save();
    shownNext(1500, 6000);   // on by itself once the word is said: no Continue to press
  }
  document.getElementById('artPick').addEventListener('click', function (e) {
    const b = e.target.closest ? e.target.closest('button') : null;
    e.stopPropagation();
    if (b && !b.disabled) artPick(b.dataset.a);
  });
  // ---------------------------------------------------------------- the ladder (ladder.js): every card comes from it
  // The course as the ladder sees it: the words in the order they come in (worked out once per game, ladder.js courseOrder,
  // from the level question), the sentences, the questions, the grammar gap sentences, the single pictures and the scenes.
  let courseC = null, courseKey = '';
  // ---- [path] (the owner): the course's stations (stations-<c>.js, path.js; German only for now). The player is at one
  // station (data.lad.path.at); new words come from it; the train moves on at its 6 friends and every word met (rides.js,
  // at a ride's end: KW_PATHV.advance, the map's next stop).
  const PATHD = window.KW_PATH && window.KW_STATIONS && window.KW_STATIONS[FL] ? window.KW_PATH.make(window.KW_STATIONS[FL]) : null;
  function pathOn() { return !!PATHD; }   // (every mode: a game's default mode is 'class' until its level check)
  // (a swipe-bank word: once swiped; a word the level assumes known, suspectKnown's from 'known', never shows: the owner, "for an
  // A2 player A1 is just empty")
  function pathMet(id) { const S = data.lad, b = (S.bank || {})[id], w = S.words[id]; return !!((w && w.from !== 'known') || (!w && b && b.n > 0)); }
  function pathFr(id) { const w = data.lad.words[id]; return !!w && w.from !== 'known' && L.isFriend(data.lad, id); }
  function pathS() {
    const S = data.lad;
    // a game new to the path: a new game where its level check puts it (A1: A1.2); a game with words already (the owner):
    // the first station of the level it plays (A1: A1.1, A2 and above: A2.1); both past every station already passed (6
    // friends and every word met). v 2: games placed by the first rule before this one are placed again
    const old = Object.keys(S.words).length > 5;
    if (!S.path || typeof S.path.at !== 'number' || (old && !S.path.v)) {
      const at = old ? KW_PATH.place(PATHD, /^(a2|b1|b2)$/.test(data.mode) ? 2 : 0) : KW_PATH.place(PATHD, S.level || 0);
      S.path = { at: KW_PATH.advance(PATHD, at, pathMet, pathFr), start: at, intro: S.path ? S.path.intro || 0 : 0, v: 2 };
    }
    if (S.path.rel !== S.path.at) { pathRelease(S.path.at); S.path.rel = S.path.at; }
    return S.path;
  }
  // the train's station: its words the level assumed known (suspectKnown, parked for good: never asked) become new words, so
  // the station can be done (every word met)
  function pathRelease(i) {
    const S = data.lad, st = PATHD.st[i];
    let n = 0;
    if (st) st.ids.forEach(function (id) {
      const w = S.words[id];
      if (!w || w.from !== 'known') return;
      delete S.words[id]; E.DIRS.forEach(function (d) { delete S.items[id + '|' + d]; }); if (S.park) delete S.park[id]; n++;
    });
    if (n) courseC = null;
  }
  function pathNewOk(id) { const S = data.lad, w = byId[id]; return !!w && !S.words[id] && !(S.bank || {})[id] && !data.ignored[id] && !w.custom && Array.isArray(w.en) && w.en.length > 0; }
  // the next new word on the path (ladder.js nextNewWord): the station's, then the next stations' (struggling, the tier:
  // the earlier stations' words not met first: a game that started further down the line)
  function pathNew(S) {
    if (!pathOn()) return null;
    const ids = KW_PATH.newOrder(PATHD, pathS().at, L.tierOf(S) === 'struggling', pathNewOk, 1);
    return ids.length ? byId[ids[0]] : null;
  }
  // [path] (the owner) Speed Dating's new words (ladder.js lagoonBank): half the station's (this one's and the next ones',
  // past the few Stranger Express brings next), half anywhere at the player's level or one above, at random: exploration;
  // in turn. A word met there counts at its own station.
  function pathBank(S) {
    if (!pathOn()) return null;
    const free = function (id) { const w = byId[id]; return !!w && !S.words[id] && !data.ignored[id] && !w.custom && !w.fn; };
    const here = KW_PATH.newOrder(PATHD, pathS().at, false, free, 80).slice(S.p.lagoonBankSkip || 0);
    const li = Math.max(0, LVS.indexOf(data.mode)), lv = {};
    LVS.slice(li, li + 2).forEach(function (m) { lv[m.toUpperCase()] = true; });
    const away = {}; here.forEach(function (id) { away[id] = 1; });
    const wide = WORDS.filter(function (w) { return lv[w.lvl || 'A1'] && free(w.id) && !away[w.id]; }).map(function (w) { return [Math.random(), w.id]; })
      .sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    const out = [];
    for (let i = 0; i < Math.max(here.length, wide.length); i++) { if (i < here.length) out.push(here[i]); if (i < wide.length) out.push(wide[i]); }
    return out;
  }
  // [path] for the tickets, the map and the scenes (rides.js, pathmap.js)
  window.KW_PATHV = {
    on: pathOn,
    view: function () {
      if (!pathOn()) return null;
      const p = pathS();
      return { at: p.at, start: p.start, lines: PATHD.lines, st: PATHD.st.map(function (s) { return { name: s.name, sub: s.sub, line: s.line, n: s.ids.length }; }) };
    },
    prog: function (i) { return KW_PATH.prog(PATHD, i, pathMet, pathFr); },
    words: function (i) {   // a station's words: { t, s: 'f' friend | 'm' met | 'n' not yet }
      const s = PATHD && PATHD.st[i];
      return s ? s.ids.filter(function (id) { return byId[id]; }).map(function (id) { return { t: E.display(byId[id]), s: pathFr(id) ? 'f' : pathMet(id) ? 'm' : 'n' }; }) : [];
    },
    advance: function () {   // at a ride's end: { from, to } when the train moved on, else null
      if (!pathOn()) return null;
      const p = pathS(), from = p.at, to = KW_PATH.advance(PATHD, from, pathMet, pathFr);
      if (to === from) return null;
      p.at = to; save();
      return { from: from, to: to };
    },
    // (the owner) a station tapped on the map, "Ride here": the train goes there (any station not passed yet), new words from
    // there on. Its words the level assumed known become new words again (the player chose to practise them)
    go: function (i) {
      if (!pathOn() || !PATHD.st[i]) return null;
      const p = pathS(), from = p.at, S = data.lad;
      if (i === from || KW_PATH.passed(PATHD, i, pathMet, pathFr)) return null;
      pathRelease(i); p.at = i; p.rel = i; courseC = null; save();
      return { from: from, to: i };
    },
    passed: function (i) { return !!pathOn() && KW_PATH.passed(PATHD, i, pathMet, pathFr); },
    introDue: function () { return pathOn() && !pathS().intro; },
    introDone: function () { if (pathOn()) { pathS().intro = 1; save(); } },
    stationOf: function (id) { if (!pathOn()) return null; const i = PATHD.of[id]; return i === undefined ? null : PATHD.st[i]; }
  };
  var storyReady = false;   // [story] the stories' part of this file is set up (app.js [story], below): story first, its lines
  function courseOrderNow() {
    const S = data.lad;
    if (!Array.isArray(S.order) || !S.order.length) {
      S.order = L.courseOrder(WORDS.filter(function (w) { return !w.custom; }), {
        level: S.level || 0, difficulty: function (w) { return typeof w.diff === 'number' ? w.diff : E.difficulty(w); }, lookalike: E.lookalike });
      // the words that were new to the player in the level check (intro.js) come first: the first circle starts with them
      const first = (data.start && data.start.newIds || []).filter(function (id) { return S.order.indexOf(id) >= 0; });
      if (first.length) S.order = first.concat(S.order.filter(function (id) { return first.indexOf(id) < 0; }));
      delete S.storyTo; S.storyN = 0;   // [story] a new order (the level chosen): its story first chosen again
    }
    storyFront(S);   // [story] the words of the story the new words lead to come next (after the level check's new words)
    return S.order;
  }
  function course() {
    const only = modeOnly(), show = (data.lad.ride && data.lad.ride.show) || [], k = [data.lad.deckN || 0, show.join(','), data.mode, Object.keys(data.ignored).length, data.custom.length, voiceOn() ? 1 : 0, sentHear() ? 1 : 0, (data.sent.flagged || []).length, Object.keys(picFailed).length, storyReady ? data.lad.storyTo || '' : ''].join('|');
    if (courseC && courseKey === k && courseC._w === WORDS) return courseC;
    const seen = {}, words = [];
    // a word met (of any level: Stranger Express's deck brings words of the levels next to the player's) stays in the
    // course, and so do the train's strangers still to come
    const met = LEVELS && data.mode !== 'class' ? data.lad.words : {}, aboard = {};
    show.forEach(function (id) { aboard[id] = true; });
    const add = function (id) { const w = byId[id]; if (!w || seen[id] || data.ignored[id] || !(only[id] || met[id] || aboard[id])) return; seen[id] = true; words.push(w); };
    courseOrderNow().forEach(add);
    WORDS.forEach(function (w) { if (w.custom) add(w.id); });   // pasted words first of their own kind: at the end, in the order pasted
    WORDS.forEach(function (w) { add(w.id); });
    const flagged = {};
    (data.sent.flagged || []).forEach(function (x) { flagged[x] = true; });
    const known = function (ids) { return ids.filter(function (id) { return !data.ignored[id]; }); };
    // sentences: the courses features.js gives them (German, Hebrew, both English courses: course.js SENTENCES); not in voice mode
    const sentences = [];
    if (has('sentences') && !voiceOn()) SENTENCES.forEach(function (t) {
      if (flagged[t[0]] || !t[2].every(function (id) { return byId[id]; })) return;
      sentences.push({ key: t[0], ids: known(t[2]), long: sentLong(t), hear: !HEN || t[2].filter(function (id) { return HEN.right(byId[id], t[0]); }).length >= 2 });   // [en-hear] English: 2 words heard in it
    });
    // [story] the lines of the story the new words lead to, as sentences to put in order (their meaning shown): the player
    // meets its lines before the story (ladder.js roundOf: they come first; s.top: put in order only; never a hearing card)
    if (has('sentences') && !voiceOn()) storyLines().forEach(function (x) { if (!flagged[x.key]) sentences.push(x); });
    // [he-sent] the Hebrew course's sentences (he-sentences.js) come through SENTENCES above: sentence rounds and hearing cards alike
    // the beginner's sentences heard again: those of a step done (by ear only)
    if (sentHear() && !voiceOn()) STARTER.concat(WARM).forEach(function (x) {
      if (!x.listen || !x.sents || !data.groupDone['words:' + x.id]) return;
      x.sents.forEach(function (t, i) { sentences.push({ key: 'ss:' + x.id + ':' + i, ids: [], heard: true }); });
    });
    const questions = !QAX || !has('questions') || voiceOn() ? [] : QAX.PAIRS.filter(function (p) { return !flagged[p.key] && p.aids.every(function (id) { return byId[id]; }); })
      .map(function (p) { return { key: p.key, lvl: p.lvl || 1, qids: known(p.qids || []), aids: known(p.aids), long: qaLong(p) }; });
    const grammar = [];
    if (has('grammar') && !voiceOn()) GRAMMAR.forEach(function (g, i) { const it = gramItem(i); if (it && it.ids && it.ids.every(function (id) { return byId[id]; })) grammar.push({ key: 'g' + i, i: i, ids: known(it.ids) }); });
    const singles = {}, tags = singleTags();
    Object.keys(tags).forEach(function (id) { if (byId[id] && !picFailed['s/' + tags[id].f]) singles[id] = tags[id].f; });
    const scenes = [], pt = picTags();   // each picture with the words of the course it shows
    PICS.forEach(function (p) {
      if (picFailed[p.f]) return;
      const ids = [];
      p.tags.forEach(function (t) { (pt[t] || []).forEach(function (id) { if (byId[id] && !data.ignored[id] && ids.indexOf(id) < 0) ids.push(id); }); });
      if (ids.length >= 2) scenes.push({ f: p.f, ids: ids });
    });
    const lagoon = {};
    const checkKnown = startKnown();   // a word the level check said is known: never in the lagoon (nor the swipe bank: course.known)
    if (LZ) words.forEach(function (w) { if (!w.fn && !checkKnown[w.id] && lazyPicFor(w.id)) lagoon[w.id] = true; });
    const front = {};   // [story] the words of the story the new words lead to (never in the swipe bank; their sentences first)
    storyFrontIds().forEach(function (id) { front[id] = true; });
    // (the owner) Bond Lane's easy word: a new word most like its meaning (Taxi, Hotel), else one of the language's first and shortest
    // how easy a word is (lower: easier): like its meaning (Taxi, Hotel), else by its difficulty and length; a first word
    const easeOf = function (w) {
      const de = String(w.de || '').toLowerCase();
      let near = 1;
      (w.en || []).forEach(function (m) { const en = E.normEn(m).replace(/^to /, ''); if (en) near = Math.min(near, E.alignCost(de, en) / Math.max(de.length, en.length)); });
      return (near <= 0.34 ? near : 1 + E.difficulty(w) * 0.2 + de.length * 0.02) + (w.lvl && w.lvl !== 'A1' ? 0.5 : 0);
    };
    const pathAll = pathOn() ? PATHD.st.reduce(function (a, s) { return a.concat(s.ids); }, []).map(function (id) { return byId[id]; }).filter(Boolean) : null;
    const easy = function (S) {
      const bank = S.bank || {}, at = pathAll ? pathS().at : 0;
      let best = null, bs = Infinity;
      (pathAll || words).forEach(function (w) {
        if (S.words[w.id] || bank[w.id] || checkKnown[w.id] || w.fn || w.custom || data.ignored[w.id] || /\s/.test(String(w.de).trim())) return;
        // [path] (the owner): the station's words first, then the earlier stations' (nearest first), then the next ones'
        const sc = ease(w.id) + (lazyPicFor(w.id) ? 0 : 0.3) + (pathAll ? KW_PATH.rank(PATHD, at, w.id) * 100 : 0);
        if (sc < bs) { bs = sc; best = w; }
      });
      return best;
    };
    const easeMemo = {};   // (the owner) Bond Lane's easy half of the focus set: any word's ease (ladder.js, course.ease)
    const ease = function (id) { if (!(id in easeMemo)) { const w = byId[id]; easeMemo[id] = w ? easeOf(w) : Infinity; } return easeMemo[id]; };
    const pathHere = function (id) { return KW_PATH.here(PATHD, pathS().at, id); }, pathRank = function (id) { return KW_PATH.rank(PATHD, pathS().at, id); };
    courseC = { _w: WORDS, easy: easy, ease: ease, front: front, pathNew: pathAll ? pathNew : null, pathBank: pathAll ? pathBank : null, pathHere: pathAll ? pathHere : null, pathRank: pathAll ? pathRank : null, words: words, sentences: sentences, questions: questions, grammar: grammar, singles: singles, scenes: scenes, lagoon: lagoon, known: checkKnown, suspect: susCan, shop: pierCan, story: storyCan, hear: has('hearing') };   // [story] storyCan: a story can be shown now   // [suspect] susCan: a case can be made now
    courseKey = k;
    return courseC;
  }
  // { at: the player's level, words: each level's words in the order they come in } (null: class mode, one level): Stranger
  // Express's deck (deckWords)
  function lvLists() {
    if (!LEVELS || data.mode === 'class' || LVS.indexOf(data.mode) < 0) return null;
    const out = LVS.map(function () { return []; });
    courseOrderNow().forEach(function (id) { const w = byId[id]; if (w && !w.custom && !data.ignored[id]) out[LVS.indexOf(lvOf(w))].push(w); });
    return { at: LVS.indexOf(data.mode), words: out };
  }
  // Stranger Express's swipe deck (rides.js go, before a train; intro.js KW_DECK, its rule LOGIC.deckStep): the words not met
  // yet of each level, by difficulty (1 easy, close to English … 3 hard), in the order the game brings them. A course with
  // no levels, or class mode: one level, its own words. { words: [lv][d], base, lo, hi }
  function deckWords() {
    const S = data.lad, bank = S.bank || {}, L0 = pathOn() ? null : lvLists();
    const lists = pathOn() ? [KW_PATH.newOrder(PATHD, pathS().at, L.tierOf(S) === 'struggling', pathNewOk, 40).map(function (id) { return byId[id]; })] : L0 ? L0.words : [course().words];
    const ok = function (w) {
      return !!w && !S.words[w.id] && !bank[w.id] && !data.ignored[w.id] && !w.fn && !w.custom && Array.isArray(w.en) && w.en.length > 0 &&
        Array.from(E.display(w)).length <= 22;
    };
    const dOf = function (w) { const d = typeof w.diff === 'number' ? w.diff : E.difficulty(w); return Math.max(1, Math.min(3, Math.round(d) || 1)); };
    const words = pathOn() ? [(function () { const P = lists[0].filter(ok); return [[], P, P, P]; })()]   // [path] one list, in the path's order (the station's words first), whatever the difficulty
      : lists.map(function (list) { const by = [[], [], [], []]; list.forEach(function (w) { if (ok(w)) by[dOf(w)].push(w); }); return by; });
    return { words: words, base: L0 ? L0.at : 0, lo: 0, hi: words.length - 1 };
  }
  // the deck, then done(): its 4 strangers on the train (ladder.js deckJoin), its words known in play; where it ended, kept
  // for the next train's deck (data.lad.deck: it starts there)
  // The first Stranger Express (the owner): the words swiped "new to me" in the level check (data.start.newIds) are its
  // strangers; the rest are new words of the player's level, picked by themselves: no deck on the first ride (the owner).
  function deckRun(done) {
    const S = data.lad, D = window.KW_DECK;
    if (!D || !S.ride || S.ride.kind !== 'stranger' || voiceOn()) { done(); return; }
    const N = S.ride.show0 || 4, st = S.ride.first && data.start;
    const pre = st ? L.deckPre(S, (st.newIds || []).filter(function (id) { return byId[id] && !data.ignored[id]; }), N) : [];
    const join = function (seq) {
      // the deck's words in the course first (a word of the level next to the player's is in it once met, or aboard)
      S.ride.show = pre.concat(seq.map(function (x) { return x.id; }));
      S.deckN = (S.deckN || 0) + 1;
      L.deckJoin(S, course(), seq, pre);
      S.deckN++;
    };
    if (st && pre.length >= N) { join([]); save(); renderStats(); done(); return; }   // all of them from the level check: no deck
    const asked = {};
    if (st) pre.concat(st.knownIds || [], st.newIds || []).forEach(function (id) { asked[id] = 1; });
    const dw = deckWords();
    // (the owner) the first ride never asks for swipes again right after the level check's: the strangers it did not bring
    // are new words of the player's level, the easiest first (the deck's own pick, LOGIC.deckNext), none it asked
    const SL = window.KW_START_LOGIC;
    if (st && SL) {
      const fill = [], used = Object.assign({}, asked), s0 = SL.deckBegin(dw.base, dw.lo, dw.hi, null, N - pre.length);
      while (pre.length + fill.length < N) { const nx = SL.deckNext(dw.words, s0, used); if (!nx) break; used[nx.w.id] = 1; fill.push({ id: nx.w.id, know: false }); }
      join(fill); save(); renderStats(); done(); return;
    }
    D.run({ words: dw.words, base: dw.base, lo: dw.lo, hi: dw.hi, at: S.deck || null, need: st ? N - pre.length : 0, used: asked, done: function (res) {
      if (res.at) S.deck = res.at;
      if (res.seq && res.seq.length || pre.length) join(res.seq || []);
      save();
      renderStats();
      done();
    } });
  }
  window.kwCourse = course;   // for tests
  // The card on screen as the ladder gave it, answered once (ladAnswer) by what came of it:
  // right at the first try and unhelped 'right'; a hint, a lit key, the keyboard's fade or right on the second try 'almost';
  // "I don't know" (an empty answer) 'skip'; anything else 'wrong'.
  let ladCard = null;
  function ladAnswer(result) {
    const c = ladCard;
    if (!c) return;
    ladCard = null;
    cardKeep(null);   // answered: a reopened page shows the next one
    runFresh = result === 'right';
    if (runFresh) rightRun++; else if (result === 'wrong' || result === 'skip') rightRun = 0;
    L.answer(data.lad, c, result);
    data.lad.t = Date.now();
    if (data.group && c.id && (c.type === 'word' || c.type === 'picture') && (result === 'right' || result === 'almost')) { (data.group.ok || (data.group.ok = {}))[c.id] = 1; if (!gbHit) groupHitMark(c.id); }   // a word answered right in the round: its sentences may come (its ring sparks)
    debugLog('Ladder · ' + (c.type === 'word' ? c.dir + ' ' + c.form : c.type) + ' · ' + result, [c.key || c.id || c.f || '']);
  }
  window.kwLadCard = function () { return ladCard ? JSON.stringify(ladCard) : null; };   // for tests
  window.kwNext = function () { next(); };   // for tests
  window.kwEnter = function () { if (!anyDialogOpen()) enterAction(); };   // for tests: Enter on a keyboard (a phone has no such key: its cards go on by themselves)
  window.kwFreePlay = function () { data.group = null; data.lad.group = null; };   // for tests: past the warm-up, the free game
  window.kwLad = function () { return data.lad; };   // for tests: the ladder's state
  window.kwCourseNow = function () { return course(); };   // for tests: the ladder's course (words, sentences, questions...)
  window.kwOpenPart = function (id) { openPart(id); };   // for tests: a tense part's forms onto the ladder
  window.kwRoundNow = function (kind) {   // for tests: the S slot now (its kind's turn if one is named, else the next in turn)
    const S = data.lad, ks = S.p.roundKinds;
    if (kind) S.roundTurn = ks[(ks.indexOf(kind) + ks.length - 1) % ks.length];
    S.beat = ['S']; S.at = 0; S.queue = []; S.tenseAt = S.n; data.group = null;   // (no tense part in between)
    next();
    return S.roundTurn;
  };
  window.kwTenseCard = function (v, p) {   // for tests: a verb's part brought now (its warm-up first; the first verb with tenses if none is named)
    v = v || Object.keys(VERBS).filter(function (id) { return byId[id] && verbForms(id); })[0];
    if (!v) return null;
    L.meet(data.lad, [{ id: v }], 'test');
    data.group = null;
    const id = v + '#' + (p || 0);
    if (!tenseWarm(id)) next();
    return id;
  };
  // A word on the ladder
  function met(id) { return !!data.lad.words[id]; }
  function stepOf(id, dir) { const it = data.lad.items[id + '|' + dir]; return it ? it.step : 0; }
  function isFriend(id) { return L.isFriend(data.lad, id); }   // its meaning known and the word written in full once (ladder.js)
  function isMastered(id) { return met(id) && L.wordStep(data.lad, id) >= 6; }
  // The name of one side, by its step: a stranger below 4, familiar at 4, a friend at 5, a close friend at 6
  // (a word the level assumes known, from 'known': no friend on its card until it was answered, ladder.js answer)
  function sideRank(id, dir) { const s = data.lad.words[id] && data.lad.words[id].from === 'known' ? Math.min(4, stepOf(id, dir)) : stepOf(id, dir); return s >= 6 ? 'close' : s >= 5 ? 'friend' : s >= 4 ? 'familiar' : 'stranger'; }
  function metIds() { return Object.keys(data.lad.words).filter(function (id) { return byId[id]; }); }
  // A player who finds it hard just now (the ladder's tier), or a word still low on its ladder: the keyboard helps sooner
  function friendStep() { return !!(current && current.word && current.dir && stepOf(current.word.id, current.dir) >= 4); }   // the side's step to a friend (and on): typed on the free keys
  function hardNow() { return !friendStep() && (data.lad.tier === 'struggling' || !!(current && current.word && current.dir && stepOf(current.word.id, current.dir) < 4)); }   // (the owner: the friend step starts on the free keys, whoever plays)

  // The card on the screen, kept for this visit (sessionStorage): a page the phone dropped in the background and reloads,
  // or one reopened for a new version, shows the same card again, not another one. Kept while unanswered; an answer, or
  // any other card, and it is let go. Only the ladder's plain cards (a word, a new word, a picture); and only if no card
  // was served since (the ladder's card count, S.n, the same).
  const CARD_KEY = 'keyword.card.' + STORE, CARD_KINDS = { word: 1, intro: 1, picture: 1 };
  let cardChecked = false, cardSaved = null;
  try { cardSaved = JSON.parse(sessionStorage.getItem(CARD_KEY)); } catch (e) { cardSaved = null; }   // (read before the first card lets it go)
  function cardKeep(c) {
    try {
      if (c && CARD_KINDS[c.type]) sessionStorage.setItem(CARD_KEY, JSON.stringify({ c: c, n: data.lad.n }));
      else sessionStorage.removeItem(CARD_KEY);
    } catch (e) { /* storage unavailable */ }
  }
  function cardBack() {   // once, on the page's first card
    if (cardChecked) return null;
    cardChecked = true;
    const k = cardSaved;
    cardSaved = null;
    return k && k.c && CARD_KINDS[k.c.type] && k.n === data.lad.n && (!k.c.id || byId[k.c.id]) ? k.c : null;
  }
  // A newer version found when the game is come back to (index.html): the page reopens at the next card, not mid-screen
  let newVersion = '';
  window.KW_NEW_VERSION = function (url) { if (performance.now() < 8000) return false; newVersion = url; return true; };   // (a page just opened: at once)
  function next() {
    if (picHeld(next)) return;   // the word's picture under the keys: its full 2 s first
    const was = current;   // the card being left
    sayAway();   // the say-it-out-loud panel goes with its card
    abGhostsLeave();   // the green lines of a right answer go with their card (a wave still playing goes on in its copy, sliding away)
    runFresh = false;   // a run is told on the card it was made on only
    if (mode === 'bonus') mode = 'idle';
    $('prompt').onclick = null;   // a heard sentence's replay goes with its card
    $('artPick').hidden = true;
    $('groupCard').hidden = true;
    $('verbSort').hidden = true;
    $('picCard').hidden = true;
    $('timePick').hidden = true;
    document.body.classList.remove('sorting');
    endHold();
    if (voiceOn()) { stopVoice(); heardLine(''); }
    vs.skip = false;
    keepCard();
    closePreview();
    if (ladCard && ladCard.type === 'warm') { if (ladCard.time) timeWarmed(false); else L.rest(data.lad, ladCard.id); ladCard = null; }   // a tense warm-up left: the verb rests a while (Time Traveller's board: its station missed, the ride goes on)
    if (ladCard && ladCard.type !== 'lagoon' && ladCard.type !== 'shop') ladAnswer('skip');   // a card left unanswered (Esc, a skip): "I don't know"
    ladCard = null;
    cardKeep(null);
    if (newVersion && !anyDialogOpen() && !document.querySelector('.kwg, .fp, .kr-ov, .kr-arrive, .kr-pop, .kw-intro-full, .kw-level')) {   // a newer version found on the return: now, between two cards
      saveNow();
      location.replace(newVersion);
      return;
    }
    document.body.classList.remove('kw-blank');   // (a ride's screen blanks it again below, if one comes)
    if (window.KW_RIDES && window.KW_RIDES.pre()) { renderStats(); return; }   // [rides] a ride's screen, or the welcome back (rides.js)
    if (noteCard()) { renderStats(); return; }   // a note first (a round done, a group done, a step to start): the next card waits
    // [rides] a ride owns its cards: a group round only on a group ride (Blend-in, the warm-up), never the first words' steps
    // (a new game's first words come as Stranger Express's showcase), never a game's card in another ride (ladShow)
    const rideK = rideKind();
    if (rideK && data.group && ['circle', 'shuttle'].indexOf(rideK) < 0) { data.group = null; data.lad.group = null; }
    if (data.group && groupStep()) { renderStats(); return; }
    if (window.KW_RIDES && window.KW_RIDES.gate()) { renderStats(); return; }   // [rides] no ride: the picker; a ride's end: its destination; a game ride: its game
    if (notice) { flash = notice; notice = ''; }
    if (data.sent.summary) { flash = data.sent.summary; data.sent.summary = ''; }
    if (data.gram.summary) { flash = data.gram.summary; data.gram.summary = ''; }
    if (rideK === 'time' && timeStation()) { renderStats(); return; }   // [rides] Time Traveller: its one matching board, then its deck of tense cards
    const back = cardBack();   // the page reopened (a phone that dropped it, a new version): the card it showed, again
    if (back && ladShow(back, was)) { cardKeep(back); renderStats(); return; }
    for (let tries = 0; tries < 24; tries++) {
      const c = L.next(data.lad, course());
      save();
      if (ladShow(c, was)) { cardKeep(c); renderStats(); return; }
      // a group round's card that cannot be shown (no picture, no form for it): let go for the round, never a dead end
      const lg = data.lad.group;
      if (lg && c && c.key) { lg.asks = lg.asks || {}; lg.asks[c.key] = 99; }
      if (tries === 15 && lg) data.lad.group = null;   // still nothing: the round ends (what was learned stays)
    }
    idle();
  }
  function idle() {
    ladCard = null;
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    mode = 'idle';
    flag('');
    $('label').textContent = '';
    $('prompt').textContent = T('No words to practice');
    setSub('');
    $('answerArea').hidden = true;
    setPhase('off');
    renderStats();
  }
  // One card of the ladder on screen. false: it cannot be shown (no picture, no sound, ...): the ladder gives another.
  // [rides] the ride going now ('' none): what it may show is its own business
  function rideKind() { return window.KW_RIDES && window.KW_RIDES.on() && window.KW_RIDES.riding ? window.KW_RIDES.riding() : ''; }
  const GAME_CARD = { lagoon: 1, swipe: 1, shop: 1, pier: 1, suspect: 1, story: 1, scene: 1 };
  function ladShow(c, was) {
    if (c && GAME_CARD[c.type] && rideKind()) { ladCard = null; return false; }   // [rides] by design: no game, swipe or story card inside a ride (its own ride opens it)
    const fresh = function () { slideCard(); setCard(''); $('feedback').hidden = true; };
    const word = c.id ? byId[c.id] : null;
    ladCard = c;
    data.lad.t = Date.now();
    if (c.type === 'none') { ladCard = null; idle(); return true; }
    if (c.type === 'intro' && word) { fresh(); showIntro(word); return true; }
    if (c.type === 'word' && word) {
      const voice = voiceOn(), f = c.form;
      if (f === 'picture' && !voice) { const pic = singleFor(c.id); if (pic) { pic.ladWord = true; showPic(pic); return true; } }
      fresh();
      if (f === 'tiles' && !voice && tilesOk(word)) { showLetters(word); return true; }
      const canHear = !data.muted && (!!AUDIO[word.id] || !!currentVoice() || navigator.onLine !== false);
      const half = !voice && /^(halfStart|halfEnd|picture|tiles)$/.test(f) ? (f === 'halfEnd' ? 'end' : 'start') : '';
      showQuestion(word, c.dir, f === 'listen' && canHear && !voice, false, half);
      return true;
    }
    if (c.type === 'twhen' || c.type === 'tpick') { fresh(); if (showTimeCard(c)) return true; ladCard = null; return false; }   // [rides] Time Traveller's tense cards
    if (c.type === 'tintro') { fresh(); if (showTimeIntro(c)) return true; ladAnswer('met'); return false; }   // [rides] its intro cards (one that cannot be shown: met all the same, its station passed)
    if (c.type === 'tense') {
      const form = tenseCardOf(c.id);
      if (form) { fresh(); if (form.sort) showSort(form.sort, form.step); else { lineMet(null, [form.show || form.de]); showGrammar(form); } return true; }   // [met] the words of its line met, as a story's
      ladCard = null;
      L.rest(data.lad, c.id);
      return false;
    }
    if (c.type === 'sentence' || c.type === 'question' || c.type === 'grammar') {
      const item = roundItem(c);
      if (!item) { ladCard = null; return false; }
      if (c.type !== 'grammar') {   // [met] all the words on it are met (not only its listed ids: ich, ist, du ...)
        const qp = item.qa ? qaPair(item.qa) : null, sg = item.heard ? groupById[item.heard].sents[+item.i] : null;
        lineMet(c.ids, qp ? [qp.q, qp.a] : [item.t ? item.t[0] : sg ? sg[0] : SENTENCES[item.i] && SENTENCES[item.i][0]]);
      }
      const s = c.type === 'grammar' ? data.gram : data.sent;
      if (c.slot === 'S' || !s.total) { s.at = 0; s.right = 0; s.total = 1 + data.lad.queue.filter(function (x) { return x.type === c.type; }).length; }   // a round's first card
      s.at++;
      s.queue = [item];
      fresh();
      if (c.type === 'grammar') showGrammar(gramItem(item)); else if (item.heard) showListen(item.heard, item.i, true); else showSentence(item);
      return true;
    }
    if (c.type === 'suspect') {   // [suspect] the case made when the ladder asked; its words are booked one by one (suspectResults)
      ladCard = null;
      const cs = susNext || suspectCase();
      susNext = null;
      return cs ? suspectGo(cs) : false;
    }
    if (c.type === 'story') {   // [story] the story picked when the ladder asked; its words are booked as it goes
      ladCard = null;
      const st = storyNext || storyPick();
      storyNext = null;
      return st ? storyGo(st) : false;
    }
    if (c.type === 'picture' || c.type === 'scene') {
      const pic = c.type === 'picture' ? singleFor(c.id) : sceneFor(c);
      if (!pic) { ladCard = null; return false; }
      showPic(pic);
      return true;
    }
    if (c.type === 'hear') {   // a recorded sentence: its words picked by ear (hearFor), in the scene's layout
      const set = hearFor(c);
      if (!set) { ladCard = null; return false; }
      showPic(set);
      return true;
    }
    if (c.type === 'choice') {   // the day's new words used up: strengthen (no more today) or explore (more, the explore beat first)
      fresh();
      showNoteCard({ label: T('New words'), title: T('{n} new words today!', { n: c.n }), sub: T('How do you feel?'),
        again: T('Strengthen my words'), button: T('Explore new words'),
        onAgain: function () { ladAnswer('strengthen'); }, onGo: function () { ladAnswer('explore'); } });
      return true;
    }
    if (c.type === 'shop' || c.type === 'pier') {   // [shop] Market Pier between beats (ladder.js breakCard): its intro card, then the game
      if (!pierNext) { ladCard = null; return false; }   // (its stall stocked from the player's own words when the ladder asked: pierCan)
      fresh();
      showPierCard();
      return true;
    }
    if (c.type === 'lagoon') {
      if (!lagoonOk()) { ladCard = null; return false; }
      fresh();
      swipeStraight();   // (the owner) no card before it: straight into the swipes, the game shows the first swipe itself
      return true;
    }
    ladCard = null;
    return false;
  }
  // A round's card (a sentence, a question, a grammar gap sentence) as its screen wants it. Its form comes from the ladder.
  const SENT_KIND = { orderHeard: { kind: 'order', ear: true }, orderSeen: { kind: 'order', ear: false }, read: { kind: 'read' }, listen: { kind: 'listen' }, write: { kind: 'write' } };
  function roundItem(c) {
    if (c.type === 'grammar') { const i = +String(c.key).slice(1); return gramItem(i) ? i : null; }
    if (c.type === 'question') return qaPair(c.key) ? { qa: c.key, kind: c.form } : null;
    if (/^st:/.test(c.key)) { const t = storyLineOf(c.key); return t && !sentLong(t) ? { t: t, kind: 'order', ear: c.form === 'orderHeard' && sentHear() } : null; }   // [story] a story's line: put in order
    if (/^ss:/.test(c.key)) { const p = c.key.split(':'); return groupById[p[1]] && groupById[p[1]].sents && groupById[p[1]].sents[+p[2]] ? { heard: p[1], i: p[2] } : null; }
    const t = sentByDe(c.key), i = SENTENCES.indexOf(t);
    if (i < 0) return null;
    let f = SENT_KIND[c.form] || SENT_KIND.read;
    if (f.ear && !sentHear()) f = SENT_KIND.orderSeen;
    if (f.kind === 'listen' && !sentHear()) f = SENT_KIND.read;
    if (f.kind === 'order' && sentLong(t)) f = SENT_KIND.read;
    return f.kind === 'order' ? { i: i, kind: 'order', ear: !!f.ear } : { i: i, kind: f.kind };
  }
  // The round's card answered: the ladder hears it; the last card of a round ends it (its summary)
  function roundAnswered(result) {
    ladAnswer(result);
    return !data.lad.queue.some(function (x) { return x.type === 'sentence' || x.type === 'question' || x.type === 'grammar'; });
  }

  // The one place a card's answer side is decided: german (the foreign word is typed: English → German, a copy of it) or
  // not (its meaning). lang: the box's language; rtl: written from the right (null: the course has no such choice);
  // ownKeys: the phone's keys of a non-Latin language (null: one keyboard only). The lines (abWants) keep only answers in
  // the box's own script, so what is shown, what is wanted and the keys typed with cannot disagree.
  function answerSide(german) {
    const lang = german ? FLC : ML;
    return { lang: lang, rtl: HE ? !!german : MHE ? !german : null, ownKeys: HE || SCRIPT ? !!german : MHE ? !german : null, script: nonLatinLang(lang) };
  }
  window.kwAnswerSide = function (dir) { return answerSide(dir === 'e2d'); };   // for tests
  function nonLatinLang(lang) { return /^(he|el|ru)$/.test(lang); }
  function nonLatinText(t) { return /[Ͱ-Ͽἀ-῿Ѐ-ӿ֐-׿]/.test(String(t || '')); }
  // An answer the box can take as its lines: written in the box's own script (an English box: no Hebrew word; a Hebrew one: no Latin spelling)
  function inBoxScript(t) { return nonLatinText(t) === nonLatinLang($('answer').lang); }
  function showAnswerBox(german, placeholder) {
    if (voiceOn()) { $('answerArea').hidden = true; $('answer').value = ''; return; }
    $('answerArea').hidden = false;
    setTimeout(function () { const kb = $('gkb'); if (kb && !kbCovered(kb)) kbUnfold(); }, 120);   // the keys rise back once the box's lines are in
    abGhostsMakeRoom();   // the last answer's green lines: a wave still playing ends first, this box comes in under it
    ab.cur = null;   // a new box (a copy box after a miss too): its lines and letters stand at once, nothing pops or grows in from the last box's
    $('feedback').style.marginTop = '';   // (the box itself is back in its place: boxShown's room under the lines not needed)
    if (current) { current.abKept = current.abFill = current.abBad = current.abAutoVal = current.abT = current.abDone = current.abCapK = undefined; current.abVal = ''; if (mode === 'story') current.hint = current.askedHint = false; }   // a new box: nothing kept from the last one (a story's next typed answer: its own hint)
    // a word card: the box in the middle of the card, under the word (not pressed down on the keyboard)
    $('card').classList.toggle('ab-mid', typing());   // every typed card (a story's too): the box in the middle, under the prompt
    const input = $('answer'), side = answerSide(german);
    // The box's language first, and nothing of the last box left in it: everything painted from here on (the lines, the
    // lit keys, the colours) reads the language from the box, so it is never the last card's (a Hebrew copy box before a
    // heard card left its Hebrew word as the heard card's lines, on the English keys)
    input.lang = side.lang;
    input.value = '';
    if (side.rtl !== null) {   // a Hebrew answer is written from the right
      input.dir = side.rtl ? 'rtl' : 'ltr';
      $('typeMarks').dir = input.dir;
      $('hintPrefix').classList.toggle('rtl', side.rtl);
    }
    if (side.ownKeys !== null) kbLayout(side.ownKeys);   // the phone shows the keys of the language typed (Hebrew, Greek, Russian)
    setPrefix('');
    $('umlauts').hidden = (ML === 'de' ? german : !german) || HE || MHE || (ONE && COARSE);   // the umlauts: for the German side
    $('copyMsg').textContent = '';
    input.placeholder = tx(document.body.classList.contains('phone') ? placeholder.replace(/ · or Enter to [a-z ]+$/, '').replace(/ to practice, or press Enter$/, '').replace(/\bEnter\b/g, T('Skip')) : placeholder);   // (never Continue: the phone has none)
    $('boxFlag').className = 'box-flag ' + (german ? (HE ? 'he rtl' : FLC) : ML + (MHE ? ' rtl' : ''));
    $('abLines').querySelectorAll('.ab-flag').forEach(function (f) { f.className = $('boxFlag').className.replace(/\bbox-flag\b/, 'box-flag ab-flag') + (f.classList.contains('ab-draw') ? ' ab-draw' : ''); });   // (the lines were drawn first: their flag takes the language now)
    $('gkb').classList.toggle('en-typing', ML !== 'en' ? german : !german);
    kbTint(side.lang);   // the umlaut and article keys fade while English is typed
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    paintMarks();
    goSync();   // the box is ready: the bulb's wait starts now
  }

  // First look at a new word, in two steps on the same purple card. First a
  // guess at the meaning with the translation hidden; then the translation,
  // where typing the German word is optional practice and Enter moves on.
  function showIntro(word) {
    if (meetOn()) { meetIntro(word); return; }
    mode = 'intro';
    current = { word: word, dir: null, stage: 'guess' };
    setCard('is-new');
    flag('de');
    $('label').textContent = word.fn ? T('New function word') : T('New word · ') + stationTag(word);
    promptWord(word);
    translit(word);
    setSub('');   // the box says it: a guess at the meaning
    showAnswerBox(false, 'Type your guess');
    goLabel('check');
    $('keyTab').hidden = false;
    $('keyHint').hidden = voiceOn();   // a hint for the guess too: two letters of the meaning
    if (voiceOn()) voiceIntro(); else say(word);
  }

  // Stranger Express (the owner): its strangers were swiped "new to me" in its deck, so no guess: a word intro card. The word
  // arrives and is said; a short look (a tap, or Enter, shows it sooner); then the reveal: a gold thread drawn out under the word, the meaning
  // rising up through it, the picture, a chime; then the word is written once, as on every new word's card (no Continue).
  // It is met (ladder.js 'met': its first step, as a word not known; a done dot on the ride's bar).
  // [path] a new word's tag on its card: its line and station (A1.1 · Café 1), else its topic
  function stationTag(word) { const st = window.KW_PATHV.stationOf(word.id); return st ? st.sub + ' · ' + st.name : T(word.topic || 'General'); }
  function meetOn() { const r = data.lad.ride; return !!r && r.kind === 'stranger' && !!ladCard && ladCard.type === 'intro' && !voiceOn(); }
  const MEET_LOOK = 1950;   // ms: the word alone on the card before its meaning (its arrival, then a look)
  function meetIntro(word) {
    mode = 'intro';
    const cur = current = { word: word, dir: null, stage: 'meet', meet: true };
    setCard('is-new kw-meet kw-meet-in');
    meetRoom(word);
    flag('de');
    $('label').textContent = word.fn ? T('New function word') : T('New word · ') + stationTag(word);
    promptWord(word);
    translit(word);
    setSub('');
    $('sub').className = 'sub';
    $('answerArea').hidden = true;
    $('keyTab').hidden = true; $('keyHint').hidden = true;
    kbAway();
    setTimeout(function () { if (current === cur) say(word); }, 250);
    setTimeout(function () { if (current === cur && cur.stage === 'meet') $('card').classList.add('kw-meet-look'); }, 650);
    setTimeout(function () { if (current === cur) meetReveal(); }, MEET_LOOK);
  }
  function meetReveal() {
    const cur = current;
    if (!cur || !cur.meet || cur.stage !== 'meet' || mode !== 'intro') return;
    const word = cur.word, card = $('card');
    revealIntro(false, '', false, true);   // (ladAnswer 'met': current.meet)
    card.classList.remove('kw-meet-in', 'kw-meet-look');
    void card.offsetWidth;
    card.classList.add('kw-meet-rev', 'kw-meet-wait');   // (no button while its box is on its way)
    goldThread($('sub'));   // the word above pulses as it lands
    clampTwo($('sub'));   // (the owner) a long meaning: two lines and the dots
    meetPic(word);
    $('wordIcon').classList.add('meet-pop');
    chime();
    if (knewMotion()) setTimeout(function () { if (current === cur) meetSparks(); }, 180);
    // (the owner) both sides practised, as a translation: its meaning typed first (it stands on the card), then the word
    // itself (submitIntro 'meaning', then 'reveal'); the box once the meaning has landed
    cur.stage = 'meaning';
    showAnswerBox(false, 'Type the meaning');
    $('answerArea').hidden = true;
    setTimeout(function () { if (current !== cur || mode !== 'intro') return; $('answerArea').hidden = false; $('answerArea').classList.add('meet-in'); $('card').classList.remove('kw-meet-wait'); focusAnswer(); goSync(); kbUnfold(); }, 1100);
  }
  // (the owner: "gold thread") how a meaning is revealed on an intro card, for every intro card that reveals one (a new
  // word's, a tense's form): a thin gold line draws out from the middle, the meaning rises up through it, and the line stays
  // under it as a quiet underline (index.html .meet-w / .meet-m / .meet-th). Its text: the element's own, unless given.
  function goldThread(box, text) {
    if (text == null) text = box.textContent;
    box.textContent = '';
    if (!knewMotion()) { box.textContent = text; return; }
    const w = el('span', 'meet-w');
    w.appendChild(el('span', 'meet-m', text)); w.appendChild(el('span', 'meet-th'));
    box.appendChild(w);
  }
  window.kwGoldThread = goldThread;
  // its picture: the course's own little picture (German: ICONS), else its drawn picture (pics/s, as the picture cards
  // show it); a word with neither (most abstract words) comes as its meaning alone
  // (the owner) the picture's room kept from the start: its landing at the reveal never squeezes the word above onto another line
  function meetRoom(word) {
    const p = word && !(ICONS[word.id] || (window.TOPIC_ICONS || {})[word.topic] || window.DEFAULT_ICON) ? lazyPicFor(word.id) : null;
    if (word && (ICONS[word.id] || (window.TOPIC_ICONS || {})[word.topic] || window.DEFAULT_ICON || (p && p.kind === 'single'))) $('card').classList.add('has-icon');
  }
  function meetPic(word) {
    if ((ICONS[word.id] || (window.TOPIC_ICONS || {})[word.topic] || window.DEFAULT_ICON)) { showIcon(word); return; }
    const p = lazyPicFor(word.id), img = $('wordIcon');
    if (!p || p.kind !== 'single') return;
    img.onerror = function () { img.hidden = true; $('card').classList.remove('has-icon'); };
    img.classList.add('lt-pic');
    img.src = p.src;
    img.hidden = false;
    $('card').classList.add('has-icon');
  }
  function meetSparks() {
    const img = $('wordIcon'), card = $('card');
    if (img.hidden) return;
    const r = img.getBoundingClientRect(), c = card.getBoundingClientRect(), cols = ['#ffd34d', '#b197fc', '#ff8fb8', '#8ce99a', '#74c0fc'];
    for (let k = 0; k < 10; k++) {
      const sp = el('i', 'meet-spark'), a = (k / 10) * Math.PI * 2, d = 46 + Math.random() * 26;
      sp.style.left = (r.left - c.left + r.width / 2 - 3) + 'px'; sp.style.top = (r.top - c.top + r.height / 2 - 3) + 'px';
      sp.style.background = cols[k % cols.length];
      sp.style.setProperty('--x', (Math.cos(a) * d).toFixed(1) + 'px'); sp.style.setProperty('--y', (Math.sin(a) * d).toFixed(1) + 'px');
      card.appendChild(sp);
      setTimeout(function () { sp.remove(); }, 900);
    }
  }
  $('card').addEventListener('pointerdown', function (e) { if (current && current.meet && current.stage === 'meet' && !e.target.closest('#goRow')) meetReveal(); });

  // A right guess means the word is probably known from before, so both of
  // its cards start at a higher confidence.
  // right: the meaning was guessed right (with the hint too): it stands in green under the word, not gold. quiet: its chime
  // rang already (submitIntro: with the press, before the green wave)
  function revealIntro(known, guess, right, quiet) {
    const word = current.word;
    current.stage = 'reveal';
    $('keyHint').hidden = true; nudge(false);   // the hint was for the guess
    // The word is in play from its first sight (the ladder brought it in): a right guess puts its meaning at friend and
    // its German at familiar (ladder.js knownAtSight); otherwise both sides start at the first step.
    if (ladCard && ladCard.type === 'intro') { ladAnswer(current.meet ? 'met' : known ? 'right' : current.partRight ? 'part' : 'skip'); save(); }
    if (known) {
      if (!quiet) chime();
      setCard('is-new is-known-new' + ($('card').classList.contains('ok-line') ? ' ok-line' : ''));   // (the green line drawn around it stays)
      const label = $('label');
      label.textContent = T('New word · ');
      label.appendChild(el('span', 'knew', T('✓ You knew it')));   // a friend once it is also written in full
    } else if (right && !quiet) chime();   // right with the hint: no friend, its chime all the same
    setSub(meanings(word));   // (no picture: a new word comes as a word, the owner's call)
    $('sub').className = 'sub gold' + (right || known ? ' knew' : ''); // the translation is shown in gold; guessed right, in green
    clampTwo($('sub'));   // (the owner) a long meaning: two lines and the dots
    if (guess) {   // a wrong guess: it stands crossed out in red, the meaning under it in green, as on a practice card
      $('sub').textContent = '';
      $('sub').className = 'sub gold intro-miss';
      $('sub').appendChild(el('span', 'guess-no', guess));
      $('sub').appendChild(el('span', 'guess-yes', meanings(word)));
    }
    // Not known: the meaning is typed first (it is on the card), the German word after that. Both can be skipped.
    // Known or not, the meaning is on the card now: it is not typed again, the German word is written instead.
    showAnswerBox(true, 'Now type it in GERMAN · or Enter to skip');
    goLabel('continue');
  }

  // (the owner) a meaning longer than two lines pushed the box and its hint off the card: it stops at two lines with a
  // dotted "…" (as the hint's), and a tap on it shows the whole meaning smaller over the card; a tap anywhere closes it
  function promptPopClose() { document.querySelectorAll('.prompt-pop').forEach(function (n) { n.remove(); }); }
  function promptClamp(again) { clampTwo($('prompt'), again); }
  // any card text (the word asked, the meaning under a word, a goldThread meaning): two lines at most, the rest behind the dots
  function clampTwo(box, again) {
    if (!box) return;
    const holder = function () { return box.querySelector('.meet-m') || box; };
    const setText = function (t) { const h = holder(); h.textContent = t; return h; };
    // (the copy of the answer's lines holds the box's place: nothing above it may move)
    if (again) { if (!box.dataset.full || current !== again || (box === $('prompt') && abGhosts().length)) return; box.querySelectorAll('.prompt-more').forEach(function (n) { n.remove(); }); setText(box.dataset.full); }   // measured once more: from the whole text
    else {   // the card settled (its slide in), the fonts in, a turn of the phone: measured again
      box.dataset.full = holder().textContent;
      const cur = current, re = function () { if (current === cur && !document.querySelector('.prompt-pop')) clampTwo(box, cur); };
      setTimeout(re, 450); setTimeout(re, 1200);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(re);
      if (!box.kwRs) { box.kwRs = true; window.addEventListener('resize', function () { if (current && box.dataset.full) clampTwo(box, current); }); }
    }
    const full = box.dataset.full;
    promptPopClose();
    const lh = parseFloat(getComputedStyle(box).lineHeight) || parseFloat(getComputedStyle(box).fontSize) * 1.2;
    let rows = 2;
    const fits = function () { return box.offsetHeight <= lh * rows + 4; };   // (offsetHeight: the card may still be sliding in, scaled)
    // (the owner) the word asked: the hint row under its box always on the card; no room for it: one line and the dots
    const roomy = function () {
      if (box !== $('prompt')) return true;
      const card = $('card'), hb = $('hintBar'), ar = $('answerArea');
      if (ar.hidden || !document.body.classList.contains('phone')) return true;
      const end = card.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(card).paddingBottom) || 0) + 2;
      return (hb && !hb.hidden && hb.offsetHeight ? hb.getBoundingClientRect().bottom : ar.getBoundingClientRect().bottom + 50) <= end;
    };
    if (!box.offsetWidth) return;
    if (fits() && roomy()) return;
    if (!roomy()) { rows = 1; if (fits()) return; }   // (one line it already is: nothing to cut)
    const words = full.split(' ');
    const more = el('span', 'prompt-more', '…');
    more.setAttribute('role', 'button');
    more.title = T('Show the whole meaning');
    const cut = function (m) { const h = setText(words.slice(0, m).join(' ').replace(/[\s\/,;·-]+$/, '') + ' '); h.appendChild(more); };
    let lo_ = 1, hi = words.length - 1, best = 1;
    while (lo_ <= hi) { const m = (lo_ + hi) >> 1; cut(m); if (fits()) { best = m; lo_ = m + 1; } else hi = m - 1; }   // the most words that fit on two lines with the dots
    cut(best);
    if (rows === 2 && !roomy()) { rows = 1; lo_ = 1; hi = words.length - 1; best = 1; while (lo_ <= hi) { const m = (lo_ + hi) >> 1; cut(m); if (fits()) { best = m; lo_ = m + 1; } else hi = m - 1; } cut(best); }   // (two lines still too many)
    const cur = current;
    more.addEventListener('click', function (e) {
      e.stopPropagation();
      if (document.querySelector('.prompt-pop')) { promptPopClose(); return; }
      if (current !== cur) return;
      const pop = el('div', 'prompt-pop', full), card = $('card'), r = box.getBoundingClientRect(), c = card.getBoundingClientRect();
      pop.style.top = Math.round(r.top - c.top) + 'px';
      card.appendChild(pop);
      const off = function (ev) { if (ev.target === more) return; promptPopClose(); document.removeEventListener('pointerdown', off, true); };
      setTimeout(function () { document.addEventListener('pointerdown', off, true); }, 0);
    });
  }
  // half: '' | 'start' | 'end': the ladder's half-word steps, half its letters written (the start, or the end after the caret)
  function showQuestion(word, dir, listen, practice, half) {
    mode = 'question';
    current = { word: word, dir: dir, listen: !!listen, practice: !!practice, since: performance.now() };
    const toGerman = dir === 'e2d';
    flag(toGerman ? 'en' : 'de');
    $('label').textContent = tx(listen ? 'Listening · German → English' : toGerman ? 'English → German' : word.fn ? 'Function word · German → English' : 'German → English');
    if (activeGroup()) $('label').textContent = T('Group · ') + $('label').textContent;
    // The name of how well this side is known (its step); a close friend gets a gold card.
    const rk = sideRank(word.id, dir);
    if (rk === 'close') setCard('is-known');
    rankTab(rk, false, stepOf(word.id, dir));
    if (listen || toGerman) $('prompt').textContent = listen ? '🔊' : meanings(word);
    else promptWord(word);
    if (toGerman && !listen) promptClamp();
    if (listen) $('prompt').classList.add('listening');
    $('prompt').title = listen ? T('Play it again') : '';
    setSub(listen ? 'Listen and type the English meaning · Space plays it again' : '');   // what to type is in the box
    showAnswerBox(toGerman, toGerman ? (word.art ? T('German, with {a}', { a: ARTS.slice(0, EL ? 3 : ARTS.length).join(' / ') }) : 'In German') : 'In English');
    goLabel('check');
    $('keyTab').hidden = toGerman; // hearing the word would give the answer away
    if (!voiceOn() && !practice) fastBar(E.fastFor(data.params, word, dir));
    $('keyHint').hidden = voiceOn();
    nudge(!voiceOn());
    if (half && !listen && !practice && !voiceOn()) {   // the half word is this step's form: no cost
      current.freeHint = true; current.halfHint = true;
      current.hintEnd = half === 'end';
      wordHint(); nudge(true);
    }
    if (voiceOn()) voiceQuestion();
    else if (toGerman) clip(word); else say(word); // an English prompt only loads the sound for later
  }

  // A word that joined from the lagoon, its first English → German card (a regular card, not by voice, not in a group round):
  // a letter tiles card instead of typing. Its letters shuffled as tiles, tapped in order (a computer: Tab / Shift+Tab and
  // Enter, or the letter typed). A right tile glides into its place; a wrong one shakes its head softly, a slip. Done: the
  // word said, in green. It sets the English → German side once (lazyvocab.js FIRST_TILES: no slip 60%, one or two 40%,
  // three or more or skipped 10%). The next card of the word this way is typed as usual.
  // Any word whose German card is very weak (below tilesBelow, E.helpStage) gets the same tiles card, its meaning not yet
  // a friend: booked as a helped answer (E.tilesBooking), so a clean one lifts it to the half word, then plain typing.
  // The tiles step of the German side (ladder.js): the word built from its parts or letters, when it can be
  function tilesOk(word) { return !!(LZ && LZ.tilesPlan && /[^\s\-]/.test(lettersText(word))); }
  // The word as its tiles spell it: an English word (the English course) without its hints in brackets or a leading "to" / "the";
  // Hebrew without points
  function lettersText(word) {
    let t = String(word.de || '');
    if (word.ml === 'de' || word.ml === 'he') t = t.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim().replace(/^(to|the|an|a) (?=\S)/i, '');
    return t.replace(/[\u0591-\u05C7]/g, '').replace(/\s+/g, ' ').trim();
  }
  window.kwLettersText = function (id) { return byId[id] ? lettersText(byId[id]) : null; };   // for tests
  function showLetters(word) {
    mode = 'tiles';
    const plan = LZ.tilesPlan(lettersText(word), null, FL);   // a long word: its parts as tiles (Ein|kaufs|zen|trum), not letters
    current = { word: word, dir: 'e2d', lt: { plan: plan, slips: 0, at: 0, cells: [], tiles: [], done: false, typed: '', rest: '', weak: true }, since: performance.now() };
    const lt = current.lt, cur = current;
    data.ltSeen = (data.ltSeen || 0) + 1;   // the tiles cards met so far: the first two get their hint early
    lt.early = data.ltSeen <= 2;
    lt.idleAt = Date.now(); lt.helpAt = 0;
    flag('en');
    $('label').textContent = tx('English → German');
    rankTab(sideRank(word.id, 'e2d'), false, stepOf(word.id, 'e2d'));
    $('prompt').textContent = meanings(word);
    setSub(plan.parts ? 'Tap the word parts in order' : 'Tap the letters in order');
    $('sub').className = 'sub';
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    fastBar(0);
    const p = lazyPicFor(word.id), img = $('wordIcon');   // the word's lagoon picture, small, where the card's picture goes
    if (p) {
      img.onerror = function () { img.hidden = true; $('card').classList.remove('has-icon'); };
      img.src = p.src;
      img.hidden = false;
      img.classList.add('lt-pic');
      $('card').classList.add('has-icon');
    }
    $('card').classList.add('is-sort', 'is-letters');
    // The answer line is plain text: what is put in so far, the parts of a word joined, a real space a word gap, and a
    // thin caret where the next part goes. The cells still to come wait unseen (lt-wait); the line is read out as it grows.
    const box = $('verbSort'), line = el('div', 'lt-word'), tiles = el('div', 'vs-tiles lt-tiles');
    line.dir = HE ? 'rtl' : 'ltr';
    line.setAttribute('aria-live', 'polite');
    line.setAttribute('aria-atomic', 'true');
    tiles.dir = line.dir;
    box.textContent = '';
    box.appendChild(line);
    box.appendChild(tiles);
    lt.all = [];
    lt.line = line;
    lt.caret = el('span', 'lt-caret');
    lt.caret.setAttribute('aria-hidden', 'true');
    let grp = null;
    if (word.art && !HE) {   // a noun: its article written already, in its colour (with the word's first letters, also when the word takes two lines)
      grp = el('span', 'lt-grp');
      line.appendChild(grp);
      grp.appendChild(el('span', ('lt-art ' + gCls(word)).trim(), word.art));
    }
    plan.cells.forEach(function (c) {
      if (c.ch === ' ') { grp = null; return; }   // a space: the next word of it
      if (!grp) { grp = el('span', 'lt-grp'); line.appendChild(grp); }
      const n = el('span', ('lt-cell ' + (c.pre ? 'lt-fix lt-pre' : c.fixed ? 'lt-fix' : 'lt-slot') + ' ' + nounCls(word)).trim(), c.ch);
      const cell = { ch: c.ch, node: n, grp: grp, k: lt.all.length };
      lt.all.push(cell);
      if (!c.fixed) lt.cells.push(cell);
      grp.appendChild(n);
    });
    plan.tiles.forEach(function (ch) {
      const b = el('button', 'vs-tile lt-tile' + (plan.parts ? ' lt-part' : ''), ch), it = { ch: ch, node: b };
      b.type = 'button';
      b.kwTry = function () { lettersTry(it); };
      b.addEventListener('click', function (e) { e.stopPropagation(); if (current === cur) lettersTry(it); });
      lt.tiles.push(it);
      tiles.appendChild(b);
    });
    box.hidden = false;
    document.body.classList.add('sorting');   // nothing to type: the keyboard steps back
    lettersFit(line);
    lettersPaint();
    kfHint(box);
    goLabel('skip');
    goSync();
    clip(word);   // its sound made ready for the end
  }
  // The text as big as the line allows (the whole word is laid out from the start, its parts to come unseen): the whole word on
  // one line when it fits; else a line per word of it (it wraps only at a space), never inside a word. The line keeps the
  // height of the whole word from the start, so the tiles under it never move.
  function lettersFit(line) {
    const W = line.clientWidth, grps = Array.prototype.slice.call(line.querySelectorAll('.lt-grp'));
    if (!W || !grps.length) return;
    const gap = function () { return parseFloat(getComputedStyle(line).columnGap) || 0; };
    const fits = function (size, oneLine) {
      line.style.setProperty('--lt', size + 'px');
      const ws = grps.map(function (g) { return g.getBoundingClientRect().width; });
      if (oneLine) return ws.reduce(function (a, b) { return a + b; }, 0) + (ws.length - 1) * gap() <= W;
      return ws.every(function (w) { return w <= W; });
    };
    let size = 40;
    while (size > 26 && !fits(size, true)) size--;   // one line, the text at least 26 px
    if (!fits(size, true) && grps.length > 1) { size = 40; while (size > 16 && !fits(size, false)) size--; }   // a line per word
    else while (size > 16 && !fits(size, true)) size--;   // one word: smaller text still
    line.style.setProperty('--lt', size + 'px');
    line.style.minHeight = '';
    line.style.minHeight = line.getBoundingClientRect().height + 'px';
  }
  // The line as it stands: every cell up to the next part to put in shows (the parts put in, and a hyphen or a long
  // word's first parts written already); the rest of the word is there but unseen, so the text never shifts as it grows.
  // The caret (after any letters typed of the next part) stands where the next part goes.
  function lettersPaint() {
    const lt = current && current.lt;
    if (!lt || !lt.line) return;
    const next = lt.cells[lt.at], stop = next ? next.k : lt.all.length, typed = next && lt.typed ? lt.typed.length : 0;
    lt.all.forEach(function (c, k) {
      c.node.classList.toggle('lt-wait', k > stop || (k === stop && !typed));
      if (c !== next || !typed) { if (c.node.childElementCount) c.node.textContent = c.ch; return; }
      c.node.textContent = '';   // letters typed of the next part: they show softly, the rest of it waits unseen
      c.node.appendChild(el('span', 'lt-typed', c.ch.slice(0, typed)));
      c.node.appendChild(lt.caret);
      c.node.appendChild(el('span', 'lt-wait', c.ch.slice(typed)));
    });
    if (next && !typed) next.grp.insertBefore(lt.caret, next.node);
    else if (!next && lt.caret.parentNode) lt.caret.remove();
    let text = '', g0 = null;   // the text so far, for a screen reader
    lt.all.slice(0, stop).forEach(function (c, k) { if (k && c.grp !== g0) text += ' '; text += c.ch; g0 = c.grp; });
    const art = lt.line.querySelector('.lt-art');
    text = ((art ? art.textContent + ' ' : '') + text).trim();
    if (text) lt.line.setAttribute('aria-label', text); else lt.line.removeAttribute('aria-label');
  }
  // A wrong tile is never put in: it shakes its head quickly, in red (the line stays as it is)
  function lettersNope(node) {
    replay(node, 'lt-nope');
    node.addEventListener('animationend', function () { node.classList.remove('lt-nope'); }, { once: true });
  }
  function lettersTry(it) {
    const lt = current && current.lt;
    if (!lt || lt.done || mode !== 'tiles' || it.placed) return;
    lt.idleAt = Date.now(); lt.helpAt = 0;   // a tap: the hint's clock starts again
    const cell = lt.cells[lt.at];
    if (!cell) return;
    if (it.ch !== cell.ch) {   // not the next letter (a twin of it would be: the same letter): a slip, as before
      lt.slips++;
      nope();
      lettersNope(it.node);
      return;
    }
    lettersPlace(it, cell);
    if (lt.at >= lt.cells.length) lettersDone(false); else tick();
  }
  // Where a tile is, taken before it leaves the tiles (for lettersFly)
  function lettersFrom(node) { const r = node.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height, fs: getComputedStyle(node).fontSize }; }
  // A tile flies from its place among the tiles to the line and melts into its letters there (no box). No flying when
  // the device asks for less motion: the letters just appear.
  function lettersFly(node, from, cell) {
    if (!from || !from.width || !document.body.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const to = cell.node.getBoundingClientRect();
    if (!to.width) return;
    const fly = node.cloneNode(true);
    fly.className = node.className.replace(/\b(kf|lt-nope)\b/g, '') + ' lt-fly';
    fly.disabled = true;
    fly.removeAttribute('id');
    fly.setAttribute('aria-hidden', 'true');
    fly.style.cssText = 'left:' + from.left + 'px;top:' + from.top + 'px;width:' + from.width + 'px;height:' + from.height + 'px;font-size:' + from.fs + ';';
    document.body.appendChild(fly);
    const dx = to.left + to.width / 2 - from.left - from.width / 2, dy = to.top + to.height / 2 - from.top - from.height / 2;
    const s = Math.max(0.4, Math.min(1.4, to.height / from.height));
    const at = 'translate(' + dx + 'px, ' + dy + 'px) scale(' + s + ')';
    const an = fly.animate([{ transform: 'none', opacity: 1 }, { transform: at, opacity: 0.85, offset: 0.7 }, { transform: at, opacity: 0, borderColor: 'transparent', background: 'transparent' }],
      { duration: 420, easing: 'cubic-bezier(.3, .7, .25, 1)', fill: 'forwards' });
    an.onfinish = an.oncancel = function () { fly.remove(); };
    setTimeout(function () { fly.remove(); }, 700);   // gone in any case (a page in the background holds its animations)
    cell.node.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' });
  }
  // The newest part glows in the accent colour for a moment, then fades to the line's colour
  function lettersGlow(cell) {
    const lt = current && current.lt;
    if (lt) lt.cells.forEach(function (c) { c.node.classList.remove('lt-new'); });
    cell.node.classList.add('lt-new');
    setTimeout(function () { cell.node.classList.remove('lt-new'); }, 600);
  }
  function lettersPlace(it, cell) {
    const lt = current.lt, from = lettersFrom(it.node);
    it.placed = true;
    lt.at++;
    lt.typed = ''; lt.rest = '';
    it.node.classList.remove('kf', 'lt-nope');
    tileOut(it.node);   // its slot stays among the tiles: the others do not move
    it.node.disabled = true;
    cell.node.classList.add('lt-got');
    lettersPaint();
    lettersGlow(cell);
    lettersFly(it.node, from, cell);
    kfSync();
  }
  // A letter typed on a computer. Letter tiles: a tile of that letter (the right next one if there is one). Word parts: the
  // letters typed must start the next part; once only that part fits (or it is typed whole) its tile goes in, and the rest
  // of its letters, typed on, are taken quietly. A letter that starts no tile left: a slip.
  function lettersKey(e) {
    const lt = current && current.lt;
    if (mode !== 'tiles' || !lt || lt.done || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || !/\S/.test(e.key) || anyDialogOpen()) return false;
    e.preventDefault();
    if (e.repeat) return true;
    lt.idleAt = Date.now(); lt.helpAt = 0;   // a letter typed: the tile hint's clock starts again
    const k = e.key.toLocaleLowerCase(), low = function (x) { return x.toLocaleLowerCase(); };
    if (lt.rest && low(lt.rest.charAt(0)) === k) { lt.rest = lt.rest.slice(1); return true; }   // the placed part, typed on
    lt.rest = '';
    const cell = lt.cells[lt.at], left = lt.tiles.filter(function (t) { return !t.placed; });
    const typed = lt.typed + k, starts = left.filter(function (t) { return low(t.ch).indexOf(typed) === 0; });
    if (cell && low(cell.ch).indexOf(typed) === 0) {   // the next part goes on
      const right = left.find(function (t) { return t.ch === cell.ch; });
      if (right && (typed.length >= cell.ch.length || starts.every(function (t) { return t.ch === cell.ch; }))) {
        lettersTry(right);
        lt.rest = cell.ch.slice(typed.length);
      } else { lt.typed = typed; lettersPaint(); }   // the letters typed so far show, softly, where the part goes
      kfSync();
      return true;
    }
    if (lt.typed) { lt.typed = ''; lettersPaint(); }
    if (starts.length) { lettersTry(starts[0]); kfSync(); return true; }   // another tile: a slip, it shakes its head
    if (!/[\-'’.]/.test(e.key)) {   // a letter on no tile: a slip, the line shakes its head
      lt.slips++;
      nope();
      const line = document.querySelector('#verbSort .lt-word');
      if (line) { line.classList.remove('no'); void line.offsetWidth; line.classList.add('no'); setTimeout(function () { line.classList.remove('no'); }, 450); }
    }
    return true;
  }
  // Skipped (Enter or Skip): the parts left fly into the line (marked as given), and it counts as missed
  function lettersSkip() {
    const lt = current && current.lt;
    if (!lt || lt.done) return;
    const moves = [];
    lt.cells.slice(lt.at).forEach(function (cell) {
      cell.node.classList.add('lt-got', 'lt-skip');
      const it = lt.tiles.find(function (t) { return !t.placed && t.ch === cell.ch; });
      if (!it) return;
      it.placed = true;
      moves.push([it.node, lettersFrom(it.node), cell]);
      it.node.classList.remove('kf', 'lt-nope');
      tileOut(it.node);
      it.node.disabled = true;
    });
    lt.at = lt.cells.length;
    lt.typed = '';
    lettersPaint();
    moves.forEach(function (m) { lettersFly(m[0], m[1], m[2]); });
    lettersDone(true);
  }
  function lettersDone(skipped) {
    const lt = current.lt, word = current.word, id = word.id;
    lt.done = true;
    mode = 'sorted';
    kfRing(null);
    const grade = LZ.tilesGrade(lt.slips, skipped);
    const rankWas = sideRank(id, 'e2d'), stepWas = stepOf(id, 'e2d');
    ladAnswer(skipped ? 'skip' : grade === 'correct' ? 'right' : grade);   // the tiles step of the ladder: no slip right, one or two almost
    save();
    const line = document.querySelector('#verbSort .lt-word');
    if (line) line.classList.add(skipped ? 'bad' : 'ok');
    $('card').classList.add(skipped ? 'is-wrong' : 'is-correct');
    setSub(skipped ? '' : lt.slips ? T(lt.slips > 1 ? '✓ Done · {n} slips' : '✓ Done · {n} slip', { n: lt.slips }) : '✓ Right');
    $('sub').className = 'sub ss-verdict lt-said ' + (skipped ? 'bad' : 'ok');
    if (!skipped) rightAnswer(); else buzz();
    say(word);   // the word said, after the sound
    const rankNow = sideRank(id, 'e2d'), stepNow = stepOf(id, 'e2d');
    rankTab(rankNow, rankNow !== rankWas, stepNow, stepNow > stepWas);
    debugLog(E.display(word) + ' · ' + tx('English → German') + ' · letter tiles · ' + (skipped ? 'skipped' : lt.slips + ' slips'),
      ['Step ' + stepWas + ' → ' + stepOf(id, 'e2d'), 'Name: ' + (rankNow !== rankWas ? RANK[rankWas] + ' → ' : '') + RANK[rankNow]]);
    goLabel('next');
    shownNext(skipped ? 2500 : 1500, 6000);   // on by itself once the word is said: no Continue to press
    renderStats();
  }
  window.kwLettersGo = function (id) { const w = byId[id]; if (!w || !tilesOk(w)) return false; L.meet(data.lad, [w], 'test'); data.group = null; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); slideCard(); setCard(''); $('feedback').hidden = true; ladCard = L.cardOf(data.lad, id, 'e2d', course()); showLetters(w); return true; };   // for tests: the word's tiles card now
  window.kwLetters = function () { const lt = current && current.lt; return lt ? { at: lt.at, n: lt.cells.length, slips: lt.slips, done: lt.done, tiles: lt.tiles.map(function (t) { return t.ch; }).join(''), want: lt.cells.map(function (c) { return c.ch; }).join(''), parts: !!lt.plan.parts, weak: !!lt.weak, cells: lt.cells.map(function (c) { return c.ch; }), tileList: lt.tiles.map(function (t) { return t.ch; }) } : null; };   // for tests

  // The typed answer with wrong, extra and missing letters marked.
  function typedRow(r, showMarks) {
    const row = $('typedRow');
    row.textContent = '';
    if (r.empty) { row.appendChild(el('span', 'none', T('no answer'))); return; }
    if (r.typedArticle) row.appendChild(el('span', r.articleWrong ? 'bad' : '', r.typedArticle + ' '));
    else if (r.articleMissing) row.appendChild(el('span', 'bad', '___ '));
    if (!showMarks) { row.appendChild(el('span', 'extra', r.typed)); return; }
    r.ops.forEach(function (op) {
      if (op.kind === 'sub' || op.kind === 'swap' || (op.kind === 'case' && r.caseWrong)) row.appendChild(el('span', /^\s+$/.test(op.y) ? '' : 'bad', op.y));
      else if (op.kind === 'extra') row.appendChild(el('span', 'extra', op.y));
      else if (op.kind === 'miss') row.appendChild(el('span', 'bad', '_'));
      else row.appendChild(el('span', '', op.y));
    });
  }

  // One line for the answer: a guess close to it is shown only through the corrected letters on the answer;
  // a guess far from it stands crossed out in red right before the answer, on the same line.
  function oneLine(r, close) {
    const typedRow = $('typedRow'), right = $('correctRow');
    if (typedRow.hidden || r.empty) return;
    typedRow.hidden = $('typedKey').hidden = true;
    if (close) return;
    const was = el('span', 'was', (r.typedArticle ? r.typedArticle + ' ' : '') + (r.typed || ''));
    right.insertBefore(was, right.firstChild);
  }
  // The correct answer with the corrected letters highlighted.
  function correctRow(r, word, toGerman, showMarks) {
    const row = $('correctRow');
    row.textContent = '';
    row.classList.remove('plain', 'one');
    // A meaning is judged in small letters: shown as the word list writes it (I, Monday, das Haus), letter for letter
    if (r.target) {   // (the English courses judge the English word the same way)
      const clean = function (m) { return String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); };
      const w = r.twin || word, orig = (toGerman ? [w.de].concat(w.deAlt || []) : w.enAlt ? w.en.concat(w.enAlt) : w.en).map(clean).map(function (m) { return m.toLowerCase() === r.target ? m : m.replace(/^(der|die|das|ein|eine|the|an|a|to) (?=\S)/i, ''); }).find(function (m) { return m !== r.target && m.toLowerCase() === r.target; });   // (its article aside: haus is Haus)
      if (orig) {
        const ch = Array.from(orig);
        let i = 0, ok = Array.from(r.target).length === ch.length;
        const ops = ok && showMarks && !r.empty ? r.ops.map(function (op) {
          if (op.kind === 'extra' || op.t == null) return op;
          const n = Array.from(op.t).length, t = ch.slice(i, i + n).join(''); i += n;
          return Object.assign({}, op, { t: t });
        }) : r.ops;
        if (ok && (!showMarks || r.empty || i === ch.length)) r = Object.assign({}, r, { target: orig, ops: ops });
      }
    }
    if (toGerman && word.art) row.appendChild(el('span', ((r.articleWrong || r.articleMissing ? 'fix ' : '') + gCls(word)).trim(), word.art + ' '));
    const g = toGerman ? nounCls(word) : '';   // the noun in its article's colour too; the marked letters keep their marks
    if (!showMarks || r.empty) row.appendChild(el('span', g, r.target));
    else r.ops.forEach(function (op) {
      if (op.kind === 'extra') return;
      if (op.kind === 'sub' || op.kind === 'swap' || op.kind === 'miss' || (op.kind === 'case' && r.caseWrong)) row.appendChild(el('span', /^\s+$/.test(op.t) ? '' : 'fix', op.t));   // (a space: never underlined)
      else if (op.kind === 'case' || op.kind === 'plain') row.appendChild(el('span', 'note', op.t));
      else row.appendChild(el('span', g, op.t));
    });
    // A meaning: the word's other meanings follow it on the same line, in the plain text colour.
    if (!toGerman) {
      const bare = function (m) { return lo(String(m).replace(/\s*\([^)]*\)/g, '').trim()).replace(/^(der|die|das|ein|eine|the|an|a|to) (?=\S)/, ''); };
      const others = (r.twin || word).en.filter(function (m) { return bare(m) !== bare(r.target); });   // (the answer itself, with its article or hint, is not repeated)   // (a word written the same: its own other meanings; both words are listed in the notes)
      if (others.length) row.appendChild(el('span', 'more', ' / ' + others.join(' / ')));
    }
  }

  // Other words written exactly as this one is shown (Hebrew without points: זקן is זָקָן beard and זָקֵן old)
  function twinsOf(word) {
    if (!word || !word.de) return [];
    if (!twinMap || twinMap.src !== WORDS) {
      twinMap = { src: WORDS, by: {} };
      WORDS.forEach(function (o) { if (o.de && o.en && o.en.length) { const k = (o.art || '') + '|' + o.de; (twinMap.by[k] = twinMap.by[k] || []).push(o); } });
    }
    return (twinMap.by[(word.art || '') + '|' + word.de] || []).filter(function (o) { return o.id !== word.id; });
  }
  let twinMap = null;
  // The notes line that shows every word written alike: each with its points, how it is said and its meanings
  function twinsNote(word) {
    const tw = twinsOf(word);
    if (!tw.length) return null;
    const d = el('div', 'twins');
    d.appendChild(document.createTextNode(T('Written the same:') + ' '));
    const pointed = HE && [word].concat(tw).every(function (o) { return o.hp; });   // Hebrew: each with its points and sound; elsewhere the shown word is the same, only the meanings
    if (!pointed) { const b = el('b', '', E.display(word)); d.appendChild(b); d.appendChild(document.createTextNode(' ')); }
    [word].concat(tw).forEach(function (o, i) {
      if (i) d.appendChild(document.createTextNode(' · '));
      if (pointed) { const b = el('b', '', o.hp); b.dir = 'rtl'; d.appendChild(b); d.appendChild(document.createTextNode(' ' + (o.tr ? o.tr + ' ' : ''))); }
      const m = el('span', '', o.en.map(function (x) { return String(x).replace(/\s*\([^)]*\)/g, '').trim(); }).join(' / '));
      if (MHE && !HE) m.dir = 'rtl';
      d.appendChild(m);
    });
    return d;
  }
  window.kwTwins = function (id) { const w = WORDS.find(function (x) { return x.id === id; }); return w ? twinsOf(w).map(function (o) { return o.id; }) : null; };   // for tests

  function submit(heard) {
    if (current.gram) { submitGrammar(); return; }
    if (current.qa) { submitQA(); return; }
    if (current.sent) { submitSentence(); return; }
    const word = current.word, dir = current.dir, toGerman = dir === 'e2d';
    const voice = voiceOn();
    let r = heard || E.grade(word, dir, typed(), WORDS);
    // A word written the same as another one (זקן: beard, and old): on its card, with nothing to tell them apart, either meaning is right
    if (!heard && dir === 'd2e' && !current.listen && r.grade !== 'correct' && !r.empty) {
      twinsOf(word).forEach(function (o) {
        if (r.grade === 'correct') return;
        const alt = E.grade(o, dir, typed(), WORDS);
        if (alt.grade === 'correct' || (alt.grade === 'almost' && r.grade !== 'almost')) { r = alt; r.twin = o; }
      });
    }
    // By ear, a word that sounds the same counts too (sie and Sie).
    if (current.listen && r.grade === 'wrong' && !r.empty) {
      const sound = voiced(word).toLowerCase();
      WORDS.forEach(function (w) {
        if (w.id === word.id || voiced(w).toLowerCase() !== sound || r.grade !== 'wrong') return;
        const alt = E.grade(w, dir, typed(), WORDS);
        if (alt.grade === 'correct' || alt.grade === 'almost') r = alt;
      });
    }
    // (the owner) By ear only the meaning counts: the heard word itself typed is no answer (it is wrong, as any other)
    if (r.grade === 'retry') {
      setSub(T('“{w}” fits the meaning too, but another word is wanted here. Try again.', { w: dir === 'e2d' || r.synonym.ml !== 'de' ? E.display(r.synonym) : String(r.synonym.en[0] || '').replace(/\s*\([^)]*\)/g, '').trim() }), true);   // the English course, German typed: the other German word
      $('answer').select();
      return;
    }
    // A wrong answer gets one more try before it counts. An empty box means
    // "I don't know" and goes straight to the answer.
    if (r.grade === 'wrong' && !r.empty && !current.second && !(voice && current.practice)) {
      current.second = true;
      fastBar(0);   // no longer a first try
      buzz();
      if (voice) {
        setSub('', true);
        shake($('voiceTap'));
        voiceAgain();
        return;
      }
      setSub('', true);
      abMiss();   // on the lines: the wrong letters flash red and go, the right ones stay for the second try
      shake($('answer'));
      return;
    }
    const secondTry = !!current.second && r.grade === 'correct';
    if (!heard && !voice && r.grade === 'correct') { abRemember(); save(); }   // (the owner) its lines next time
    // Right at the first try within a couple of seconds: a fast answer.
    // Longer words get more time; the bar at the bottom of the card shows it running out.
    const fast = !voice && data.params.fastSeconds > 0 && !current.second && !current.hint && !current.practice && current.since &&
      performance.now() - current.since < E.fastFor(data.params, word, dir) * 1000;
    fastBar(0);
    // A near miss in the English spelling is not what is being learned here:
    // it counts as correct, with the slip still marked on screen.
    const englishSlip = !toGerman && r.grade === 'almost';
    if (englishSlip) r.grade = 'correct';
    // Only the first answer to a card moves it on the ladder (a copy box after it does not).
    let conf = 'Practice · the ladder unchanged', justMastered = false, wasFast = false;
    // the keyboard helped: a lit key, or the keyboard faded to the answer's letters (the beginner's steps have it built in)
    const keyed = (!!current.keyHelp || !!current.fadeUsed);
    const hinted = ((!!current.hint && !current.freeHint) || keyed) && (r.grade === 'correct' || r.grade === 'almost');
    const round = activeGroup();
    let roundDone = false, rankWas = '', stepWas = 0;
    const wasAlmost = !current.practice && ((!$('rankTab').hidden && $('rankTab').dataset.st === 'al') || !!current.alWas);   // "almost friends" at the card's start (say it out loud)
    if (round && (r.grade === 'correct' || r.grade === 'almost') && !current.practice) groupHitMark(current.word && current.word.id);   // the strip over the cards sparks into its ring
    if (round && data.group.again && !current.practice) E.againAnswered(data.group.again);   // practised again: each card counts once answered, right or not
    if (!current.practice) {
      rankWas = sideRank(word.id, dir);
      stepWas = stepOf(word.id, dir);
      const wasMastered = isMastered(word.id), ever = data.lad.ever || (data.lad.ever = {}), wasEver = !!ever[word.id];
      const articleSlip = r.grade !== 'wrong' && (r.articleWrong || r.articleMissing);
      const result = r.empty ? 'skip' : r.grade === 'wrong' ? 'wrong' : r.grade === 'correct' && !secondTry && !hinted && !articleSlip ? 'right' : 'almost';
      ladAnswer(result);
      if (round) roundDone = data.group.again ? E.againOver(data.group.again) : !groupOpenCards(round).length;
      const nowMastered = isMastered(word.id);
      if (nowMastered) ever[word.id] = true;
      save();
      conf = 'Ladder: ' + result + ' · step ' + stepWas + ' → ' + stepOf(word.id, dir);
      justMastered = nowMastered && !wasMastered && !wasEver; // the party is for the first time only
      if (nowMastered && !wasMastered) conf += wasEver ? ' · mastered again' : ' · mastered';
      wasFast = fast && r.grade === 'correct' && !articleSlip;
      if (wasFast) conf += ' · fast answer';
      if (hinted && !articleSlip) conf += ' · helped';
    }

    const only = !voice && boxOnly();   // typed on the lines: the answer is shown there only (boxShown)
    // (the owner) the same card goes on with a box (copyStep: the German word after a right meaning, once more after a slip): the keys stay (kbFold)
    if (r.grade === 'correct' && !voice && ((!toGerman && sideRank(word.id, dir) !== 'close') || (toGerman && (r.articleWrong || r.articleMissing || r.caseWrong || !!current.second || !!current.anyBack)))) current.kbOn = true;
    if (r.grade === 'correct') abWave();   // the lines turn green in a wave, where the box stands now (before the card changes)
    else if (only) abGold();   // a miss: the right answer fills the lines in gold
    mode = 'feedback';
    setCard('is-' + r.grade);
    if (!document.body.classList.contains('phone')) showIcon(word);   // (the owner) on the phone the picture is under the keys instead (kbPic), not in the card's corner
    if (wasFast && !justMastered) zoom(); else if (r.grade === 'correct' && !justMastered) winChime();
    if (r.grade === 'correct') winCard();
    if (r.grade === 'wrong') buzz();
    // An answer typed in the language being learned is heard after it, right or wrong (the same rule on every card:
    // only a typed German/Hebrew/... answer is said; a German → English card said its word when it started, nothing follows).
    // After the answer sound, never before it: on a phone the answer sound used to stop the word that had just started.
    if (!voice && toGerman) say(word);
    $('typedKey').textContent = T(voice ? 'You said' : 'You typed');
    $('answerArea').hidden = true;
    $('feedback').hidden = false;
    setVerdict(secondTry ? 'Correct on the second try' + (hinted ? ', with a hint' : '') : hinted && r.grade === 'correct' ? 'Correct with a hint' : englishSlip ? 'Correct · English spelling slip, full credit' : r.grade === 'correct' ? 'Correct' : r.grade === 'almost' ? 'Almost' : (r.empty ? 'Here it is' : 'Not quite'));

    const showMarks = !r.empty && (r.grade !== 'wrong' || r.cost <= Math.ceil(Array.from(r.target).length / 2));
    typedRow(r, showMarks);
    // An answer identical to the correct one is not repeated.
    const identical = r.grade === 'correct' && r.ops.every(function (op) { return op.kind === 'ok'; });
    $('typedKey').hidden = identical || r.empty;
    $('typedRow').hidden = identical || r.empty;
    correctRow(r, word, toGerman, showMarks);
    // A clean right answer, either way: written like the meaning of a new word (the card font, soft gold), not letter by letter
    $('correctRow').classList.toggle('plain', identical);
    oneLine(r, showMarks);
    boxShown(only, r.grade === 'correct');

    const notes = $('notes');
    notes.textContent = '';
    // Hebrew: the word as shown on its cards (when the shorter spelling was typed, or with points) and how it is said
    // (in Latin letters) stand right after the answer, not on a line of their own
    if (toGerman && HE) {
      const say = el('span', 'say');
      if (E.display(word) !== (r.translit ? word.de : r.target)) { const b = el('b', '', E.display(word)); b.dir = 'rtl'; say.appendChild(b); say.appendChild(document.createTextNode(' ')); }
      if (word.tr) say.appendChild(el('i', '', word.tr));
      if (say.childNodes.length) $('correctRow').appendChild(say);
    }
    const twinLine = twinsNote(word);
    if (twinLine) notes.appendChild(twinLine);
    if (HE && r.translit && r.grade !== 'wrong') notes.appendChild(el('div', '', T('Typed as it sounds, in Latin letters. In Hebrew letters: ') + word.de));
    if (r.confusedWith) {
      const other = r.confusedWith;
      notes.appendChild(el('div', '', T('“{a}” is a different word: {b}.', { a: toGerman ? E.display(other) : other.en[0], b: toGerman ? meanings(other) : E.display(other) })));
    }
    if (r.articleWrong) notes.appendChild(el('div', '', T('The article is {a}.', { a: word.art })));
    if (r.articleMissing) notes.appendChild(el('div', '', T('The article is missing: {a}.', { a: word.art })));
    if (r.caseWrong) notes.appendChild(el('div', '', T('Check the capital letters: nouns start with a capital, other words do not.')));
    // A step on the ladder is told on the card.
    const rankNow = rankWas ? sideRank(word.id, dir) : '';
    if (rankNow) rankTab(rankNow, rankNow !== rankWas, stepOf(word.id, dir), stepOf(word.id, dir) > stepWas);
    // The numbers behind the card are not shown on it: they go to the details panel (F1).
    const lines = conf.split(' · ');
    if (rankNow) lines.push('Name: ' + (rankNow !== rankWas ? RANK[rankWas] + ' → ' : '') + RANK[rankNow]);
    lines.push(tx(toGerman ? 'German → English' : 'English → German') + ' is at step ' + stepOf(word.id, toGerman ? 'd2e' : 'e2d') + ' · tier ' + data.lad.tier);
    debugLog(E.display(word) + ' · ' + tx(toGerman ? 'English → German' : 'German → English') + (current.listen ? ' by ear' : '') + ' · ' + verdictFull, lines);

    const pText = toGerman ? meanings(word) : E.display(word), pBox = $('prompt');
    const pCut = pBox.querySelector('.prompt-more') ? pBox.textContent.replace(/…\s*$/, '').trim() : '';
    if (pCut && pText.indexOf(pCut) === 0) pBox.dataset.full = pText; else pBox.textContent = pText;   // (the owner) a meaning cut to fit stays cut: written whole it grew and ran into the answer's lines below
    if (!toGerman) translit(word);
    setSub('');
    goLabel('next');
    $('keyTab').hidden = false;
    renderStats();
    // A miss is shown, and the German word may be copied once (nothing is scored); the ladder brings the card back soon.
    const missed = toGerman ? r.grade !== 'correct' : r.grade === 'wrong';
    // The German word got right, but not cleanly (a slip, the article, a
    // second try, or a correction while typing): it can be typed once more
    // on the same card, or Enter goes on. Nothing is scored.
    const unsure = toGerman && r.grade !== 'wrong' &&   // on a practice card too
      (r.grade !== 'correct' || r.articleWrong || r.articleMissing || r.caseWrong || !!current.second || !!current.anyBack);
    current.copyGuide = toGerman;   // (the owner) the German word to copy: the whole of it on its lines, in grey, typed over
    const copyStep = function () {
      if (!voice && unsure) { current.write = true; current.again = true; startCopy(); renderOffer(); }
      // A meaning missed: it is on the card now, so it is not typed again; the German word is written instead
      else if (!voice && missed && !toGerman) { current.write = true; current.dir = 'e2d'; current.listen = false; startCopy(); renderOffer(); }
      else if (!voice && missed) { startCopy(); renderOffer(); }
      // A right meaning of a word that is not a close friend yet: the German
      // word can be typed too, on the same card. It is there to be copied, so
      // nothing is scored, and an empty box moves on.
      else if (!voice && !toGerman && sideRank(word.id, dir) !== 'close') {
        current.write = true;
        current.dir = 'e2d'; current.listen = false;   // from here on the card is a German copy box (heard no more: the word is on the card)
        startCopy();
        renderOffer();
        knewStay(word);
      }
    };
    // (the owner) an "almost friends" word typed in the foreign language (never the native one) that did not become a friend (missed, or right only with help): before its copy,
    // the keyboard steps aside and the word is said out loud three times after its recording (sayAloud)
    const sayKind = !voice && toGerman && wasAlmost && !isFriend(word.id) ? (hinted ? 'hint' : missed || unsure ? 'miss' : '') : '';
    if (sayKind) sayAloud(word, sayKind, copyStep);
    else copyStep();
    // Wrong for good: the text box shakes if it is still there (the copy box
    // after a German word), otherwise the card does.
    if (r.grade === 'wrong' && !r.empty) shake($('answerArea').hidden ? $('card') : $('answer'));
    if (wasFast) raceCar(); // last, once the card has its final height
    if (roundDone) addVerdict('group finished!');
    if (justMastered || roundDone) {
      if (justMastered) verdictFull += ' · a new close friend';   // on the card only the corner label says so
      if (voice) { fanfare(); confetti(); } else celebrate();
    } else if (!voice) {
      // A right answer moves on by itself after a moment (a new name in the corner is given its time first).
      const quick = r.grade === 'correct' && !r.articleWrong && !r.articleMissing && data.params.quickNext > 0 && !offer;   // an invite to a group gets the usual time
      // right: said (a word typed in the language learned), then on by itself; a miss waits for the player
      if (quick && mode === 'feedback') typedNext(3000, rankNow && rankNow !== rankWas ? 1400 : 0);
      else autoNext(Math.max(2500, quick ? data.params.quickNext * 1000 + (rankNow && rankNow !== rankWas ? 1400 : 0) : data.params.autoNext * 1000), true);   // (typed too: on by itself, no Continue to press)
    }
    if (voice) voiceFeedback(r, justMastered);
  }

  // -------------------------------------------------------- sentence rounds
  // Now and then: three short sentences made only of mastered words, to
  // translate. Practice only: a sentence got right refreshes its words, a
  // miss changes nothing. Sentences are spoken by the device's own voice.

  const SENTENCES = window.SENTENCES || [];
  // [hear-he] [en-hear] [he-sent] The hearing card's sentences ([text, English, [word ids]]): the course's SENTENCES (course.js),
  // which serve its sentence rounds too. Hebrew: its own bank (he-sentences.js, recorded as audio-sent/he-<sentKey>.mp3).
  const HEAR_SENT = has('hearing') ? SENTENCES : [];
  const KIND_NAME = { read: 'read', write: 'write', listen: 'listen', speak: 'speak', order: 'order' };

  const ORDER_MAX = 8;   // a sentence of 9 words or more cannot be ordered: it waits until its words are mastered, then comes typed (read first)
  function sentHear() { return !data.muted && !!currentVoice(); }
  function sentLong(t) { return orderTiles(t[0]).length > ORDER_MAX; }
  let sentIdx = null;
  function sentByDe(de) {
    if (!sentIdx) { sentIdx = {}; SENTENCES.forEach(function (t) { sentIdx[t[0]] = t; }); }
    return sentIdx[de] || [de, '', []];
  }
  // A sentence answered (how: 'clean' | 'slip' | 'miss'): the ladder moves it on its forms
  function sentTab() { rankTab(''); }   // a sentence card has no name in its corner
  function sentResult(how) { return how === 'clean' ? 'right' : how === 'slip' ? 'almost' : 'wrong'; }

  // -------------------------------------------------------- question and answer cards
  // A round of three now and then, in turn with the sentence rounds (the same trigger): a German question, heard and
  // shown, and its answer built or written. qa.js: the pairs, which may come (most of the question's words in play, every
  // answer word a friend, longer pairs as friends and good answers grow) and the form each comes in. Each pair keeps its own
  // confidence like a sentence (engine.js: sentAnswer), kept inside: tiles → its template filled from tiles → the
  // template's gap words typed → the whole answer typed.
  const QAX = window.KW_QA || null;
  function qaPair(key) { return (QAX && QAX.byKey[key]) || null; }
  function qaLong(p) { return orderTiles(p.a).length > ORDER_MAX; }   // too many words to order: its template instead
  // The card's top: the round's count, the German question (tapped: heard again)
  function qaHead(p) {
    const s = data.sent;
    $('label').textContent = rideKind() ? T('Questions') : T('Questions · {a}/{b}', { a: s.at || 1, b: s.total || 1 });   // (the owner) a ride: each card its own station, no count of a round
    flag('de');
    rankTab('');
    tapText($('prompt'), p.q);
    $('prompt').classList.remove('listening');
    $('prompt').classList.add('sentence');
    $('prompt').title = T('Play it again');
    $('prompt').onclick = function (e) { e.stopPropagation(); sayText(p.q, 'de'); };
  }
  // Under it, the helps: the question's English on the first form only; the answer's meaning always (it says what to answer)
  function qaSub(p, kind) {
    const sub = $('sub');
    sub.textContent = '';
    sub.className = 'sub qa-sub';
    if (kind === 'tiles') { const q = el('span', 'qa-qen', p.qen); q.lang = ML; q.dir = 'auto'; sub.appendChild(q); }   // [en-qa] the meanings' language (German, Hebrew in the English courses)
    const a = el('span', 'qa-hint', T('Answer: {a}', { a: p.aen }));
    a.lang = ML;
    a.dir = 'auto';
    sub.appendChild(a);
  }
  function showQA(item) {
    const p = qaPair(item.qa);
    if (!p) return;
    if (item.kind === 'tiles' && !qaLong(p)) qaTiles(p, item);
    else if (item.kind === 'tiles') qaPick(p, item);
    else if (item.kind === 'pick') qaPick(p, item);
    else qaTyped(p, item);
    const cur = current;
    setTimeout(function () { if (current === cur) sayText(p.q, 'de'); }, 250);
  }
  // Tiles: the answer's words put in order, as an ordering card (showOrder; orderScore counts it through qaDone)
  function qaTiles(p, item) {
    showOrder({ t: [p.a, p.aen, p.aids], ear: false, again: !!item.again });
    current.qa = { p: p, kind: 'tiles', again: !!item.again };
    $('card').classList.add('is-qa');
    qaHead(p);
    qaSub(p, 'tiles');
  }
  // The answer's template on a line: its fixed words, and a gap for each key word (every word when free). An empty gap
  // holds its word unseen, so the line holds still as it fills. Returns the gaps [{ node, w }].
  function qaLine(line, p, free) {
    const gaps = [];
    QAX.template(p, free).forEach(function (t) {
      if (!t.gap) { line.appendChild(el('span', 'qa-fix', t.w)); return; }
      const tok = el('span', 'qa-tok'), g = el('span', 'qa-gap qa-blank', t.w);
      if (t.pre) tok.appendChild(document.createTextNode(t.pre));
      tok.appendChild(g);
      if (t.post) tok.appendChild(document.createTextNode(t.post));
      line.appendChild(tok);
      gaps.push({ node: g, w: t.w });
    });
    return gaps;
  }
  // Pick: the template's gaps filled in order from tiles (the key words and two that do not belong). A tile that is not the
  // next gap's word stays and shakes its head, a slip. All filled: done (no slip: clean; engine.js: sentHow).
  function qaPick(p, item) {
    mode = 'sort';
    setCard('is-sort is-order is-qa');
    qaHead(p);
    qaSub(p, 'pick');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('verbSort'), line = el('div', 'vs-bin ss-line ord-line qa-line'), tiles = el('div', 'vs-tiles ord-tiles qa-tiles');
    if (HE) tiles.dir = line.dir = 'rtl';   // [he-qa] the Hebrew template reads from the right
    box.textContent = '';
    box.appendChild(line);
    box.appendChild(tiles);
    box.hidden = false;
    document.body.classList.add('sorting');
    const st = { gaps: qaLine(line, p, false), n: 0, miss: 0, done: false, line: line, tiles: tiles, items: [] };
    current = { sent: { de: p.a, en: p.aen, ids: p.aids, kind: 'pick' }, qa: { p: p, kind: 'pick', again: !!item.again, pick: st }, word: null, dir: 'e2d' };
    const cur = current;
    ordShuffle(QAX.gapWords(p).concat(QAX.decoys(p, 2))).forEach(function (it) {
      const b = el('button', ('vs-tile ' + tokCls(it.text)).trim(), it.text);
      b.type = 'button';
      it.node = b;
      st.items.push(it);
      b.addEventListener('click', function (e) { e.stopPropagation(); if (current === cur) qaPickTap(it); });
      tiles.appendChild(b);
    });
    ordCoachSoon(tiles, st.gaps[0] && (st.items.find(function (x) { return x.text.toLowerCase() === st.gaps[0].w.toLowerCase(); }) || {}).text);
    goLabel('skip');
    goSync();
  }
  function qaPickTap(it) {
    const st = current.qa.pick;
    if (mode !== 'sort' || st.done || it.used) return;
    const g = st.gaps[st.n];
    if (it.text.toLowerCase() !== g.w.toLowerCase()) {   // not the next gap's word
      st.miss++;
      fx.keep = true; try { nope(); } finally { fx.keep = false; }
      shake(it.node);
      st.line.classList.remove('no'); void st.line.offsetWidth; st.line.classList.add('no');
      setTimeout(function () { st.line.classList.remove('no'); }, 450);
      return;
    }
    it.used = true;
    tileOut(it.node);   // its place among the tiles stays, empty
    g.node.classList.remove('qa-blank');
    g.node.classList.add('on');
    st.n++;
    st.line.classList.remove('got'); void st.line.offsetWidth; st.line.classList.add('got');
    setTimeout(function () { st.line.classList.remove('got'); }, 400);
    // said in turn, as on an ordering card (ordSpeak), the last word too; a phone has no tick over the word
    tick();   // a word placed is not said: the whole answer is, once all are in (qaPickDone)
    if (st.n < st.gaps.length) return;
    qaPickDone();
  }
  // Enter on a computer: the next gap is filled for you (a slip)
  function qaPickHint() {
    const st = current.qa.pick, g = st && st.gaps[st.n];
    if (!g || st.done) return;
    const it = st.items.find(function (x) { return !x.used && x.text.toLowerCase() === g.w.toLowerCase(); });
    if (!it) return;
    st.miss++;
    qaPickTap(it);
  }
  function qaPickDone() {
    const st = current.qa.pick, p = current.qa.p;
    st.done = true;
    const sc = qaDone(E.sentHow(st.miss), true, !st.miss, st.miss >= 2);
    mode = 'sorted';
    st.line.classList.add('ok');
    if (sc.right) $('card').classList.add('is-correct');
    if (st.tiles.parentNode) st.tiles.remove();   // the tiles' room goes; under the line, the verdict
    const said = el('div', 'ord-said-box'), ver = el('div', 'sub ss-verdict ord-said ok');
    const slips = st.miss ? T(st.miss > 1 ? ' · {n} slips' : ' · {n} slip', { n: st.miss }) : '';
    ver.appendChild(el('span', 'ss-v', T(st.miss ? '✓ Done' : '✓ Right') + slips));
    const note = sc.over ? data.sent.summary : sc.again && !rideKind() ? T('It comes again in this round.') : '';
    if (note) ver.appendChild(el('span', 'ss-en', note));
    said.appendChild(ver);
    $('verbSort').appendChild(said);
    // the chime at once, with the last tap (over the words still being said: they are not cut off), then the answer
    chimeNow();
    // then on by itself once the answer has been said (no Continue to press)
    saidNext(function () { return sayText(p.a, 'de'); }, st.miss ? 1800 : 1200, ordThen);
    goLabel('next');
    goSync();
    renderStats();
  }
  // Type: the template's gap words typed in order (they fill the gaps as they are typed); free: the whole answer typed.
  // On a phone the template is the answer box: the words typed show only in its gaps (the box itself is kept out of sight).
  function qaTyped(p, item) {
    const free = item.kind === 'free';
    mode = 'question';
    setCard('is-sent is-qa qa-typing');
    qaHead(p);
    qaSub(p, item.kind);
    $('keyTab').hidden = true;
    const box = $('verbSort'), line = el('div', 'ss-line qa-line qa-typed');
    if (HE) line.dir = 'rtl';   // [he-qa]
    box.textContent = '';
    box.appendChild(line);
    box.hidden = false;
    current = { sent: { de: p.a, en: p.aen, ids: p.aids, kind: 'write' }, qa: { p: p, kind: item.kind, again: !!item.again }, word: null, dir: 'e2d' };
    current.qa.gaps = qaLine(line, p, free);
    goLabel('check');
    showAnswerBox(true, '');
    qaFill();
  }
  // The typed words into the gaps, in order; the gap being typed (or the next one) is marked
  // The lines of a typed question are its template's gaps: each gap a short line per letter of its word, the letters typed
  // dropping onto them (the states of the answer box's lines, copied over; the box itself stays out of sight)
  function qaMirror() {
    const q = current.qa;
    if (!q || !q.gaps || !ab.cells.length) return false;
    let k = 0;
    q.gaps.forEach(function (g) {
      if (!g.cells) {
        g.node.textContent = '';
        g.node.className = 'qa-gap ab-g';
        g.cells = Array.from(abPlain(g.w)).map(function () { const c = el('span', 'ab-c'); g.node.appendChild(c); return c; });
      }
      g.cells.forEach(function (c) {
        while (ab.cells[k] && ab.cells[k].classList.contains('sp') && !ab.cells[k].textContent.trim()) k++;   // the space between two gaps
        const src = ab.cells[k++];
        if (!src) return;
        if (c.textContent !== src.textContent) c.textContent = src.textContent;
        if (c.className !== src.className) { c.className = src.className; ['--pc', '--d'].forEach(function (k) { const v = src.style.getPropertyValue(k); if (v) c.style.setProperty(k, v); else c.style.removeProperty(k); }); }   // (a letter the game put in jumps here too)
      });
    });
    return true;
  }
  function qaFill() {
    if ($('answer').parentNode.classList.contains('lined') && qaMirror()) return;
    const v = $('answer').value, words = v.trim().split(/\s+/).filter(Boolean), at = !words.length ? 0 : /\s$/.test(v) ? words.length : words.length - 1;
    current.qa.gaps.forEach(function (g, k) {
      g.node.textContent = words[k] || g.w;
      g.node.classList.toggle('on', !!words[k]);
      g.node.classList.toggle('qa-blank', !words[k]);
      g.node.classList.toggle('cur', k === Math.min(at, current.qa.gaps.length - 1));
    });
  }
  $('answer').addEventListener('input', function () { if (mode === 'question' && current && current.qa && current.qa.gaps) qaFill(); });
  // A card done: its pair's confidence moves (engine.js: sentAnswer; how: 'clean' | 'slip' | 'miss'; order: built from tiles)
  // and it leaves the round. right: counted right; again: it comes once more at the round's end, as tiles (not counted then).
  function qaDone(how, order, right, again) {
    const d = data.sent;
    d.queue.shift();
    again = false;   // a miss comes back by the ladder, not once more in the round
    if (right) d.right++;
    const over = roundAnswered(sentResult(how));
    if (over && !rideKind()) d.summary = T('Questions done · {a} of {b} right.', { a: d.right, b: d.total });   // (a ride: no round's tally)
    save();
    return { right: right, again: again, over: over };
  }
  // The template with the typed gap words in it (a gap left empty: …)
  function qaTypedAnswer(p, typedText) {
    const words = typedText.trim().split(/\s+/).filter(Boolean);
    let k = 0;
    return QAX.template(p).map(function (t) { return t.gap ? t.pre + (words[k++] || '…') + t.post : t.w; }).join(' ') + (words.length > k ? ' ' + words.slice(k).join(' ') : '');
  }
  // [he-qa] A Hebrew answer: its words in order, nikud, punctuation and final letters aside (hebrew.js fold); a letter or two forgiven
  function qaGradeHe(target, typed) {
    const want = HEB.fold(target), got = HEB.fold(typed);
    if (!got) return 'wrong';
    const d = editDistance(want, got);
    return d === 0 ? 'correct' : d <= Math.max(1, Math.round(want.replace(/ /g, '').length * 0.08)) ? 'almost' : 'wrong';
  }
  // Words typed freely in a sentence (a question's gaps, a grammar sentence's gaps): each word in play moves its German
  // side (e2d) on its ladder, as a typed word card would. Only a right (or almost) answer: a miss is the sentence's own.
  function typedCredit(words, result) {
    if (!STY || (result !== 'right' && result !== 'almost')) return;
    const idx = storyIdx(), done = {};
    (words || []).forEach(function (t) {
      String(t || '').split(/\s+/).forEach(function (x) {
        const wd = x.replace(/[¿?¡!;.,:"“”„«»]/g, '');
        if (!wd || STY.art(wd, FL, lo)) return;
        const id = STY.match(wd, idx, null, lo, FLC);
        if (!id || done[id] || !byId[id] || byId[id].fn || !met(id)) return;
        done[id] = true;
        storyBook(id, 'e2d', result);
      });
    });
  }
  function submitQA() {
    const q = current.qa, p = q.p, free = q.kind === 'free', typedText = $('answer').value, empty = !typedText.trim();
    const g = empty ? 'wrong' : (HE ? qaGradeHe : gradeGerman)(free ? p.a : QAX.gapWords(p).join(' '), typedText);
    const right = g !== 'wrong';
    if (!free && QAX) typedCredit(QAX.gapWords(p), g === 'correct' ? 'right' : right ? 'almost' : 'wrong');   // the gap words typed: each one's German side on its ladder
    const sc = qaDone(g === 'correct' ? 'clean' : right ? 'slip' : 'miss', false, right, false);
    // typed on the lines (the template's gaps, or the box): the answer is shown there only (boxShown); the gaps stay in sight
    const gapped = !!(q.gaps && q.gaps.length && q.gaps.some(function (x) { return x.cells; }));
    const only = !voiceOn() && (gapped ? abLined() : boxOnly());
    if (only && !gapped) { if (right) abWave(); else abGold(); }
    mode = 'feedback';
    setCard('is-' + (right ? 'correct' : 'wrong') + ' was-sent is-qa');
    if (!(only && gapped)) $('verbSort').hidden = true;
    $('prompt').classList.add('sentence');
    $('prompt').textContent = p.q;
    setSub(only ? '' : p.qen);   // (typed: nothing written under the question)
    $('sub').className = 'sub gold';
    if (right) rightAnswer(); else buzz();
    if (q.gaps) {   // the gaps' lines: green in a wave, letter by letter (abWave's pop: the letters up, their lines staying); a miss: the right words in gold
      const all = [];
      q.gaps.forEach(function (g) {
        const want = Array.from(abPlain(g.w));
        (g.cells || []).forEach(function (c, i) {
          c.classList.remove('next', 'kept', 'bad', 'drop');
          if (right) { c.classList.add('ab-ok'); all.push(c); } else if (only) { c.textContent = want[i] || ''; c.classList.add('typed'); }
        });
        if (!right && only && g.cells) g.node.classList.add('qa-gold');
      });
      if (all.length) { abStagger(all); kbFold(typedText); }
    }
    $('answerArea').hidden = true;
    $('feedback').hidden = false;
    setVerdict(g === 'correct' ? 'Correct' : g === 'almost' ? 'Close enough' : empty ? 'Here it is' : 'Not quite');
    $('typedKey').textContent = 'You typed';
    const row = $('typedRow');
    row.textContent = '';
    row.appendChild(el('span', '', free ? typedText.trim() : qaTypedAnswer(p, typedText)));   // the gap words typed, in their answer
    row.hidden = $('typedKey').hidden = empty || g === 'correct';   // right: the answer in green says it all (it fits a small phone over the keys)
    $('correctRow').textContent = p.a;
    $('correctRow').classList.remove('plain', 'one');
    boxShown(only, right);
    const notes = $('notes');
    notes.textContent = '';
    const en = el('div', '', p.aen);
    en.lang = ML;   // [en-qa]
    en.dir = 'auto';
    if (!only) notes.appendChild(en);   // (typed: the answer's meaning is not written under it either)
    if (sc.over) notes.appendChild(el('div', '', data.sent.summary));
    goLabel('next');
    $('keyTab').hidden = false;
    renderStats();
    if (!right && !empty) shake($('card'));
    saidNext(function () { return sayText(p.a, 'de'); }, right ? 1200 : 1800);   // the answer said, then on by itself (a miss too: no Continue to press)
  }
  function sayText(text, lang) {
    if (data.muted && !voiceOn()) return Promise.resolve(false);
    return lang === 'de' ? sentDe(text) : speakAsync(text, lang);
  }
  // A German sentence has a recording, named after its text; without one the device's voice reads it.
  function sentKey(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  // A form of a verb (a tense card) has its own recording, per course; without one the device's voice reads it.
  function formSay(it) {
    if (!it.verb) return HE ? ssSay(it.de) : sentDe(it.de);   // [he-grammar] a Hebrew sentence: audio-sent/he-…
    return playUrl('audio-verb/' + FLC + '-' + sentKey(it.de) + '.mp3', it.de).then(function (ok) { return ok === false ? speakAsync(it.de, 'de') : ok; });
  }
  let sentTalking = 0;   // a sentence being said: a word placed meanwhile does not cut it off
  // Words placed in a sentence are said as they come, each on its own. A sentence with a recording and its words' times says
  // each word from that recording (ordClip, below). Without one, or with the words in another order than the recording's, each
  // word is said by its own recording or the voice; placed faster than they are said, the ones waiting take their turn.
  // A word is said to its end: the next one waits for it (two voices never overlap, a word is never cut in half).
  // Every word placed is queued (taps faster than the words: they wait their turn, none dropped); a sentence being said, or
  // the card's recording saying its words, goes on to its end first. The sentence when the line is full waits for the queue
  // (ordThen). A new card drops what is still waiting.
  let ordQ = [], ordBusy = false;
  function ordSpeak(text, en) {
    ordQ.push({ t: text, en: en, cur: current });
    if (ordBusy) return;
    ordBusy = true;
    afterPaint(ordRun);   // the tile moves first; the voice starts after that frame
  }
  function ordPending() { return ordBusy || ordQ.length > 0 || ordClipBusy(); }   // words placed still being said, or waiting
  // fn once the words placed have all been said (the recording too). A new card drops it.
  function ordThen(fn) {
    const cur = current, t0 = Date.now();
    afterPaint(function go() {   // never inside the tap: the card's frame first
      if (current !== cur) return;
      if (ordPending() && Date.now() - t0 < 15000) { setTimeout(go, 50); return; }   // (each word has its own safety net: this one only if all else fails)
      fn();
    });
  }
  // fn once the next frame has been drawn (sound and voice never hold up a tile moving); a frame that does not come
  // (a busy or hidden page) does not hold it up long either
  function afterPaint(fn) {
    let done = false;
    const go = function () { if (!done) { done = true; fn(); } };
    requestAnimationFrame(function () { setTimeout(go, 0); });
    setTimeout(go, 120);
  }
  function ordRun() {
    ordQ = ordQ.filter(function (x) { return x.cur === current; });
    if (!ordQ.length || data.muted) { ordQ = []; ordBusy = false; return; }
    ordBusy = true;
    if (sentTalking || ordClipBusy()) { setTimeout(ordRun, 50); return; }   // a sentence, or the recording saying its words: to its end first
    const x = ordQ.shift();   // one word at a time, each on its own (never run together)
    const url = ordPreUrl(x.t, x.en), lang = x.en ? 'en' : 'de';
    // a word with a recording (fetched when the card opened): from memory, on the one player; else the device's voice
    const say = url ? ordVoiceDone().then(function () { return playUrl(url, x.t); }).then(function (ok) { return ok === false ? ordVoice(x.t, lang) : ok; }) : ordVoice(x.t, lang);
    Promise.race([say, wait(url ? 4000 : 2600)]).then(ordRun, ordRun);   // only a safety net: the word ends first
  }
  // A word said by the device's voice, queued after the one before: never cancel() between words (a phone often drops the
  // word spoken right after a cancel), and nothing cancelled when nothing else is talking. Its end: onend, else 2.5 s.
  let ordUtt = null;
  const ordUtts = [];   // kept until they end (a phone forgets an utterance nobody holds, and its onend with it)
  function ordVoice(text, lang) {
    return new Promise(function (resolve) {
      if (!synth || !window.SpeechSynthesisUtterance) { resolve(false); return; }
      const u = new SpeechSynthesisUtterance(text);
      if (lang === 'de') {
        const v = currentVoice();
        if (!v) { resolve(false); return; }
        u.voice = v; u.lang = v.lang; u.rate = 0.9;
      } else u.lang = MLV;
      sndLog('speech', text, '', lang);
      let done = false;
      const fin = function () {
        if (done) return;
        done = true;
        clearTimeout(t);
        const i = ordUtts.indexOf(u);
        if (i >= 0) ordUtts.splice(i, 1);
        if (ordUtt === u) ordUtt = null;
        resolve(true);
      };
      const t = setTimeout(fin, 2500);
      u.onend = u.onerror = fin;
      ordUtts.push(u);
      ordUtt = u;
      if (playFin) playFin('stop');   // (nothing of the queue's is playing now: the word before has ended)
      try { if (!player.paused) player.pause(); } catch (e) { /* nothing playing */ }
      afterFx(function () { if (!done) synth.speak(u); });
    });
  }
  // the queue's own voice ended (a recording next would cancel it: playUrl stops the voice)
  function ordVoiceDone() {
    const t0 = Date.now();
    return new Promise(function (resolve) {
      (function look() { if (ordUtt && synth && synth.speaking && Date.now() - t0 < 2500) setTimeout(look, 40); else resolve(); })();
    });
  }

  // ---- the words' own recordings, fetched when an ordering card opens (into memory: a tap never waits on the network)
  // An English word: any recording that says exactly it (the course's words, and every course's English meanings, whose
  // files are named after what they say). A German word: the game's word of that form (not a noun: that one has its article).
  let enFiles = null;
  function enSlug(s) { return String(s).toLowerCase().replace(/[’']/g, '-').replace(/\([^)]*\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function enFileMap() {
    if (enFiles && enFiles.src === WORDS) return enFiles.map;
    enFiles = { src: WORDS, map: {} };
    const m = enFiles.map, put = function (k, path) { if (k && path && !m[k]) m[k] = path; };
    if (FLC === 'en') WORDS.forEach(function (w) { if (AUDIO[w.id]) put(enSlug(w.de), AUDIO_DIR + AUDIO[w.id] + '.mp3'); });   // the course's own words
    const own = window.AUDIO_EN_WORDS || {};
    Object.keys(own).forEach(function (id) { const f = own[id]; if (f) put(f.replace(/^w-/, ''), 'audio-en/' + f + '.mp3'); });
    [['audio-en/', window.KW_EN_FILES], ['audio-he-en/', window.AUDIO_HE_EN], ['audio-es-en/', window.AUDIO_ES_EN], ['audio-el-en/', window.AUDIO_EL_EN],
      ['audio-ru-en/', window.AUDIO_RU_EN], ['audio-pl-en/', window.AUDIO_PL_EN]].forEach(function (s) {
      const map = s[1] || {};
      Object.keys(map).forEach(function (id) { const f = map[id]; if (f && f.charAt(0) !== '_') put(f, s[0] + f + '.mp3'); });
    });
    return m;
  }
  function ordClipUrl(text, en) {
    if (en || FLC === 'en') return enFileMap()[enSlug(text)] || '';
    if (!formWord || formWord.src !== WORDS) {
      formWord = { src: WORDS, map: {} };
      WORDS.forEach(function (w) { const k = lo(w.de); if (!w.art && AUDIO[w.id] && !formWord.map[k]) formWord.map[k] = w; });
    }
    const w = formWord.map[lo(text)];
    return w ? AUDIO_DIR + AUDIO[w.id] + '.mp3' : '';
  }
  window.kwOrdClipUrl = ordClipUrl;   // for tests
  let ordPre = { cur: null, map: {}, blobs: [] };
  function ordPreKey(text, en) { return (en ? 'en:' : '') + text; }
  function ordPreUrl(text, en) {   // the word's recording: from memory when fetched, else the file
    if (ordPre.cur !== current) return ordClipUrl(text, en);
    const p = ordPre.map[ordPreKey(text, en)];
    return p ? p.blob || p.url : ordClipUrl(text, en);
  }
  function ordPrep(words, en) {
    if (data.muted || !window.fetch || !window.URL || !URL.createObjectURL) return;
    if (ordPre.cur !== current) {   // a new card: the last card's copies go (not the one the player still holds)
      ordPre.blobs.forEach(function (b) { if (player.src !== b) URL.revokeObjectURL(b); });
      ordPre = { cur: current, map: {}, blobs: [] };
    }
    const pre = ordPre;
    words.forEach(function (w) {
      const key = ordPreKey(w, en), url = ordClipUrl(w, en);
      if (!url || pre.map[key]) return;
      const p = pre.map[key] = { url: url, blob: '' };
      fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) {
        if (ordPre !== pre) return;
        p.blob = URL.createObjectURL(b);
        pre.blobs.push(p.blob);
      }).catch(function () { if (ordPre === pre) delete pre.map[key]; });   // no such file: the voice says it
    });
  }

  // ---- an ordering card's recording, said as its words are placed
  // The recording has its words' times (audio-sent/<key>.json, made by tools/sent_times.py). While the tiles placed are the
  // sentence's start, each word placed is said on its own, from the recording: its part of it, then a short breath, then the
  // next word placed (words placed quickly wait their turn: never run together into the whole sentence). The file is fetched when the card opens, so the
  // first word starts at once. No times, or the words in another order: ordSpeak, word by word.
  let oc = null;   // the card's: { cur, de, words, w: [[start, end] s per word], src, ready, fail, off, n placed, said: the next word to say, stop: the last to say, run }
  const ocBlobs = [];
  function ocAlign(words, list) {   // the recording's words to the tiles: [[start s, end s] per tile], or null
    if (!Array.isArray(list)) return null;
    const norm = function (x) { return String(x).toLowerCase().replace(/[^0-9a-zäöüßàâçéèêëîïôûùœæáíóúñ]/g, ''); };
    const rec = list.map(function (x) { return [x[0] / 1000, x[1] / 1000, norm(x[2])]; }).filter(function (x) { return x[2]; });
    const out = [];
    let j = 0;
    for (let k = 0; k < words.length; k++) {
      const want = norm(words[k]);
      if (!want || j >= rec.length) return null;
      let got = '', a = rec[j][0], b = a;
      while (got.length < want.length && j < rec.length) { got += rec[j][2]; b = rec[j][1]; j++; }
      if (got !== want) return null;
      out.push([a, b]);
    }
    return j === rec.length ? out : null;
  }
  function ordClip(de, words) {
    oc = null;
    if (HE) return;   // [he-sent] no word times for the Hebrew recordings (audio-sent/he-*.json): the words one by one, the whole sentence from its recording
    if (data.muted || !window.fetch || !window.URL || !URL.createObjectURL) return;
    const o = oc = { cur: current, de: de, words: words, w: null, src: '', ready: false, fail: false, off: false, n: 0, said: 0, stop: -1, run: null, whole: false, want: false, late: 0 };
    const base = 'audio-sent/' + (FL === 'de' ? '' : FLC + '-') + sentKey(de);
    const get = function (url, how) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r[how](); }); };
    get(base + '.json', 'json').then(function (j) {
      const w = ocAlign(words, j && j.w);
      if (!w) throw new Error('times');
      return get(base + '.mp3', 'blob').then(function (b) { o.w = w; return b; });
    }).then(function (b) {
      o.src = URL.createObjectURL(b);
      o.url = base + '.mp3';
      ocBlobs.push(o.src);
      while (ocBlobs.length > 3) { const old = ocBlobs.shift(); if (player.src !== old) URL.revokeObjectURL(old); }
      if (o.fail) return;
      o.ready = true;
      if (oc !== o || current !== o.cur) return;
      // the player free: it takes the recording now, so the first word starts at once
      if (!playFin && player.paused && !(synth && synth.speaking)) { try { player.src = o.src; player.load(); } catch (e) { /* on the first word */ } }
      ocFlush(o);
    }).catch(function () { ocGiveUp(o); });
  }
  function ocGiveUp(o, voice) {   // no recording after all: what waited for it is said the other way (voice: the recording would not play: the device's voice)
    if (o.fail) return;
    o.fail = true;
    if (oc !== o || current !== o.cur || o.run) return;
    if (o.want) { o.want = false; if (voice) sentVoice(o.de); else sayText(o.de, 'de'); return; }
    for (let k = o.said; k <= o.stop; k++) ordSpeak(o.words[k], false);
  }
  function ocWait(o) { if (!o.late) o.late = setTimeout(function () { if (!o.ready) ocGiveUp(o); }, 1500); }   // a slow network: not held up long
  function ordClipBusy() {
    const o = oc;
    return !!o && o.cur === current && (!!o.run || (!o.fail && o.said <= o.stop) || (!o.ready && !o.fail && o.want));   // (words placed still to say, one by one)
  }
  // The whole sentence from the recording (a heard card, its 🔊, the card done); false: it has none
  function ordWhole(de) {
    const o = oc;
    if (!o || o.fail || o.de !== de || o.cur !== current || data.muted) return false;
    o.want = true;
    if (o.run) o.run.fin('stop');   // from the start again
    if (o.ready) ocFlush(o); else ocWait(o);
    return true;
  }
  function ordClipFluent(de) { return !!oc && oc.de === de && oc.cur === current && oc.whole; }   // the sentence was said in one go, start to end
  function ocFlush(o) {
    if (o !== oc || current !== o.cur || o.run || !o.ready || o.fail) return;
    if (sentTalking) { if (!o.hold) o.hold = setTimeout(function () { o.hold = 0; ocFlush(o); }, 50); return; }   // a sentence being said: to its end first
    if (o.want) { o.want = false; ocStart(o, 0, true); return; }
    if (o.said <= o.stop) ocStart(o, o.said, false);
  }
  function ocStart(o, from, whole) {
    if (playFin) playFin('stop');
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    if (playing) playing.pause();
    const last = o.w.length - 1, run = { from: from, whole: whole, t: o.w[from][0], timer: 0, safe: 0, n0: o.n };
    if (whole) o.stop = last;
    let done = false;
    const fin = function (v) {   // v: 'end' (stopped at the last word placed), true (the recording ended), 'stop' (something else took over), false (it could not play)
      if (done) return;
      done = true;
      clearTimeout(run.timer);
      clearTimeout(run.safe);
      if (playFin === fin) { playFin = null; player.onended = player.onerror = null; }
      if (o.run === run) o.run = null;
      if (run.unwatch) run.unwatch();
      if (v === false && o.src !== o.url) { o.src = o.url; ocStart(o, from, whole); return; }   // a phone that will not play the fetched copy: the file itself
      if (v === false) { o.said = from; if (whole) o.want = true; ocGiveUp(o, true); return; }   // (the whole sentence: the voice says it)
      if (whole) { o.said = Math.max(o.said, run.n0); o.stop = o.n - 1; } else o.said = from + 1;   // heard whole: the words placed before it are said; one placed meanwhile is still to say
      if (!whole && v === 'end' && o.said <= o.stop) { run.gap = setTimeout(function () { ocFlush(o); }, 110); return; }   // the next word placed: on its own, after a short breath
      ocFlush(o);   // a word placed just as it stopped
    };
    run.fin = fin;
    o.run = run;
    sndLog('run', o.de, o.src, from + '-' + o.stop);
    playFin = fin;
    player.onended = function () { fin(true); };
    player.onerror = function () { fin(false); };
    const watch = function () {   // stops at the end of its word (a word placed is said on its own, one after another); the whole sentence: to its end
      if (done) return;
      const end = whole ? o.stop : from;
      if (end >= last) return;   // to the end: onended
      const left = o.w[end][1] - player.currentTime;
      if (left <= 0.012) { if (!player.paused) player.pause(); fin('end'); return; }
      run.timer = left < 0.07 && !player.paused ? setTimeout(watch, Math.max(0, left * 1000 - 10)) : setTimeout(watch, 16);
    };
    const go = function () {
      if (done) return;
      if (player.src !== o.src) player.src = o.src;
      const seek = function () { if (Math.abs(player.currentTime - run.t) > 0.03) { try { player.currentTime = run.t; } catch (e) { /* not ready */ } } };
      if (player.readyState >= 1) seek(); else player.addEventListener('loadedmetadata', seek, { once: true });
      player.kwAt = Date.now();
      const p = player.play();
      if (p && p.catch) p.catch(function (err) { fin(err && err.name === 'AbortError' ? 'stop' : false); });
      // a safety net: a phone that never ends it (no time going on, no 'ended') does not hold up the words after it
      const to = whole ? o.w[last][1] : o.w[from][1];
      run.safe = setTimeout(function () { if (done) return; try { if (!player.paused) player.pause(); } catch (e) { /* ignore */ } fin(whole || from >= last ? true : 'end'); }, (to - run.t) * 1000 + 2000);
      // taken but silent (its time not moving: a phone that neither plays it nor says why): it could not play, the next way says it
      run.unwatch = clipStartWatch(run.t, function () { if (done) return; try { if (!player.paused) player.pause(); } catch (e) { /* ignore */ } fin(false); }, o.src !== o.url ? BLOB_START : SAY_START);   // (the copy in memory starts at once)
      watch();
    };
    // the answer sound first (a phone plays one sound at a time; the whole sentence after the chime everywhere)
    const w = (COARSE || whole) && fx.until ? fx.until - Date.now() : 0;
    if (w > 0) run.timer = setTimeout(go, Math.min(w, 900) + 20); else go();
  }
  function sentDe(text) {
    const mine = ++sentTalking, end = function (ok) { if (sentTalking === mine) sentTalking = 0; return ok; };
    if (FLC === 'en') return ssSay(text).then(end, end);   // the English courses' sentences: their recording, else the online voice
    if (HE) return ssSay(text).then(end, end);   // [he-qa] [hear-he] the Hebrew course's sentences (questions, hearing cards): audio-sent/he-<key>.mp3, else the voice
    return playUrl('audio-sent/' + sentKey(text) + '.mp3', text, '', SAY_START).then(function (ok) { return ok === false ? speakAsync(text, 'de', VOICE_START) : ok; }).then(end, end);
  }
  // A sentence said by the device's voice only (its recording would not play)
  function sentVoice(text) {
    if (data.muted && !voiceOn()) return Promise.resolve(false);
    const mine = ++sentTalking, end = function (ok) { if (sentTalking === mine) sentTalking = 0; return ok; };
    return speakAsync(text, 'de', VOICE_START).then(end, end);
  }
  // A sentence's recording that a phone takes (play() goes through) and then keeps silent, with no error and no end: its
  // time not moving SAY_START ms after play() means it could not play, and the voice says the sentence instead. Without
  // this the answer of a question or sentence card waited out the clip's safety net in silence (5 s and more), then went on.
  const SAY_START = 1500, BLOB_START = 800, VOICE_START = 1200;   // BLOB_START: the fetched copy (in memory); VOICE_START: the device's voice not started by then (a phone's voice not woken): not waited for
  function clipStartWatch(t0, bad, ms) {
    const at = Date.now(), most = ms || SAY_START;
    const look = setInterval(function () {
      if (!player.paused && player.currentTime > (t0 || 0) + 0.05) { clearInterval(look); return; }   // sounding
      if (Date.now() - at >= most) { clearInterval(look); bad(); }
    }, 100);
    return function () { clearInterval(look); };
  }
  function showSentence(item) {
    if (item.qa) { showQA(item); return; }
    if (item.kind === 'order') { showOrder(item); return; }
    const t = SENTENCES[item.i], s = data.sent, kind = item.kind;
    const toGerman = kind === 'write' || kind === 'speak';
    mode = 'question';
    current = { sent: { de: t[0], en: t[1], ids: t[2], kind: kind }, dir: toGerman ? 'e2d' : 'd2e', word: null };
    setCard('is-sent');
    $('label').textContent = rideKind() ? T('Sentences · {k}', { k: T(KIND_NAME[kind]) }) : T('Sentences · {a}/{b} · {k}', { a: s.at || 1, b: s.total || 1, k: T(KIND_NAME[kind]) });   // [en-hear] in the player's language
    flag(toGerman ? 'en' : 'de');
    sentTab(t[0]);
    if (kind === 'listen' || toGerman) $('prompt').textContent = kind === 'listen' ? '🔊' : t[1];
    else tapText($('prompt'), t[0], function () { if (mode === 'question' && current.sent) current.sent.tapped = true; });   // a word looked up: the translation counts as a hint
    if (HE) $('prompt').dir = 'auto';   // [he-sent] a Hebrew sentence reads from the right (its full stop on the left); setCard clears it
    $('prompt').classList.add(kind === 'listen' ? 'listening' : 'sentence');
    $('prompt').title = kind === 'listen' ? 'Play it again' : '';
    goLabel('check');
    $('keyTab').hidden = toGerman;
    if (voiceOn()) { voiceSentence(); return; }
    setSub(kind === 'listen' ? 'Listen and type the sentence in English · Space plays it again' :
      toGerman ? 'Type this sentence in German' : 'Type this sentence in English');
    showAnswerBox(toGerman, '');
    if (!toGerman) sayText(t[0], 'de');
  }
  function sentenceReplay() {
    const c = current.sent;
    if (current.qa) { sayText(mode === 'feedback' || mode === 'sorted' ? current.qa.p.a : current.qa.p.q, 'de'); return; }   // a question card: its question (once answered, the answer)
    if (mode === 'feedback' || mode === 'sorted' || c.kind === 'read' || c.kind === 'listen' || c.ear) { if (!(c.kind === 'order' && ordWhole(c.de))) sayText(c.de, 'de'); }   // an ordering card: its recording, already fetched
  }

  // ---- an ordering card: the sentence's German words as tiles, put in order on the line
  // (dragged there, or tapped in order; a tile on the line tapped goes back). Checked when the line is full.
  let capSet = null;   // words written with a capital inside a sentence: nouns and names
  function ordClean(x) { return x.replace(/^[„“”"»«‚‘'(\[¿¡–-]+|[.,!?;:"“”»«‘’)\]…–-]+$/g, ''); }
  function capWords() {
    if (capSet) return capSet;
    capSet = {};
    BASE.forEach(function (w) { if (w.art) capSet[w.de] = true; });
    SENTENCES.forEach(function (t) {
      const parts = t[0].split(/\s+/);
      for (let k = 1; k < parts.length; k++) {
        const x = ordClean(parts[k]);
        if (/^[A-ZÄÖÜ]/.test(x) && x !== 'Sie' && !/[.!?:]["“”»«]?$/.test(parts[k - 1])) capSet[x] = true;
      }
    });
    return capSet;
  }
  // The tiles of a sentence: its words without punctuation, the first one small unless it is a noun or a name.
  function orderTiles(de, en) {
    const out = de.split(/\s+/).map(ordClean).filter(function (x) { return /[0-9A-Za-zÄÖÜäöüßא-ת]/.test(x); });   // [he-qa] Hebrew letters too
    if (out.length) {
      const f = out[0];
      const keep = capWords()[f] || (f === 'Sie' && en && /\byou\b/i.test(en)) || /^[A-ZÄÖÜ]{2,}$/.test(f);
      if (!keep) out[0] = f.charAt(0).toLowerCase() + f.slice(1);
    }
    return out;
  }
  let formWord = null;   // the game's words by form (not nouns: those have their article), for a sentence's word said on its own (ordClipUrl)
  // A word of the game said, to its end (the promise ends with it).
  function wordSay(w) {
    if (data.muted || window.KW_QUIET) return Promise.resolve(false);
    const text = E.display(w), url = AUDIO[w.id] ? AUDIO_DIR + AUDIO[w.id] + '.mp3' : navigator.onLine !== false ? liveUrl(text, FLC) : '';
    if (!url) return speakAsync(text, 'de');
    return playUrl(url).then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });
  }
  // A sentence's words as tiles' items, shuffled, and not already in order
  function ordShuffle(words) {
    let items = words.map(function (w, k) { return { text: w, ok: [], k: k }; });
    for (let n = 0; n < 6; n++) {
      items = items.map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
      if (items.map(function (x) { return x.text; }).join(' ') !== words.join(' ')) break;
    }
    return items;
  }
  // English words written with a capital inside a sentence (names): the first English tile keeps its capital then
  let enCapSet = null;
  function enCaps() {
    if (enCapSet && enCapSet.src === SENTENCES) return enCapSet.map;
    enCapSet = { src: SENTENCES, map: {} };
    SENTENCES.forEach(function (t) {
      const parts = String(t[1] || '').split(/\s+/);
      for (let k = 1; k < parts.length; k++) {
        const x = parts[k].replace(/^[„“”"»«‚‘'(\[–-]+|[.,!?;:"“”»«‘’')\]…–-]+$/g, '');
        if (/^[A-Z]/.test(x) && !/^I('|$)/.test(x) && !/[.!?:]["“”»«']?$/.test(parts[k - 1])) enCapSet.map[x] = true;
      }
    });
    return enCapSet.map;
  }
  // [talk] (the owner) Small Talk Express: the foreign sentence put in order from 2 to 5 tiles of a few words each, cut where a
  // reader would pause (story.js meanCuts), not word by word. How many: the player's tier (struggling, normal, strong), and
  // how this sentence or question went before (missed last time: one step easier; right twice in a row: one step harder);
  // the card again after a miss: the easiest. Easiest 2 tiles, then 3 (4 for a long one), hardest 5 (a short one: a word
  // a tile). -1: not a ride card (word by word, as ever).
  function talkLevel(item) {
    const S = data.lad, c = ladCard;
    if (!S.ride || S.ride.kind !== 'mystery' || !c || (c.type !== 'sentence' && c.type !== 'question') || /^(st|ss):/.test(c.key || '')) return -1;
    let lv = { struggling: 0, normal: 1, strong: 2 }[L.tierOf(S)];
    if (lv === undefined) lv = 1;
    const rec = ((c.type === 'question' ? S.qas : S.sents) || {})[c.key];
    if (rec && rec.n) { if (!rec.r) lv--; else if (rec.r >= 2) lv++; }
    if (item && item.again) lv = 0;
    return Math.max(0, Math.min(2, lv));
  }
  // [min, most] tiles and what one more is worth: struggling 2; normal 3 (a long one: 3 or 4); strong 5 (4 when a fifth cut
  // would break the sense)
  function talkTileCount(n, lv) { return lv <= 0 ? [2, 2, 0] : lv >= 2 ? [4, 5, 4] : n <= 6 ? [3, 3, 0] : [3, 4, 0]; }
  // (the owner) the player's tier as a level for word tiles everywhere: struggling 0, normal 1, strong 2
  function tierLv() { const lv = { struggling: 0, normal: 1, strong: 2 }[L.tierOf(data.lad)]; return lv === undefined ? 1 : lv; }
  function talkTiles(de, words, lv) {
    const c = talkTileCount(words.length, lv), n = c[1];
    if (words.length <= n) return words;
    const lang = HE ? 'he' : FLC === 'en' ? 'en' : FLC === 'de' ? 'de' : '';
    const cut = STY && STY.meanCuts ? STY.meanCuts(de, null, n, lang, { exact: true, min: c[0], lean: c[2] || undefined, tiles: words }) : null;
    return cut && cut.length >= c[0] && cut.length <= n ? cut : tilesGroup(words, n);
  }
  window.kwTalkTiles = function (de, lv) { return talkTiles(de, orderTiles(de), lv); };   // for tests
  // The orders a line of word runs may follow: each order of the words that the runs make up, as runs
  function runOrders(orders, runs) {
    const rw = runs.map(function (r) { return r.split(' '); }), out = [];
    orders.forEach(function (g) {
      const used = [], seq = [];
      for (let at = 0; at < g.length;) {
        let hit = -1;
        for (let k = 0; k < rw.length && hit < 0; k++) if (!used[k] && rw[k].every(function (w, j) { return g[at + j] === w; })) hit = k;
        if (hit < 0) return;
        used[hit] = true; seq.push(runs[hit]); at += rw[hit].length;
      }
      out.push(seq);
    });
    return out.length ? out : [runs];
  }
  // A tile's text: a run of words keeps each noun's colour on its own word
  function tileText(b, text) {
    if (FL !== 'de' || !/\s/.test(text)) return;
    b.textContent = '';
    text.split(' ').forEach(function (w, k) {
      if (k) b.appendChild(document.createTextNode(' '));
      const c = tokCls(w);
      if (c) b.appendChild(el('span', c, w)); else b.appendChild(document.createTextNode(w));
    });
  }
  function showOrder(item) {
    const t = item.t || SENTENCES[item.i], s = data.sent, single = orderTiles(t[0], t[1]), lv = talkLevel(item);   // item.t: a question card's answer [German, English, ids]
    const words = lv >= 0 ? talkTiles(t[0], single, lv) : single;
    mode = 'sort';
    setCard('is-sort is-order');
    $('label').textContent = rideKind() ? T('Sentences · {k}', { k: T(KIND_NAME.order) }) : T('Sentences · {a}/{b} · {k}', { a: s.at || 1, b: s.total || 1, k: T(KIND_NAME.order) });
    flag(item.ear ? 'de' : 'en');
    sentTab(t[0]);
    $('prompt').textContent = item.ear ? '🔊' : t[1];
    $('prompt').classList.add(item.ear ? 'listening' : 'sentence');
    $('prompt').title = item.ear ? T('Play it again') : '';
    setSub(item.ear ? 'Put the words in the order you hear them' : 'Put the German words in order');
    $('sub').className = 'sub';
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('verbSort'), tiles = el('div', 'vs-tiles ord-tiles'), line = el('div', 'vs-bin ss-line ord-line');
    if (HE) tiles.dir = line.dir = 'rtl';   // [he-qa] a Hebrew answer is put in order from the right
    line.dataset.k = 0;   // a dragged tile finds the line by this
    box.textContent = '';
    box.appendChild(tiles);
    box.appendChild(line);
    const items = ordShuffle(words);
    const pl = { key: 'line', name: '', many: true, line: true, node: line };
    // a heard card has a second part: its English, put in order the same way (only where the meanings are English)
    const enWords = item.ear && !CO.ui && !CO.ml && !/[֐-׿]/.test(t[1]) ? E.enTiles(t[1], enCaps()) : [];
    current = { sort: { id: null, kind: 'order', order: true, miss: 0, left: items.length, pick: null, places: [pl], items: items, words: words, orders: words === single ? orderOrders(t[0], words) : runOrders(orderOrders(t[0], single), words), runs: words !== single, placed: [], tiles: tiles, line: line },
      sent: { i: item.i, de: t[0], en: t[1], ids: t[2], kind: 'order', ear: !!item.ear, again: !!item.again, enWords: enWords.length >= 2 ? enWords : null }, word: null, dir: 'e2d' };
    items.forEach(function (it) {
      const b = el('button', ('vs-tile ' + tokCls(it.text)).trim(), it.text);
      b.type = 'button';
      tileText(b, it.text);
      it.node = b;
      sortDrag(b, it);
      b.addEventListener('click', function () {   // the sentence done: a word tapped shows its meaning
        const s = current && current.sort;
        if (mode !== 'sorted' || !s || !s.checked || s.items !== items || !it.placed) return;
        if (performance.now() - s.doneAt < 600) return;   // the click of the tap that put the last word in (on whatever word is under the finger now): no bubble
        if (COARSE) ordTip(it); else kfRing(b);
      });
      tiles.appendChild(b);
    });
    box.hidden = false;
    document.body.classList.add('sorting');
    lineHold(line, words);
    kfHint(box);
    ordCoachSoon(tiles, words[0]);
    goLabel('skip');
    goSync();
    ordClip(t[0], words);   // its recording and its words' times, fetched now: the first word placed starts at once
    const cur = current;
    ordPrep(words, false);   // and each word's own recording (said word by word in another order, or without the sentence's)
    if (enWords.length >= 2) ordPrep(enWords, true);
    // the words' meanings (shown when the sentence is done) looked up now, while the player reads the card, not on the last tap
    setTimeout(function () { if (current === cur && !cur.sort.checked) { items.forEach(function (x) { ordMeaning(cur.sort, x); }); ordWarm(box); } }, 700);
    if (current.sent.enWords) setTimeout(function () { if (current === cur && !cur.sort.enWrong) cur.sort.enWrong = ordWrongEn(cur.sent); }, 400);   // "which is its English?" made ready while the German is put in order
    if (item.ear) {
      const de = t[0], hear = function () { if (!ordWhole(de)) sayText(de, 'de'); };
      $('prompt').onclick = function (e) { e.stopPropagation(); hear(); };
      setTimeout(function () { if (current && current.sent && current.sent.de === de && mode === 'sort') hear(); }, 250);
    }
  }
  // The verdict's line laid out once, out of sight, while the first card is read: its first layout (the ✓ and its font) is
  // slow on a phone, and would otherwise come with the last tap
  let ordWarmed = false;
  function ordWarm(box) {
    if (ordWarmed || !box) return;
    ordWarmed = true;
    const said = el('div', 'ord-said-box'), ver = el('div', 'sub ss-verdict ord-said ok');
    ver.appendChild(el('span', 'ss-v', T('✓ Right') + ' ' + T('✓ Done') + ' ' + T('✓ Also possible{s}', { s: '' })));
    ver.appendChild(el('span', 'ss-en', '1'));
    said.appendChild(ver);
    said.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;';
    box.appendChild(said);
    said.getBoundingClientRect();
    said.remove();
  }
  // An ordering card done: its verdict (said, already under the line) stays there when it fits above the buttons; else it
  // goes into the room the words left above the line (`tiles`, its empty slots), held at its height. Either way the line
  // and its words do not move: they only turn green.
  function ordSaidFit(said, tiles) {
    if (!said || !tiles || !tiles.isConnected || tiles.contains(said)) return;
    const card = $('card'), go = $('goRow'), g = go && !go.hidden ? go.getBoundingClientRect() : null;
    const lim = g && g.height ? g.top : card.getBoundingClientRect().bottom;
    const b = said.getBoundingClientRect().bottom, room = tiles.getBoundingClientRect().height;
    if (b <= lim - 2 || said.offsetHeight > room + 2) return;   // room under the line (or none above it either: left under it)
    tiles.style.height = room + 'px';
    tiles.style.minHeight = '0';
    tiles.style.position = 'relative';
    tiles.textContent = '';
    said.style.cssText = 'position:absolute;left:0;right:0;top:0;margin:0;';
    tiles.appendChild(said);
  }
  // The wrong choice of "which is its English?": another sentence's English of about its length (one of the 8 closest, at random)
  let enLens = null;
  // The wrong choice is a near miss: the sentence itself with one person word swapped (he/she, we/they, my/your, our/their),
  // else the sentence that shares the most words with it, of about its length
  const EN_SWAP = { he: 'she', she: 'he', we: 'they', they: 'we', my: 'your', your: 'my', our: 'their', their: 'our', him: 'them', them: 'him' };
  function enSwap(t) {
    const spots = [];
    const full = FL === 'de' || FL === 'he';   // he/she, we/they: only where the sentence shows who (Spanish "tiene" is he or she)
    t.replace(/[A-Za-z]+/g, function (w, at) { const k = w.toLowerCase(); if (EN_SWAP[k] && (full || /^(my|your|our|their)$/.test(k))) spots.push([at, w]); return w; });
    if (!spots.length) return '';
    const sp = spots[Math.floor(Math.random() * spots.length)], w = sp[1], to = EN_SWAP[w.toLowerCase()];
    const out = w[0] === w[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to;
    return t.slice(0, sp[0]) + out + t.slice(sp[0] + w.length);
  }
  function ordWrongEn(c) {
    if (!enLens || enLens.src !== SENTENCES) enLens = { src: SENTENCES, list: SENTENCES.map(function (t) { return t[1] ? t[1].split(/\s+/).length : 0; }) };
    if (Math.random() < 0.6) { const sw = enSwap(c.en); if (sw && sw !== c.en && !SENTENCES.some(function (t) { return t[0] === c.de && t[1] === sw; })) return sw; }
    const bag = function (t) { const o = {}; String(t).toLowerCase().replace(/[.,!?;:"]/g, '').split(/\s+/).forEach(function (w) { if (w) o[w] = 1; }); return o; };
    const mine = bag(c.en), n = c.en.split(/\s+/).length, others = [];
    SENTENCES.forEach(function (t, k) {
      if (!t[1] || t[1] === c.en || t[0] === c.de) return;
      const d = Math.abs(enLens.list[k] - n);
      if (d > 2) return;
      const b = bag(t[1]);
      let same = 0;
      Object.keys(b).forEach(function (w) { if (mine[w]) same++; });
      others.push([same * 2 - d + Math.random() * 0.8, t[1]]);   // many shared words, about the same length
    });
    others.sort(function (x, y) { return y[0] - x[0]; });
    return others.length ? others[Math.floor(Math.random() * Math.min(3, others.length))][1] : '';
  }
  // Word by word, like the matching board: a tile tapped (or dragged anywhere) is "my next word". The right next word lands
  // at the end of the line, said at once; a wrong one stays where it is and shakes its head, with a slip counted.
  // Right next: the line so far and this word begin one of the accepted orders (the sentence, or a moved time word).
  // A heard card has a second part: once its German is in order, its English is put in order the same way (s.en).
  function ordSet(s) { return s.en || s; }   // the words being put in order now
  function orderFits(it) {
    const s = current && current.sort;
    if (!s || !s.order || it.placed || s.checked) return false;
    const o = ordSet(s);
    if (o.items.indexOf(it) < 0) return false;
    const got = o.placed.map(function (x) { return x.text; }).concat(it.text), n = got.length;
    return o.orders.some(function (w) { for (let k = 0; k < n; k++) if (w[k] !== got[k]) return false; return true; });
  }
  function orderPlace(it, from) {
    const s = current && current.sort;
    if (!s || !s.order || it.placed || s.checked) return;
    const o = ordSet(s), en = o !== s;
    if (o.items.indexOf(it) < 0) return;
    const glide = glideFrom($('verbSort'), it.node, from);   // it glides into its place (and any tile that moves with it)
    it.placed = true;
    it.node.classList.remove('sel', 'yes');
    tileOut(it.node);
    o.line.appendChild(it.node);
    o.placed.push(it);
    // said at once: the sentence's recording goes on to this word's end (the last word: to the sentence's end), else the word alone
    const voice = false, clip = false;   // a word placed is not said: the whole sentence is, once the line is full (orderCheck)
    // each right word is said in turn after the one before (they join up into the sentence), the last one too; a sentence
    // still being said goes on first. A phone has no tick over the word (one sound at a time: the word is the feedback).
    if (voice && !clip) ordSpeak(it.text, !!en);   // an English word: in English
    const line = o.line;
    if (!line.classList.contains('got')) { line.classList.add('got'); setTimeout(function () { line.classList.remove('got'); }, 400); }   // the green flash of a right drop (taps in a row: one flash, no relayout each tap)
    const full = o.placed.length === o.items.length;
    if (full && (en || !current.sent.enWords)) { s.doneAt = performance.now(); orderCheck(); glide(); orderDoneKeys(); return; }
    if (full) orderEnglish();   // the German in order: now its English, under it
    glide();
    kfSync();
    if (!voice || !COARSE) tick();
  }
  function orderMiss(it, later) {   // not the next word: it stays, shakes its head, and the line too, softly
    const s = current && current.sort;
    if (!s || s.checked) return;
    const o = ordSet(s);
    if (o.items.indexOf(it) < 0) return;
    o.miss++;
    it.node.classList.remove('sel');
    fx.keep = true; try { nope(); } finally { fx.keep = false; }   // a wrong word does not cut off the words being said
    if (later) setTimeout(function () { shake(it.node); }, later); else shake(it.node);
    const line = o.line;
    line.classList.remove('no'); void line.offsetWidth; line.classList.add('no');
    setTimeout(function () { line.classList.remove('no'); }, 450);
    if (o === s) return;
    // the English: the right next word nods softly in green, as the right box does on a sort board
    const right = o.items.find(function (x) { return orderFits(x); });
    if (!right) return;
    const nod = function () { const b = right.node; if (right.placed) return; b.classList.remove('yes'); void b.offsetWidth; b.classList.add('yes'); setTimeout(function () { b.classList.remove('yes'); }, 900); };
    if (later) setTimeout(nod, later); else nod();
  }
  function orderTry(it, later) {
    const s = current && current.sort;
    if (!s || !s.order || it.placed || s.checked || ordSet(s).items.indexOf(it) < 0) return true;
    if (orderFits(it)) { orderPlace(it); return true; }
    orderMiss(it, later);
    return false;
  }
  function orderTap(it) { orderTry(it); }
  // done: on a computer the ring goes to the sentence's first word, with its meaning (Tab: the next word)
  function orderDoneKeys() {
    const s = current && current.sort;
    if (!s || !s.checked) return;
    if (COARSE) { kfRing(null); return; }
    afterPaint(function () { if (current && current.sort === s) kfRing(s.placed[0] && s.placed[0].node); });   // its bubble measures the line: after the frame
  }
  // Enter on an ordering card: the next word is put in for you (a slip)
  function orderHint() {
    const s = current && current.sort;
    if (!s || !s.order || s.checked) return;
    if (s.en && s.en.choice) {   // which is its English? the right one shown (a slip)
      const r = s.en.tiles.querySelector('[data-right]');
      if (r) { s.en.miss++; r.click(); }
      return;
    }
    const o = ordSet(s), it = o.items.find(function (x) { return orderFits(x); });
    if (!it) return;
    o.miss++;
    orderPlace(it);
  }
  // A heard card, its German in order: the sentence is counted now (its confidence is the German's alone), the German
  // tiles' room goes, and the English words come right under the German line, shuffled, to be put in order on their own line.
  function orderEnglish() {
    const s = current.sort, c = current.sent, box = $('verbSort');
    orderScore();
    s.line.classList.add('ok');   // green where it is: the line keeps its height, the words' room (now empty slots) stays above it
    // which is its English? two choices: the sentence's, and another sentence's of about its length
    const line = el('div', 'en-line'), tiles = el('div', 'en-choice');
    box.insertBefore(line, s.line.nextSibling);
    box.insertBefore(tiles, line.nextSibling);
    const wrong = s.enWrong || ordWrongEn(c);   // made when the card opened
    s.en = { items: [], words: [], orders: [[]], placed: [], line: line, tiles: tiles, miss: 0, choice: true };
    const opts = [c.en].concat(wrong ? [wrong] : []);
    if (Math.random() < 0.5) opts.reverse();
    const pick = function (b, text) {
      if (!current || current.sort !== s || s.checked) return;
      if (text === c.en) { b.classList.add('ok'); orderCheck(); orderDoneKeys(); return; }
      s.en.miss++;
      fx.keep = true; try { nope(); } finally { fx.keep = false; }
      shake(b);
      b.disabled = true;
      const r = tiles.querySelector('[data-right]');
      if (r) { r.classList.remove('yes'); void r.offsetWidth; r.classList.add('yes'); setTimeout(function () { r.classList.remove('yes'); }, 900); }
    };
    opts.forEach(function (text) {
      const b = el('button', 'vs-tile en-opt', text);
      b.type = 'button';
      b.lang = 'en';
      if (text === c.en) b.dataset.right = '1';
      b.addEventListener('click', function (e) { e.stopPropagation(); pick(b, text); });
      tiles.appendChild(b);
    });
    setSub('Which is its English?');
  }
  // The orders a line may follow: the sentence, and those with a time or place word moved (see orderAlt)
  function orderOrders(de, want) {
    const out = [want], seen = {}, add = function (g) { const k = g.join(' '); if (!seen[k] && orderAlt(de, want, g)) { seen[k] = 1; out.push(g); } };
    seen[want.join(' ')] = 1;
    want.forEach(function (A, i) {   // A moved to the front: [A, verb, subject (1-3 words), the rest]
      if (!i) return;
      for (let j = 1; j <= 3 && j + 1 < want.length; j++) {
        const rest = want.slice(j + 1), k = rest.indexOf(A);
        if (k < 0) continue;
        rest.splice(k, 1);
        add([A, want[j]].concat(want.slice(0, j), rest));
      }
    });
    for (let j = 1; j <= 3 && j + 2 <= want.length; j++) {   // the sentence's front word moved back: subject, verb, then it somewhere in the rest
      const rest = want.slice(j + 2);
      for (let k = 0; k <= rest.length; k++) add(want.slice(2, j + 2).concat([want[1]], rest.slice(0, k), [want[0]], rest.slice(k)));
    }
    return out;
  }
  // Another order that is right too: a time or place word moved to the front, with the verb before the subject
  const ORD_FRONT = { heute: 1, morgen: 1, gestern: 1, jetzt: 1, gern: 1, gerne: 1, dort: 1, hier: 1, oft: 1, immer: 1, manchmal: 1, bald: 1,
    dann: 1, später: 1, abends: 1, morgens: 1, mittags: 1, nachts: 1, nie: 1, selten: 1, sofort: 1, endlich: 1, leider: 1, zuerst: 1, danach: 1, montags: 1, sonntags: 1 };
  function ordFronted(a, b) {   // b is a with b[0] moved to the front: [word, verb, subject (1-3 words), the rest]
    const A = b[0];
    if (!ORD_FRONT[A] || a[0] === A) return false;
    for (let j = 1; j <= 3 && j + 1 < a.length; j++) {
      const rest = a.slice(j + 1), k = rest.indexOf(A);
      if (k < 0) continue;
      rest.splice(k, 1);
      if ([A, a[j]].concat(a.slice(0, j), rest).join(' ') === b.join(' ')) return true;
    }
    return false;
  }
  function orderAlt(de, want, got) {
    if (/\?\s*$/.test(de) || want.length < 3 || want.length !== got.length) return false;   // a question keeps its order
    const W = want.map(function (x) { return x.toLowerCase(); }), G = got.map(function (x) { return x.toLowerCase(); });
    if (W.slice().sort().join(' ') !== G.slice().sort().join(' ')) return false;
    return ordFronted(W, G) || ordFronted(G, W);
  }
  window.kwOrderAlt = orderAlt; window.kwOrderTiles = orderTiles; window.kwOrderOrders = orderOrders;   // for tests
  // The last word in: the line is right (each word was checked as it came). No slip: a right sentence, its confidence
  // goes up; 1-2 slips: up a little; 3 or more: down (engine.js: sentAnswer). Two or more slips: it also comes once more later in this round.
  // Only the German slips count: the English of a heard card is a check that it was understood, and English often has
  // more than one good order where the game takes only one, so its slips are shown but leave the confidence alone.
  function orderScore() {
    const s = current.sort, c = current.sent, d = data.sent;
    if (s.score) return s.score;
    if (current.qa) return (s.score = qaDone(E.sentHow(s.miss), true, !s.miss, s.miss >= 2));   // a question card's answer built from tiles
    const right = !s.miss, again = false;   // a miss comes back by the ladder
    d.queue.shift();
    if (right) d.right++;
    const over = roundAnswered(sentResult(E.sentHow(s.miss)));
    if (over && !rideKind()) d.summary = T('Sentences done · {a} of {b} right.', { a: d.right, b: d.total });
    save();
    return (s.score = { right: right, again: again, over: over });
  }
  function orderCheck() {
    const s = current.sort, c = current.sent, d = data.sent, want = s.words, got = s.placed.map(function (x) { return x.text; });
    const sc = orderScore(), right = sc.right;
    s.checked = true;
    const same = got.join(' ') === want.join(' ');
    mode = 'sorted';
    s.line.classList.add('ok');   // the words turn green where they are: the line keeps its height and its words their size
    if (right) $('card').classList.add('is-correct');
    sentTab(c.de);
    // the words' room (empty slots now) stays above the line, so nothing moves; under the German line: a heard sentence's
    // English in green, then the verdict (ordSaidFit: in the words' room instead when there is no room under it)
    if (s.en) { s.en.line.remove(); s.en.tiles.remove(); setSub('Put the words in the order you hear them'); }
    const said = el('div', 'ord-said-box'), box = $('verbSort');
    box.insertBefore(said, s.line.nextSibling);
    if (c.ear) { const h = el('div', 'ord-heard', c.en); h.lang = 'en'; said.appendChild(h); }   // (the German words can be tapped for theirs)
    const ver = el('div', 'sub ss-verdict ord-said ok');
    const slips = s.miss ? T(s.miss > 1 ? ' · {n} slips' : ' · {n} slip', { n: s.miss }) : '';
    ver.appendChild(el('span', 'ss-v', same ? T(s.miss ? '✓ Done' : '✓ Right') + slips : T('✓ Also possible{s}', { s: slips })));
    said.appendChild(ver);
    const enMiss = s.en ? s.en.miss : 0;
    if (enMiss) ver.appendChild(el('span', 'ss-en', T(enMiss > 1 ? 'English: {n} slips' : 'English: {n} slip', { n: enMiss })));
    const note = sc.over ? d.summary : sc.again && !rideKind() ? T('It comes again in this round.') : '';
    if (note) ver.appendChild(el('span', 'ss-en', note));
    ordSaidFit(said, s.tiles);
    // the chime at once, with the last tap (over the words still being said: they are not cut off)
    chimeNow();
    // then the whole sentence, once every word placed has been said; just said in one go: not again
    // then on by itself once it has been said (no Continue to press)
    saidNext(function () {
      if (!ordClipFluent(c.de) && !ordWhole(c.de)) return sayText(c.de, 'de');
    }, s.miss || enMiss ? 1800 : 1200, ordThen);
    goLabel('next');
    goSync();
    renderStats();
  }

  // Sentences are compared word by word, without punctuation and capitals.
  function plainTokens(text, german) {
    let s = text.toLowerCase().replace(/[’`]/g, "'");
    if (german) s = s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
    else s = s.replace(/\b(i)'m\b/g, 'i am').replace(/\b(\w+)'re\b/g, '$1 are').replace(/\b(he|she|it|that|there|who|what)'s\b/g, '$1 is')
      .replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not');
    return s.replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
  }
  function editDistance(a, b) {
    const m = a.length, n = b.length;
    let prev = [], cur = [];
    for (let j = 0; j <= n; j++) prev[j] = j;
    for (let i = 1; i <= m; i++) {
      cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  // English is compared loosely: small words and endings do not matter.
  const EN_SKIP = { the: 1, a: 1, an: 1, is: 1, are: 1, am: 1, 'do': 1, does: 1, to: 1 };
  function enStem(w) { return w.length > 4 ? w.replace(/(ing|es|ed|s)$/, '').replace(/e$/, '') : w.replace(/s$/, ''); }
  function sameWord(a, b) { return a === b || (Math.max(a.length, b.length) >= 4 && editDistance(a, b) <= 1); }
  function gradeEnglish(target, typed) {
    const want = plainTokens(target, false).filter(function (w) { return !EN_SKIP[w]; }).map(enStem);
    const got = plainTokens(typed, false).filter(function (w) { return !EN_SKIP[w]; }).map(enStem);
    const left = got.slice();
    let hit = 0;
    want.forEach(function (w) {
      const k = left.findIndex(function (g) { return sameWord(w, g); });
      if (k >= 0) { hit++; left.splice(k, 1); }
    });
    const share = want.length ? hit / want.length : 0;
    return share === 1 && left.length <= 1 ? 'correct' : share >= 0.75 && left.length <= 2 ? 'almost' : 'wrong';
  }
  // German: the words in their order; a typo or two is forgiven.
  function gradeGerman(target, typed, loose) {
    const want = plainTokens(target, true), got = plainTokens(typed, true);
    if (!got.length) return 'wrong';
    if (loose) {   // spoken: most of the words, in order
      let k = 0, hit = 0;
      want.forEach(function (w) {
        for (let j = k; j < got.length; j++) if (sameWord(w, got[j])) { hit++; k = j + 1; break; }
      });
      const share = hit / want.length;
      return share >= 0.8 ? 'correct' : share >= 0.6 ? 'almost' : 'wrong';
    }
    const d = editDistance(want.join(' '), got.join(' '));
    return d === 0 ? 'correct' : d <= Math.max(2, Math.round(want.join(' ').length * 0.08)) ? 'almost' : 'wrong';
  }
  // [en-hear] A sentence's meaning typed in German (the course en) or Hebrew (eh), as loosely as English is: little words and
  // endings aside (German: der, ein, ist …; Hebrew: את, the letters ו ה ב ל מ ש כ in front, the endings of gender and number), most words there.
  const ML_SKIP = { de: { der: 1, die: 1, das: 1, den: 1, dem: 1, des: 1, ein: 1, eine: 1, einen: 1, einem: 1, einer: 1, eines: 1, ist: 1, sind: 1, bin: 1, bist: 1, zu: 1, bitte: 1 }, he: { 'את': 1 } }[ML] || {};
  function mlTokens(text) {
    if (ML !== 'he') return plainTokens(text, true).filter(function (w) { return !ML_SKIP[w]; }).map(function (w) { return w.length > 4 ? w.replace(/(en|em|er|es|e|n|s)$/, '') : w; });
    return HEB.fold(String(text).replace(/[-־]/g, ' ')).split(/\s+/).map(function (w) { return ML_YOU[w] || w; }).filter(function (w) { return w && !ML_SKIP[w]; })
      .map(function (w) { return w.length > 3 ? w.replace(/(ימ|ות|ה|ת)$/, '') : w; });
  }
  function mlSame(a, b) {
    if (sameWord(a, b)) return true;
    if (ML !== 'he') return false;
    const cut = function (w) { const o = [w]; if (w.length > 2 && /^[והבלמשכ]/.test(w)) { o.push(w.slice(1)); if (w.length > 3 && /^[והבלמשכ]/.test(w.slice(1))) o.push(w.slice(2)); } return o; };
    const ca = cut(a), cb = cut(b);
    return ca.some(function (x) { return cb.some(function (y) { return x === y || (Math.max(x.length, y.length) >= 4 && editDistance(x, y) <= 1); }); });
  }
  const ML_YOU = { 'אתה': 'את', 'אתנ': 'אתמ', 'הנ': 'המ' };   // [en-hear review] English "you", "they": either gender is right
  const ML_NOT = /^(לא|אינ|אל|אינמ|אינו|אינה|nicht|kein|keine|keinen|keinem|keiner|keines|nie|niemal)$/;   // a meaning turned around
  function gradeMeaning(target, typed) {
    const want = mlTokens(target), left = mlTokens(typed);
    if (!left.length) return 'wrong';
    const nots = function (ws) { return ws.filter(function (w) { return ML_NOT.test(w); }).length; };
    if (nots(want) !== nots(left)) return 'wrong';   // [en-hear review] "not" added or left out: never close enough
    let hit = 0;
    want.forEach(function (w) { const k = left.findIndex(function (g) { return mlSame(w, g); }); if (k >= 0) { hit++; left.splice(k, 1); } });
    const share = want.length ? hit / want.length : 0;
    // [en-hear review] as English is graded (gradeEnglish): 2 of 3 words is not close enough (the night was hot for cold)
    return share === 1 && left.length <= 1 ? 'correct' : share >= 0.75 && left.length <= 2 ? 'almost' : 'wrong';
  }
  window.kwGradeMeaning = gradeMeaning;   // for tests
  // [he-sent] the course's Hebrew spellings ({ folded: word id }): a slip that makes another course word is a wrong word
  let heLexMap = null;
  function heLex() {
    if (heLexMap) return heLexMap;
    heLexMap = {};
    BASE.forEach(function (w) { HEB.spellings(w).forEach(function (s) { const k = HEB.fold(s); if (k && !heLexMap[k]) heLexMap[k] = w.id; }); });
    return heLexMap;
  }
  function gradeSentence(c, texts) {
    const toGerman = c.kind === 'write' || c.kind === 'speak', rank = { correct: 2, almost: 1, wrong: 0 };
    let best = 'wrong', said = texts[0] || '';
    texts.forEach(function (x) {
      const g = toGerman ? (HE ? HEB.gradeSentence(c.de, x, heLex()) : gradeGerman(c.de, x, c.kind === 'speak')) : ML === 'en' ? gradeEnglish(c.en, x) : gradeMeaning(c.en, x);   // [en-hear] German or Hebrew meanings; [he-sent] a Hebrew sentence typed: hebrew.js
      if (rank[g] > rank[best]) { best = g; said = x; }
    });
    return { grade: best, said: said };
  }

  const WRONG_SENTENCE_MS = 20000;   // a missed sentence stays this long, to read the right one
  function submitSentence(heardTexts) {
    const s = data.sent, c = current.sent, voice = voiceOn();
    const toGerman = c.kind === 'write' || c.kind === 'speak';
    const texts = heardTexts || [typed()];   // (with a hint's start in front: abHint)
    const r = gradeSentence(c, texts), empty = !r.said.trim();
    if ((c.tapped || current.hint) && r.grade === 'correct') r.grade = 'almost';   // a word of it looked up first, or the hint: helped
    const right = r.grade !== 'wrong';
    s.queue.shift();
    if (right) s.right++;
    const over = roundAnswered(empty ? 'skip' : r.grade === 'correct' ? 'right' : right ? 'almost' : 'wrong');
    if (over && !rideKind()) s.summary = T('Sentences done · {a} of {b} right.', { a: s.right, b: s.total });
    save();

    const only = !voice && boxOnly();   // typed on the lines: the answer is shown there only (boxShown)
    if (right) abWave();   // the lines green with a soft glow, where the box stands now (before the card changes)
    else if (only) abGold();   // a miss: the right sentence fills the lines in gold
    mode = 'feedback';
    setCard('is-' + (right ? 'correct' : 'wrong') + ' was-sent');
    sentTab(c.de);
    $('prompt').classList.add('sentence');
    if (only && toGerman) { /* the English stays the question; the German is in the box */ }
    else { tapText($('prompt'), c.de); if (HE) $('prompt').dir = 'auto'; }   // [he-sent] its words tapped for their meaning, as a story's
    setSub(only ? '' : c.en);   // (typed: its meaning is in the box, not written again under it)
    $('sub').className = 'sub gold';
    if (right) rightAnswer(); else buzz();
    $('answerArea').hidden = true;
    $('feedback').hidden = false;
    setVerdict(r.grade === 'correct' ? 'Correct' : r.grade === 'almost' ? 'Close enough' : empty ? 'Here it is' : 'Not quite');
    $('typedKey').textContent = T(voice ? 'You said' : 'You typed');   // [en-hear] T(): in the player's language
    $('typedKey').hidden = false;
    const row = $('typedRow');
    row.hidden = false;
    row.textContent = '';
    const said = row.appendChild(el('span', empty ? 'none' : '', empty ? T('no answer') : r.said));
    if (HE) said.dir = 'auto';   // [he-sent] typed Hebrew reads from the right
    row.hidden = $('typedKey').hidden = empty;
    $('correctRow').textContent = toGerman ? c.de : c.en;
    if (HE && toGerman) $('correctRow').dir = 'rtl';   // [he-sent] setCard clears it
    $('correctRow').classList.remove('plain', 'one');
    boxShown(only, right);
    const notes = $('notes');
    notes.textContent = '';
    notes.appendChild(el('div', '', T(right ? 'Practice only · the words in it are refreshed, so they fade more slowly' : 'Only this sentence goes down · its words do not change')));
    if (over) notes.appendChild(el('div', '', s.summary));
    const flag = el('button', 'flag', T('Report this sentence'));
    flag.type = 'button';
    flag.addEventListener('click', function (e) {
      e.stopPropagation();
      if (s.flagged.indexOf(c.de) < 0) s.flagged.push(c.de);
      save();
      flag.disabled = true;
      flag.textContent = T('Reported · it will not be shown again here');
      showFlagged();
    });
    notes.appendChild(flag);
    goLabel('next');
    $('keyTab').hidden = false;
    renderStats();
    if (!right && !empty) shake($('card'));
    const shownAt = Date.now();
    if (voice) {
      const cur = current;
      heardLine('');
      vs.skip = true;
      setPhase('busy');
      lastVoiceDir = '';
      chain([function () { return wait(600); }, function () { return sentDe(c.de); }, function () { return wait(250); },
        function () { return speakAsync(c.en, 'en'); }, function () { return wait(right ? 700 : Math.max(700, WRONG_SENTENCE_MS - (Date.now() - shownAt))); }]).then(function (ok) { if (ok && current === cur) next(); });
    } else {
      // a sentence typed in German is heard; one typed in English was heard when the card came
      if (right) { if (toGerman) sayText(c.de, 'de'); typedNext(6000); }
      else saidNext(function () { return toGerman ? sayText(c.de, 'de') : null; }, missRead(toGerman ? c.de : c.en));   // a miss: read (and heard), then on by itself
    }
  }
  // By voice: the sentence is said, then a tap starts the answer.
  function voiceSentence() {
    const cur = current, c = cur.sent, toGerman = c.kind === 'speak';
    const model = function () { return toGerman ? speakAsync(c.en, 'en') : sentDe(c.de); };
    setSub(toGerman ? 'Say this sentence in German' : 'Say this sentence in English');
    ask(toGerman ? 'de' : 'en', [function () { return phrase(toGerman ? 'now-in-german' : 'now-in-english'); }, function () { return wait(150); }, model], model,
      function (alts) { if (current === cur) submitSentence(alts.length ? alts : ['']); });
  }
  function showFlagged() {
    const n = data.sent.flagged.length;
    $('flaggedRow').hidden = !n;
    $('flaggedNote').textContent = n + (n === 1 ? ' sentence reported on this device.' : ' sentences reported on this device.');
  }

  // --------------------------------------------------------- grammar rounds
  // Now and then: a few German sentences made only of mastered words, each
  // with a gap. The base word stands next to it and the right form is typed:
  // a verb in the present, the spoken past or the future, or a noun in the
  // plural. Practice only, like the sentence rounds.

  const GRAMMAR = window.GRAMMAR || [];
  const GRAM_KINDS = ['present', 'past', 'future', 'plural'];
  const GRAM_ASK = { present: 'present tense', past: 'past tense', future: 'future tense', perfect: 'present perfect', plural: 'plural' };   // perfect: the English courses (en-verbs.js)
  // [he-grammar] the Hebrew course's gap sentences (he-grammar.js): its kinds, its rule boards and its grading
  const HEG = HE && window.KW_HE_GRAMMAR || null;
  if (HEG) Object.keys(HEG.ASK).forEach(function (k) { if (!GRAM_ASK[k]) GRAM_ASK[k] = HEG.ASK[k]; });
  // [en-grammar] The English courses' gap sentences (en-grammar.js): what a card asks and its rule board, in the player's language.
  const ENG = FLC === 'en' && window.KW_EN_GRAMMAR ? window.KW_EN_GRAMMAR : null;
  function gramWhat(it) { return ENG && !it.verb ? ENG.what(it, T) : '(' + it.base + ') · ' + vAsk(it.kind); }   // [en-tenses] vAsk
  let gramBySent = null;

  // An item cut from the sentence bank carries only its German text: the
  // English and the word ids are looked up there.
  function gramItem(i) {
    const g = GRAMMAR[i];
    if (!g) return null;
    if (g.length >= 6) return { de: g[0], base: g[1], kind: g[2], gaps: g[3], en: g[4], ids: g[5], tr: g[6] || '', alt: g[7] || [] };   // tr, alt: Hebrew (he-grammar.js)
    if (!gramBySent) { gramBySent = {}; SENTENCES.forEach(function (t) { gramBySent[t[0]] = t; }); }
    const t = gramBySent[g[0]];
    return t ? { de: g[0], base: g[1], kind: g[2], gaps: g[3], en: t[1], ids: t[2] } : null;
  }
  // The sentence with its gap tokens replaced, each at its first place after the one before.
  function gapText(it) {
    let at = 0, out = '';
    it.gaps.forEach(function (tok) {
      const re = new RegExp('(^|[^A-Za-zÄÖÜäöüß\u05D0-\u05EA])' + tok + '(?![A-Za-zÄÖÜäöüß\u05D0-\u05EA])');   // a whole word (Hebrew letters too)
      const m = re.exec(it.de.slice(at));
      if (!m) return;
      const start = at + m.index + m[1].length;
      out += it.de.slice(at, start) + '___';
      at = start + tok.length;
    });
    return out + it.de.slice(at);
  }
  // --- the grammar hint: the rule behind the card, on a board under it (up arrow)
  const HINT_VOWEL = { fahren: 'a → ä', schlafen: 'a → ä', laufen: 'au → äu', lesen: 'e → ie', sehen: 'e → ie', geben: 'e → i', nehmen: 'e → i', treffen: 'e → i', werden: 'e → i' };
  function hintRows(rows, two) {
    return '<div class="hint-grid' + (two ? ' two' : '') + '">' + rows.map(function (r) { return '<span class="k">' + r[0] + '</span><span>' + r[1] + '</span>'; }).join('') + '</div>';
  }
  function hintHtml(it) {
    if (ENG && !it.verb) return ENG.hint(it, ML);   // [en-grammar]
    if (ES && it.verb) {
      if (it.kind === 'present') return '<h4>Present · endings</h4>' + hintRows([
        ['yo', 'habl<b>o</b> · com<b>o</b>'], ['nosotros', 'habl<b>amos</b> · com<b>emos</b> · viv<b>imos</b>'],
        ['tú', 'habl<b>as</b> · com<b>es</b>'], ['vosotros', 'habl<b>áis</b> · com<b>éis</b> · viv<b>ís</b>'],
        ['él / ella', 'habl<b>a</b> · com<b>e</b>'], ['ellos', 'habl<b>an</b> · com<b>en</b>']
      ]) + '<p>Some verbs change their vowel, except with nosotros and vosotros: <span>p<b>ue</b>do, qu<b>ie</b>ro, p<b>i</b>do</span>.</p>';
      if (it.kind === 'past') return '<h4>Past · endings</h4>' + hintRows([
        ['yo', 'habl<b>é</b> · com<b>í</b>'], ['él / ella', 'habl<b>ó</b> · com<b>ió</b>'],
        ['tú', 'habl<b>aste</b> · com<b>iste</b>'], ['nosotros', 'habl<b>amos</b> · com<b>imos</b>']
      ]) + '<p>Irregular: <span>fui, hice, tuve, estuve, pude, dije, vine</span> (yo) · <span>busqué, llegué, empecé</span>.</p>';
      return '<h4>Future · infinitive + ending</h4>' + hintRows([
        ['yo', 'hablar<b>é</b>'], ['él / ella', 'hablar<b>á</b>'],
        ['tú', 'hablar<b>ás</b>'], ['nosotros', 'hablar<b>emos</b>']
      ]) + '<p>Irregular stems: <span>tendr-, har-, podr-, dir-, saldr-, vendr-, querr-</span>.</p>';
    }
    if (EL && it.verb) {
      if (it.kind === 'present') return '<h4>Present · endings</h4>' + hintRows([
        ['εγώ', 'γράφ<b>ω</b> · μιλ<b>άω</b>'], ['εμείς', 'γράφ<b>ουμε</b> · μιλ<b>άμε</b>'],
        ['εσύ', 'γράφ<b>εις</b> · μιλ<b>άς</b>'], ['εσείς', 'γράφ<b>ετε</b> · μιλ<b>άτε</b>'],
        ['αυτός', 'γράφ<b>ει</b> · μιλ<b>άει</b>'], ['αυτοί', 'γράφ<b>ουν</b> · μιλ<b>άνε</b>']
      ]) + '<p>Some verbs end in <span>-ώ</span>: <span>μπορ<b>ώ</b>, μπορ<b>είς</b>, μπορ<b>εί</b></span>.</p>';
      if (it.kind === 'past') return '<h4>Past · endings</h4>' + hintRows([
        ['εγώ', 'έγραψ<b>α</b>'], ['αυτός', 'έγραψ<b>ε</b>'],
        ['εσύ', 'έγραψ<b>ες</b>'], ['εμείς', 'γράψ<b>αμε</b>']
      ]) + '<p>The stress goes back, and a short verb gets <span>ε-</span> in front: <span>γράφω → <b>έ</b>γραψα</span>. Irregular: <span>ήρθα, είδα, είπα, πήγα, έφαγα</span>.</p>';
      return '<h4>Future · θα + the short stem</h4>' + hintRows([
        ['εγώ', '<b>θα</b> γράψ<b>ω</b>'], ['αυτός', '<b>θα</b> γράψ<b>ει</b>'],
        ['εσύ', '<b>θα</b> γράψ<b>εις</b>'], ['εμείς', '<b>θα</b> γράψ<b>ουμε</b>']
      ]) + '<p>The stem of the past without <span>ε-</span>: <span>έγραψα → θα γράψω</span>, <span>διάβασα → θα διαβάσω</span>.</p>';
    }
    if (RU && it.verb) {
      if (it.kind === 'present') return '<h4>Present · endings</h4>' + hintRows([
        ['я', 'дела<b>ю</b> · говор<b>ю</b>'], ['мы', 'дела<b>ем</b> · говор<b>им</b>'],
        ['ты', 'дела<b>ешь</b> · говор<b>ишь</b>'], ['вы', 'дела<b>ете</b> · говор<b>ите</b>'],
        ['он / она', 'дела<b>ет</b> · говор<b>ит</b>'], ['они', 'дела<b>ют</b> · говор<b>ят</b>']
      ]) + '<p>Some verbs change a letter with я: <span>писать → пи<b>ш</b>у, любить → люб<b>л</b>ю</span>.</p>';
      if (it.kind === 'past') return '<h4>Past · he, she, they</h4>' + hintRows([
        ['он', 'дела<b>л</b>'], ['она', 'дела<b>ла</b>'], ['они', 'дела<b>ли</b>']
      ]) + '<p>The past changes with who did it, not with я or ты: a man says <span>я делал</span>, a woman <span>я делала</span>.</p>';
      return '<h4>Future · быть + the verb</h4>' + hintRows([
        ['я', '<b>буду</b> делать'], ['мы', '<b>будем</b> делать'],
        ['ты', '<b>будешь</b> делать'], ['он / она', '<b>будет</b> делать']
      ]) + '<p>The verb itself stays as it is: <span>буду читать, будем говорить</span>.</p>';
    }
    if (PL && it.verb) {
      if (it.kind === 'present') return '<h4>Present · endings</h4>' + hintRows([
        ['ja', 'rob<b>ię</b> · czyt<b>am</b>'], ['my', 'rob<b>imy</b> · czyt<b>amy</b>'],
        ['ty', 'rob<b>isz</b> · czyt<b>asz</b>'], ['wy', 'rob<b>icie</b> · czyt<b>acie</b>'],
        ['on / ona', 'rob<b>i</b> · czyt<b>a</b>'], ['oni', 'rob<b>ią</b> · czyt<b>ają</b>']
      ]) + '<p>Some verbs change a letter: <span>pisać → pi<b>sz</b>ę, móc → mo<b>g</b>ę</span>.</p>';
      if (it.kind === 'past') return '<h4>Past · he, she, they</h4>' + hintRows([
        ['on', 'robi<b>ł</b>'], ['ona', 'robi<b>ła</b>'], ['oni', 'robi<b>li</b>']
      ]) + '<p>The past changes with who did it: <span>on czytał, ona czytała, oni czytali</span>.</p>';
      return '<h4>Future · być + the verb</h4>' + hintRows([
        ['ja', '<b>będę</b> robić'], ['my', '<b>będziemy</b> robić'],
        ['ty', '<b>będziesz</b> robić'], ['on / ona', '<b>będzie</b> robić']
      ]) + '<p>The verb itself stays as it is: <span>będę czytać, będziemy mówić</span>.</p>';
    }
    if (HEG && !it.verb) return HEG.hint(it);   // [he-grammar]
    if (HE && it.verb) {
      if (it.kind === 'present') return '<h4>Present · four forms</h4>' + hintRows([
        ['הוא', 'כותב'], ['הם', 'כותב<b>ים</b>'],
        ['היא', 'כותב<b>ת</b> · קונ<b>ה</b>'], ['הן', 'כותב<b>ות</b>']
      ]);
      if (it.kind === 'past') return '<h4>Past</h4>' + hintRows([
        ['אני', 'כתב<b>תי</b>'], ['הוא', 'כתב (the base form)'],
        ['אתה / את', 'כתב<b>ת</b>'], ['היא', 'כתב<b>ה</b> · קנ<b>תה</b>'], ['אנחנו', 'כתב<b>נו</b>']
      ]);
      return '<h4>Future</h4>' + hintRows([
        ['אני', '<b>א</b>כתוב'], ['הוא', '<b>י</b>כתוב'],
        ['אתה / היא', '<b>ת</b>כתוב'], ['את', '<b>ת</b>כתב<b>י</b>'], ['אנחנו', '<b>נ</b>כתוב']
      ]);
    }
    if (it.kind === 'present') {
      let note = '';
      if (it.base === 'sein' || it.base === 'haben') note = 'Irregular: <span>bin, bist, ist, sind, seid, sind</span> · <span>habe, hast, hat, haben, habt, haben</span>';
      else if (it.base === 'können' || it.base === 'müssen' || it.base === 'wissen') note = 'This verb: no ending with <span>ich</span> and <span>er/sie/es</span>, and another vowel in the singular (like <span>wollen: ich will, du willst, er will, wir wollen</span>).';
      else if (HINT_VOWEL[it.base]) note = 'This verb changes its vowel with <span>du</span> and <span>er/sie/es</span>: <span>' + HINT_VOWEL[it.base] + '</span>';
      else if (/[td]en$/.test(it.base)) note = 'Stem ends in t or d: an extra e before -st and -t (<span>reden: du red<b>e</b>st, er red<b>e</b>t</span>).';
      return '<h4>Present tense · endings</h4>' + hintRows([
        ['ich', 'mach<b>e</b>'], ['wir', 'mach<b>en</b>'],
        ['du', 'mach<b>st</b>'], ['ihr', 'mach<b>t</b>'],
        ['er / sie / es', 'mach<b>t</b>'], ['sie / Sie', 'mach<b>en</b>']
      ]) + (note ? '<p>' + note + '</p>' : '');
    }
    if (it.kind === 'future') {
      return '<h4>Future · werden + infinitive</h4>' + hintRows([
        ['ich', '<b>werde</b>'], ['wir', '<b>werden</b>'],
        ['du', '<b>wirst</b>'], ['ihr', '<b>werdet</b>'],
        ['er / sie / es', '<b>wird</b>'], ['sie / Sie', '<b>werden</b>']
      ]) + '<p>The infinitive goes to the end: <span>Ich <b>werde</b> morgen <b>kochen</b>.</span></p>';
    }
    if (it.kind === 'past') {
      return '<h4>Past · haben / sein + ge…</h4>' + hintRows([
        ['regular', 'ge + stem + t · <span>kochen → <b>ge</b>koch<b>t</b></span>'],
        ['irregular', 'ge + … + en, often a new vowel · <span>singen → <b>ge</b>sung<b>en</b></span>'],
        ['no ge-', 'be-, ver-, -ieren · <span>besuchen → besuch<b>t</b></span>'],
        ['with sein', 'movement or change: gehen, kommen, fahren, laufen, bleiben, werden'],
        ['ich, du, er, wir', '<b>habe, hast, hat, haben</b> · <b>bin, bist, ist, sind</b> + the ge-word']
      ], true) + '<p>haben / sein in second place, the ge-word at the end: <span>Ich <b>habe</b> Suppe <b>gekocht</b>.</span></p>';
    }
    return '<h4>Plural · the article is always die</h4>' + hintRows([
      ['-e', 'der Tag → die Tag<b>e</b> · many der-words, often with umlaut (Stuhl → St<b>ü</b>hl<b>e</b>)'],
      ['-n / -en', 'die Lampe → die Lampe<b>n</b> · most die-words'],
      ['-er', 'das Kind → die Kind<b>er</b> · many das-words, with umlaut (Buch → B<b>ü</b>ch<b>er</b>)'],
      ['no ending', 'der Lehrer → die Lehrer · words in -er, -en, -el'],
      ['-s', 'das Auto → die Auto<b>s</b> · foreign words']
    ], true) + '<p>After mit, von, zu … the plural adds an n: <span>mit den Kinder<b>n</b></span>.</p>';
  }
  function hintOpen(on) {
    const b = $('hintBoard'), was = b.classList.contains('open');
    b.classList.toggle('open', on);
    b.setAttribute('aria-hidden', on ? 'false' : 'true');
    if (on && !was && current && current.gram) hintGrow(b);
  }
  // A grammar card's rule opening: it comes first over the whole card, large and readable, then shrinks into its place
  // above the box (about 1.5 s; transform and opacity only). The real board shows itself as the big one lands.
  function hintGrow(b) {
    document.querySelectorAll('.hint-full').forEach(function (n) { n.remove(); });
    if (!b.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const card = $('card'), inner = b.firstElementChild;
    b.style.transition = 'none';   // its place, as it will be once open (its own slide-open skipped: the big one brings it)
    const to = inner.getBoundingClientRect();
    void b.offsetWidth;
    b.style.transition = '';
    if (!to.width || !to.height) return;
    const full = el('div', 'hint-in hint-full');
    full.innerHTML = $('hintIn').innerHTML;
    full.setAttribute('aria-hidden', 'true');
    const m = 8;
    full.style.left = m + 'px'; full.style.top = m + 'px';
    full.style.width = (card.clientWidth - 2 * m) + 'px'; full.style.height = (card.clientHeight - 2 * m) + 'px';
    card.appendChild(full);
    const f = full.getBoundingClientRect();
    const end = 'translate(' + (to.left - f.left).toFixed(1) + 'px, ' + (to.top - f.top).toFixed(1) + 'px) scale(' + (to.width / f.width).toFixed(4) + ', ' + (to.height / f.height).toFixed(4) + ')';
    const DUR = 1500;
    const a = full.animate([
      { transform: 'translateY(10px) scale(.97)', opacity: 0, easing: 'cubic-bezier(.2, .8, .3, 1)' },
      { transform: 'none', opacity: 1, offset: 0.14 },
      { transform: 'none', opacity: 1, offset: 0.6, easing: 'cubic-bezier(.55, 0, .25, 1)' },
      { transform: end, opacity: 1, offset: 0.92 },
      { transform: end, opacity: 0 }
    ], { duration: DUR, fill: 'forwards' });
    Array.from(full.children).forEach(function (c) {   // its words fade as it shrinks (no squeezed letters)
      c.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0, offset: 0.72 }, { opacity: 0 }], { duration: DUR, fill: 'forwards' });
    });
    inner.animate([{ opacity: 0 }, { opacity: 0, offset: 0.84 }, { opacity: 1 }], { duration: DUR });
    const gone = function () { full.remove(); };
    a.onfinish = a.oncancel = gone;
    setTimeout(gone, DUR + 200);
    full.addEventListener('click', function (e) { e.stopPropagation(); a.finish(); });   // a tap: straight to its place
  }
  // The key shows on grammar cards only; any other card closes the board.
  function hintSync(cls) {
    const on = !!(current && current.gram) && cls !== '';
    $('keyHint').hidden = !on;
    if (!on) hintOpen(false);
  }
  // The board closes from its own button, or a tap on it (a phone has no key to close it)
  $('hintBoard').addEventListener('click', function (e) { if (!$('hintBoard').classList.contains('open')) return; e.stopPropagation(); hintOpen(false); if (typing()) $('answer').focus(); });
  function toggleHint() {
    if (!current || !current.gram || $('keyHint').hidden) return;
    const b = $('hintBoard');
    if (!b.classList.contains('open')) $('hintIn').innerHTML = hintHtml(current.gram);
    hintOpen(!b.classList.contains('open'));
  }
  // The hint where a box is typed freely and no word card's hint applies (a story's typed answer, a sentence written):
  // the start of the answer written in front of the lines, as on a word card. First half of its first word, then a letter
  // more each time; never the whole answer. A right answer then counts as helped.
  function abHintOK() {
    return !!current && !current.gram && !current.qa && !(current.word && mode !== 'story') && typing() && !$('answerArea').hidden && !voiceOn() && abLined() && abWants().length > 0;
  }
  function abHint() {
    const a = Array.from(abWants()[0] || ''), input = $('answer');
    if (a.length < 2) return;
    // (the owner) from where the player is: the typed letters right so far stay, the wrong ones after them go
    let good = 0;
    if (guideOn()) {
      const v = Array.from(input.value);
      while (good < v.length && good < a.length && v[good] !== HOLE && lo(v[good]) === lo(a[good])) good++;
      if (good < v.length) input.value = v.slice(0, good).join('');
    }
    const had = Math.max(givenLen(), good);
    const first = (a.join('').split(' ')[0] || '').length;
    let k = had ? had + 1 : Math.max(1, Math.ceil(first / 2));
    while (k < a.length && a[k - 1] === ' ') k++;   // a space is not a letter
    k = Math.min(k, a.length - 1);
    if (k <= had) return;
    current.hint = true;
    if (!guideOn()) input.value = '';   // the hint takes the place of what was typed (guide letters: what was typed stays)
    setPrefix(a.slice(0, k).join(''));
    paintMarks();
    input.focus();
  }
  // The hint of a word card: the start of the answer is written into the
  // box, with the article of a noun. A right answer then earns a share only.
  function wordHint() {
    if (!(mode === 'question' || (mode === 'intro' && current && current.stage === 'guess')) || !current || !current.word || current.adv || voiceOn()) return;
    // A drifting word comes with a free first letter; asking then gives one more, as a hint that counts.
    if (current.hintEnd && endHint()) return;
    // (the owner) asked again: one more letter where the player is (the right letters typed stay, the wrong ones go)
    if (current.hint && guideOn() && mode === 'question') {
      if (hintHere(1, '')) { current.hintExtra = (current.hintExtra || 0) + 1; current.freeHint = false; fastBar(0); }
      else $('answer').focus();
      return;
    }
    const coloured = true;   // (the owner: a hint always keeps what was typed right, takes away from the first wrong letter on, and gives letters more)
    const more = !!current.hint && !marksShown(), again = !!current.hint && !current.freeHint;
    const n = null;   // half the word (rounded up); one more letter when asked again
    const w = current.word, input = $('answer');
    let text;
    const upto = function (a) { const k = n === null ? Math.ceil(a.length / 2) + (current.hint ? 1 : 0) : n; return a.length < 2 ? '' : a.slice(0, Math.max(1, Math.min(k, a.length - 1))).join(''); };   // the last letter is never given: a one-letter word (I) gets none   // two letters (three the second time; a stranger: half), never the whole word
    // (the owner) on the lines, the hint spells the answer they spell: they never change for it (abLineT)
    const lineT = abLineT();
    if (current.dir === 'e2d') { const b = lineT && w.art && lo(lineT).indexOf(lo(w.art) + ' ') === 0 ? lineT.slice(w.art.length + 1) : lineT; text = (w.art ? w.art + ' ' : '') + upto(Array.from(b || w.de)); }
    else {
      const m = String(lineT || prefMeaning(w)).replace(/\s*\([^)]*\)/g, '').trim(), to = /^to /i.test(m);
      text = (to ? 'to ' : '') + upto(Array.from(to ? m.slice(3) : m));
    }
    const had = prefix + input.value;
    let grown = false;
    const spot = had ? hintSpot('') : null;
    if (spot) input.value = spot.keep;   // (the owner) what was typed wrong after the last right letter goes
    if (coloured && had) {
      // With the coloured letters: the hint is everything typed right so far
      // and one letter more; what was typed wrong after that goes.
      const f = Array.from(lo(had));
      let best = null, good = 0;
      hintTargets().forEach(function (t) {
        const low = Array.from(lo(t));
        let k = 0;
        while (k < f.length && k < low.length && f[k] === low[k]) k++;
        if (k > good || (best === null && k === good)) { good = k; best = Array.from(t); }
      });
      if (best && good > 0) {
        let to = good + 2;   // two letters more
        while (to < best.length && best[to - 1] === ' ') to++;   // a space is not a letter
        to = Math.min(to, best.length - 1);   // the last letter is never given
        const cand = best.slice(0, to).join('');
        if (lo(text).indexOf(lo(cand)) !== 0) { text = cand; grown = true; }   // never less than the first hint
      }
    }
    if (!text.trim()) { input.focus(); return; }   // nothing to give (a one-letter word): no hint, the letter is typed
    if (more || (grown && current.freeHint && Array.from(text).length > 1) || (current.freeHint && current.hint)) current.freeHint = false;
    current.hint = true;
    fastBar(0);
    if (!guideOn()) input.value = '';   // the hint takes the place of what was typed (guide letters: what was typed stays)
    setPrefix(text);
    paintMarks();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
  // A card that starts with the end of its word: that end stands after the caret, in blue, and the start is typed
  // (a noun's article stays in front, written). Each ask of Hint adds one more letter in front of the end.
  // What was typed stays while it is still a right start.
  // (the owner) Asked again, the letter comes where the player is now, never in front of the end: hintHere.
  function endHint() {
    const h = E.halfHint(current.word, current.dir, 'end', 0, prefMeaning(current.word));
    if (!h.post) { current.hintEnd = false; return false; }   // a word too short to split: its start is given, as before
    if (current.hint) {
      const g = guideOn() ? current.gPost || '' : suffix;
      if (hintHere(1, g)) { current.hintExtra = (current.hintExtra || 0) + 1; current.freeHint = false; fastBar(0); }
      else $('answer').focus();
      return true;
    }
    current.hint = true;
    fastBar(0);
    const input = $('answer');
    setPrefix(h.pre, h.post);
    const had = lo(prefix + input.value);
    if (input.value && !answerTargets().some(function (t) { return lo(t).indexOf(had) === 0; })) input.value = '';
    if (!guideOn() && FL === 'de' && current.dir === 'e2d' && h.pre && !input.value && document.body.classList.contains('phone')) setTimeout(function () { kbCaps(true); }, 0);   // after the written article the noun starts with a capital
    paintMarks();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    return true;
  }
  // Where the player is in the word: the answer that fits what is typed best (the given end too, post), how far it is
  // right (good: places of the answer, its points included; used: letters typed) and what of it stays (keep: up to the
  // last right letter; anything after it, wrong or a hole from a miss, goes). Hebrew points are passed over, as graded.
  const HINT_POINT = /[֑-ׇ]/;
  // The answer the box's lines spell (abTarget, current.abT), while they are on: a hint gives its letters, never another's
  function abLineT() { return current && current.abT && abLined() && !current.gram && !current.ss ? current.abT : ''; }
  function hintTargets() {
    const all = answerTargets(), t = abLineT();
    if (!t) return all;
    const mine = all.filter(function (x) { return lo(x) === lo(t) || lo('to ' + x) === lo(t) || lo(x) === lo('to ' + t); });
    return mine.length ? mine : [t];
  }
  function hintSpot(post) {
    const v = Array.from($('answer').value), np = function (x) { return lo(String(x).replace(/[֑-ׇ]/g, '')); }, q = np(post || '');
    let best = null, good = 0, used = 0;
    hintTargets().forEach(function (t) {
      if (q && np(t).slice(-q.length) !== q) return;
      const a = Array.from(t);
      let i = 0, j = 0;
      while (i < a.length && j < v.length) {
        if (HINT_POINT.test(a[i])) { i++; continue; }
        if (v[j] === HOLE || lo(v[j]) !== lo(a[i])) break;
        i++; j++;
      }
      if (best === null || j > used) { best = a; good = i; used = j; }
    });
    return best ? { a: best, good: good, used: used, keep: v.slice(0, used).join('') } : null;
  }
  // A hint given where the player is now: the typed letters stay up to the last right one, the wrong ones after it go,
  // and n letters more are given as guide letters right there (a space is no letter), never further on in the word.
  // What the guide already showed from the start stays. The end given (post) stays too; the guide never covers the
  // whole word. dry: only whether it would help. Returns true when it gave (or would give) a letter or took a wrong one away.
  function hintHere(n, post, dry) {
    if (!current || !guideOn()) return false;
    const s = hintSpot(post);
    if (!s) return false;
    const a = s.a, w = current.word, low = lo(a.join(''));
    const art = w && w.art && current.dir === 'e2d' ? lo(w.art + ' ') : '';
    const lead = art && low.indexOf(art) === 0 ? Array.from(art).length : /^to /.test(low) ? 3 : 0;   // a noun's article, an English "to": written
    const gp = Array.from(current.gPre || ''), shown = gp.length && lo(a.slice(0, gp.length).join('')) === lo(gp.join('')) ? gp.length : 0;
    const base = Math.max(s.good, lead, shown);
    let k = base, add = 0;
    while (k < a.length && add < n) { if (!/\s/.test(a[k]) && !HINT_POINT.test(a[k])) add++; k++; }
    while (k < a.length && HINT_POINT.test(a[k])) k++;   // a letter's points go with it
    let tail = 0, left = Array.from(String(post || '').replace(/[֑-ׇ]/g, '')).length;   // the end given, as places of this answer
    while (left > 0 && tail < a.length) { if (!HINT_POINT.test(a[a.length - 1 - tail])) left--; tail++; }
    k = Math.min(k, a.length - tail, a.length - 1);
    const input = $('answer'), gives = k > base, trims = s.keep !== input.value;
    if (dry || !(gives || trims)) return gives || trims;   // (nothing more to give, and nothing wrong to take away: false)
    input.value = s.keep;
    setPrefix(a.slice(0, gives ? k : Math.max(shown, lead)).join(''), post || '');
    paintMarks();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    return true;
  }
  // Five seconds without a key on a card that has a hint: an arrow over the
  // card says so. It goes with the first key, the hint itself or the answer.
  let nudgeTimer = null;
  function nudge(on) {
    clearTimeout(nudgeTimer);
    nudgeTimer = null;
    $('hintOffer').classList.remove('on');
    if (!on) return;
    const cur = current;
    nudgeTimer = setTimeout(function () {
      nudgeTimer = null;
      if (current !== cur || mode !== 'question' || $('keyHint').hidden || (cur.hint && !cur.freeHint) || anyDialogOpen()) return;
      if (cur.gram && $('hintBoard').classList.contains('open')) return;
      $('hintOffer').classList.add('on');
    }, 2000);
  }
  // The hint is not part of the text box: it stands in front of what is
  // typed, in blue, and the answer is read as the two together.
  // A card given the end of its word has that end too (suffix): it follows what is typed, also in blue,
  // and the answer is read as the three together.
  let prefix = '', suffix = '', basePad = null;
  // ---- the answer box as lines: every typed answer (a word either way, a copy, a gap, a sentence) is written on lines
  // One short line per letter of the answer, in the middle of the card: given letters grey on theirs, each typed letter
  // dropping onto its own line, the next line to type glowing; a noun's article in front, in its colour; the words of a
  // sentence apart, wrapping to more rows when long. The real text box stays under it (focus, typing, paste, a screen
  // reader); only its text is unseen. Where several answers count, the lines are drawn for the main one (or the one being
  // typed); the usual checker still takes any of them. Every line filled: it is checked by itself (no button).
  // A miss keeps the letters that were right in their places (HOLE marks a line still to fill, in the real box's text).
  const HOLE = '\u2007';
  const ab = { key: '', cells: [], typed: [], w: 0, art: null };
  // Sentences: written without their punctuation (the checkers do not ask for it) and without Hebrew points
  function abPlain(x) { return String(x || '').replace(/[\u0591-\u05C7]/g, '').replace(/[¿?¡!;.,:"“”„«»]/g, '').replace(/\s+/g, ' ').trim(); }
  // The answers this card takes, the main one first (none: the plain box, as before)
  function abWants() {
    if (!current || voiceOn() || !typing() || $('answerArea').hidden) return [];
    if (mode === 'story') {   // [story] a typed answer of a story: the missing word, or the word's main meaning
      const c = current.story, q = c && (c.phase === 'read' ? c.ask : c.qs && c.qs[c.qi]), w = q && q.id && byId[q.id];
      if (!q || !c.typing) return [];
      const t = q.kind === 'story' ? String(c.st.k) : q.kind === 'gap' ? q.w : w ? String(STY.mainMeaning(w)).replace(/\s*\([^)]*\)/g, '') : '';
      return [abPlain(t)].filter(Boolean);
    }
    if (current.gram) return current.gram.gaps && current.gram.gaps.length ? [abPlain(current.gram.gaps.join(' '))] : [];
    if (current.qa && current.qa.gaps) return [current.qa.gaps.map(function (g) { return abPlain(g.w); }).join(' ')];   // the template's gaps, in order (they are the lines: qaMirror)
    if (current.qa && current.qa.p) { const p = current.qa.p; return [abPlain(current.qa.kind === 'free' || !QAX ? p.a : QAX.gapWords(p).join(' '))].filter(Boolean); }
    if (current.ss) return answerTargets().map(abPlain).filter(Boolean);
    if (current.sent) {
      const c = current.sent, de = c.kind === 'write' || c.kind === 'speak';
      return (de ? [c.de] : String(c.en || '').split(/\s*[\/|]\s*/)).map(abPlain).filter(Boolean);
    }
    if (current.word) {   // only answers in the box's script (Hebrew: its letters, not the Latin spelling; an English box: never the Hebrew word)
      const heard = mode === 'question' && current.listen ? foreignForms(current.word) : [];   // a heard card: its lines spell the meaning (the word itself typed is wrong: submit)
      return answerTargets(true).filter(function (t) { return inBoxScript(t) && heard.indexOf(t) < 0; });
    }
    return [];
  }
  // The answer the lines spell: the one that fits the given start and end, and what is typed (it stays while it can)
  function abTarget() {
    const wants = abWants();
    if (!wants.length) return null;
    const pre = lo(prefix), post = lo(suffix), v = $('answer').value, had = lo(prefix + v);
    // with an end given, the targets come without it (answerTargets): it is put back here
    const all = wants.map(function (t) { return suffix && mode === 'question' && current.word ? t + suffix : t; }).filter(function (t) {
      const l = lo(t);
      return l.indexOf(pre) === 0 && l.length > pre.length + post.length && l.slice(l.length - post.length) === post;
    });
    if (!all.length) return null;
    // (the owner) the number of lines never changes while typing. They spell one answer, picked as the card comes: the one
    // the player last got right on this word and side (abPref), else the main one. Another answer that counts is still
    // taken: a shorter one when it is typed whole (abQuick; then the lines shrink to it), a longer one gets its lines only
    // when one line is left (or the lines are typed past), added one by one (abPaint). One as long: at once (same lines).
    const fits = function (x) { return lo(x).replace(/ /g, '').indexOf(had.replace(/ /g, '')) === 0; };   // (spaces are the lines' own: never typed)
    const len = function (x) { return Array.from(x).length; };
    let t = current.abT && all.indexOf(current.abT) >= 0 ? current.abT : null;
    if (!t) { const p = lo(abPref()), mine = p ? all.filter(function (x) { return lo(x) === p; })[0] : null; t = mine && fits(mine) ? mine : all.find(fits) || all[0]; }
    if (v.indexOf(HOLE) < 0) {   // (with lines still to fill after a miss it stays)
      const slots = len(t) - Array.from(prefix).length - Array.from(suffix).length, nv = len(v);
      const same = !fits(t) ? all.filter(function (x) { return fits(x) && len(x) === len(t); })[0] : null;
      const longer = (!fits(t) || nv > slots) && nv >= slots - 1 ? all.filter(function (x) { return fits(x) && len(x) > len(t); }).sort(function (x, y) { return len(x) - len(y); })[0] : null;
      if (same) t = same; else if (longer) t = longer;
      // (the owner) what is typed, or the hint's guide letters, fit another answer only (außer: "a" is apart from, not except):
      // the lines spell that one at once, so the letters given show on them
      const gp = lo((current && current.gPre) || ''), okG = function (x) { return !gp || lo(x).indexOf(gp) === 0; };
      if (!fits(t) || !okG(t)) {
        const ok = all.filter(function (x) { return fits(x) && okG(x); });
        const pick = ok.filter(function (x) { return len(x) === len(t); })[0] || ok.sort(function (x, y) { return len(x) - len(y); })[0];
        if (pick) t = pick;
      }
    }
    if (current.abT && current.abT !== t) current.fadeText = undefined;   // (the narrowed keys follow the lines)
    current.abT = t;
    return t;
  }
  // The answer the player last got right on this word and side: its lines next time (the first time: the main answer)
  function abPrefKey() { return current && current.word && mode === 'question' && !current.gram && !current.sent && !current.qa ? current.word.id + '|' + current.dir : ''; }
  function abPref() { const k = abPrefKey(); return k && data.abPref ? data.abPref[k] || '' : ''; }
  function abRemember() {
    const k = abPrefKey();
    if (!k) return;
    const norm = function (x) { return lo(String(x || '')).replace(/\s+/g, ' ').trim(); };
    const had = norm(prefix + $('answer').value + suffix), wants = abWants();
    const hit = wants.filter(function (t) { return norm(t) === had; })[0];
    if (!hit) return;
    data.abPref = data.abPref || {};
    if (hit === wants[0]) delete data.abPref[k]; else data.abPref[k] = hit;
  }
  // A meaning for a card's half or hint: the one the player last got right (else the first)
  function prefMeaning(w) {
    const p = data.abPref && data.abPref[w.id + '|d2e'];
    if (!p) return w.en[0];
    const c = function (m) { return String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); };
    return w.en.filter(function (m) { return lo(c(m)) === lo(p) || lo(c(m).replace(/^to /, '')) === lo(p); })[0] || w.en[0];
  }
  // (the owner) the flag of the language written stands where the word starts, before its first line (the box's own flag
  // is hidden while it has lines). A new box: the lines draw themselves one by one from the word's end back to its start
  // (the other way from the writing: right to left, or left to right in Hebrew), and 0.35 s after the last one the flag
  // unrolls from that side. index.html .ab-flag / .ab-draw
  function abFlag(box, wave) {
    const f = el('i', $('boxFlag').className.replace(/\bbox-flag\b/, 'box-flag ab-flag'));
    f.setAttribute('aria-hidden', 'true');
    box.insertBefore(f, box.firstChild);
    if (!wave) return;
    const cells = Array.from(box.querySelectorAll('.ab-c, .ab-art')).filter(function (c) { return !c.classList.contains('sp'); }).reverse();
    const step = abWaveTime(cells) * 1.25, DRAW = 0.42;
    cells.forEach(function (c, k) { c.style.setProperty('--wd', (k * step).toFixed(3) + 's'); c.classList.add('ab-draw'); });
    const end = Math.max(0, cells.length - 1) * step + DRAW + 0.35;
    f.style.setProperty('--wd', end.toFixed(3) + 's'); f.classList.add('ab-draw');
    setTimeout(function () { box.querySelectorAll('.ab-draw').forEach(function (x) { x.classList.remove('ab-draw'); }); }, (end + 0.8) * 1000);
  }
  function abPaint(marks) {
    const wrap = $('answer').parentNode, box = $('abLines'), input = $('answer');
    if (!box) return;
    const t = abTarget();
    if (!t) {
      if (wrap.classList.contains('lined')) { wrap.classList.remove('lined'); box.textContent = ''; ab.key = ''; ab.cells = []; ab.typed = []; }
      $('goRow').classList.remove('ab-auto');
      return;
    }
    const a = Array.from(t), np = Array.from(prefix).length, ns = Array.from(suffix).length, T = Array.from(input.value);
    const w = current.word, art = w && w.art && !HE && lo(t).indexOf(lo(w.art) + ' ') === 0 && np > Array.from(w.art).length ? w.art : '';
    const from = art ? Array.from(art).length + 1 : 0, slots = Math.max(0, a.length - np - ns), n = Math.max(slots, T.length);
    const key = t + '|' + np + '|' + ns + '|' + n + '|' + input.dir;
    wrap.classList.add('lined');
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let popK = 0;   // letters the game puts in (a hint, I don't know, a miss's right answer): each pops in after the one before (abPopIn)
    if (key !== ab.key) {   // a new layout: the cells made again (the letters already typed do not drop in again)
      const was = { t: ab.t, np: ab.np, typed: ab.typed || [], cur: ab.cur, n: ab.n };
      ab.key = key; ab.w = 0;
      box.textContent = '';
      box.dir = input.dir || 'ltr';
      ab.art = null;
      ab.cells = [];
      let grp = null;   // a word of the answer: its letters never part over two rows
      const word = function () { grp = el('span', 'ab-w'); box.appendChild(grp); return grp; };
      if (art) { ab.art = el('span', ('ab-art ' + gCls(w)).trim(), art); word().appendChild(ab.art); }
      const add = function (ch, kind) {
        const c = el('span', 'ab-c ' + kind + (ch === ' ' ? ' sp' : ''), kind === 'given' ? ch : '');
        if (ch === ' ') { box.appendChild(c); grp = null; } else (grp || word()).appendChild(c);
        ab.cells.push(c);
        return c;
      };
      for (let i = from; i < np; i++) add(a[i], 'given');
      // a hint that gives more of the answer: its new letters jump onto their lines, one by one, in the hint's colour
      // (the ones that stood there already, given or typed right, stay as they were)
      if (!still && was.cur === current && was.t === t && np > (was.np || 0)) {
        for (let i = Math.max(from, was.np || 0); i < np; i++) {
          const j = i - (was.np || 0), c = ab.cells[i - from];
          if (!c || a[i] === ' ' || (was.typed[j] && lo(was.typed[j]) === lo(a[i]))) continue;
          c.classList.add('hintl');
          abPopIn(c, 'var(--new)', popK++);
        }
      }
      ab.zone = ab.cells.length;
      for (let j = 0; j < n; j++) add(j < slots ? a[np + j] : '', 'slot');
      // (the owner) a longer answer typed: its lines more come in one after the other, not all at once
      if (was.cur === current && was.t && was.t !== t && was.n && n > was.n && !still)
        for (let j = was.n; j < n; j++) { const c = ab.cells[ab.zone + j]; c.classList.add('ab-grow'); c.style.animationDelay = ((j - was.n) * 0.09).toFixed(2) + 's'; }
      for (let i = a.length - ns; i < a.length; i++) add(a[i], 'given');
      abFlag(box, was.cur !== current && !still);   // a new box: its lines draw themselves in, the flag last
    }
    ab.t = t; ab.np = np; ab.cur = current; ab.n = n;
    // the letters typed, each on its line: a new one drops in; a wrong one turns its line red; one kept from a miss is soft green
    const bad = current.abBad !== undefined && current.abBad === input.value;   // a wrong answer just checked: its wrong letters red
    const kept = current.abKept || {};
    let nx = -1, filled = 0;
    for (let j = 0; j < n; j++) {
      const c = ab.cells[ab.zone + j], raw = T[j] || '', ch = raw === HOLE ? '' : raw, want = a[np + j];
      if (c.textContent !== ch) {
        c.textContent = ch;
        c.classList.remove('ab-in', 'ab-fin'); c.style.removeProperty('--pc');
        if (ch && ch.trim() && !still && ab.fill) abPopIn(c, ab.fill, popK++);   // put in by the game: it jumps onto its line (abPopIn)
        else if (ch && !still && (j >= ab.typed.length - 1 || ab.typed[j] === HOLE)) replay(c, 'drop');
      }
      if (ch) filled++;
      if (!ch && nx < 0 && (j >= T.length || raw === HOLE) && want !== ' ' && want !== '-') nx = j;   // a gap between words (or a dash) is never a line to stand on
      // place by place, as the lines are: only a letter that is not the one on its line is red, and only once checked (a miss).
      // While typing no letter turns red: where each letter is checked as it comes, a wrong one is never typed (abStrict: its key flashes red)
      const wrong = !!ch && bad && (want === undefined || lo(ch) !== lo(want));
      c.classList.toggle('typed', !!ch);
      c.classList.toggle('kept', !!ch && kept[j] === ch && !bad);
      c.classList.toggle('bad', wrong);
      c.classList.toggle('sp', (want === ' ' && (!ch || ch === ' ')) || (!want && ch === ' '));
      c.classList.toggle('dash', want === '-' && (!ch || ch === '-'));   // (the dash shown before it comes: index.html .ab-c.dash)
    }
    for (let j = 0; j < n; j++) ab.cells[ab.zone + j].classList.toggle('next', j === nx);
    // a copy after a miss: the word waits on its lines, faintly in gold, and each letter typed goes over its own (no row elsewhere)
    const guide = mode === 'copy' && !!current.copyGuide;
    const gp = Array.from(current.gPre || ''), gq = Array.from(current.gPost || '');
    const gpOk = gp.length && !np && lo(a.slice(0, gp.length).join('')) === lo(gp.join('')), gqOk = gq.length && !ns && lo(a.slice(a.length - gq.length).join('')) === lo(gq.join(''));
    box.classList.toggle('guide', guide || !!gpOk || !!gqOk);
    for (let j = 0; j < n; j++) {
      const want = a[np + j], at = np + j, on = guide || (gpOk && at < gp.length) || (gqOk && at >= a.length - gq.length);
      ab.cells[ab.zone + j].dataset.g = on && want && want !== ' ' && want !== '-' ? want : '';
    }
    // the word written out again (abCopyFL): its capital is never put in by itself; the phone's Shift is led to (kbGray), as the next key is
    ab.typed = T;
    const full = slots > 0 && filled >= slots && T.indexOf(HOLE) < 0;
    box.classList.toggle('full', full);
    // no button to check with: every line filled, the answer is checked by itself (a copy box too; its Skip stays)
    const copying = mode === 'copy' || (mode === 'intro' && current.stage !== 'guess');
    const storyQ = mode === 'story' && !!current.story && current.story.typing;   // [story] a typed answer: no Check either
    const meetBox = mode === 'intro' && !!current.meet;   // a word intro card (Stranger Express): its meaning typed too, no button (the owner)
    $('goRow').classList.toggle('ab-auto', (guessing() || storyQ || (copying && (input.lang === FLC || meetBox))) && slots > 0);   // (the foreign word copied too: no Skip, no Check; a meaning keeps its Skip)
    if (current.qa && current.qa.gaps) qaMirror();
    if ((guessing() || copying || storyQ) && full && current.abAutoVal !== input.value && !bad && abQuickRight() !== 'wait') {
      const cur = current, val = input.value;
      cur.abAutoVal = val;
      setTimeout(function () {
        if (current !== cur || input.value !== val || !typing() || anyDialogOpen() || $('answerArea').hidden) return;
        kbKey('go');
      }, 280);
    }
    const all = input.value.length > 0 && input.selectionStart === 0 && input.selectionEnd === input.value.length && document.activeElement === input && T.indexOf(HOLE) < 0;
    box.classList.toggle('sel', all);   // all of it selected (to type over): the letters show it
    // As big as the box allows: each word whole on its row, as few rows as fit (a sentence wraps at its spaces)
    const W = box.clientWidth;
    if (W && W !== ab.w) {
      ab.w = W;
      const words = [];   // the width of each word in ems
      let cur = box.querySelector('.ab-flag') ? 1.3 : 0;   // (the flag before the first line takes its room on the first row)
      if (art) cur += Array.from(art).length * 0.62 + 0.4;
      ab.cells.forEach(function (c) { if (c.classList.contains('sp')) { words.push(cur); cur = 0; } else cur += 0.96; });
      words.push(cur);
      const phone = document.body.classList.contains('phone'), max = phone ? (window.innerHeight < 600 ? 25 : 30) : 34;
      const room = phone ? (window.innerHeight < 600 ? 76 : 116) : 170;   // the height the rows may take
      const rowsAt = function (f) {   // the rows the words take at this size (Infinity: a word wider than the box)
        const cap = (W - 16) / f;
        if (Math.max.apply(null, words) > cap) return Infinity;
        let rows = 1, line = 0;
        words.forEach(function (x) { if (line && line + 0.62 + x > cap) { rows++; line = x; } else line += (line ? 0.62 : 0) + x; });
        return rows;
      };
      // one row while the letters stay a good size; else more rows, as big as the room allows
      let f = max;
      while (f > 19 && rowsAt(f) > 1) f--;
      if (rowsAt(f) > 1) for (f = max; f > 13 && rowsAt(f) * 1.75 * f > room; f--);
      box.style.fontSize = f + 'px';
      if (phone) {   // (the owner) measured as drawn: one row meant is one row, and the hint row under the box stays on the card
        const want = rowsAt(f), rows = function () { const tops = {}; box.querySelectorAll(':scope > .ab-w').forEach(function (g) { tops[Math.round(g.offsetTop / 4)] = 1; }); return Object.keys(tops).length || 1; };
        while (f > 16 && rows() > want) box.style.fontSize = --f + 'px';
        const card = $('card'), hb = $('hintBar'), ar = $('answerArea');
        const cut = function () {
          if (ar.hidden || !card.offsetHeight) return false;
          const end = card.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(card).paddingBottom) || 0) + 2;
          return (hb && !hb.hidden && hb.offsetHeight ? hb.getBoundingClientRect().bottom : ar.getBoundingClientRect().bottom + 50) > end;
        };
        const f0 = f;
        while (f > 16 && cut()) box.style.fontSize = --f + 'px';
        if (cut()) box.style.fontSize = (f = f0) + 'px';   // (smaller made no room: its own size back, never tiny for nothing)
      }
    }
  }
  // A miss: the wrong letters flash red, then go; the right ones stay on their lines, and typing fills only the empty ones
  function abMiss() {
    const input = $('answer');
    if (!input.parentNode.classList.contains('lined')) { input.select(); return; }
    const cur = current, val = input.value;
    cur.abBad = val;
    paintMarks();
    setTimeout(function () { if (current === cur && input.value === val && typing() && !$('answerArea').hidden) abKeep(); }, 650);
  }
  function abKeep() {
    const t = abTarget(), input = $('answer');
    if (!t) return;
    const a = Array.from(t), np = Array.from(prefix).length, ns = Array.from(suffix).length, slots = a.length - np - ns, T = Array.from(input.value);
    const out = [], kept = {};
    let n = 0;
    for (let j = 0; j < slots; j++) {
      const want = a[np + j], ch = T[j];
      if (want === ' ' || want === '-') { out.push(want); kept[j] = want; continue; }   // a space between words (a dash) is no letter to find
      if (ch && ch !== HOLE && lo(ch) === lo(want)) { out.push(ch); kept[j] = ch; n++; } else out.push(HOLE);
    }
    current.abKept = n ? kept : {};
    current.abFill = [];
    current.abAutoVal = null;
    current.abBad = undefined;
    input.value = n ? out.join('') : '';
    const at = n ? input.value.indexOf(HOLE) : 0;
    input.setSelectionRange(at < 0 ? input.value.length : at, at < 0 ? input.value.length : at);
    kbNote(input);
    current.abVal = input.value;
    paintMarks();
    goSync();
  }
  // Typing with lines still to fill: a letter goes onto the first empty line, a delete takes back the last one put there
  function abHoles() { return $('answer').value.indexOf(HOLE) >= 0; }
  function abFill(text) {
    const input = $('answer'), t = abTarget(), a = t ? Array.from(t) : [], np = Array.from(prefix).length;
    Array.from(text).forEach(function (ch) {
      const v = input.value, i = v.indexOf(HOLE);
      if (i < 0 || !ch.trim() || ch === HOLE) return;
      input.value = v.slice(0, i) + abCap(ch, a[np + Array.from(v.slice(0, i)).length]) + v.slice(i + 1);
      (current.abFill || (current.abFill = [])).push(i);
    });
    const at = input.value.indexOf(HOLE), e = at < 0 ? input.value.length : at;
    input.setSelectionRange(e, e);
    kbNote(input);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function abUnfill() {
    const input = $('answer'), st = current && current.abFill;
    if (!st || !st.length) return;
    const i = st.pop(), v = input.value;
    input.value = v.slice(0, i) + HOLE + v.slice(i + 1);
    input.setSelectionRange(i, i);
    kbNote(input);
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
  }
  // A computer's keys (and a paste) while lines wait to be filled: through abFill / abUnfill, never into a kept letter
  $('answer').addEventListener('beforeinput', function (e) {
    if (e.isComposing) return;
    if (current && current.abShow) { e.preventDefault(); return; }   // I don't know is filling the box
    // a computer's keyboard where each letter is checked as it comes (abStrict): a wrong letter is not typed (the next line flashes red)
    if (e.inputType === 'insertText' && e.data && Array.from(e.data).length === 1 && /\p{L}/u.test(e.data) && !abHoles() && kbJudge(e.data) === false) { e.preventDefault(); abNo(''); return; }
    if (e.inputType === 'insertText' && e.data && !e.data.trim() && abLined()) { e.preventDefault(); return; }   // a space on the lines: never typed, they put it in themselves
    if (!abHoles()) return;
    e.preventDefault();
    if (/^delete/.test(e.inputType || '')) abUnfill();
    else if (e.data) abFill(e.data);
    else if (e.dataTransfer) abFill(e.dataTransfer.getData('text/plain') || '');
  });
  // Spaces on the lines are the answer's own: the player never types them. Whatever was typed (keys, the phone's
  // keyboard, a paste), its spaces go and the answer's come back where it has them, each one only once a letter
  // follows it: after the last letter of a word the next line to fill is the next word's first (the gap is skipped
  // in abPaint), and a space pressed there, or anywhere, changes nothing. A dash inside the answer ("hard-working",
  // "T-shirt") is the lines' own as well (the owner): it stands there from the start, no line under it, and comes in by
  // itself once a letter follows (typed, it is taken). Apostrophes are letters here: each has its line and is typed.
  function abLined() { return $('answer').parentNode.classList.contains('lined'); }
  // Writing the foreign word out again with it shown (the new word's "type it" step, a copy after a miss or a reveal):
  // a capital there is never the player's to remember. The phone's Shift comes on by itself for it (abPaint), and a small
  // letter typed where the word has its capital is that capital. On a card that asks for the word, capitals stay theirs.
  function abCopyFL() { return !!current && (mode === 'copy' || (mode === 'intro' && current.stage !== 'guess')) && $('answer').lang === FLC; }
  function abCap(ch, want) { return want && want !== ch && want.toLowerCase() === ch && abCopyFL() ? want : ch; }
  function abSpace() {
    const input = $('answer'), v = input.value;
    if (!current || !v || !abLined() || abHoles()) return;   // (a second try's lines keep their spaces where they are)
    let t = abTarget();
    if (!t) return;
    // the gaps are those of the answer the letters are typed for: the lines' own, else another that counts ("first" on the
    // lines of "at first": no gap put into it)
    const sq = function (x) { return lo(x).replace(/\s+/g, ''); }, had = sq(prefix + v);
    if (sq(t).indexOf(had) !== 0) { const o = abWants().map(function (x) { return suffix && mode === 'question' && current.word ? x + suffix : x; }).filter(function (x) { return sq(x).indexOf(had) === 0; })[0]; if (o) t = o; }
    const a = Array.from(t), np = Array.from(prefix).length, ns = Array.from(suffix).length, slots = a.slice(np, a.length - ns);
    const SP = /[  \t\r\n]/g, at = input.selectionStart === null ? v.length : input.selectionStart;
    const L = Array.from(v.replace(SP, '')), before = Array.from(v.slice(0, at).replace(SP, '')).length;
    const out = [];
    let li = 0, pos = before ? -1 : 0;
    for (let j = 0; li < L.length; j++) {
      if (j < slots.length && slots[j] === ' ') { out.push(' '); continue; }   // a letter follows: the gap is put in
      if (j < slots.length && slots[j] === '-') { out.push('-'); if (L[li] === '-') { li++; if (li === before) pos = out.length; } continue; }   // (the owner) a dash too ("hard-working"): typed or not
      out.push(abCap(L[li++], slots[j]));
      if (li === before) pos = out.length;
    }
    const w = out.join('');
    if (w === v) return;
    input.value = w;
    input.setSelectionRange(pos, pos);
    kbNote(input);
  }
  $('answer').addEventListener('beforeinput', abPopDone);   // a computer's key: the letters still jumping in land at once
  $('answer').addEventListener('input', abSpace);   // (before the listeners below: they see the answer as the lines hold it)
  // (the owner) a word's lines never grow by a key past the last one: only a longer answer that counts adds lines (abTarget)
  $('answer').addEventListener('input', function () {
    const input = $('answer'), v = input.value;
    if (!current || !current.word || current.gram || current.sent || current.qa || mode === 'story' || v.indexOf(HOLE) >= 0 || !input.parentNode.classList.contains('lined')) return;
    const t = abTarget();
    if (!t) return;
    const slots = Array.from(t).length - Array.from(prefix).length - Array.from(suffix).length, a = Array.from(v);
    if (slots > 0 && a.length > slots) { input.value = a.slice(0, slots).join(''); input.setSelectionRange(input.value.length, input.value.length); kbNote(input); abNo(); }
  });
  // A right answer on the lines: its letters pop up and turn green one by one, where the box was, while the answer shows.
  // The wave plays on a copy of the lines (a ghost in the card), so nothing that comes next can cut it short: a box that
  // comes on the same card (the copy after it, a new word's German) waits under it until the wave has played, and a card
  // that changes sooner takes the ghost along as it slides away (slideCard). Every right typed answer gets it (okLine:
  // and the green line drawn around the card), whatever was typed (any language), with a hint or not.
  const AB_POP = 0.72;   // s: one letter's pop (index.html abPop)
  function abSpan(c) {   // the letter in its own span: it pops, its line stays where it is
    if (c.querySelector('.ab-l') || !c.textContent) return;
    const s = el('span', 'ab-l', c.textContent);
    s.dataset.l = c.textContent;   // (its jump's two coloured copies, index.html .ab-l::before/::after)
    c.textContent = '';
    c.appendChild(s);
  }
  // A letter the game puts into the box (a hint's, I don't know's, a miss's right answer): the same jump as the green wave's
  // (abPop), in its own colour (--pc: the hint purple, the answer gold), k: its place in the run (one after the other).
  // Typing meanwhile ends every jump at once (abPopDone); the lines themselves never move.
  function abPopIn(c, color, k) {
    abSpan(c);
    c.classList.remove('drop', 'ab-fin');
    c.style.setProperty('--pc', color);
    c.style.setProperty('--d', (k * 0.07).toFixed(3) + 's');
    replay(c, 'ab-in');
  }
  function abPopDone() { document.querySelectorAll('#abLines .ab-in:not(.ab-fin)').forEach(function (c) { c.classList.add('ab-fin'); }); }
  function abWaveTime(cells) {   // the step between letters: about 70 ms, quicker for a long answer (the whole wave in about 1.6 s at most)
    const n = cells.filter(function (c) { return !c.classList.contains('sp'); }).length;
    return Math.max(0.03, Math.min(0.07, 0.95 / Math.max(1, n - 1)));
  }
  function abStagger(cells) {   // each letter its delay (--d); a gap between words has none of its own. Returns when the last pop ends (s)
    const step = abWaveTime(cells);
    let i = 0;
    cells.forEach(function (c) {
      if (c.classList.contains('sp')) return;
      abSpan(c);
      c.style.setProperty('--d', (i * step).toFixed(3) + 's');
      i++;
    });
    return Math.max(0, i - 1) * step + AB_POP;
  }
  function okLine() {   // the green line drawn around the card (index.html .card.ok-line); again from the start
    const card = $('card');
    if (card.classList.contains('is-correct')) return;   // a right answer's card draws it already
    replay(card, 'ok-line');
  }
  function abWave() {
    okLine();
    const box = $('abLines');
    if (!box || !$('answer').parentNode.classList.contains('lined') || (current && current.qa && current.qa.gaps)) return;   // a question's lines are its gaps (qaMirror greens them)
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (current && current.abWaved === $('answer').value && Date.now() - (current.abWavedAt || 0) < 1500) return;   // once per right answer (an auto-check and Enter both coming)
    if (current) { current.abWaved = $('answer').value; current.abWavedAt = Date.now(); }
    const g = box.cloneNode(true);
    g.removeAttribute('id');
    g.classList.add('ab-ghost', 'ok');
    g.classList.remove('full', 'sel');
    const card = $('card'), c = card.getBoundingClientRect();   // placed in the card: it moves with it (a card still sliding in)
    g.style.left = (r.left - c.left - card.clientLeft) + 'px'; g.style.top = (r.top - c.top - card.clientTop) + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    g.style.fontSize = getComputedStyle(box).fontSize;
    const cells = Array.from(g.querySelectorAll('.ab-c, .ab-art'));
    cells.forEach(function (x) { x.classList.remove('next', 'drop', 'bad', 'kept', 'ab-in', 'ab-fin', 'hintl'); x.style.removeProperty('--pc'); });
    g.querySelectorAll('.ab-draw').forEach(function (x) { x.classList.remove('ab-draw'); });   // (a box still drawing in: not again in its copy)
    const len = abStagger(cells);
    kbFold($('answer').value);   // the keys fold away under the green (the word's own keys brighter)
    g.born = Date.now();
    g.ends = g.born + len * 1000;   // the wave has played (a box coming on this card waits until then)
    card.appendChild(g);
    setTimeout(function () { if (!g.classList.contains('keep')) g.remove(); }, 4600);   // it stays while the word is said (the card moves on by itself); keep: while the card shows it (boxShown)
  }
  // A typed answer is shown in its box only (never written again under the question): right, the green wave (abWave); a miss,
  // the right answer fills the lines in gold, as I don't know fills them (a ghost of the lines where the box was, so it stays
  // while the card shows the miss; a box that comes on the same card, the copy, comes in under it once it has been read).
  // boxOnly(): asked before the box goes: the answer was typed on the lines. The feedback's own answer rows stay hidden then.
  function boxOnly() { return !voiceOn() && abLined() && !$('answerArea').hidden && !!$('abLines').getBoundingClientRect().width; }
  function fbBoxOnly(on) { $('feedback').classList.toggle('box-only', !!on); }
  const AB_GOLD_MS = 1800;   // the right answer in gold: read before a copy box comes in under it
  function abGold() {
    const box = $('abLines'), input = $('answer');
    if (!box || !current || !abLined() || (current.qa && current.qa.gaps)) return false;
    current.abBad = undefined; current.abKept = {};
    const t = abTarget();
    if (!t) return false;
    const a = Array.from(t), np = Array.from(prefix).length, ns = Array.from(suffix).length;
    const v = a.slice(np, a.length - ns).join('');
    current.abAutoVal = v; current.abQuickVal = v;   // (filled for the show: not checked again)
    input.value = '';
    paintMarks();   // (emptied first: every letter of the answer jumps in, in gold, one after the other)
    input.value = v;
    box.classList.add('shown');
    ab.fill = 'var(--gold)';
    try { paintMarks(); } finally { ab.fill = null; }
    const r = box.getBoundingClientRect();
    if (!r.width || !r.height) { box.classList.remove('shown'); return false; }
    abGhosts().forEach(function (x) { x.remove(); });
    const g = box.cloneNode(true);
    g.removeAttribute('id');
    g.classList.add('ab-ghost', 'gold', 'keep');
    g.classList.remove('full', 'sel', 'guide');
    const card = $('card'), c = card.getBoundingClientRect();
    g.style.left = (r.left - c.left - card.clientLeft) + 'px'; g.style.top = (r.top - c.top - card.clientTop) + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
    g.style.fontSize = getComputedStyle(box).fontSize;
    g.querySelectorAll('.ab-c').forEach(function (x) { x.classList.remove('next', 'drop', 'bad', 'kept', 'ab-fin'); });
    g.born = Date.now();
    g.ends = g.born + AB_GOLD_MS;   // (kept until the card leaves; a box on this card waits this long under it)
    card.appendChild(g);
    box.classList.remove('shown');
    return true;
  }
  // After the box has gone: the feedback shows no answer rows, and a right answer's green lines stay while the card shows it
  function boxShown(only, right) {
    fbBoxOnly(only);
    if (only && right) abGhosts().forEach(function (g) { g.classList.add('keep'); });
    // what the feedback still shows (its notes) comes under the lines, never under the copy of them where the box was
    const fb = $('feedback'), g = abGhosts().filter(function (x) { return !x.fading; }).pop();
    fb.style.marginTop = '';
    if (!only || !g || fb.hidden) return;
    const gap = g.getBoundingClientRect().bottom + 6 - fb.getBoundingClientRect().top;
    if (gap > 0) fb.style.marginTop = Math.ceil(gap) + 'px';
  }
  function abGhosts() { return Array.from(document.querySelectorAll('#card > .ab-ghost')); }
  // (the owner) the copy of the lines never sits over the words above it: what is above it grew after it was placed (a
  // meaning written whole, the badge of a new name in the corner), so it moves down under them (and what follows with it)
  function abGhostsClear() {
    if (mode === 'story') return;   // (a story's page has its own layout)
    const gs = abGhosts().filter(function (x) { return !x.fading; });
    if (!gs.length) return;
    let above = 0;
    ['label', 'prompt', 'sub'].forEach(function (id) { const n = $(id); if (n && !n.hidden && n.offsetHeight && n.textContent.trim()) above = Math.max(above, n.getBoundingClientRect().bottom); });
    if (!above) return;
    let moved = false;
    gs.forEach(function (g) {
      const d = above + 4 - g.getBoundingClientRect().top;
      if (d > 0.5) { g.style.top = (parseFloat(g.style.top) || 0) + d + 'px'; moved = true; }
    });
    if (moved && !$('feedback').hidden && $('answerArea').hidden) boxShown($('feedback').classList.contains('box-only'));   // (a new box on the card, the copy: it stands in its own place, no room kept under the copy of the lines, which is leaving)
  }
  // The card's layout changes under the copy of the lines (a story's next stage): the copy fades out at once, so it never
  // floats over what has moved into the box's old place
  function abGhostsFade() {
    abGhosts().forEach(function (g) {
      if (g.fading) return;
      g.fading = true;
      g.style.animation = 'none';
      g.style.transition = 'opacity .2s ease';
      g.style.opacity = '0';
      setTimeout(function () { g.remove(); }, 220);
    });
  }
  // Every copy of the lines and every letter in flight gone at once (a story's card: its page is laid out anew)
  function abGhostsGone() {
    if (knewFly.end) knewFly.end();
    abGhosts().forEach(function (g) { g.remove(); });
    clearTimeout(abGhostsMakeRoom.t);
    $('answer').parentNode.classList.remove('ab-under');
  }
  // The wave still playing: how long it has to go (ms; 0: none)
  function abWaveLeft() { return abGhosts().reduce(function (m, g) { return Math.max(m, (g.ends || 0) - Date.now()); }, 0); }
  // A new box on the same card: a wave still playing ends first (its lines then fade out; the new box's fade in), else the ghost goes now
  function abGhostsMakeRoom() {
    const wrap = $('answer').parentNode;
    clearTimeout(abGhostsMakeRoom.t);
    wrap.classList.remove('ab-under');
    abGhosts().forEach(function (g) {
      if (g.fading) return;   // fading out already (abGhostsFade, knewFrom): it goes by itself
      const left = (g.ends || 0) - Date.now();
      if (left <= 0) { g.remove(); return; }
      setTimeout(function () { g.style.transition = 'opacity .3s ease'; g.style.opacity = '0'; setTimeout(function () { g.remove(); }, 320); }, left);
    });
    const left = abWaveLeft();
    if (left > 0) { wrap.classList.add('ab-under'); abGhostsMakeRoom.t = setTimeout(function () { wrap.classList.remove('ab-under'); }, left + 120); }
  }
  // The card changes: a wave still playing goes on in the card that slides away (its copy, slideCard); the rest go now.
  // Each ghost is told how far it got (--el), so its copy goes on from there and does not start again.
  function abGhostsLeave() {
    if (knewFly.end) knewFly.end();   // a new word's letters still flying: in their place at once, never left over the next card
    abGhosts().forEach(function (g) {
      if (!g.born || Date.now() >= g.ends) { g.remove(); return; }
      g.style.setProperty('--el', ((Date.now() - g.born) / 1000).toFixed(3) + 's');
    });
    setTimeout(function () { abGhosts().forEach(function (g) { g.remove(); }); }, 0);   // (no slide: nothing took them)
  }
  // Each letter typed: a soft note, a step up the C major scale for each place in the word (the word fills in as a small
  // rising tune); a letter taken back: a low soft tick. Tones made live (no recording), short and quiet, never in the way.
  const AB_NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.5];   // C5 … E6
  function abTone(hz, len, peak) {
    if (!data.sound || document.hidden || data.muted || window.KW_QUIET) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const t = audio.currentTime, osc = audio.createOscillator(), g = audio.createGain();
      osc.type = 'sine'; osc.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      osc.connect(g); g.connect(window.KW_SND.out(audio)); osc.start(t); osc.stop(t + len + 0.02);
    } catch (e) { /* no sound */ }
  }
  $('answer').addEventListener('input', function (e) {
    const v = $('answer').value;
    if (!current || !$('answer').parentNode.classList.contains('lined')) return;   // the notes go with the lines
    const was = current.abVal || '';   // what the box held before, on this card
    current.abVal = v;
    if (/^delete/.test((e && e.inputType) || '') || (v.length < was.length && was.indexOf(v) === 0)) { abTone(330, 0.08, 0.05); return; }
    if (!v || v === was || / $/.test(v)) return;   // a space: no note
    if (abQuickRight()) return;   // the last letter of a right answer: its reward sound instead (abQuick, right after this)
    const place = Array.from((prefix + v).replace(ART_LEAD, '').replace(/\s+/g, '')).length - 1;
    abTone(AB_NOTES[Math.max(0, Math.min(place, AB_NOTES.length - 1))], 0.14, 0.09);
  });
  // (the owner) A hint, a half of the word, its end: grey guide letters on their lines (current.gPre / gPost); nothing is
  // given: the whole word is typed from its start, each letter typed over its guide.
  function guideOn() { return !!current && !current.gram && !voiceOn(); }
  function givenLen() { return Array.from(prefix || (current && current.gPre) || '').length; }
  function setPrefix(text, end) {
    if (guideOn()) { current.gPre = text || ''; current.gPost = end || ''; current.fadeText = undefined; text = ''; end = ''; }
    else if (current) { current.gPre = ''; current.gPost = ''; }
    const input = $('answer'), tag = $('hintPrefix');
    if (basePad === null) { const cs0 = getComputedStyle(input); basePad = Math.min(parseFloat(cs0.paddingLeft) || 14, parseFloat(cs0.paddingRight) || 14); }   // the side without the flag
    if ((end || '') !== suffix && current) current.fadeText = undefined;   // the letters still to type are counted again
    prefix = text || '';
    suffix = end || '';
    tag.textContent = prefix;
    const cs = getComputedStyle(input);
    tag.style.fontSize = cs.fontSize;
    tag.style.fontFamily = cs.fontFamily;
    tag.style.fontWeight = cs.fontWeight;
    tag.style.letterSpacing = cs.letterSpacing;
    const rtl = input.dir === 'rtl';   // a Hebrew answer: the hint stands at the right, where the word begins
    tag.style.left = rtl ? '' : ((parseFloat(cs.borderLeftWidth) || 0) + basePad) + 'px';
    tag.style.right = rtl ? ((parseFloat(cs.borderRightWidth) || 0) + basePad) + 'px' : '';
    tag.hidden = !prefix;
    input.classList.toggle('prefixed', !!prefix || !!suffix);   // the hint already started the word: no "In English" behind it
    // The width of the hint as text in the font of the box (a space at its end
    // included), not of its element: the next letter follows as in one word.
    let wide = 0;
    if (prefix) {
      const ctx = (setPrefix.cv || (setPrefix.cv = document.createElement('canvas'))).getContext('2d');
      ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      wide = ctx.measureText(prefix).width + (parseFloat(cs.letterSpacing) || 0) * Array.from(prefix).length;
      if (/ $/.test(prefix)) wide += parseFloat(cs.fontSize) * 0.3;   // a hint ending in a space ("to "): a clear gap before the next letter
    }
    input.style.paddingLeft = prefix && !rtl ? (basePad + wide) + 'px' : '';
    input.style.paddingRight = prefix && rtl ? (basePad + wide) + 'px' : '';
    // The end: room for it is kept at the far side of the box (next to the flag), so the typed letters never run under it
    const tail = $('hintSuffix');
    tail.textContent = suffix;
    tail.hidden = !suffix;
    tail.dir = input.dir || 'ltr';
    ['fontSize', 'fontFamily', 'fontWeight', 'letterSpacing'].forEach(function (k) { tail.style[k] = cs[k]; });
    if (suffix) {
      const ctx = (setPrefix.cv || (setPrefix.cv = document.createElement('canvas'))).getContext('2d');
      ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      const sw = ctx.measureText(suffix).width + (parseFloat(cs.letterSpacing) || 0) * Array.from(suffix).length + 8;
      input.style[rtl ? 'paddingLeft' : 'paddingRight'] = '';
      const far = parseFloat(getComputedStyle(input)[rtl ? 'paddingLeft' : 'paddingRight']) || basePad;
      input.style[rtl ? 'paddingLeft' : 'paddingRight'] = (far + sw) + 'px';
    } else input.style[rtl ? 'paddingLeft' : 'paddingRight'] = '';
    paintMarks();
  }
  // The end stands right after the typed letters (after the caret), and moves on with them
  function placeSuffix() {
    const end = $('hintSuffix'), input = $('answer');
    if (!end || !suffix) return;
    const cs = getComputedStyle(input), rtl = input.dir === 'rtl', v = input.value;
    const ctx = (setPrefix.cv || (setPrefix.cv = document.createElement('canvas'))).getContext('2d');
    ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const w = ctx.measureText(v).width + (parseFloat(cs.letterSpacing) || 0) * Array.from(v).length + (v ? 0 : 5);   // nothing typed yet: a little room for the caret
    if (rtl) { end.style.left = 'auto'; end.style.right = (parseFloat(cs.borderRightWidth) + parseFloat(cs.paddingRight) + w + input.scrollLeft) + 'px'; }   // (a right-to-left box scrolls to below 0)
    else { end.style.right = 'auto'; end.style.left = (input.offsetLeft + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft) + w - input.scrollLeft) + 'px'; }
  }
  // Every text the box would take as right: the German word, or each English
  // meaning (with and without "to"); by ear, either. Nothing for a word met
  // on an adventure before it has been answered.
  function foreignForms(w) { return HE ? HEB.spellings(w).concat(HEB.acceptTransliteration ? HEB.translits(w) : []) : [E.display(w)]; }
  function answerTargets(forKeys) {
    // a tense card: the form it asks for (the colours, the key that glows after a pause, the guide while copying)
    if (current && current.gram && current.gram.verb && typing()) return [current.gram.gaps.join(' ')];
    if (current && current.ss && typing()) return [current.ss.text.replace(/[¿?¡!;.,]/g, '')];   // a beginner's sentence, typed
    if (!current || !current.word || current.gram || current.sent || !typing()) return [];
    if (current.adv && mode === 'question' && !forKeys) return [];   // nothing shown gives an adventure word away; the keys still lean to its letters
    // Hebrew: the word as it is typed (no nikud, any accepted spelling), or as it sounds in Latin letters
    const w = current.word, de = foreignForms(w), en = [];
    w.en.forEach(function (m) {
      const c = String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      [c, c.replace(/^to /, '')].forEach(function (x) { if (x && en.indexOf(x) < 0) en.push(x); });
    });
    if (mode === 'question' && current.listen) return en;   // (the owner) by ear: the meaning only, never the heard word
    // a word written the same as another (זקן: beard and old): either meaning is the answer
    if (mode === 'question' && current.dir === 'd2e') twinsOf(w).forEach(function (o) {
      o.en.forEach(function (m) { const c = String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); [c, c.replace(/^to /, '')].forEach(function (x) { if (x && en.indexOf(x) < 0) en.push(x); }); });
    });
    const all = $('answer').lang === FLC ? de : en;
    if (!suffix || mode !== 'question') return all;
    // The end of the word is written after the caret: only the part in front of it is typed (the colours, the lit keys)
    const end = lo(suffix);
    return all.filter(function (t) { return lo(t).length > end.length && lo(t).slice(-end.length) === end; }).map(function (t) { return t.slice(0, t.length - suffix.length); });
  }
  // Where the box checks each letter as it comes (the cards that had the coloured letters: a word card that is not a friend's
  // yet, a copy, a tense form, a beginner's sentence): a wrong letter is never typed. Its key flashes red with the soft "nope"
  // (abNo; a computer's keyboard: the next line flashes red), and the box shows only right letters, never red ones.
  function abStrict() {
    if (!current || voiceOn() || !typing() || mode === 'story' || $('answerArea').hidden) return false;
    if (mode === 'intro' && current.stage === 'guess') return false;   // a guess at a new word: no letter is told
    if (mode === 'question' && current.word && !current.adv && !current.gram && !current.sent && /^(friend|close)$/.test(sideRank(current.word.id, current.dir))) return false;   // asked without the colours
    return answerTargets().length > 0;
  }
  function abNo(k) {
    const phone = document.body.classList.contains('phone');
    if (k && phone) kbBreath(k, false);   // the key itself: a red breath
    nope();
    const cell = !phone && abLined() ? $('abLines').querySelector('.ab-c.next') : null;
    if (cell) { replay(cell, 'no'); clearTimeout(cell.noT); cell.noT = setTimeout(function () { cell.classList.remove('no'); }, 420); }
    else if (!phone) shake($('answer'));
    // as a wrong letter typed and taken back was: it counts as one (the keys fade after two; the answer was not sure)
    if (!kbFade.on && mode === 'question' && current && current.word && !current.gram && !current.sent) {
      if (current.dir === 'e2d') current.redN = (current.redN || 0) + 1;
      current.anyBack = true;
    }
  }
  // Typing the hint again (dupSwallow takes it out): its next letter is no wrong letter
  function dupNext(c) {
    if (!prefix || !typing() || $('answer').value) return false;
    const p = lo(prefix);
    let alive = dup && dup.p === p ? dup.alive : null;
    if (!alive) { const full = p.replace(/\s+$/, ''), forms = [full], m = full.match(ART_SPLIT); if (m) forms.push(m[2]); alive = forms.map(function (f) { return [f, 0]; }); }
    return alive.some(function (x) { let i = x[1]; if (x[0].charAt(i) === ' ') i++; return i < x[0].length && x[0].charAt(i) === c; });
  }
  // While typing: each letter on light green when it is the letter of the
  // answer at that place, on light red when it is not.
  function marksShown() {
    if (mode === 'intro' && current && current.stage === 'guess') return false;
    return !(mode === 'question' && current && current.word && !current.adv && !current.gram && !current.sent &&
      /^(friend|close)$/.test(sideRank(current.word.id, current.dir)));
  }
  // The phone's own caret in the answer box: always there while the box waits for letters, focused or not.
  // A screen with a home-bar strip at the bottom has round corners: the keyboard follows them (body.round-corners)
  (function () {
    const p = document.createElement('div');
    p.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:0;padding-bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none';
    document.body.appendChild(p);
    const check = function () { document.body.classList.toggle('round-corners', p.offsetHeight > 10); };
    check();
    window.addEventListener('resize', check);
  })();
  let caretCtx = null, caretAt = '', caretSig = '';
  // The caret's watch (every 250 ms): it looks again only when something it stands by has changed (what the box holds, the
  // caret, the box's own looks, the card, the screen), read from the page's script alone: an idle card costs no style pass.
  function caretWatch() {
    if (document.hidden) return;
    const input = $('answer'), area = $('answerArea');
    const sig = [input.value, caretOf(input), input.dir, input.className, input.style.cssText, input.parentNode.className, area.hidden, area.className, $('card').className, document.body.className, mode, innerWidth, innerHeight].join('|');
    if (sig === caretSig) return;
    fakeCaret();
  }
  function fakeCaret() {
    const c = $('fakeCaret'), input = $('answer');
    if (!c || !document.body.classList.contains('phone')) return;
    caretSig = [input.value, caretOf(input), input.dir, input.className, input.style.cssText, input.parentNode.className, $('answerArea').hidden, $('answerArea').className, $('card').className, document.body.className, mode, innerWidth, innerHeight].join('|');
    const area = input.closest('.answer-area');
    if ((area && area.hidden) || voiceOn() || input.parentNode.classList.contains('lined') || !input.offsetParent) { c.classList.add('off'); return; }   // on the lines the next line blinks instead   // (offsetParent last: it costs a layout, the others nothing)
    const cs = getComputedStyle(input), at = caretOf(input), text = input.value.slice(0, at);
    caretCtx = caretCtx || document.createElement('canvas').getContext('2d');
    caretCtx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;   // (a phone's browser may give no shorthand font)
    const ls = parseFloat(cs.letterSpacing) || 0, w = caretCtx.measureText(text).width + ls * Array.from(text).length;
    const rtl = input.dir === 'rtl';
    let x = rtl ? input.offsetWidth - parseFloat(cs.paddingRight) - parseFloat(cs.borderRightWidth) - w + input.scrollLeft
      : parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth) + w - input.scrollLeft;
    if (!text) x += rtl ? 3 : -3;   // before the first letter, clear of the placeholder
    x = Math.max(3, Math.min(input.offsetWidth - 4, x));
    c.classList.remove('off');
    c.style.left = Math.round(x) + 'px';
    c.style.fontSize = cs.fontSize;
    const key = input.value + '|' + at;
    if (key !== caretAt) { caretAt = key; c.getAnimations().forEach(function (a) { a.currentTime = 0; }); }   // solid again after each letter (its blink set back to the start: no layout)
  }
  setInterval(caretWatch, 250);
  function paintMarks() {
    placeSuffix();
    kbGray();
    fakeCaret();
    const input = $('answer'), box = $('typeMarks');
    if (!box) return;
    const guessing = mode === 'intro' && current && current.stage === 'guess';   // a first guess at a new word gets no colours
    // a friend, close friend or old friend is asked without the colours
    const known = mode === 'question' && current && current.word && !current.adv && !current.gram && !current.sent &&
      /^(friend|close)$/.test(sideRank(current.word.id, current.dir));
    const v = input.value, targets = v && !guessing && !known ? answerTargets() : [];
    box.textContent = '';
    input.classList.remove('marked');
    if (!targets.length) { abPaint(null); return; }
    const full = lo(prefix + v), skip = Array.from(prefix).length;
    let best = null, bestN = -1;
    targets.forEach(function (t) {
      const low = Array.from(lo(t)), f = Array.from(full);
      let n = 0;
      while (n < f.length && n < low.length && f[n] === low[n]) n++;
      if (n > bestN) { bestN = n; best = low; }
    });
    const cs = getComputedStyle(input), line = el('span', 'tm-line');
    box.style.font = cs.font;
    box.style.letterSpacing = cs.letterSpacing;
    box.style.paddingLeft = (parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) + 'px';
    box.style.paddingRight = (parseFloat(cs.paddingRight) + parseFloat(cs.borderRightWidth)) + 'px';
    input.classList.add('marked');   // its own letters step back: the coloured ones show in their place
    // From the first wrong letter on, all is red: one too many or too few
    // shifts the rest. Two letters that stand for an umlaut or ß of the answer
    // (ue for ü, typed just now and about to be joined) are right.
    const PAIR = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' };
    const chars = Array.from(v), marks = [];
    let off = false, j = skip;
    for (let i = 0; i < chars.length; i++) {
      const ch = lo(chars[i]), want = best[j], pair = PAIR[want];
      if (!off && ch === want) j++;
      else if (!off && pair && ch === pair[0] && germanTyping() && (i === chars.length - 1 || (chars[i + 1].toLowerCase() === pair[1] && !undone[i]))) {
        if (i < chars.length - 1) { line.appendChild(el('span', 'tm-ok', chars[i])); marks.push('ok'); i++; }   // both letters of the pair
        j++;
      } else off = true;
      line.appendChild(el('span', off ? 'tm-bad' : 'tm-ok', chars[i]));
      marks.push(off ? 'bad' : 'ok');
    }
    // On the lines the colours are the lines' own: a wrong letter's line turns red, a right one stays as typed
    if (abTarget()) { input.classList.remove('marked'); abPaint(marks); return; }
    abPaint(null);
    // Only the answer's letters lit: a wrong key types nothing, so the letters stay plain (red only for a slip typed before the keys faded)
    if (kbFade.on && !off) { input.classList.remove('marked'); return; }
    line.style.transform = input.scrollLeft ? 'translateX(' + (-input.scrollLeft) + 'px)' : '';
    box.appendChild(line);
  }
  // A backspace while answering a word card: 5 points off the gain each
  // time, down to none. The colours cannot be used to try letters for free.
  function backspaced() {
    if (mode !== 'question' || !current || !current.word || current.gram || current.sent || !typing() || $('answer').value === '') return;
    current.anyBack = true;   // a correction, whatever the card: the answer was not sure
    if (!marksShown()) return;   // only where the coloured letters guide the typing: without them a correction is no help taken
    if (current.backRun) return;   // one stretch of deleting counts once; it counts again after a new letter
    current.backRun = true;
    current.backs = (current.backs || 0) + 1;
  }
  // ---- a drifting word's wrong letters
  // The last three wrong answers to a card are kept. On a drifting word, the
  // letters they had wrongly at the place now being typed are greyed on the
  // phone's keyboard. Places are counted inside the word itself: the article
  // and the hint in front are taken into account, so a try with and one
  // without the article line up.
  const ART = new RegExp('^(' + ARTX + ')\\s+');
  // Letters (and article keys) to grey for what stands in the box now.
  // A drifting word: every letter its last wrong answers had wrongly at this place,
  // filled up to five. A stranger: three. The fill takes letters that are not
  // the right one here, middling consonants first and the vowels last, the
  // same ones each time for the same place.
  const FILL_HE = ['דגבקמפלחזצטסכ', 'תרשנ', 'אהויע'];
  const FILL = HE ? FILL_HE : EL ? ['δγβκμπλχζξψθφ', 'τρσν', 'αεηιουω'] : RU ? ['дгбкмплхжзцчшщф', 'трсн', 'аеиоуыэюя']
    : PL ? ['dfgbkmpwlchzć', 'trsnjł', 'uoaieąęóyż'] : ['dfgbkmpwlchzv', 'trsnj', 'uoaieäöüyxqß'];
  function wrongHere() {
    const out = {};
    if (mode !== 'question' || !current || !current.word || current.adv || current.gram || current.sent || !typing()) return out;
    const want = sideRank(current.word.id, current.dir) === 'stranger' ? 6 : 0;
    if (!want) return out;
    const tries = [];
    // the caret counts only while the box has it (a phone may take it away while a key is held)
    const box = $('answer'), s = document.activeElement !== box ? box.value.length : caretOf(box);
    const cur = lo(prefix + box.value.slice(0, s)).replace(/^\s+/, '');
    const targets = answerTargets().map(function (t) { return lo(t); });
    if (!targets.length) return out;
    const art = (targets[0].match(ART) || [])[1] || '';   // only a German noun has one
    const noun = function (x) { return art ? x.replace(ART, '') : x; };
    const ok = {};   // what may rightly come next
    let zone = 'w', at = 0;
    if (art && !ART.test(cur) && (art + ' ').indexOf(cur) === 0) {
      // still at the article
      zone = 'a'; at = cur.length;
      ok[(art + ' ').charAt(at)] = true;
      if (cur === '') targets.forEach(function (t) { ok[Array.from(noun(t))[0]] = true; });   // the word may be started without it
      tries.forEach(function (t) {
        const m = t.match(ART);
        if (!m || m[1] === art) return;
        if (cur === '') out[m[1]] = true;
        const ch = m[1].charAt(at);
        if (ch && !ok[ch]) out[ch] = true;
      });
    } else {
      // Past a wrong letter the keys stay grey as they were at that letter's place.
      let here = noun(cur), fit = [];
      const nouns = targets.map(noun);
      for (;;) {
        fit = nouns.filter(function (t) { return t.indexOf(here) === 0; });
        if (fit.length || !here) break;
        here = Array.from(here).slice(0, -1).join('');
      }
      at = Array.from(here).length;
      if (!fit.length) return out;
      fit.forEach(function (f) { const ch = Array.from(f)[at]; ok[ch === undefined ? '' : ch] = true; });
      tries.forEach(function (t) {
        const ch = Array.from(noun(t))[at];
        if (ch && ch !== ' ' && !ok[ch]) out[ch] = true;
      });
    }
    if (ok[''] || ok[' ']) return out;   // the word ends here: nothing to fill
    // fill up, the same letters every time for this place of this card
    let seed = 7;
    Array.from(current.word.id + '|' + current.dir + '|' + zone + at).forEach(function (c) { seed = (seed * 31 + c.charCodeAt(0)) % 2147483647; });
    const rnd = function () { seed = (seed * 16807 + 11) % 2147483647; return seed / 2147483647; };
    let n = Object.keys(out).filter(function (k) { return k.length === 1; }).length;
    (MHE && $('answer').lang === 'he' ? FILL_HE : FILL).forEach(function (tier) {   // English for Hebrew speakers: Hebrew letters for a Hebrew meaning
      const pool = Array.from(tier).filter(function (c) { return !ok[c] && !out[c]; });
      while (n < want && pool.length) { out[pool.splice(Math.floor(rnd() * pool.length), 1)[0]] = true; n++; }
    });
    return out;
  }
  // ---- a long pause on a guessing card: the right next key breathes softly in purple (once after 10 s, then every 5 s)
  // It is a hint: the answer then earns only a quarter of its gain.
  let keyIdle = { cur: null, at: 0, val: null, last: 0, guided: false };
  let typedWas = '';
  $('answer').addEventListener('input', function () {
    const v = $('answer').value;
    if (mode !== 'question' || !current || !current.word) { typedWas = v; return; }
    if (!current.firstKeyAt && v) current.firstKeyAt = Date.now();
    if (v.length < typedWas.length) current.backN = (current.backN || 0) + 1;
    else if (v.length > typedWas.length && current.dir === 'e2d') {
      const had = lo(prefix + v);
      if (!answerTargets().some(function (t) { return lo(t).indexOf(had) === 0; })) current.redN = (current.redN || 0) + 1;   // a red letter: the text is off the word
    }
    typedWas = v;
  });
  // (the owner) a right answer's green wave: the keys catch its green in a sweep, left to right, with a soft whoosh, and sink
  // row by row into the tray (kbFold); they rise back, line by line from the bottom, as the next box comes (kbUnfold: from
  // showAnswerBox, or as soon as the card is no longer showing its answer). index.html .gkb.kb-sink / .kb-sunk / .kb-rise
  const KB_SINK_MS = 1900, KB_RISE_MS = 1300;
  function kbFoldVars(kb) {
    const rows = Array.from(kb.querySelectorAll('.r')), R = rows.length, kr = kb.getBoundingClientRect();
    if (!kr.width) return;
    rows.forEach(function (r, ri) {
      Array.from(r.children).forEach(function (b, ci) {
        if (b.tagName !== 'BUTTON') return;
        const br = b.getBoundingClientRect();
        b.style.setProperty('--kfr', ri); b.style.setProperty('--kfb', R - 1 - ri); b.style.setProperty('--kfc', ci);
        b.style.setProperty('--kfx', Math.max(0, Math.min(1, (br.left + br.width / 2 - kr.left) / kr.width)).toFixed(3));
      });
    });
  }
  // (the owner) the word's picture lives under the keys: the keys folding away after a right answer uncover it, dimmed,
  // and rise back over it. A drawn picture (pics/s) first, else the word's own little picture; set as the card comes
  // (kbPicSync, from goSync) so it is loaded before the keys fold. index.html .kb-pic
  let kbPicCur = null;
  function kbPicFor(c) {
    const w = c && c.word;
    if (!w || c.sent || c.gram || c.practice === 'sent') return null;
    const p = lazyPicFor(w.id);
    if (p && p.kind === 'single') return { src: p.src, drawn: true };
    const f = ICONS[w.id];
    return f ? { src: iconSrc(f), drawn: /^pics\//.test(f) } : null;
  }
  function kbPicSync() {
    if (current === kbPicCur) return;
    const kb = $('gkb');
    if (!kb || !document.body.classList.contains('phone')) return;
    if (kb.classList.contains('kb-sink') || kb.classList.contains('kb-sunk')) return;   // (the last card's picture stays until the keys are back over it)
    kbPicCur = current;
    kb.classList.remove('kb-picgo');
    let box = kb.querySelector('.kb-pic');
    const p = kbPicFor(current);
    if (!p) { if (box) box.hidden = true; return; }
    if (!box) { box = el('div', 'kb-pic'); box.setAttribute('aria-hidden', 'true'); box.appendChild(el('img')); kb.insertBefore(box, kb.firstChild); }
    const img = box.firstChild;
    box.classList.toggle('emoji', !p.drawn);
    box.hidden = true;
    img.onload = function () { if (kbPicCur === current) box.hidden = false; };
    img.onerror = function () { box.hidden = true; };
    if (img.getAttribute('src') !== p.src) img.src = p.src; else if (img.complete && img.naturalWidth) box.hidden = false;
  }
  function kbFold(text) {
    const kb = $('gkb');
    if (!kb || !document.body.classList.contains('phone') || voiceOn() || getComputedStyle(kb).display === 'none') return;
    if (kb.classList.contains('kb-sink') || kb.classList.contains('kb-sunk')) return;
    const on = !!(current && current.kbOn); if (current) current.kbOn = false;
    kb.kbOld = null; kb.kbSweepWant = false;
    if (on && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {   // (the owner) the card goes on in the other language: no fold, no picture; the keys stand still until its box comes and the green wave brings the new keys (kbSweep)
      kbFoldVars(kb); kbWordKeys(kb, text);
      kb.kbOld = kb.cloneNode(true); kb.kbOldR = kb.getBoundingClientRect(); kb.kbOldK = Array.from(kb.querySelectorAll('button')).map(function (b) { return b.offsetParent ? b.getBoundingClientRect() : null; }); kb.kbFoldAt = Date.now(); kb.kbFoldCur = current; kb.kbSweepWant = true;   // (each key where it stands: kbSweep pins its copy there)
      return;
    }
    kbPicSync();
    const pb = kb.querySelector('.kb-pic'); if (pb && kbPicCur !== current) pb.hidden = true;
    kbPicHold = pb && !pb.hidden ? Date.now() + (knewMotion() ? KB_SINK_MS : 500) + PIC_SEE_MS : 0;
    kbPicCard = current;   // fully uncovered as the keys are down (index.html kbPicIn), then seen 2 s
    kbFoldVars(kb);
    kbWordKeys(kb, text);
    kb.classList.remove('kb-picgo', 'kb-quiet');
    clearTimeout(kb.kbRiseT); clearTimeout(kb.kbNinT); kb.classList.remove('kb-rise', 'kb-nin', 'kb-nin0');   // (new keys still growing in: they are simply there)
    void kb.offsetWidth;
    kb.classList.add('kb-sink');
    kb.kbWant = false;
    kbWhoosh();
    const cur = current;
    clearTimeout(kb.kbSinkT);
    kb.kbSinkT = setTimeout(function () {
      kb.classList.add('kb-sunk'); kb.classList.remove('kb-sink');   // (one step: the sink ends hidden, sunk keeps them hidden)
      if (current !== cur) kb.classList.add('kb-picgo');
      if ((kb.kbWant || current !== cur || mode !== 'feedback') && !kbCovered(kb)) kbUnfold();
    }, KB_SINK_MS);
    kbWatchOn(kb, cur);
  }
  // the card moving on in any way (a new card, a copy, an intro, a dialog's screen): the keys come back (a new word's intro:
  // once its box is there, kbUnfold); the last card's picture fades away with the card that goes (kb-picgo)
  function kbWatchOn(kb, cur) {
    clearInterval(kb.kbWatch);
    kb.kbWatch = setInterval(function () {
      if (!kb.classList.contains('kb-sink') && !kb.classList.contains('kb-sunk')) { clearInterval(kb.kbWatch); return; }
      if (current !== cur) kb.classList.add('kb-picgo');
      if ((current !== cur || mode !== 'feedback') && !kbCovered(kb)) kbUnfold();   // (a screen over the keys, a new friend's: they rise once it is gone, in sight)
    }, 150);
  }
  // (the owner) a new word's intro: nothing to type yet, so no keys (no lit key before there is a box): they slide down
  // quietly (no green, no picture) and rise as its box comes, the sign that now it is typed
  function kbAway() {
    const kb = $('gkb');
    if (!kb || !document.body.classList.contains('phone') || voiceOn() || getComputedStyle(kb).display === 'none') return;
    if (kb.classList.contains('kb-sink') || kb.classList.contains('kb-sunk')) return;
    kb.kbOld = null; kb.kbSweepWant = false;
    clearTimeout(kb.kbRiseT); clearTimeout(kb.kbNinT); kb.classList.remove('kb-rise', 'kb-nin', 'kb-nin0');
    kbFoldVars(kb);
    kb.classList.add('kb-quiet', 'kb-picgo');
    void kb.offsetWidth;
    kb.classList.add('kb-sink');
    kb.kbWant = false;
    const cur = current;
    clearTimeout(kb.kbSinkT);
    kb.kbSinkT = setTimeout(function () { kb.classList.add('kb-sunk'); kb.classList.remove('kb-sink'); if (!kbCovered(kb)) kbUnfold(); }, 650);
    kbWatchOn(kb, cur);
  }
  function kbWordKeys(kb, text) {   // (the owner) the word's own keys catch the bright green; every other key a much softer one
    const t = lo(String(text || '')), has = {};
    Array.from(t).forEach(function (ch) { has[ch] = true; has[ch.normalize('NFD').charAt(0)] = true; });
    kb.querySelectorAll('button').forEach(function (b) {
      const k = lo(b.dataset.k || '');
      b.classList.toggle('kb-word', !!k && (k.length === 1 ? !!has[k] : b.classList.contains('art') ? t.indexOf(k + ' ') === 0 : k === 'space' ? t.indexOf(' ') > 0 : false) || (b.classList.contains('sp') && t.trim().indexOf(' ') > 0));
    });
  }
  function kbCovered(kb) {   // something over the keyboard's middle (a dialog, a full-screen moment)
    const r = kb.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!e && !kb.contains(e);
  }
  function kbUnfold(now) {
    const kb = $('gkb');
    if (!kb) return;
    if (!now && mode === 'intro' && $('answerArea').hidden && !voiceOn()) return;   // (the owner) a new word's intro: the keys wait for its box (the watch brings them then)
    if (kb.classList.contains('kb-sink') && !now) { kb.kbWant = true; return; }   // still sinking: back up as soon as it is down
    const left = kbPicHold - (current === kbPicCard && !$('answerArea').hidden ? PIC_SEE_MS - PIC_SAME_MS : 0) - Date.now();   // the picture uncovered: its full 2 s in sight before the keys come back over it (on its own card, for its practice: 0.4 s)
    clearTimeout(kb.kbPicT);
    if (!now && left > 0 && kb.classList.contains('kb-sunk')) { kb.kbPicT = setTimeout(function () { kbUnfold(); }, left + 20); return; }
    clearTimeout(kb.kbSinkT); clearInterval(kb.kbWatch); kb.kbWant = false;
    if (!kb.classList.contains('kb-sunk') && !kb.classList.contains('kb-sink')) return;
    kbFoldVars(kb);   // (measured again: the next card's keys, in its language)
    kb.classList.remove('kb-sunk', 'kb-sink', 'kb-quiet');
    kb.classList.add('kb-rise');
    clearTimeout(kb.kbRiseT);
    kb.kbRiseT = setTimeout(function () { kb.classList.remove('kb-rise'); }, KB_RISE_MS);
  }
  window.kwKbFold = function () { return ['kb-sink', 'kb-sunk', 'kb-rise'].filter(function (c) { return $('gkb').classList.contains(c); }).join(' '); };   // for tests
  function kbWhoosh() {   // a soft air sweep with the green, left to right, and a hush as the keys settle
    if (!data.sound || document.hidden || data.muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;
      const t0 = audio.currentTime + .03;
      const air = function (t, len, vol, f0, f1, f2, q, p0, p1, type) {
        const b = audio.createBuffer(1, Math.ceil(audio.sampleRate * len), audio.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
        s.buffer = b; f.type = type || 'bandpass'; f.Q.value = q;
        f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len * .45); f.frequency.exponentialRampToValueAtTime(f2, t + len);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * .35, t + len * .2); g.gain.linearRampToValueAtTime(vol, t + len * .45); g.gain.linearRampToValueAtTime(vol * .3, t + len * .75); g.gain.linearRampToValueAtTime(0, t + len);   // (a smooth swell, no edge)
        let out = g;
        if (audio.createStereoPanner) { const pn = audio.createStereoPanner(); pn.pan.setValueAtTime(p0, t); pn.pan.linearRampToValueAtTime(p1, t + len); g.connect(pn); out = pn; }
        s.connect(f); f.connect(g); out.connect(window.KW_SND.out(audio)); s.start(t); s.stop(t + len + .02);
      };
      air(t0, 1.0, .045, 420, 1900, 800, .8, -.6, .6);   // the sweep with the green
      air(t0 + .12, .85, .014, 1300, 4600, 2400, 1.2, -.45, .5);   // its airy top
      air(t0 + 1.05, .7, .018, 800, 380, 240, .7, .15, -.05, 'lowpass');   // the keys settling into the tray
    } catch (e) { /* no sound available */ }
  }
  function kbFade(on) {
    const kb = $('gkb');
    if (!kb) return;
    let keep = null;
    const wave = !!on !== !!kbFade.on && !(!on && mode === 'copy');   // the keyboard going to its lit letters, or back to all: a wave over the keys, about a second (back for the practice after a miss: at once, its keys lit at once)
    kbFade.on = !!on;
    if (on && current) {   // only the letters of the answer (its main spelling or meaning, fixed for the card) …
      if (current.fadeText === undefined) {
        current.fadeText = lo(answerTargets()[0] || '');
        // a word written the same as another (זקן: beard, old): the first meaning of each is lit too
        current.fadeAlso = current.dir === 'd2e' && mode === 'question' && !current.listen ? twinsOf(current.word).map(function (o) { return lo(String(o.en[0] || '').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim()); }).filter(Boolean) : [];
      }
      const had = lo(prefix + $('answer').value), all = [current.fadeText].concat(current.fadeAlso || []);
      const on2 = all.length > 1 ? all.filter(function (t) { return t.indexOf(had) === 0; }) : [];
      keep = {};
      if (on2.length) on2.forEach(function (t) {   // the answers still open after what is typed: their letters still to come
        const k = {}; Array.from(t.slice(had.length)).forEach(function (c) { k[c] = (k[c] || 0) + 1; });
        Object.keys(k).forEach(function (c) { keep[c] = Math.max(keep[c] || 0, k[c]); });
      });
      else {
        Array.from(current.fadeText).forEach(function (c) { keep[c] = (keep[c] || 0) + 1; });
        Array.from(had).forEach(function (c) { if (keep[c]) keep[c]--; });   // … and a letter used up fades too: a finished word leaves none lit
      }
      if (abLined()) delete keep['-'];   // (the owner) on the lines a dash is theirs ("self-employed"): never a key to press
    }
    // The wave: across the keyboard in reading order, row by row a little later, each key over .5 s. Each key's delay (--kd)
    // is measured once for the keyboard as it stands and kept; the wave itself is one class on the keyboard (kb-wave) that
    // gives every key its own delay, then the keys' own classes: no style written per key, no layout read per wave.
    // Without it a key goes at once (.28 s): one letter used up as it is typed. (A running fade keeps the timing it began with.)
    if (wave) kbWaveDelays(kb);
    kb.classList.toggle('kb-wave', wave);
    clearTimeout(kb.kbWaveT);
    if (wave) kb.kbWaveT = setTimeout(function () { kb.classList.remove('kb-wave'); }, 1200);   // (the owner) the wave over, gone: left on, every key's colour after it (the practice's next key) came late, rolling in
    kb.querySelectorAll('button.ch').forEach(function (b) {
      const k = b.dataset.k || '', f = !!keep && k.length === 1 && /\p{L}/u.test(k) && !keep[lo(k)] && !keep[k];
      if (f !== b.classList.contains('kb-fade')) b.classList.toggle('kb-fade', f);
    });
  }
  function kbWaveDelays(kb) {
    const sig = [kb.classList.contains('he'), kb.classList.contains('en-typing'), document.documentElement.dir, window.innerWidth, window.innerHeight].join();
    if (kb.waveSig === sig) return;
    const kr = kb.getBoundingClientRect();
    if (!kr.width) return;
    const rtl = getComputedStyle(kb).direction === 'rtl';
    const rs = Array.from(kb.querySelectorAll('button.ch')).map(function (b) { return { b: b, r: b.getBoundingClientRect() }; });   // all read first, then all written
    rs.forEach(function (o) {
      if (!o.r.width) return;   // (a row not shown now: measured when it is)
      const x = (o.r.left + o.r.width / 2 - kr.left) / kr.width, y = (o.r.top - kr.top) / Math.max(1, kr.height);
      o.b.style.setProperty('--kd', ((rtl ? 1 - x : x) * 0.42 + y * 0.12).toFixed(3) + 's');
    });
    kb.waveSig = sig;   // (the rows shown change only with the classes in sig: they are measured again then)
  }
  // the typed answer cut back to its right start (the longest start of any accepted answer); prefix (a hint) is never cut
  function abCutWrong() {
    const box = $('answer'), had = Array.from(lo(prefix + box.value)), pre = Array.from(prefix).length;
    if (!box.value) return;
    const PAIR = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' }, pairs = germanTyping();
    const ts = answerTargets(true);
    if (!ts.length) return;   // (no answer known: nothing is cut)
    let good = 0;
    ts.forEach(function (t) {   // how far the typed letters are a right start (ae for ä and the like, as the keys judge them)
      const low = Array.from(lo(t));
      let i = 0, j = 0;
      while (i < had.length && j < low.length) {
        if (had[i] === low[j]) { i++; j++; continue; }
        const p = pairs && PAIR[low[j]];
        if (p && had[i] === p[0] && (i + 1 === had.length || had[i + 1] === p[1])) { i += i + 1 === had.length ? 1 : 2; j++; continue; }
        break;
      }
      if (i > good) good = i;
    });
    if (good >= had.length) return;
    box.value = Array.from(box.value).slice(0, Math.max(0, good - pre)).join('');
    kbText = box.value; kbCaret = box.value.length;
    paintMarks();
    try { box.setSelectionRange(box.value.length, box.value.length); } catch (e) { /* not focused */ }
  }
  function keyHelpNext() {
    const box = $('answer'), cur = lo(prefix + box.value);
    const ts = answerTargets().map(lo);
    for (let i = 0; i < ts.length; i++) {
      if (HE && /[a-z]/i.test(ts[i])) continue;
      if (ts[i].indexOf(cur) === 0) { const s = Array.from(ts[i]), n = Array.from(cur).length, ch = s[abLined() && s[n] === ' ' ? n + 1 : n]; return ch === undefined ? 'go' : ch; }   // (a gap on the lines comes by itself: the letter after it)
    }
    return cur ? 'del' : '';
  }
  setInterval(function () {
    const kb = $('gkb');
    if (!kb || document.hidden || !document.body.classList.contains('phone')) return;   // (a hidden page: nothing to light; the clock goes on by the time)
    const on = mode === 'question' && current && (current.word || verbCard() || current.ss) && !current.adv && (!current.gram || verbCard()) && (!current.sent || verbCard()) && !voiceOn() && !anyDialogOpen() && !$('answerArea').hidden;
    const val = $('answer').value, now = Date.now(), hard = on && hardNow() && !current.gram && !current.noFade;   // a player finding it hard (the ladder's tier), a word low on its ladder, the beginner's steps
    if (on && val !== (current.fadeVal || '')) { current.fadeVal = val; current.typedAt = now; }   // (the owner: typing starts the 15 s again)
    if (on && current.shownAt && now - Math.max(current.shownAt, current.typedAt || 0) > 15000) current.longFade = true;   // 15 s with nothing typed: any card, either way
    const fade = on && (current.longFade || current.halfHint || !!current.hint || (!current.gram && !current.noFade && current.dir === 'e2d' && (hard || (current.redN || 0) >= 2)));   // finding it hard, 2 wrong letters
    const fadeWas = !!kbFade.on;
    if (fade) abCutWrong();   // narrowed (and while it is): what was typed wrong goes, from its first wrong letter (fast typing, a hint, 2 misses, 15 s); the right start stays
    if (fade || fadeWas) kbFade(fade);   // (off and staying off: no key to look at)
    if (fadeWas !== !!kbFade.on) paintMarks();   // the grey of wrong letters, and the colours of the letters typed, go (or come back) at once
    if (fade && (current.longFade || (current.redN || 0) >= 2 || friendStep())) current.fadeUsed = true;   // (on the friend step any narrowing is help: no friend made on the narrowed keys)   // the fade after 15 s or 2 wrong letters is help: an "almost" on the ladder
    if (fade && !current.fadeTold && !current.halfHint && !current.hint) { current.fadeTold = true; setSub('Only the letters of this word are lit now'); }
    if (!on || current !== keyIdle.cur) { if (on && !current.shownAt) current.shownAt = now; typedWas = val; keyIdle = { cur: on ? current : null, at: now, val: val, last: 0, guided: false }; return; }
    if (val !== keyIdle.val) { keyIdle.at = now; keyIdle.val = val; keyIdle.last = 0; return; }   // a key typed: the clock starts again
    const wait = keyIdle.last || keyIdle.guided ? 500 : hard ? 7500 : val ? 6000 : 15000;   // once a key was lit, the next ones follow every half second; stuck in the middle of a word: 6 s
    if (now - (keyIdle.last || keyIdle.at) < wait) return;
    const k = keyHelpNext();
    if (!k || k === 'go') return;
    const all = Array.from(kb.querySelectorAll('button')).filter(function (x) { return x.offsetParent !== null; });
    const b = all.find(function (x) { return x.dataset.k === k; }) || all.find(function (x) { return (HE ? x.dataset.k : lo(x.dataset.k || '')) === k; });   // the plain key before ё or ά
    if (!b) return;
    keyIdle.last = now;
    keyIdle.guided = true;
    current.keyHelp = true;
    all.forEach(function (x) { if (x !== b) x.classList.remove('key-help'); });   // a short flash, again every half second until the key is typed
    replay(b, 'key-help');
    setTimeout(function () { b.classList.remove('key-help'); }, 480);
  }, 250);

  // ---- the same on a tiles card (the word's parts or letters to tap): the right next tile breathes in purple. The first two
  // tiles cards ever: 3 s after the card (or the last tap), so a new player sees what to tap; later ones after 10 s, like the keys.
  // Then again every 5 s until a tile is tapped. Nothing is booked for it (the tiles card is a helped step already).
  setInterval(function () {
    const lt = mode === 'tiles' && current && current.lt;
    if (!lt || lt.done || !lt.idleAt || anyDialogOpen() || document.hidden) return;
    const now = Date.now(), wait = lt.helpAt ? 5000 : lt.early ? 3000 : 10000;
    if (now - (lt.helpAt || lt.idleAt) < wait) return;
    const cell = lt.cells[lt.at];
    const it = cell && lt.tiles.find(function (t) { return !t.placed && t.ch === cell.ch && t.node.isConnected && !t.node.hidden; });
    if (!it) return;
    lt.helpAt = now;
    lt.helped = (lt.helped || 0) + 1;
    const b = it.node;
    replay(b, 'tile-help');
    setTimeout(function () { b.classList.remove('tile-help'); }, 1100);
  }, 250);
  window.kwTileHelp = function () { const lt = current && current.lt; return lt ? { early: !!lt.early, helped: lt.helped || 0, seen: data.ltSeen || 0 } : null; };   // for tests

  function kbGray() {
    const kb = $('gkb');
    if (!kb || !document.body.classList.contains('phone')) return;
    if (kbFade.on) kbFade(true);   // a letter typed: the used-up ones fade at once
    kbGuide.cap = false;
    const guide = kbGuide(), after = guide && guide !== 'go' && guide !== 'del' ? kbGuide.after : '';
    kbGray.cap = !!guide && guide !== 'go' && guide !== 'del' && !!kbGuide.cap;   // the next letter a capital: Shift lit too, until it is on
    const shiftFirst = kbGray.cap && !kbShift;   // a capital next: first Shift alone is lit; its letter only once Shift is on
    // Shift or Space the key to press: it alone is lit (no softer next letter beside it: only one key to look for)
    const soft = !shiftFirst && guide !== ' ' && after !== guide ? after : '';
    kb.querySelectorAll('button').forEach(function (b) {
      b.classList.remove('was-wrong');   // no grey for letters once wrong here: the keyboard only ever fades to the answer's letters
      b.classList.toggle('kb-next', shiftFirst ? b.dataset.k === 'shift' : guide === b.dataset.k);
      b.classList.toggle('kb-after', !!soft && soft === b.dataset.k);
    });
    if (GKGO) {
      GKGO.classList.toggle('kb-next', guide === 'go');
      goSync();
    }
    // A word that is copied from the card: the moment its last letter is typed, the reward sounds and the game goes on by itself.
    const box = $('answer');
    if (guide === 'go' && current && current.word && !current.gram && current.autoAt !== box.value && exactCopy(current.word, box.value)) {
      const cur = current, val = box.value, m = mode;
      cur.autoAt = val;
      setTimeout(function () {
        if (current !== cur || mode !== m || box.value !== val || anyDialogOpen()) return;
        if (!abLined()) chime();   // (on the lines the green moment brings its own: abRight)
        enterAction();
      }, 260);
    } else if (current && guide !== 'go') current.autoAt = null;
  }
  // While a word that is in sight is being copied (the German or Hebrew word
  // of a new-word card, the copy box after an answer), the key to press next
  // is lit: the keys of a new alphabet are hard to find. The delete key is
  // lit when what was typed has gone off the word.
  // Typing what is on screen, on a computer: Tab puts in the next part of the word (the parts of the word-part tiles;
  // a short word: the next letter). It only ever adds the next right part: text that has gone off the word is left as it is.
  function copyTabOn() {
    return !!current && (current.word || verbCard()) && (mode === 'copy' || (mode === 'intro' && current.stage === 'reveal'));
  }
  function copyTab() {
    const box = $('answer'), had = prefix + box.value;
    const ts = answerTargets().filter(function (t) { return !(HE && /[a-z]/i.test(t)); });
    if (!ts.length) return;
    const t = ts.find(function (x) { return lo(x).indexOf(lo(had)) === 0; }), base = had.length;
    if (!t || base >= t.length) return;
    let end = 0;
    const cells = LZ.tilesPlan(t, null, FL).cells;
    for (let i = 0; i < cells.length; i++) { end += cells[i].ch.length; if (end > base && !cells[i].fixed) break; }
    end = Math.min(Math.max(end, base + 1), t.length);
    while (end < t.length && t.charAt(end) === ' ') end++;   // the space after a part comes with it
    const full = t.slice(0, end);
    if (lo(full).indexOf(lo(prefix)) !== 0) return;
    box.value = full.slice(prefix.length);
    try { box.setSelectionRange(box.value.length, box.value.length); } catch (err) {}
    box.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function kbGuide() {
    const box = kbBox();
    const meaning = mode === 'intro' && !!current && current.stage === 'meaning';   // (the owner) a new word's meaning typed out: led key by key as the foreign word is
    if (!box || (box.lang !== FLC && !meaning) || !current || !(current.word || verbCard())) return '';
    if (!(mode === 'copy' || (mode === 'intro' && (current.stage === 'reveal' || meaning)))) return '';
    const had = lo(prefix + box.value), ts = answerTargets();
    for (let i = 0; i < ts.length; i++) {
      const t = ts[i], low = lo(t);
      if (HE && !meaning && /[a-z]/i.test(t)) continue;   // not the Latin spelling of a Hebrew word
      if (low.indexOf(had) !== 0) continue;
      if (low.length === had.length) { kbGuide.after = ''; return 'go'; }
      const lined = abLined(), at = lined && /[ -]/.test(t.charAt(had.length)) ? had.length + 1 : had.length;   // on the lines every gap (a dash) comes by itself
      const ch = t.charAt(at);
      let ch2 = t.charAt(at + 1);
      if ((ch2 === ' ' || (ch2 === '-' && lined)) && (lined || (ART_ONLY.test(t.slice(0, at + 1)) && current.word && current.word.art))) ch2 = t.charAt(at + 2);   // the space after an article comes by itself
      kbGuide.after = low.length === at + 1 ? 'go' : HE ? ch2 : ch2.toLowerCase();   // the key after it, shown much softer
      kbGuide.cap = !meaning && ch !== ch.toLowerCase();   // a capital: Shift is led to as well (kbGray; a meaning's capital is free)
      return HE ? ch : ch.toLowerCase();
    }
    kbGuide.after = '';
    return had ? 'del' : '';
  }
  window.kwVerbTexts = function () { const out = []; Object.keys(VERBS).forEach(function (id) { const f = verbForms(id); if (f) f.forEach(function (x, i) { if (x) out.push(verbItem(id, i).de); }); }); return out; };   // for the recordings
  window.kwCurObj = function () { return current; };   // for tests
  window.kwCur = function () { return { mode: mode, stage: current && current.stage, id: current && current.word && current.word.id, dir: current && current.dir, de: current && current.word && E.display(current.word), en: current && current.word && current.word.en[0], tier: data.lad.tier, card: ladCard && ladCard.type, form: ladCard && ladCard.form }; };   // for tests
  window.kwGramSay = function () { return current && current.gram ? { gaps: current.gram.gaps.join(' '), saying: !!current.saying, verb: !!current.gram.verb } : null; };   // for tests
  window.kwFadeNow = function () { if (current) current.longFade = true; };   // for tests: the keys fade to the answer's letters now
  window.kwSort = function () { return current && current.sort ? { id: current.sort.id, kind: current.sort.kind, miss: current.sort.miss, items: current.sort.items, places: current.sort.places } : null; };   // for tests
  window.kwVerb = function () { const t = {}; Object.keys(data.lad.items).forEach(function (k) { const it = data.lad.items[k]; if (it.dir === 'tense') t[it.id] = it.step; }); return { group: data.group, tense: t, vsort: data.vsort, mode: mode, gram: current && current.gram ? current.gram.gaps.join(' ') : '' }; };   // for tests
  window.kwRoundGo = function (kind, id) { preview = groupInfo(kind, id); if (!preview) return false; preview.back = { mode: mode, go: '', tab: true, hint: true }; startRound(); return true; };   // for tests
  window.kwGramGo = function (i) { const it = gramItem(i || 0); if (!it) return false; const s = data.gram; s.queue = [i || 0]; s.total = 1; s.right = 0; data.group = null; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); slideCard(); setCard(''); $('feedback').hidden = true; showGrammar(it); return true; };   // for tests: a grammar gap sentence [he-grammar], [en-grammar]
  window.kwTenseGo = function (v, i) { v = v || Object.keys(VERBS).filter(function (k) { return byId[k]; })[0]; if (!VERBS[v] || !verbForms(v)) return false; slideCard(); setCard(''); $('feedback').hidden = true; showGrammar(verbItem(v, i || 0)); return true; };   // for tests: a tense card of a verb
  window.kwWordGo = function (id, dir, half) { const w = byId[id]; if (!w) return false; L.meet(data.lad, [w], 'test'); data.group = null; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); slideCard(); setCard(''); $('feedback').hidden = true; ladCard = L.cardOf(data.lad, id, dir || 'e2d', course()); showQuestion(w, dir || 'e2d', false, false, half); return true; };   // for tests: a word card now (half: 'start' | 'end', a half-word card)
  window.kwCardGo = function (c) { if (!c || (c.id && !byId[c.id])) return false; if (c.id) L.meet(data.lad, [byId[c.id]], 'test'); data.group = null; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); return ladShow(c, current); };   // for tests: a ladder card as the ladder would serve it ({type:'word', id, dir, form})
  // A word card's three parts against its direction (answerSide): the box's language, the keys, the lines. [] when they agree.
  function sidesDisagree() {
    if (!current || !current.word || !(mode === 'question' || mode === 'copy') || $('answerArea').hidden || voiceOn()) return [];
    const want = answerSide(current.dir === 'e2d'), kb = $('gkb'), bad = [], t = abTarget();
    if ($('answer').lang !== want.lang) bad.push('box ' + $('answer').lang + ' not ' + want.lang);
    if (want.ownKeys !== null && kb && kb.classList.contains('he') !== want.ownKeys) bad.push('keys ' + (want.ownKeys ? 'Latin' : 'foreign'));
    if (t && nonLatinText(t) !== want.script) bad.push('lines "' + t + '"');
    if (mode === 'question' && current.dir === 'd2e' && !current.listen && SCRIPT && !nonLatinText($('prompt').textContent)) bad.push('prompt "' + $('prompt').textContent + '"');
    return bad;
  }
  window.kwSides = function () { const kb = $('gkb'); return { mode: mode, dir: current && current.dir, listen: !!(current && current.listen), prompt: $('prompt').textContent, boxLang: $('answer').lang, boxHidden: $('answerArea').hidden, kbHe: !!(kb && kb.classList.contains('he')), kbLang: kb && kb.kbLang, target: abTarget() || '', bad: sidesDisagree() }; };   // for tests: what the card shows, wants, and offers to type with
  window.kwMeetGo = function (id) { const w = byId[id]; if (!w) return false; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); meetIntro(w); return true; };   // for tests: Stranger Express's word intro
  window.kwIntroGo = function (id) { const w = byId[id]; if (!w) return false; data.group = null; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); slideCard(); $('feedback').hidden = true; showIntro(w); return true; };   // for tests: a new word's first look (the guess)
  window.kwSentGo = function (kind, i, ear) { const s = data.sent; if (!SENTENCES[i || 0]) return false; s.queue = [{ i: i || 0, kind: kind, ear: !!ear }]; s.total = 1; s.right = 0; slideCard(); setCard(''); $('feedback').hidden = true; $('groupCard').hidden = true; showSentence(s.queue[0]); return true; };   // for tests: a sentence card
  window.kwGray = function () { return Object.keys(wrongHere()).sort().join(','); };   // for tests
  window.kwSortGo = function (key, kind) { showSort(key, kind); };   // for tests
  window.kwSentList = function (list) { data.group = null; if (!list || !list.length) return false; data.sent.queue = list.slice(0, 1); data.sent.total = list.length; data.sent.at = 1; data.sent.right = 0; setCard(''); $('feedback').hidden = true; showSentence(list[0]); return true; };   // for tests: a sentence card in this form

  window.kwSentData = function () { return data.sent; };   // for tests
  window.kwQaGo = function (kind, key) { const p = qaPair(key || (QAX && QAX.PAIRS[0].key)); if (!p) return false; const s = data.sent; data.group = null; s.queue = [{ qa: p.key, kind: kind || 'tiles' }]; s.total = 1; s.right = 0; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); $('prompt').onclick = null; slideCard(); setCard(''); $('feedback').hidden = true; showSentence(s.queue[0]); return true; };   // for tests: a question card in this form


  window.kwAdopt = function (ids, step) { const ws = ids.map(function (w) { return byId[w]; }).filter(Boolean); L.meet(data.lad, ws, 'test'); if (typeof step === 'number') ws.forEach(function (w) { E.DIRS.forEach(function (d) { const it = data.lad.items[w.id + '|' + d]; if (it) { it.step = step < 1 ? L.fromConfidence(step) : step; it.due = data.lad.n + 1; } }); }); save(); return Object.keys(data.lad.words).length; };   // for tests: words in play at a step (or a confidence 0..1)
  window.kwGroupInfo = function (kind, id) { return groupInfo(kind, id); };   // for tests
  window.kwGroupGo = function (id) { groupById[id].words.forEach(function (w) { data.groupIds[w] = true; }); data.group = { kind: 'words', id: id, last: null, at: Date.now() }; data.lad.group = null; next(); return groupInfo('words', id) && groupInfo('words', id).words; };   // for tests
  window.kwTilesGo = function (gid, i) { const g = groupById[gid]; if (!g || !g.sents || !g.sents[i]) return false; slideCard(); setCard(''); $('feedback').hidden = true; $('prompt').onclick = null; showTiles(gid, String(i)); return true; };   // for tests: a step's sentence built from tiles
  // The hint already stands in front of the box. Typing it once more (the
  // letter alone, or the article and then the letter, with or without the
  // space) is left out so it is not there twice. A letter that the answer
  // really has next (a word going on with the same letter) is kept.
  let dup = null;
  function dupSwallow(box) {
    if (!prefix || !typing()) { dup = null; return false; }
    const v = box.value;
    if (Array.from(v).length !== 1) { if (v) dup = null; return false; }
    const c = lo(v), p = lo(prefix);
    if (c === ' ') return false;   // a space at the start is dropped anyway; the chain goes on
    const mid = !!dup && dup.p === p;   // already typing the hint again: that goes on first
    if (!mid && answerTargets().some(function (t) { return lo(t).indexOf(p + c) === 0; })) return false;
    if (!mid) {
      const full = p.replace(/\s+$/, ''), forms = [full], m = full.match(ART_SPLIT);
      if (m) forms.push(m[2]);
      dup = { p: p, alive: forms.map(function (f) { return [f, 0]; }) };
    }
    const on = [];
    dup.alive.forEach(function (x) {
      let i = x[1];
      if (x[0].charAt(i) === ' ') i++;
      if (i < x[0].length && x[0].charAt(i) === c) on.push([x[0], i + 1]);
    });
    if (!on.length) { dup = null; return false; }
    dup.alive = on.filter(function (x) { return x[1] < x[0].length; });
    if (!dup.alive.length) dup = null;   // the whole hint was typed again: what follows is the answer
    box.value = '';
    paintMarks();
    return true;
  }
  // the hint alone is no answer; a card given its end: what was typed and that end (the whole word typed anyway is taken as it is)
  // (a space typed before an end that starts with one is not two spaces)
  function typed() {
    const v = $('answer').value;
    if (v.trim() === '') return '';
    if (!suffix || (v.trim().length > suffix.length && lo(v.trim()).slice(-suffix.length) === lo(suffix))) return prefix + v;
    return prefix + (/ $/.test(v) && /^ /.test(suffix) ? v.slice(0, -1) : v) + suffix;
  }
  function hintKey() {
    if (!current || ($('keyHint').hidden && !abHintOK())) return;
    nudge(false);
    if (current.gram) toggleHint(); else if (abHintOK()) abHint(); else wordHint();
    current.askedHint = true;   // the phone's bulb: "One more letter?" while one more can come, else it rests (dim)
    goSync();
  }

  // ---------------------------------------------------------------- groups
  // Words that belong together (the days, the numbers, fruit …) and, for a
  // verb, its tenses. A card of such a word shows an offer under it; the down
  // arrow unfolds the group with its answers, and Enter starts a round of
  // only that group, until every card of it has reached the target. The
  // words of a practiced group stay in the vocabulary.
  const GROUPS = window.GROUPS || [], VERBS = window.VERBS || {};
  const groupById = {}, groupOf = {};
  GROUPS.forEach(function (g) { groupById[g.id] = g; g.words.forEach(function (id) { groupOf[id] = g; }); });
  const STARTER_ALL = (window.KW_STARTER || {})[CO.id || 'de'] || [], fits = function (g) { return g.words.every(function (id) { return byId[id]; }); };
  const STARTER = STARTER_ALL.filter(fits), WARM = (STARTER_ALL.warm || []).filter(fits);   // the beginner's three steps; the A1 and A2 warm-ups
  STARTER.concat(WARM).forEach(function (g) { groupById[g.id] = g; });   // rounds of their own, never offered under a card   // the beginner's steps: rounds of their own, never offered under a card
  warmBoard();   // the welcome back warm-up under way or done (its words kept: Practice again)
  WORDS.forEach(function (w) { if (groupOf[w.id]) w.grp = groupOf[w.id].id; });   // new words of a group come in together
  WORDS.forEach(function (w) { if (VERBS[w.id]) w.vb = true; });   // a verb with tenses: the first wave holds one
  // The forms of a verb's tenses, per course: [who is typed with it, who is shown, the tense].
  // Hebrew: the present (he, she, they m., they f.), the past and the future of I, you, he, we (12 forms).
  // German and Spanish: the present for every person, the past and the future of I, you, he, we (14 forms).
  // [en-tenses] an English course: the persons glossed in the player's language
  const ENV = FLC !== 'en' ? null : MHE ? { I: 'אני', you: 'אתה / את', he: 'הוא / היא', we: 'אנחנו', they: 'הם / הן' } : { I: 'ich', you: 'du', he: 'er / sie / es', we: 'wir', they: 'sie (Plural)' };
  const VSLOTS = HE ? [['הוא', 'הוא', 'present'], ['היא', 'היא', 'present'], ['הם', 'הם', 'present'], ['הן', 'הן', 'present'],
      ['אני', 'אני', 'past'], ['אתה', 'אתה', 'past'], ['את', 'את', 'past'], ['הוא', 'הוא', 'past'], ['היא', 'היא', 'past'], ['אנחנו', 'אנחנו', 'past'],
      ['אני', 'אני', 'future'], ['אתה', 'אתה', 'future'], ['את', 'את', 'future'], ['הוא', 'הוא', 'future'], ['היא', 'היא', 'future'], ['אנחנו', 'אנחנו', 'future']]
    : EL ? [['εγώ', 'εγώ', 'present'], ['εσύ', 'εσύ', 'present'], ['αυτός', 'αυτός / αυτή', 'present'], ['εμείς', 'εμείς', 'present'], ['εσείς', 'εσείς', 'present'], ['αυτοί', 'αυτοί', 'present'],
      ['εγώ', 'εγώ', 'past'], ['εσύ', 'εσύ', 'past'], ['αυτός', 'αυτός / αυτή', 'past'], ['εμείς', 'εμείς', 'past'],
      ['εγώ', 'εγώ', 'future'], ['εσύ', 'εσύ', 'future'], ['αυτός', 'αυτός / αυτή', 'future'], ['εμείς', 'εμείς', 'future']]
    : RU ? [['я', 'я', 'present'], ['ты', 'ты', 'present'], ['он', 'он / она', 'present', 'he / she'], ['мы', 'мы', 'present'], ['вы', 'вы', 'present'], ['они', 'они', 'present'],
      ['он', 'он', 'past', 'he'], ['она', 'она', 'past', 'she'], ['они', 'они', 'past'],
      ['я', 'я', 'future'], ['ты', 'ты', 'future'], ['он', 'он / она', 'future', 'he / she'], ['мы', 'мы', 'future']]
    : PL ? [['ja', 'ja', 'present'], ['ty', 'ty', 'present'], ['on', 'on / ona', 'present', 'he / she'], ['my', 'my', 'present'], ['wy', 'wy', 'present'], ['oni', 'oni', 'present'],
      ['on', 'on', 'past', 'he'], ['ona', 'ona', 'past', 'she'], ['oni', 'oni', 'past'],
      ['ja', 'ja', 'future'], ['ty', 'ty', 'future'], ['on', 'on / ona', 'future', 'he / she'], ['my', 'my', 'future']]
    : ES ? [['yo', 'yo', 'present'], ['tú', 'tú', 'present'], ['él', 'él / ella', 'present'], ['nosotros', 'nosotros', 'present'], ['vosotros', 'vosotros', 'present'], ['ellos', 'ellos / ellas', 'present'],
      ['yo', 'yo', 'past'], ['tú', 'tú', 'past'], ['él', 'él / ella', 'past'], ['nosotros', 'nosotros', 'past'],
      ['yo', 'yo', 'future'], ['tú', 'tú', 'future'], ['él', 'él / ella', 'future'], ['nosotros', 'nosotros', 'future']]
    // [en-tenses] the English courses (en-verbs.js): present I, you, he, we, they; past simple and present perfect of I, you, he, we.
    // The fourth place: the person in the player's own language, under it (German for en, Hebrew for eh).
    : ENV ? [['I', 'I', 'present', ENV.I], ['you', 'you', 'present', ENV.you], ['he', 'he / she / it', 'present', ENV.he], ['we', 'we', 'present', ENV.we], ['they', 'they', 'present', ENV.they],
      ['I', 'I', 'past', ENV.I], ['you', 'you', 'past', ENV.you], ['he', 'he / she / it', 'past', ENV.he], ['we', 'we', 'past', ENV.we],
      ['I', 'I', 'perfect', ENV.I], ['you', 'you', 'perfect', ENV.you], ['he', 'he / she / it', 'perfect', ENV.he], ['we', 'we', 'perfect', ENV.we]]
    : [['ich', 'ich', 'present'], ['du', 'du', 'present'], ['er', 'er / sie / es', 'present'], ['wir', 'wir', 'present'], ['ihr', 'ihr', 'present'], ['sie', 'sie (they)', 'present'],
      ['ich', 'ich', 'past'], ['du', 'du', 'past'], ['er', 'er / sie / es', 'past'], ['wir', 'wir', 'past'],
      ['ich', 'ich', 'future'], ['du', 'du', 'future'], ['er', 'er / sie / es', 'future'], ['wir', 'wir', 'future']];
  // The persons in English, under their names in the "who says it?" boxes, so a beginner is not lost.
  const PRON_EN = HE ? { 'הוא': 'he', 'היא': 'she', 'הם': 'they (m.)', 'הן': 'they (f.)', 'אני': 'I', 'אתה': 'you (m.)', 'את': 'you (f.)', 'אנחנו': 'we' }
    : ES ? { yo: 'I', 'tú': 'you', 'él': 'he / she', nosotros: 'we', vosotros: 'you all', ellos: 'they' }
    : EL ? { 'εγώ': 'I', 'εσύ': 'you', 'αυτός': 'he / she', 'εμείς': 'we', 'εσείς': 'you all', 'αυτοί': 'they' }
    : RU ? { 'я': 'I', 'ты': 'you', 'он': 'he', 'она': 'she', 'мы': 'we', 'вы': 'you all', 'они': 'they' }
    : PL ? { ja: 'I', ty: 'you', on: 'he', ona: 'she', my: 'we', wy: 'you all', oni: 'they' }
    : { ich: 'I', du: 'you', er: 'he / she / it', wir: 'we', ihr: 'you all', sie: 'they' };
  const VTENSES = ENV ? ['present', 'past', 'perfect'] : ['present', 'past', 'future'], VNAMES = ENV ? { present: 'Present simple', past: 'Past simple', perfect: 'Present perfect' } : { present: 'Present', past: 'Past', future: 'Future' };   // [en-tenses] English: its tenses by their names
  // [en-tenses] the verb as the learner sees it (an English course keeps the German or Hebrew ids), and the person shown with
  // a form: "he" alone when the form says himself or his ("he washes himself")
  function vName(id) { return ENV && byId[id] ? byId[id].de : id; }
  function vAsk(k) { return ENV && VNAMES[k] ? VNAMES[k] : GRAM_ASK[k]; }   // [en-tenses] the tense asked for, by its English name (Simple Present …)
  function vWho(id, i) { const sl = VSLOTS[i], f = ENV && verbForms(id) ? verbForms(id)[i] : ''; return f && /\b(himself|his)\b/.test(f) ? sl[0] : sl[1]; }
  // A form in English, the person with the verb: "wir braten" → "we fry / roast", "er hat gebraten" → "he / she / it fried"
  // (lazygram.js enSay). '' when it cannot be built surely (the meaning is shown instead).
  // short: one meaning only, and the first person of "he / she / it" ("he seeks"), for a small box
  function vEnglish(id, i, short) {
    const w = byId[id], sl = VSLOTS[i], LGX = window.KW_LAZYGRAM;
    if (!w || !sl || !LGX || !LGX.enSay || MHE || ENV) return '';   // [en-tenses] an English course: the form is English already
    const who = sl[3] || PRON_EN[sl[0]] || '';
    return LGX.enSay(meanings(w), short === 2 ? who.split(/\s*\/\s*/)[0] : who, sl[2], short ? 1 : 2) || '';
  }
  // A verb's forms in slot order. German keeps [present ×6, past of er, future of er]: the other persons come from the helper verb.
  const DE_AUX = { hat: ['habe', 'hast', 'hat', 'haben'], ist: ['bin', 'bist', 'ist', 'sind'], wird: ['werde', 'wirst', 'wird', 'werden'] };
  function verbForms(id) {
    const f = VERBS[id];
    if (!f) return null;
    if (!Array.isArray(f[0])) return f;
    const persons = function (form) { const w = String(form).split(' '), aux = DE_AUX[w[0]]; return aux ? aux.map(function (a) { return [a].concat(w.slice(1)).join(' '); }) : [form, form, form, form]; };
    return f[0].concat(persons(f[1]), persons(f[2]));
  }
  // The parts of a verb: present, past, future, one after the other. A part's group id is "verb#part".
  function vsplit(id) { const m = String(id).match(/^(.*)#(\d)$/); return m ? { v: m[1], p: +m[2] } : { v: String(id), p: 0 }; }
  function vslots(p) { const out = []; VSLOTS.forEach(function (sl, i) { if (sl[2] === VTENSES[p]) out.push(i); }); return out; }
  // Its warm-up steps: who says it, and from the second part on, first a sort by tense (2 boxes, then all 3).
  // A long one comes in two shorter rounds ("people.0", "people.1"): more than 4 places to match, or more than 6 forms to sort.
  function vsteps(p) {
    const base = p === 0 ? ['people'] : p === 1 ? ['tense2', 'people'] : ['tense3', 'people'], out = [];
    base.forEach(function (k) {
      const n = k === 'people' ? vslots(p).length : vslots(0).length + vslots(1).length + (k === 'tense3' ? vslots(2).length : 0);
      if (n > (k === 'people' ? 4 : 6)) out.push(k + '.0', k + '.1'); else out.push(k);
    });
    return out;
  }
  // Which round a slot belongs to: singular or plural where each side has two or more, else the first or second half of its tense.
  const VPLURAL = { 'הם': 1, 'הן': 1, 'אנחנו': 1, nosotros: 1, vosotros: 1, ellos: 1, wir: 1, ihr: 1, sie: 1, 'εμείς': 1, 'εσείς': 1, 'αυτοί': 1, 'мы': 1, 'вы': 1, 'они': 1, my: 1, wy: 1, oni: 1, we: 1, they: 1 };   // [en-tenses] we, they: English
  function vhalf(i) {
    const t = VSLOTS[i][2], same = [];
    VSLOTS.forEach(function (sl, j) { if (sl[2] === t) same.push(j); });
    const pl = same.filter(function (j) { return VPLURAL[VSLOTS[j][0]]; });
    if (pl.length >= 2 && same.length - pl.length >= 2) return VPLURAL[VSLOTS[i][0]] ? 1 : 0;
    return same.indexOf(i) < Math.ceil(same.length / 2) ? 0 : 1;
  }
  // [en-tenses] English: a "who says it?" board whose forms are all one ("worked" for every person, "can") has nothing
  // to sort: left out (the forms are still written)
  function vsameAll(id, k) {
    if (!ENV || !/^people/.test(k)) return false;
    const vp = vsplit(id), f = verbForms(vp.v), r = k.indexOf('.') >= 0 ? +k.split('.')[1] : -1;
    const fs = f ? vslots(vp.p).filter(function (i) { return r < 0 || vhalf(i) === r; }).map(function (i) { return f[i]; }) : [];
    return fs.length > 1 && fs.every(function (x) { return x === fs[0]; });
  }
  function vstepDone(st, k) { return !!(st.done[k] || st.done[k.split('.')[0]]); }   // a step done whole before the rounds also counts
  function vpartDone(vid, p) {
    const info = groupInfo('verb', vid + '#' + p);
    return !!info && (info.progress >= 1 || (data.groupDone[info.key] && info.progress >= 0.6));
  }
  let notice = '', preview = null, offer = null, offerKey = '';
  // ---- the Lazy Lagoon's card: the ladder offers it after each beat (ladder.js lagoonEvery), skippable. Never by voice, in the
  // beginner's steps or with a preview open, and only when the lagoon has a round to play.
  function lagoonOk() {
    if (!LZ || !(window.KW_GAMES && window.KW_GAMES.lazy) || preview || voiceOn() || data.muted && false) return false;
    return L.lagoonRound(data.lad, course(), Math.random, 4).length >= 2;
  }
  let bonusAt = 0;   // when the bonus card came: an Enter meant for the card before does not start it
  // The Swipe card (the intro of the swipe break): a calm card, a slogan, a small looping demo (a real word of the player
  // swiped up into its picture), and the three steps coming in one by one, each with a soft rising note. The main button
  // (and Enter) starts the swipes; "Not now" (and Esc) skips it. The full card the first SWIPE_FULL times, then a short one.
  const SWIPE_FULL = 2;
  function introData() { return data.intros || (data.intros = { swipe: 0, sus: 0, match: 0 }); }
  function showBonusCard() {
    mode = 'bonus';
    bonusAt = performance.now();
    current = { bonus: true };
    const cur = current, d = introData(), full = d.swipe < SWIPE_FULL;
    d.swipe++;
    save();
    flag('');
    setCard('is-bonus is-swipe' + (full ? '' : ' sw-short'));
    $('label').textContent = '';
    $('prompt').textContent = '';
    setSub('');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    document.body.classList.add('sorting');   // nothing to type: the phone's keys step back and the card gets the room
    const box = $('groupCard');
    box.textContent = '';
    box.appendChild(el('div', 'sw-label', T('Swipe · a light break')));
    const slogan = el('div', 'sw-slogan');
    slogan.appendChild(document.createTextNode(T('No pressure.')));
    slogan.appendChild(el('br'));
    slogan.appendChild(el('em', '', T('Just swipe.')));
    box.appendChild(slogan);
    box.appendChild(el('div', 'sw-meta', swipeN() > 10 ? T('{n} swipes · about 3 minutes', { n: swipeN() }) : T('{n} swipes · about a minute', { n: swipeN() })));
    box.appendChild(el('p', 'sw-line', T('Your hand moves the word, your eyes find the picture, and the two get linked in your memory.')));
    box.appendChild(swipeDemo());
    if (full) {
      const steps = el('div', 'sw-steps');
      const list = [['Swipe the word to its picture']];
      list.forEach(function (s, i) {
        const row = el('div', 'sw-step'), txt = el('div');
        row.style.setProperty('--d', (1.3 + i * 1.1) + 's');
        row.appendChild(el('span', 'sw-n', String(i + 1)));
        txt.appendChild(el('b', '', T(s[0])));
        if (s[1]) txt.appendChild(el('span', '', T(s[1])));   // (headlines only, the owner's call)
        row.appendChild(txt);
        steps.appendChild(row);
      });
      box.appendChild(steps);
      introNotes(function () { return current === cur && mode === 'bonus'; }, null, list.length);
    }
    box.appendChild(el('div', 'sw-gap'));
    const go = el('button', 'gc-go sw-go', T(SWIPE_GO));   // (a computer: the card's own button; a phone: the wide one under it)
    go.type = 'button';
    go.addEventListener('click', function (e) { e.stopPropagation(); bonusGo(); });
    box.appendChild(go);
    const skip = el('button', 'sw-skip', T('Not now'));
    skip.type = 'button';
    skip.addEventListener('click', function (e) { e.stopPropagation(); if (current === cur && mode === 'bonus') next(); });
    box.appendChild(skip);
    box.hidden = false;
    goLabel(SWIPE_GO);
  }
  let SWIPE_GO = 'Start swiping · 10 swipes';
  function swipeN() { const n = window.KW_RIDES && window.KW_RIDES.swipes(); SWIPE_GO = n === 8 ? 'Start swiping · 8 swipes' : 'Start swiping · 10 swipes'; return n || 10; }   // [rides] (the owner) Speed Dating's first time: 8
  // The matching board's intro (the very first board, in the Swipe card's style): a label, a two-line slogan, a looping demo
  // (a word of this board held and dropped into its meaning's box, which glows green with a little burst), three steps one
  // by one with soft notes, and "Got it" (Enter, Esc, a skip: the board). A board met before the intros were kept: none.
  function matchIntro(info, ids, part) {
    const d = introData();
    if (d.match || data.matchHint || voiceOn()) return false;
    const ws = (ids || info.words).map(function (id) { return byId[id]; }).filter(Boolean);
    if (ws.length < 2) return false;
    d.match = 1;
    save();
    slideCard(); $('feedback').hidden = true;
    $('verbSort').hidden = true; $('artPick').hidden = true;
    mode = 'bonus';
    bonusAt = performance.now();
    current = { bonus: true, mintro: function () { showMatch(info, ids, part); } };
    const cur = current;
    flag('');
    setCard('is-bonus is-swipe is-mintro');
    $('label').textContent = '';
    $('prompt').textContent = '';
    setSub('');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    document.body.classList.add('sorting');
    const box = $('groupCard');
    box.textContent = '';
    box.appendChild(el('div', 'sw-label', T('Match')));
    const slogan = el('div', 'sw-slogan');
    slogan.appendChild(document.createTextNode(T('Drag the word.')));
    slogan.appendChild(el('br'));
    slogan.appendChild(el('em', '', T('Drop it on its meaning.')));
    box.appendChild(slogan);
    box.appendChild(matchDemo(ws));
    const steps = el('div', 'sw-steps');
    const list = [['Hold a word'], ['Drop it on its meaning']];
    list.forEach(function (s, i) {
      const row = el('div', 'sw-step'), txt = el('div');
      row.style.setProperty('--d', (1.3 + i * 1.1) + 's');
      row.appendChild(el('span', 'sw-n', String(i + 1)));
      txt.appendChild(el('b', '', T(s[0])));
      if (s[1]) txt.appendChild(el('span', '', T(s[1])));   // (headlines only, the owner's call)
      row.appendChild(txt);
      steps.appendChild(row);
    });
    box.appendChild(steps);
    introNotes(function () { return current === cur && mode === 'bonus' && !speaking(); }, null, list.length);
    box.appendChild(el('div', 'sw-gap'));
    const go = el('button', 'gc-go sw-go', T('Got it'));
    go.type = 'button';
    go.addEventListener('click', function (e) { e.stopPropagation(); bonusGo(); });
    box.appendChild(go);
    box.hidden = false;
    goLabel('Got it');
    return true;
  }
  // The demo: a word of the board above two of its meanings' boxes; a finger holds it, it glides into its box, which glows
  // green with a little burst, and settles (a 3.6 s loop, CSS only). Its place left or right by chance.
  function matchDemo(ws) {
    const demo = el('div', 'sw-demo mi-demo'), stage = el('div', 'mi-stage'), right = Math.random() < 0.5;
    demo.setAttribute('aria-hidden', 'true');
    stage.dir = 'ltr';
    stage.style.setProperty('--dx', (right ? 56 : -56) + 'px');
    const mean = function (w) { return String((w.en || [])[0] || '').replace(/\s*\([^)]*\)/g, '').trim(); };
    const a = ws[0], b = ws[1];
    [[a, 'hit'], [b, '']].forEach(function (x, k) {
      const bin = el('div', 'mi-bin ' + ((k === 0) === right ? 'r' : 'l') + (x[1] ? ' hit' : ''), mean(x[0]));
      bin.dir = 'auto';
      stage.appendChild(bin);
    });
    for (let i = 0; i < 8; i++) {
      const ang = i / 8 * Math.PI * 2, bit = el('i', 'mi-bit');
      bit.style.setProperty('--x', Math.round(Math.cos(ang) * 42) + 'px');
      bit.style.setProperty('--y', Math.round(Math.sin(ang) * 26) + 'px');
      stage.appendChild(bit);
    }
    const word = el('div', 'mi-word'), g = nounCls(a);
    if (a.art && g) { word.appendChild(el('span', g, a.art)); word.appendChild(document.createTextNode(' ' + a.de)); }
    else word.textContent = E.display(a);
    word.dir = 'auto';
    stage.appendChild(word);
    stage.appendChild(el('span', 'mi-finger', '👆'));
    demo.appendChild(stage);
    return demo;
  }
  window.kwMatchIntro = function () { return !!(current && current.mintro); };   // for tests
  window.kwSwipeCard = function () { ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); slideCard(); setCard(''); $('feedback').hidden = true; showBonusCard(); return true; };   // for tests: the Swipe card now
  // The steps' notes: soft rising sines (C5, E5, G5) as each step comes in, one note for each step shown (n of them, at
  // most 3); alive(): the card is still on
  function introNotes(alive, first, n) {
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (still) return;
    (first || []).concat([[1300, 523.25], [2400, 659.25], [3500, 783.99]].slice(0, n || 0)).forEach(function (x) {
      setTimeout(function () { if (alive()) introTone(x[1], x[2]); }, x[0]);
    });
  }
  // A quiet note (and its octave, softer); kind 'thud': a low square thump (the case's stamp landing)
  function introTone(hz, kind) {
    if (!data.sound || document.hidden) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const a = audio, t = a.currentTime;
      (kind === 'thud' ? [[hz, 0, 0.2], [hz / 2, 0, 0.25]] : [[hz, 0, 0.35], [hz * 2, 0.04, 0.25]]).forEach(function (n) {
        const o = a.createOscillator(), g = a.createGain();
        o.type = kind === 'thud' ? 'square' : 'sine';
        o.frequency.value = n[0];
        g.gain.setValueAtTime(0, t + n[1]);
        g.gain.linearRampToValueAtTime(kind === 'thud' ? 0.05 : 0.09, t + n[1] + 0.01);
        g.gain.exponentialRampToValueAtTime(0.001, t + n[1] + n[2]);
        o.connect(g); g.connect(window.KW_SND.out(a)); o.start(t + n[1]); o.stop(t + n[1] + n[2] + 0.05);
      });
    } catch (e) { /* no sound */ }
  }
  // The demo: a word of the player in the middle, its picture above and another word's below; a finger swipes it up into
  // its picture, which flashes green with a little burst (a 3.2 s loop, CSS only). No two pictures: two emoji instead.
  function swipeDemo() {
    const demo = el('div', 'sw-demo');
    demo.setAttribute('aria-hidden', 'true');
    const pick = swipePair();
    const pic = function (cls, p, emo) {
      const b = el('div', 'sw-pic ' + cls);
      if (p) { const im = el('img'); im.src = p; im.alt = ''; b.appendChild(im); } else b.appendChild(el('span', 'sw-emo', emo));
      return b;
    };
    demo.appendChild(pic('top', pick && pick.a, '🐶'));
    demo.appendChild(pic('bot', pick && pick.b, '☕'));
    for (let i = 0; i < 8; i++) {
      const ang = i / 8 * Math.PI * 2, bit = el('i', 'sw-bit');
      bit.style.setProperty('--x', Math.round(Math.cos(ang) * 46) + 'px');
      bit.style.setProperty('--y', Math.round(Math.sin(ang) * 30) + 'px');
      demo.appendChild(bit);
    }
    const word = el('div', 'sw-word'), w = pick && byId[pick.id];
    if (w) {
      const g = nounCls(w);
      if (w.art && g) { word.appendChild(el('span', g, w.art)); word.appendChild(document.createTextNode(' ' + w.de)); }
      else word.textContent = E.display(w);
      word.dir = 'auto';
    } else word.textContent = '🐶';
    demo.appendChild(word);
    demo.appendChild(el('span', 'sw-finger', '👆'));
    return demo;
  }
  // Two words with two different lagoon pictures: the player's own words first (a single picture before a scene), else the lagoon's
  function swipePair() {
    const ids = Object.keys(data.lad.words).filter(function (id) { return byId[id] && !byId[id].fn; });
    let more = [];
    try { more = L.lagoonRound(data.lad, course(), Math.random, 6).map(function (c) { return c.id; }); } catch (e) { more = []; }
    const shuffled = ids.sort(function () { return Math.random() - 0.5; }).concat(more);
    const got = [];
    for (let i = 0; i < shuffled.length && got.length < 2; i++) {
      const p = lazyPicFor(shuffled[i]);
      if (p && !got.some(function (x) { return x.src === p.src || x.id === shuffled[i]; })) got.push({ id: shuffled[i], src: p.src, single: p.kind === 'single' });
    }
    if (got.length < 2) return null;
    return { id: got[0].id, a: got[0].src, b: got[1].src };
  }
  // ---- a note card: the end of a round (rounds.js), a group done, a step to start. It comes in the place of the next card
  // (next() asks first), so nothing is said or shown under it. o: label, title, sub, ids (the words, said when tapped),
  // button + onGo (Enter), quiet + onQuiet (Esc; it may give a note to show in its place), wait (takes over going on), chime,
  // stay (it waits for its button even with no other way: noteAuto).
  let noteAt = 0;
  // The player is back (rounds.js welcomeBack). The game come back to goes on where it was (the owner's call): the welcome
  // comes at a natural point, never in place of what is on the screen. [rides] Over the picker (or the night screen), in
  // its place; a ride going: at its end (rides.js). Not over a game, a dialog or the voice.
  window.KW_WELCOME_NOW = function () {
    if (window.KW_RIDES && window.KW_RIDES.welcomeNow && document.body.classList.contains('kr-ov-on') && !anyDialogOpen() && !document.querySelector('.kw-intro-full, .kw-level, .round-end, .fp, .tu, .kwg')) window.KW_RIDES.welcomeNow();
  };
  function noteCard() {
    const o = window.KW_NOTE_NEXT ? window.KW_NOTE_NEXT() : null;
    if (!o) return false;
    save();
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    showNoteCard(o);
    return true;
  }
  function showNoteCard(o) {
    mode = 'note';
    noteAt = performance.now();
    current = { note: o };
    flag('');
    setCard('is-group is-note' + (o.chime ? ' note-cheer' : '') + (o.kind === 'blended' ? ' is-blend is-blended' : ''));
    $('label').textContent = o.label || '';
    $('prompt').textContent = o.title || '';
    setSub(o.sub || '');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('groupCard');
    box.textContent = '';
    const ws = (o.ids || []).map(function (id) { return byId[id]; }).filter(Boolean);
    if (o.blended) box.appendChild(blendedView(o));   // blended in: the circle of faces, the map moment
    if (ws.length) {
      const list = el('ul', 'nc-list' + (o.pics ? ' nc-pics' : ''));
      ws.forEach(function (w) {
        const li = el('li');
        if (o.pics) { const pic = lazyPicFor(w.id); if (pic) { const im = el('img', 'nc-pic'); im.src = pic.src; im.alt = ''; li.appendChild(im); } }
        li.appendChild(el('b', nounCls(w), E.display(w)));
        li.appendChild(el('span', '', (w.en || []).slice(0, 2).join(', ')));
        tapSay(li, w);   // a tap says the word (softly lit while it is said)
        list.appendChild(li);
      });
      box.appendChild(list);
    }
    const auto = noteAuto(o);   // a note whose only way is on: no button, it goes on by itself (noteAutoGo)
    const row = el('div', 'nc-row' + (o.again ? ' nc-two' : '') + (o.stack ? ' nc-stack' : '')), go = el('button', 'gc-go', o.button || T('Play on'));
    go.type = 'button';
    go.addEventListener('click', function (e) { e.stopPropagation(); noteGo(); });
    if (auto >= 0) go.hidden = true;
    if (o.again) {   // a group's end: Practice again on the left, Play on (the main one, Enter) on the right
      const a = el('button', 'nc-again', o.again);
      a.type = 'button';
      a.addEventListener('click', function (e) { e.stopPropagation(); noteAgain(); });
      row.appendChild(a);
    }
    row.appendChild(go);
    if (o.quiet) {   // with Practice again: a quiet link on a line of its own under the two
      const q = el('button', 'nc-quiet' + (o.again || o.stack ? ' nc-link' : ''), o.quiet);
      q.type = 'button';
      q.addEventListener('click', function (e) { e.stopPropagation(); noteQuiet(); });
      row.appendChild(q);
    }
    box.appendChild(row);
    box.hidden = false;
    goLabel('continue');
    if (o.chime) { o.chime = false; chime(); }   // the celebration rings when the card comes, once
    // its list of words (the warm-up's, a step's, the closest to friendship): folded in one by one, each said as it lands
    const rows = Array.prototype.filter.call(box.querySelectorAll('.nc-list li'), function (n) { return !!n.kwWord; });
    if (rows.length && !o.folded) {
      o.folded = true;
      o.foldOn = true;
      foldWords(rows, { first: 700, alive: function () { return mode === 'note' && !!current && current.note === o && !o.gone; },
        end: function () { o.foldOn = false; } });
    }
    if (auto >= 0) noteAutoGo(o, auto + (o.foldOn ? 0 : rows.length * 250));   // (the words already in: a moment to read them)
  }
  // A note whose only way is on (no choice: no Practice again, no quiet way, not the welcome back's Warm up, not a break the
  // player asked for): it shows no button and goes on by itself, as its button would (noteGo). Gives the ms its own show
  // takes (its pops, its map), or its text's reading time if longer; -1: it waits for its buttons.
  const NOTE_AFTER = 1000;   // once its show is over (and its words folded in and said): this long, then on
  function noteAuto(o) {
    if (o.again || o.quiet || o.stay) return -1;
    const text = [o.label, o.title, o.sub].join(' ').split(/\s+/).filter(Boolean).length;
    const read = 1200 + text * 280;   // about 210 words a minute, and a moment to look
    const show = o.kind === 'blended' ? 5300 : 0;   // (blended: its map moment ends as its button would come, 5.3 s)
    return Math.max(read, show);
  }
  // It goes on (noteGo) NOTE_AFTER after its time is up and its words have folded in and been said, never while a dialog is
  // open, the page is hidden or a word is being said (a tap: the second starts again after). Enter or a tap on the card go on
  // early. Meanwhile no Continue shows (autoGo, kept up while it waits).
  function noteAutoGo(o, ms) {
    if (o.autoOn) return;
    o.autoOn = true;
    o.auto = true;
    const from = Date.now();
    let ready = 0;
    const talk = {};
    const alive = function () { return mode === 'note' && !!current && current.note === o && !o.gone; };
    autoGo(ms + NOTE_AFTER + 6000);
    const wait = function () {
      if (!alive()) { o.autoOn = false; return; }
      if (!autoGoing()) autoGo(4000);
      const now = Date.now();
      if (anyDialogOpen() || document.hidden || o.foldOn || talking(talk)) ready = 0;
      else if (!ready && now - from >= ms) ready = now;
      if (ready && now - ready >= NOTE_AFTER) { noteGo(); return; }
      setTimeout(wait, 100);
    };
    setTimeout(wait, 100);
  }
  // a word being said (st: the waiter's own record): true while it is, for SAID_MOST at the most (a voice that never reports its end)
  function talking(st) {
    if (quiet()) { st.at = 0; return false; }
    const now = Date.now();
    if (!st.at) st.at = now;
    return now - st.at < SAID_MOST;
  }
  $('card').addEventListener('click', function () {   // a tap on a note that goes on by itself: on now (its words, tapped, say themselves)
    const o = mode === 'note' && current && current.note;
    if (o && o.auto && !o.gone && performance.now() - noteAt >= 600 && !anyDialogOpen()) noteGo();
  });
  // ---- a list of words folding in, one after another, about a second apart (as the steps of the intro cards come in),
  // each said as it lands (the game's own say(): the sound settings and KW_QUIET as everywhere) and softly lit while it is
  // said. The next one waits for the voice to finish (never two at once). o.alive(): the card is still on (its button not
  // pressed): once not, the rest of the sequence is dropped. o.first: ms before the first;
  // o.each(i): called as each comes in; o.end(): the last one has come in and been said (its second after it is over).
  // Reduced motion: no fold, the words are there, still said one by one.
  const FOLD_STEP = 1000;
  function foldWords(nodes, o) {
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !document.body.animate;
    const timers = [];
    let i = 0, stopped = false;
    const later = function (f, ms) { timers.push(setTimeout(f, ms)); };
    const stop = function () { stopped = true; timers.forEach(clearTimeout); };   // (the card is going: the words left need not come in)
    nodes.forEach(function (n) { if (!still && !o.keep) n.classList.add('kw-fold'); });
    const step = function () {
      if (stopped) return;
      if (o.alive && !o.alive()) { stop(); return; }
      const n = nodes[i];
      if (!n) { if (o.end) o.end(); return; }   // (the last one in and said)
      n.classList.add('in');
      if (o.each) o.each(i, n);
      i++;
      if (n.kwWord) sayLit(n, n.kwWord);
      if (window.KW_FOLD_LOG) window.KW_FOLD_LOG.push({ i: i - 1, id: n.kwWord ? n.kwWord.id : '', at: Date.now() });   // for tests
      const due = Date.now() + FOLD_STEP, until = due + 3000;   // a second on, and not before this word has been said (at most 3 s more)
      const wait = function () { if (stopped) return; if (Date.now() < due || (speaking() && Date.now() < until)) { later(wait, 60); return; } step(); };
      later(wait, FOLD_STEP);
    };
    later(step, o.first || 700);
    return stop;
  }
  // A word said with its row softly lit: the light stays while it is said (at least 0.8 s) and fades out (CSS .kw-lit)
  function sayLit(node, w) {
    say(w);
    clearTimeout(node.kwLitT);
    // only the word being said is lit: the one before goes dark now (its voice may still be reported as speaking)
    if (node.parentNode) Array.prototype.forEach.call(node.parentNode.children, function (n) { if (n !== node && n.classList.contains('kw-lit')) { clearTimeout(n.kwLitT); n.classList.remove('kw-lit'); } });
    node.classList.add('kw-lit');
    const from = Date.now();
    const off = function () {
      if (speaking() && Date.now() - from < 5000) { node.kwLitT = setTimeout(off, 100); return; }
      node.classList.remove('kw-lit');
    };
    node.kwLitT = setTimeout(off, 800);
  }
  function tapSay(node, w) {   // a word or row that says its word when tapped
    node.kwWord = w;
    node.classList.add('kw-tap');
    node.addEventListener('click', function (e) { e.stopPropagation(); sayLit(node, w); });
  }
  // Fireworks over the card (a circle done): the real ones (fwShow)
  function fireworks() { fwShow(document.body); }
  // ---- A circle done: real fireworks. Rockets go up from the bottom of the screen with a faint trail and burst into glowing
  // sparks that spread, slow down in the air, drift down, twinkle and fade, a few soft colours, staggered over about 3 s.
  // Each has its own quiet sound: a soft whoosh going up, then a deep soft boom with a little crackle (fwVoice). The sound
  // comes when data.sound is on (and the voice not muted), never over a word being said: a computer plays each rocket's
  // live through the game's audio (panned to its side); a phone plays the whole show as one primed clip ('fw', as its other
  // sounds: tones made live are silent there). Drawn on a throwaway canvas, one frame at a time, that goes when the last
  // spark is out. Reduced motion: no fireworks, a still warm glow for a moment.
  // FW_PLAN: [launch s, rise s, x (part of the width), burst height (part of the height)]
  const FW_PLAN = [[0, 0.85, 0.5, 0.27], [0.4, 0.95, 0.24, 0.2], [0.75, 0.8, 0.78, 0.24], [1.25, 0.9, 0.34, 0.38], [1.6, 0.85, 0.68, 0.33], [1.95, 0.95, 0.5, 0.16]];
  const FW_COLS = ['#ffd27a', '#b197fc', '#8ff3ff', '#f7a3c0', '#9be8a8', '#fff3dc'];
  function fwVoice(rate, rise, seed) {   // one rocket's sound (samples, -1..1): the whoosh up (rise s), the boom and crackle
    const n = Math.floor(rate * (rise + 1.5)), out = new Float32Array(n), up = Math.floor(rate * rise);
    let s = seed, low = 0, band = 0, dark = 0, ph = 0;
    const rnd = function () { s = (s * 16807) % 2147483647; return s / 2147483647; };   // the same noise every time
    for (let i = 0; i < up; i++) {   // noise through a band that rises 300 → 2000 Hz, swelling, gone just before the top
      const p = i / up, f = 2 * Math.sin(Math.PI * 300 * Math.pow(2000 / 300, p) / rate), high = rnd() * 2 - 1 - low - 1.2 * band;
      band += f * high; low += f * band;
      out[i] = band * 0.08 * Math.pow(p < 0.75 ? p / 0.75 : Math.max(0, (0.97 - p) / 0.22), 1.6);
    }
    for (let j = 0; up + j < n; j++) {   // the boom: a low sine falling 120 → 45 Hz, and a breath of dark noise
      const t = j / rate, env = t < 0.008 ? t / 0.008 : Math.exp(-(t - 0.008) * 4.5);
      ph += 2 * Math.PI * (45 + 75 * Math.exp(-t * 10)) / rate;
      dark += 0.08 * (rnd() * 2 - 1 - dark);
      out[up + j] += Math.sin(ph) * env * 0.2 + dark * Math.exp(-t * 12) * 0.4;
    }
    const k = 26 + Math.floor(rnd() * 14);
    for (let c = 0; c < k; c++) {   // the crackle: tiny bright clicks, thinning out
      const after = 0.18 + Math.pow(rnd(), 1.4) * 1.05, at = up + Math.floor(rate * after), len = Math.floor(rate * (0.002 + rnd() * 0.006));
      const amp = (0.025 + rnd() * 0.045) * Math.max(0, 1 - after / 1.35);
      let prev = 0;
      for (let j = 0; j < len && at + j < n; j++) { const x = rnd() * 2 - 1; out[at + j] += (x - prev) * 0.5 * amp * (1 - j / len); prev = x; }
    }
    return out;
  }
  function fwClip() {   // the whole show's sound as one recording (a phone)
    const rate = 22050, end = Math.max.apply(null, FW_PLAN.map(function (r) { return r[0] + r[1] + 1.5; })), mix = new Float32Array(Math.ceil(rate * end));
    FW_PLAN.forEach(function (r, i) {
      const v = fwVoice(rate, r[1], 101 + i * 977), at = Math.floor(rate * r[0]);
      for (let j = 0; j < v.length && at + j < mix.length; j++) mix[at + j] += v[j];
    });
    const pcm = new Int16Array(mix.length);
    for (let i = 0; i < mix.length; i++) pcm[i] = Math.round(Math.tanh(mix[i] * 1.3) * 0.8 * 32767);
    return wavUri(pcm, rate);
  }
  function fwLive(i) {   // one rocket's sound, live (a computer)
    if (!data.sound || document.hidden || data.muted || speaking()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const r = FW_PLAN[i], v = fwVoice(22050, r[1], 101 + i * 977), buf = audio.createBuffer(1, v.length, 22050);
      buf.getChannelData(0).set(v);
      const src = audio.createBufferSource(), gain = audio.createGain();
      src.buffer = buf;
      gain.gain.value = 0.8;
      src.connect(gain);
      if (audio.createStereoPanner) { const pan = audio.createStereoPanner(); pan.pan.value = (r[2] - 0.5) * 1.1; gain.connect(pan); pan.connect(window.KW_SND.out(audio)); }
      else gain.connect(window.KW_SND.out(audio));
      src.start();
    } catch (e) { /* no sound available */ }
  }
  // host: where the canvas goes (the page, or a celebration's own layer); o.z: its z-index there
  function fwShow(host, o) {
    o = o || {};
    host = host || document.body;
    Array.prototype.forEach.call(host.children, function (n) { if (n.classList.contains('kw-fws') || n.classList.contains('kw-fw-glow')) n.remove(); });
    const z = o.z === undefined ? 60 : o.z;
    if ((window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !window.requestAnimationFrame) {
      const glow = el('div', 'kw-fw-glow');
      glow.setAttribute('aria-hidden', 'true');
      glow.style.zIndex = z;
      host.appendChild(glow);
      setTimeout(function () { glow.classList.add('out'); }, 2200);
      setTimeout(function () { glow.remove(); }, 3200);
      return;
    }
    const cv = document.createElement('canvas'), W = window.innerWidth, H = window.innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.className = 'kw-fws';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:' + z + ';';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    host.appendChild(cv);
    const g = cv.getContext('2d');
    if (!g) { cv.remove(); return; }
    // a soft round glow per colour, drawn once
    const glows = FW_COLS.map(function (c) {
      const s = document.createElement('canvas'), x = s.getContext('2d');
      s.width = s.height = 32;
      const rg = x.createRadialGradient(16, 16, 0, 16, 16, 16);
      rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.18, c); rg.addColorStop(0.45, c + '55'); rg.addColorStop(1, c + '00');
      x.fillStyle = rg; x.fillRect(0, 0, 32, 32);
      return s;
    });
    const phone = document.body.classList.contains('phone') || W < 560, N = phone ? 50 : 72, S = Math.max(220, Math.min(380, Math.min(W, H) * 0.75));
    const keep = o.avoid && o.avoid.getBoundingClientRect();   // o.avoid: what must stay clear (the word on its card): bursts there go below it
    const rockets = FW_PLAN.map(function (r, i) {
      const bx = W * (r[2] + (Math.random() - 0.5) * 0.06);
      let by = H * (r[3] + (Math.random() - 0.5) * 0.04);
      if (keep && keep.width && bx > keep.left - 40 && bx < keep.right + 40 && by > keep.top - 40 && by < keep.bottom + 40) by = Math.min(H * 0.72, keep.bottom + 60 + (i % 3) * 45);
      return { at: r[0], rise: r[1], x0: bx + (Math.random() - 0.5) * 50, y0: H + 6, bx: bx, by: by, trail: [], done: false, c: i % FW_COLS.length, c2: (i + 2 + (i % 2)) % FW_COLS.length };
    });
    const sparks = [], flashes = [];
    function burst(rk) {
      for (let i = 0; i < N; i++) {
        const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1, sp = S * (0.88 + Math.random() * 0.12) * Math.sqrt(1 - u * u);   // a sphere of sparks, seen from the side
        sparks.push({ x: rk.bx, y: rk.by, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: 1.15 + Math.random() * 0.6,
          c: Math.random() < 0.3 ? rk.c2 : rk.c, r: 1.8 + Math.random() * 1.4, tw: Math.random() < 0.45 });
      }
      flashes.push({ x: rk.bx, y: rk.by, age: 0 });
    }
    const t0 = performance.now();
    let last = t0;
    if (data.sound && !data.muted && !speaking() && !document.hidden) {
      if (COARSE) fxPlay('fw');
      else FW_PLAN.forEach(function (r, i) { setTimeout(function () { if (cv.isConnected) fwLive(i); }, r[0] * 1000); });
    }
    setTimeout(function () { cv.remove(); }, 7000);   // a page that draws no frames (put aside) still loses it
    (function frame(now) {
      if (!cv.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000), t = (now - t0) / 1000;
      last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      let busy = false;
      rockets.forEach(function (rk) {
        if (rk.done) return;
        busy = true;
        const p = (t - rk.at) / rk.rise;
        if (p < 0) return;
        if (p >= 1) { rk.done = true; burst(rk); return; }
        const e = 1 - Math.pow(1 - p, 2.2), x = rk.x0 + (rk.bx - rk.x0) * e + Math.sin(p * 9 + rk.at * 5) * 1.5, y = rk.y0 + (rk.by - rk.y0) * e;
        rk.trail.push(x, y);
        if (rk.trail.length > 24) rk.trail.splice(0, 2);
        for (let k = 0; k < rk.trail.length; k += 2) {   // the trail: fainter further back
          const f = (k + 2) / rk.trail.length;
          g.globalAlpha = 0.35 * f * f;
          g.drawImage(glows[5], rk.trail[k] - 3, rk.trail[k + 1] - 3, 6, 6);
        }
        g.globalAlpha = 0.9;
        g.drawImage(glows[0], x - 5, y - 5, 10, 10);
      });
      for (let i = flashes.length - 1; i >= 0; i--) {   // the moment of the burst: a soft light round it
        const fl = flashes[i];
        fl.age += dt;
        if (fl.age > 0.35) { flashes.splice(i, 1); continue; }
        busy = true;
        g.globalAlpha = 0.28 * (1 - fl.age / 0.35);
        g.drawImage(glows[5], fl.x - 70, fl.y - 70, 140, 140);
      }
      const drag = Math.exp(-1.9 * dt);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age >= s.life) { sparks.splice(i, 1); continue; }
        busy = true;
        s.vx *= drag; s.vy = s.vy * drag + 75 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        const k = s.age / s.life;
        let a = Math.pow(1 - k, 1.4);
        if (s.tw && k > 0.5 && Math.random() < 0.45) a *= 0.2;   // twinkling as it dies
        const col = FW_COLS[s.c];
        g.globalAlpha = a * 0.55;   // a short streak behind it, the way it moves
        g.strokeStyle = col;
        g.lineWidth = s.r * 0.9;
        g.beginPath(); g.moveTo(s.x - s.vx * 0.045, s.y - s.vy * 0.045); g.lineTo(s.x, s.y); g.stroke();
        g.globalAlpha = a;
        const d = s.r * (k < 0.12 ? 4.6 : 3.4);   // hotter (bigger, whiter) at first
        g.drawImage(glows[s.c], s.x - d, s.y - d, d * 2, d * 2);
      }
      g.globalAlpha = 1;
      if (busy || t < 0.2) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }
  window.kwFireworks = function () { fwShow(document.body); };   // for tests
  // ---- every new friend's celebration
  // A new friend: the screen dims, the word comes up big with its picture, fireworks, the word check's fanfare; then the
  // circle's bar fills its part with a chime, and the count goes up. One at a time (more wait their turn).
  const partyQ = [];
  let partyOn = null;
  window.KW_FRIEND_PARTY = function (o) {
    if (!o || !byId[o.id]) return;
    // [rides] a verb's tenses open its Time Traveller ride; on a ride the full card waits for the destination (rides.js PLACE)
    const tpr = tenseUpPart(o.id);
    if (tpr && window.KW_RIDES) window.KW_RIDES.unlock('time', tpr);   // (rides.js not there yet, a slow load: the full card now)
    if (window.KW_RIDES && window.KW_RIDES.friendMade(o)) return;
    partyRun(o);
  };
  // ---- A new friend's quick pop (the prototype's): a medallion with its picture springs up over the card with a chord and a
  // few sparks, holds for about a second, then flies into the FRIENDS tile; as it lands the count hops, a circle dot lights
  // with its glow and a high note rings. No button: the game goes on by itself. Several friends at once pop one after another.
  // Returns how long until the last one lands (ms). Reduced motion: no pop, the count changes at once.
  function popStill() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !document.body.animate; }
  let popEnd = 0;
  const NF_NOTES = [[523.25, 0], [659.25, 0.06], [783.99, 0.12], [1046.5, 0.18], [2093, 0.26, 0.35]], NF_LAND = [[1567.98, 0], [2093, 0.05, 0.5]];
  FX_MORE.nfpop = { uri: function () { return fxClip(NF_NOTES, 'sine', 0.75, 0.3); }, dur: 500 };
  FX_MORE.nfland = { uri: function () { return fxClip(NF_LAND, 'sine', 0.45, 0.26); }, dur: 300 };
  function friendPop(o) {
    const w = byId[o.id];
    if (!w || popStill() || voiceOn()) { if (frHold) frRelease(); return 0; }
    const now = Date.now(), at = Math.max(now, popEnd), wait = at - now, LEN = 1540;
    popEnd = at + LEN + 80;
    if (frHold) clearTimeout(frHold.t);   // the count waits for the pop now
    setTimeout(function () {
      const bd = el('div', 'kw-nfbd'), nf = el('div', 'kw-nf'), md = el('div', 'kw-nf-md'), pic = lazyPicFor(o.id);
      if (pic) { const im = el('img'); im.src = pic.src; im.alt = ''; md.appendChild(im); } else md.appendChild(el('span', '', '🤝'));
      [['#ffd34d', -64, -40], ['#9775fa', 66, -34], ['#3cc8b6', -58, 46], ['#ff7fb8', 60, 44], ['#fff', 0, -70]].forEach(function (s) {
        const sp = el('i', 'sp'); sp.style.cssText = 'background:' + s[0] + ';--x:' + s[1] + 'px;--y:' + s[2] + 'px'; md.appendChild(sp);
      });
      nf.appendChild(md);
      nf.appendChild(el('div', 'kw-nf-tg', '🤝 ' + T('New friend')));
      nf.appendChild(el('div', 'kw-nf-wd ' + nounCls(w), E.display(w)));
      nf.setAttribute('aria-hidden', 'true');
      const cr = $('card').getBoundingClientRect();
      nf.style.top = Math.max(60, Math.round(cr.top + Math.min(90, cr.height * 0.14))) + 'px';
      document.body.appendChild(bd);
      document.body.appendChild(nf);
      // where it flies: the middle of the FRIENDS tile (a page read from the right has it mirrored: measured, not assumed)
      const aim = function () {
        const ft = document.querySelector('#stats .s-friends'), m = md.getBoundingClientRect();
        if (!ft) return;
        const r = ft.getBoundingClientRect();
        nf.style.setProperty('--fx', Math.round(r.left + r.width / 2 - (m.left + m.width / 2)) + 'px');
        nf.style.setProperty('--fy', Math.round(r.top + r.height / 2 - (m.top + m.height / 2)) + 'px');
      };
      aim();
      tones('nfpop', NF_NOTES, 'sine', 0.13, 0.45);
      setTimeout(function () { aim(); nf.classList.add('out'); bd.classList.add('out'); }, 1050);
      setTimeout(function () { nf.remove(); bd.remove(); frRelease(); tones('nfland', NF_LAND, 'sine', 0.11, 0.4); }, LEN);
    }, wait);
    return wait + LEN;
  }
  window.kwFriendPop = function (id) { return friendPop({ id: id }); };   // for tests
  window.KW_FRIEND_POP = function (o) { return friendPop({ id: o.id }); };   // [rides] the ride's gentle pop: this one (the same look everywhere)
  function partyRun(o, ms) { partyQ.push(o); if (!partyOn) { partyOn = true; setTimeout(friendParty, ms || 1600); } }   // [rides] a friend's full card (no tense card after it)
  window.kwParty = function () { return partyOn ? partyOn.kwO : null; };   // for tests
  // Several friends in a row: the screen stays up between them (fpKeep, the one that just closed), the next friend's card
  // slides in as the last one slides out; the card under them is never seen in between. fpDrop: no next one after all.
  let fpKeep = null;
  function fpDrop() {
    const k = fpKeep;
    fpKeep = null;
    if (!k || !k.isConnected) return;
    k.classList.add('out');
    setTimeout(function () { k.remove(); goSync(); }, 260);
  }
  function friendParty(waited) {
    if (!partyQ.length) { partyOn = null; fpDrop(); return; }
    partyOn = partyOn || true;   // (held: a word asked for now waits)
    if (speaking() && (waited || 0) < 3000) { setTimeout(function () { friendParty((waited || 0) + 100); }, 100); return; }
    hush();
    const o = partyQ.shift();
    if (o.tense) { fpDrop(); tenseUpCard(o); return; }
    const prev = fpKeep && fpKeep.isConnected ? fpKeep : null;
    fpKeep = null;
    const w = byId[o.id], still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !document.body.animate;
    const full = o.made >= o.goal, over = partyOn = el('div', 'fp' + (still ? ' still' : '') + (prev ? ' swap' : ''));
    const sh = prev && !still ? 700 : 0;   // the next one in a row: all of it slides in at once, its moments a little sooner
    over.kwO = o;
    over.setAttribute('role', 'dialog');
    over.setAttribute('aria-label', T('You made a new friend'));
    const box = el('div', 'fp-box');
    box.appendChild(el('div', 'fp-kick', full ? T('Circle {n} complete', { n: o.n }) : T('New friend')));
    box.appendChild(el('h2', 'fp-title', T('You made a new friend')));
    const stage = el('div', 'fp-stage'), rays = el('div', 'fp-rays'), card = el('div', 'fp-card');
    for (let i = 0; i < 16; i++) { const r = el('i'); r.style.setProperty('--r', (i * 22.5) + 'deg'); r.style.animationDelay = (1.35 - sh / 1000 + (i % 3) * 0.05) + 's'; rays.appendChild(r); }
    const pic = lazyPicFor(o.id);
    // with a picture: it fills the whole card, the word and its meaning under the card; without one: the word in the card
    const cap = pic ? el('div', 'fp-cap') : card;
    if (pic) { const im = el('img', 'fp-pic'); im.src = pic.src; im.alt = ''; card.appendChild(im); card.classList.add('has-pic'); }
    cap.appendChild(el('div', 'fp-word ' + nounCls(w), E.display(w)));
    cap.appendChild(el('div', 'fp-en', (w.en || []).slice(0, 2).join(', ')));
    tapSay(card, w);
    stage.appendChild(rays);
    stage.appendChild(card);
    box.appendChild(stage);
    if (pic) { box.appendChild(cap); tapSay(cap, w); }
    box.appendChild(el('p', 'fp-line', T('You know what it means, and you wrote it yourself. It stays with you.')));
    const prog = el('div', 'fp-prog'), top = el('div', 'fp-top'), cnt = el('b', 'fp-count', T('{a} of {b} friends', { a: o.made - 1, b: o.goal }));
    top.appendChild(el('span', '', T('Circle {n}', { n: o.n })));
    top.appendChild(cnt);
    prog.appendChild(top);
    const segs = el('div', 'fp-segs');
    for (let i = 0; i < o.goal; i++) { const sg = el('span', 'fp-seg' + (i < o.made - 1 ? ' full' : '')); sg.appendChild(el('i')); segs.appendChild(sg); }
    prog.appendChild(segs);
    const left = el('div', 'fp-left', ' ');
    prog.appendChild(left);
    // no button: the celebration goes on by itself (FP_AFTER after it ends); Enter, Esc or a tap (not on the word) go on early
    box.appendChild(prog);
    if (o.pre) prog.hidden = true;   // before the first circle: the friend alone, no circle to count
    over.appendChild(box);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { over.addEventListener(t, function (e) { e.stopPropagation(); }); });
    const shownAt = Date.now();
    over.addEventListener('click', function () { if (Date.now() - shownAt >= 600) close(); });   // (a tap on the word says it: tapSay stops it)
    const timers = [];
    const fill = function () {
      const sg = segs.children[o.made - 1];
      if (sg) sg.classList.add('full', 'land');
    };
    const count = function () {
      cnt.textContent = T('{a} of {b} friends', { a: o.made, b: o.goal });
      cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump');
      left.textContent = full ? T('All {n}! The circle is done.', { n: o.goal }) : T(o.goal - o.made === 1 ? '{n} more to close the circle' : '{n} more to close the circle', { n: o.goal - o.made });
      if (full) fanfare(); else chime(4);
      renderStats();
    };
    const close = function () {
      if (over.kwGone) return;
      over.kwGone = true;
      timers.forEach(clearTimeout);
      document.removeEventListener('keydown', onKey, true);
      const nx = partyQ[0], keep = !!nx && !nx.tense && !!byId[nx.id];   // another friend next: this screen stays up for it
      if (keep) fpKeep = over;
      else {   // (over the destination's empty card: it waits a moment as what comes next is drawn under it)
        const late = mode === 'idle' && !current;
        over.classList.add('out');
        if (late) over.classList.add('late');
        setTimeout(function () { over.remove(); goSync(); }, late ? 420 : 260);
      }
      partyOn = null;
      if (cur && cur.autoGo === mine) { cur.autoGo = prevGo && Date.now() < prevGo.until ? prevGo : null; goSync(); }   // the card under it: as it was
      renderStats();
      blendOffer(o.id);   // its group: its Blend-in ride opens (blendOffer)
      setTimeout(friendParty, keep ? 0 : 300);
    };
    const onKey = function (e) {
      e.stopPropagation();
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); if (!e.repeat) close(); }
    };
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(over);
    if (prev) {   // the one before slides out under it (then goes); reduced motion: it is simply replaced
      const ob = prev.querySelector('.fp-box');
      if (ob && !still) { ob.classList.add('fp-leave'); ob.setAttribute('aria-hidden', 'true'); over.appendChild(ob); setTimeout(function () { ob.remove(); }, 450); }
      prev.remove();
    }
    goSync();
    // slow, one thing at a time: the title, then the word's card rolls in (sound, fireworks), then (a moment later) the circle's bar
    if (still) { joinedFx(); fill(); count(); if (full) fwShow(over, { z: 2, avoid: stage }); }   // (a circle complete: a still glow)
    else {
      // (a circle complete: the real fireworks)
      timers.push(setTimeout(function () { joinedFx(); if (full) fwShow(over, { z: 2, avoid: stage }); else partyBursts(over); }, 1250 - sh), setTimeout(fill, 3800 - sh), setTimeout(count, 4600 - sh));
    }
    over.tabIndex = -1;   // (the focus leaves the answer box)
    try { over.focus({ preventScroll: true }); } catch (e) { over.focus(); }
    // it goes on by itself, as Enter would: FP_AFTER after the celebration ends (the count's chime or the circle's fanfare and
    // fireworks; reduced motion: time to read it), and not while its word is being said (a tap) or a dialog is open.
    // Meanwhile the card under it shows no Continue (autoGo); as it goes, that card's own wait is as it was.
    const ends = still ? (full ? 3000 : 2500) : (full ? 6300 : 5400) - sh, cur = current, prevGo = cur && cur.autoGo;
    autoGo(ends + FP_AFTER + 3000, cur);
    const mine = cur && cur.autoGo;
    let ready = 0;
    const talk = {};
    const wait = function () {
      if (over.kwGone) return;
      const now = Date.now();
      if (anyDialogOpen() || document.hidden || talking(talk)) ready = 0;   // (after a dialog or a word said: its second again)
      else if (!ready && now - shownAt >= ends) ready = now;
      if (ready && now - ready >= FP_AFTER) { close(); return; }
      timers.push(setTimeout(wait, 100));
    };
    timers.push(setTimeout(wait, 100));
  }
  const FP_AFTER = 1000;   // a new friend's celebration: how long it stays once it has played
  // ---- a verb made a friend opens up (its tense unlock card, right after the celebration): a gold padlock clicks open, its
  // forms of each time fold down one below the other (the first person of each tense, with its meaning), each said when
  // tapped. "Open its forms" starts its part's warm-up (tenseWarm); "Later" (Esc): the part comes in later, the usual way.
  // While the card is waiting or shown, tenseDue does not open that part unannounced (tuHold).
  let tuHold = null;   // the part offered on the card
  function tenseUpPart(v) {
    if (!has('tenses') || voiceOn() || !VERBS[v] || !byId[v] || !verbForms(v) || data.ignored[v]) return null;
    const off = data.tenseUp || {}, P = [0, 1, 2];
    const p = L.tenseUnlock(P.map(function (q) { return { open: partOpened(v, q), done: vslots(q).every(function (i) { return tenseV(v, i) >= 1; }) }; }),
      P.map(function (q) { return !!off[v + '#' + q]; }));
    return p < 0 ? null : v + '#' + p;
  }
  // its forms on the card: the first form of each tense ("ich esse", "ich habe gegessen", "ich werde essen"), with its meaning
  function tenseUpForms(v) {
    const f = verbForms(v), w = byId[v];
    return [0, 1, 2].map(function (p) {
      const i = vslots(p)[0];
      if (i === undefined || !f || !f[i]) return null;
      const it = verbItem(v, i);
      return { it: it, show: it.show, en: vEnglish(v, i, 1) || ((w.en || [])[0] || '') + ' · ' + T(VNAMES[VTENSES[p]]) };
    }).filter(Boolean);
  }
  // a form said with its row softly lit, the light staying while it is said (as sayLit)
  function tuSay(node, it) {
    hush();
    if (!data.muted) formSay(it);
    clearTimeout(node.kwLitT);
    node.classList.add('kw-lit');
    const from = Date.now();
    const off = function () {
      if (speaking() && Date.now() - from < 5000) { node.kwLitT = setTimeout(off, 100); return; }
      node.classList.remove('kw-lit');
    };
    node.kwLitT = setTimeout(off, 800);
  }
  function tenseUpCard(o) {
    const v = o.id, part = o.tense, w = byId[v], forms = tenseUpForms(v);
    if (!w || !forms.length || tenseUpPart(v) !== part) { if (tuHold === part) tuHold = null; partyOn = null; setTimeout(friendParty, 50); return; }
    (data.tenseUp || (data.tenseUp = {}))[part] = 1;
    save();
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !document.body.animate;
    const over = partyOn = el('div', 'tu' + (still ? ' still' : ''));
    over.kwO = o;
    over.setAttribute('role', 'dialog');
    const box = el('div', 'tu-box');
    box.appendChild(el('div', 'tu-kick', T('A friend shares more')));
    const head = el('div', 'tu-head'), lock = el('div', 'tu-lock'), tx = el('div', 'tu-tx');
    lock.appendChild(el('span', 'tu-ring'));
    lock.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 60 64" width="64" height="64" aria-hidden="true"><path class="tu-shackle" d="M18 30 V20 a12 12 0 0 1 24 0 V30" fill="none" stroke="#ffd43b" stroke-width="6" stroke-linecap="round"/>' +
      '<rect x="10" y="28" width="40" height="32" rx="8" fill="#ffd43b"/><circle cx="30" cy="42" r="4.5" fill="#5c4a00"/><rect x="28" y="44" width="4" height="8" rx="2" fill="#5c4a00"/></svg>');
    head.appendChild(lock);
    const title = el('div', 'tu-title'), parts = T('{v} opened up', { v: '\u0001' }).split('\u0001'), vb = el('span', 'tu-verb', vName(v));
    vb.dir = 'auto';
    title.appendChild(document.createTextNode(parts[0] || ''));
    title.appendChild(vb);
    title.appendChild(document.createTextNode(parts[1] || ''));
    over.setAttribute('aria-label', title.textContent);
    tx.appendChild(title);
    tx.appendChild(el('div', 'tu-sub', T('You know it well now. Here are its other times.')));
    head.appendChild(tx);
    box.appendChild(head);
    const list = el('div', 'tu-forms');
    forms.forEach(function (f, k) {
      const b = el('button', 'tu-form kw-tap'), spk = el('span', 'tu-spk'), t = el('span', 'tu-ft');
      b.type = 'button';
      b.style.animationDelay = (1.1 + k * 0.5) + 's';
      spk.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#ffd43b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>');
      const fb = el('b', '', f.show), fe = el('span', '', f.en);
      fb.dir = 'auto'; fe.dir = 'auto';
      t.appendChild(fb);
      t.appendChild(fe);
      b.appendChild(spk);
      b.appendChild(t);
      b.addEventListener('click', function (e) { e.stopPropagation(); tuSay(b, f.it); });
      list.appendChild(b);
    });
    box.appendChild(list);
    box.appendChild(el('p', 'tu-tap', T('Tap one to hear it.')));
    box.appendChild(el('div', 'tu-gap'));
    const go = el('button', 'tu-go', T('Open its forms')), later = el('button', 'tu-later', T('Later'));
    go.type = later.type = 'button';
    box.appendChild(go);
    box.appendChild(later);
    over.appendChild(box);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { over.addEventListener(t, function (e) { e.stopPropagation(); }); });
    const timers = [], at = performance.now();
    const close = function (open) {
      if (over.kwGone) return;
      over.kwGone = true;
      timers.forEach(clearTimeout);
      document.removeEventListener('keydown', onKey, true);
      over.classList.add('out');
      setTimeout(function () { over.remove(); }, 260);
      partyOn = null;
      if (tuHold === part) tuHold = null;
      if (open) {
        if (!speaking()) { introTone(1046.5); setTimeout(function () { introTone(1318.5); }, 90); }
        if (!anyDialogOpen() && (mode === 'feedback' || mode === 'idle' || mode === 'sorted') && !data.group) next();
      } else data.lad.tenseAt = data.lad.n;   // later: it comes in the usual way, not straight away
      save();
      renderStats();
      setTimeout(friendParty, 300);
    };
    const onKey = function (e) {
      e.stopPropagation();
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat && performance.now() - at > 600) close(true); }
      else if (e.key === 'Escape') { e.preventDefault(); close(false); }
    };
    go.addEventListener('click', function (e) { e.stopPropagation(); close(true); });
    later.addEventListener('click', function (e) { e.stopPropagation(); close(false); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(over);
    // rising soft notes: the lock lands, it clicks open, then one for each form folding down (not over a word being said)
    if (!still) [[500, 392], [900, 523.25]].concat(forms.map(function (f, k) { return [1100 + k * 500, [659.25, 783.99, 987.77][k] || 987.77]; })).forEach(function (x) {
      timers.push(setTimeout(function () { if (!over.kwGone && !speaking()) introTone(x[1]); }, x[0]));
    });
    try { go.focus({ preventScroll: true }); } catch (e) { go.focus(); }
  }
  window.kwTenseUp = function (v) {   // for tests: a verb's unlock card now (the first verb with tenses if none is named)
    v = v || Object.keys(VERBS).filter(function (id) { return byId[id] && verbForms(id); })[0];
    if (!v || !byId[v]) return null;
    L.meet(data.lad, [{ id: v }], 'test');
    const p = tenseUpPart(v);
    if (!p) return null;
    tuHold = p;
    partyQ.push({ id: v, tense: p });
    if (!partyOn) friendParty();
    return p;
  };
  window.kwTenseUpPart = function (v) { return tenseUpPart(v); };   // for tests
  // The fireworks of a new friend: five bursts over the whole screen, the first and biggest around the word
  function partyBursts(over) {
    const W = window.innerWidth, H = window.innerHeight, colors = ['#b197fc', '#ffd43b', '#69db7c', '#74c0fc', '#f783ac', '#ffffff'];
    [[0.5, 0.36, 0, 28], [0.22, 0.22, 350, 18], [0.8, 0.25, 550, 18], [0.3, 0.55, 900, 16], [0.72, 0.52, 1100, 16]].forEach(function (b, bi) {
      const cx = W * b[0], cy = H * b[1], n = b[3];
      for (let i = 0; i < n; i++) {
        const p = el('i', 'fp-spark'), a = (i / n) * Math.PI * 2 + bi, d = (bi ? 70 : 120) + (i % 4) * 18 + Math.random() * 20, c = colors[(i + bi) % colors.length];
        p.style.background = c;
        p.style.boxShadow = '0 0 10px 2px ' + c;
        over.appendChild(p);
        const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        const anim = p.animate([
          { transform: 'translate(' + cx + 'px,' + cy + 'px) scale(.3)', opacity: 1 },
          { transform: 'translate(' + (cx + dx) + 'px,' + (cy + dy) + 'px) scale(1)', opacity: 1, offset: 0.55 },
          { transform: 'translate(' + (cx + dx * 1.15) + 'px,' + (cy + dy * 1.15 + 50) + 'px) scale(.3)', opacity: 0 }
        ], { duration: 1300 + Math.random() * 300, delay: b[2], easing: 'cubic-bezier(.15,.75,.3,1)', fill: 'both' });
        anim.onfinish = function () { p.remove(); };
      }
    });
  }
  // ---- blending in (the mocks BlendRound, Blended). [rides] A word of a group (groups.js) that becomes a friend opens its
  // group's Blend-in ride (blendOffer). Its round's end (groupStep): "You blended in!" — the faces join hands (rising
  // chimes), then the course's own map zooms from the world to the group's country, which lights up and settles into its
  // new colour, pins for its words, and the map button gets a "+N".
  const blendStill = function () { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !document.body.animate; };
  function blendable(id) { return !!groupById[id] && !/^starter/.test(id) && id !== 'welcome' && !WARM.some(function (x) { return x.id === id; }); }
  function blendWords(id) { const g = groupById[id]; return g ? g.words.filter(function (w) { return byId[w] && !data.ignored[w]; }) : []; }
  // the group's country on the map: its own topic, or the topic most of its words have
  function blendTopic(id) {
    const g = groupById[id];
    if (!g) return '';
    if (g.topic) return topicGroups[g.topic] ? g.topic : '';
    const n = {};
    let best = '';
    g.words.forEach(function (w) { const t = byId[w] && byId[w].topic; if (t && topicGroups[t]) { n[t] = (n[t] || 0) + 1; if (!best || n[t] > n[best]) best = t; } });
    return best;
  }
  // a sequence of sounds at their times (ms), each waiting while a word is being said (never over it, at most 2.5 s more);
  // alive(): the card is still on
  function blendLater(ms, fn, alive) {
    const t0 = Date.now() + ms;
    const go = function () {
      if (alive && !alive()) return;
      if (speaking() && Date.now() - t0 < 2500) { setTimeout(go, 100); return; }
      fn();
    };
    setTimeout(go, ms);
  }
  // blend sounds: tones (a phone plays them as a recording made once, fxClip)
  function blendTones(name, notes, shape, peak, len) {
    if (!FX_MORE[name]) { const total = Math.max.apply(null, notes.map(function (x) { return x[1]; })) + len + 0.05; FX_MORE[name] = { uri: function () { return fxClip(notes, shape, total, Math.min(0.42, peak * 2.2)); }, dur: Math.round(total * 1000) }; }
    if (window.KW_BLEND_LOG) window.KW_BLEND_LOG.push({ snd: name, at: Date.now(), speaking: speaking(), on: !!data.sound });   // for tests
    tones(name, notes, shape, peak, len);
  }
  const MAJOR = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17];
  const blendHz = function (base, semis) { return Math.round(base * Math.pow(2, semis / 12) * 100) / 100; };

  // ---- the offer
  function blendOffer(id) {
    const g = groupOf[id], S = data.lad;
    if (!g || !blendable(g.id) || data.groupDone['words:' + g.id] || data.group || S.group || voiceOn()) return false;
    const ws = blendWords(g.id);
    if (ws.length < 3 || ws.indexOf(id) < 0) return false;
    if (ws.every(function (w) { return met(w) && isFriend(w); })) return false;   // friends with all of them already
    if (window.KW_RIDES) window.KW_RIDES.unlock('circle', g.id);   // [rides] every new friend's topic opens its line (at the destination), no spacing, no offer mid-play
    return false;
  }
  window.kwBlendGroupOf = function (id) { return groupOf[id] ? groupOf[id].id : ''; };   // for tests
  window.kwBlendWords = function (gid) { return blendWords(gid); };   // for tests
  function blendGo(gid) {   // the round: its words join the game (its matching board brings them in)
    const ws = blendWords(gid);
    ws.forEach(function (w) { data.groupIds[w] = true; });
    rebuildWords();
    data.group = { kind: 'words', id: gid, last: null, at: Date.now(), seen: {}, blend: 1 };
    data.lad.group = null;
    save();
  }
  function blendFace(id, cls) {
    const f = el('span', cls), pic = lazyPicFor(id), ic = pic ? pic.src : iconOf(id), w = byId[id];
    if (ic) { const im = el('img'); im.src = ic; im.alt = ''; f.appendChild(im); }
    else f.appendChild(el('i', 'bl-let', E.display(w)));
    return f;
  }

  // ---- the end: "You blended in!"
  function blendedNote(info, from, again) {
    const t = blendTopic(info.id), ids = info.words.slice();
    const to = t ? topicState(t).progress : 0;
    const o = { kind: 'blended', label: T('{g} circle', { g: T(info.title) }), title: T('You blended in!'), ids: [], chime: false,
      blended: { id: info.id, words: ids, topic: t, from: typeof from === 'number' && from >= 0 ? from : to, to: to, again: !!again },
      button: T('Carry on'), quiet: t && window.KW_MAP_OPEN ? T('Open the map') : '', stack: true,
      onQuiet: function () { blendMapOpen(t); return true; } };
    return o;
  }
  window.kwBlended = function (id) {   // for tests: the end card of this group now (as if its round had just ended)
    const info = groupInfo('words', id);
    if (!info || !window.KW_NOTE) return false;
    window.KW_NOTE(blendedNote(info, 0, false));
    data.group = null; data.lad.group = null;
    next();
    return true;
  };
  function blendMapOpen(t) {
    mapBadge(0);
    if (!window.KW_MAP_OPEN) return;
    window.KW_MAP_OPEN(function () { if (t && window.kwMapTap) window.kwMapTap(t); });
  }
  function mapBadge(n) {   // "+N" on the map button (0: gone); it goes when the map is opened
    const b = $('mapBtn');
    if (!b) return;
    b.querySelectorAll('.map-plus').forEach(function (x) { x.remove(); });
    if (n > 0) b.appendChild(el('b', 'map-plus', '+' + n));
  }
  if ($('mapBtn')) $('mapBtn').addEventListener('click', function () { mapBadge(0); }, true);
  // the map's own colours (map.js fill)
  const MAP_SEA = '#14283d', MAP_GREY = '#2b313b', MAP_GOLD = '#c9a74a', MAP_EDGE = '#11151b', MAP_NOW = '#4a8f5c';
  function mapFill(p) {
    if (p >= 0.999) return MAP_GOLD;
    if (p <= 0) return MAP_GREY;
    const t = 0.25 + 0.75 * p, mix = function (a, b) { return Math.round(a + (b - a) * t); };
    return 'rgb(' + mix(48, 78) + ',' + mix(62, 160) + ',' + mix(70, 92) + ')';
  }
  function mapData(done) {   // the course's map (map-<course>.js), loaded once when it is not there yet
    const all = window.KW_MAP || {};
    if (all[FL]) { done(all[FL]); return; }
    const own = document.querySelector('script[src*="map.js"]'), v = ((own && own.getAttribute('src') || '').match(/\?v=[^&#]*/) || [''])[0];
    const sc = document.createElement('script');
    sc.src = 'map-' + FL + '.js' + v;
    sc.onload = function () { done((window.KW_MAP || {})[FL] || null); };
    sc.onerror = function () { done(null); };
    document.head.appendChild(sc);
  }
  function blendedView(o) {
    const b = o.blended, wrap = el('div', 'bd'), circle = el('div', 'bd-circle'), n = b.words.length;
    circle.appendChild(el('div', 'bd-hands'));
    b.words.forEach(function (id, i) {
      const f = el('div', 'bd-f');
      f.style.setProperty('--a', Math.round(-90 + i * 360 / n) + 'deg');
      f.style.setProperty('--d', (0.5 + i * 0.15).toFixed(2) + 's');
      const s = blendFace(id, 'bd-pic');
      f.appendChild(s);
      tapSay(f, byId[id]);
      circle.appendChild(f);
    });
    circle.style.setProperty('--ring', (0.5 + n * 0.15 + 0.2).toFixed(2) + 's');
    wrap.appendChild(circle);
    wrap.appendChild(el('p', 'bd-line', T("They're part of your circles now.")));
    const alive = function () { return mode === 'note' && current && current.note === o; };
    let box = null;
    if (b.topic) {
      box = el('div', 'bd-map');
      box.setAttribute('aria-hidden', 'true');
      wrap.appendChild(box);
    }
    if (!o.played) {
      o.played = true;
      // the faces join one by one, a note higher each, the circle closes (C6); later the country lights up (a chord)
      const notes = [[523.25, 0]].concat(b.words.map(function (x, i) { return [blendHz(587.33, MAJOR[i % MAJOR.length]), 0.35 + i * 0.15]; }));
      notes.push([1046.5, 0.35 + n * 0.15 + 0.25]);
      blendLater(150, function () { blendTones('bdjoin' + n, notes, 'sine', 0.08, 0.4); }, alive);
      if (b.topic) blendLater(blendStill() ? 600 : 3900, function () { blendTones('bdlit', [[784, 0], [1046.5, 0.05], [1318.5, 0.1]], 'sine', 0.1, 0.5); }, alive);
      setTimeout(function () { mapBadge(n); }, blendStill() ? 0 : 4600);
    }
    if (box) setTimeout(function () { mapData(function (M) { if (M && box.isConnected) blendMap(box, M, b); }); }, 0);
    return wrap;
  }
  // the small map: the whole world, then the continent, then the country (1.6 s from 2.5 s); it lights up and settles
  // into its new colour (3.9 s), its words' pins pop in, its name comes (4.9 s)
  function blendMap(box, M, b) {
    const c = (M.countries || []).find(function (x) { return x.t === b.topic; });
    if (!c) { box.remove(); return; }
    // the three views: the world, its continent (its countries' extent), the country (about half the panel's height)
    const W = box.clientWidth || 300, H = box.clientHeight || 150;
    const view = function (x0, y0, x1, y1, pad) {
      const sc = Math.min(W / (x1 - x0), H / (y1 - y0)) * pad;
      return { s: sc, x: W / 2 - sc * (x0 + x1) / 2, y: H / 2 - sc * (y0 + y1) / 2 };
    };
    const same = M.countries.filter(function (x) { return x.k === c.k; });
    const ext = same.reduce(function (e, x) { return [Math.min(e[0], x.x - x.r), Math.min(e[1], x.y - x.r), Math.max(e[2], x.x + x.r), Math.max(e[3], x.y + x.r)]; }, [c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r]);
    const v0 = view(0, 0, M.w, M.h, 0.95), v1 = view(ext[0], ext[1], ext[2], ext[3], 0.9);
    const k = Math.max(v1.s * 1.15, Math.min(1.8, H * 0.5 / (2 * c.r)));
    const v2 = { s: k, x: W / 2 - k * c.x, y: H * 0.45 - k * c.y };
    const px = function (n) { return (n / k).toFixed(2); };   // so many screen pixels, in the map's units at the end
    const NS = 'http://www.w3.org/2000/svg';
    const s = function (tag, at) { const e = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(function (q) { e.setAttribute(q, at[q]); }); return e; };
    const land = function (d, fill, more) { return s('path', Object.assign({ d: d, fill: fill, stroke: MAP_EDGE, 'stroke-width': 1.4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, more || {})); };
    const svg = s('svg', { class: 'bd-world', width: M.w, height: M.h, viewBox: '0 0 ' + M.w + ' ' + M.h });
    svg.appendChild(s('path', { d: M.coast, fill: 'none', stroke: '#1b3d5f', 'stroke-width': 28, 'stroke-linejoin': 'round', opacity: 0.6 }));
    svg.appendChild(s('path', { d: M.coast, fill: 'none', stroke: '#21486e', 'stroke-width': 14, 'stroke-linejoin': 'round' }));
    svg.appendChild(s('path', { d: M.coast, fill: MAP_EDGE }));
    const st = {};
    topicsNow().forEach(function (x) { st[x.t] = x.progress; });
    M.countries.forEach(function (x) { if (x !== c) svg.appendChild(land(x.d, mapFill(st[x.t] || 0))); });
    const steps = {};
    mapSteps().forEach(function (x) { steps[x.id] = x; });
    (M.steps || []).forEach(function (x) { const q = steps[x.id]; if (q) svg.appendChild(land(x.d, q.done ? MAP_GOLD : q.current ? MAP_NOW : MAP_GREY)); });
    (M.tenses || []).concat(M.games || []).forEach(function (x) { svg.appendChild(land(x.d, MAP_GREY, { opacity: 0.8 })); });
    svg.appendChild(s('path', { d: c.d, fill: '#5cf0a0', class: 'bd-halo' }));
    const f0 = mapFill(b.from), f1 = mapFill(Math.max(b.to, 0.01));
    const target = land(c.d, f1, { class: 'bd-target', 'stroke-width': 2 });
    target.style.setProperty('--f0', f0);
    target.style.setProperty('--f1', f1);
    svg.appendChild(target);
    const n = b.words.length, pr = Math.min(c.r * 0.42, 22 / k);
    b.words.forEach(function (id, i) {   // a pin for each word, in a small ring round the middle
      const a = -Math.PI / 2 + i * 2 * Math.PI / n, rr = n > 1 ? pr : 0;
      const p = s('circle', { cx: (c.x + Math.cos(a) * rr).toFixed(1), cy: (c.y + Math.sin(a) * rr * 0.8).toFixed(1), r: px(4.5), fill: '#fff', stroke: MAP_EDGE, 'stroke-width': px(1.5), class: 'bd-pin' });
      p.style.animationDelay = (4.3 + i * 0.1).toFixed(2) + 's';
      svg.appendChild(p);
    });
    const lbl = s('text', { x: c.x, y: (c.y + pr * 0.8 + 20 / k).toFixed(1), 'text-anchor': 'middle', 'font-size': px(14), 'font-weight': 700, fill: '#fff', class: 'bd-lbl', 'paint-order': 'stroke', stroke: MAP_EDGE, 'stroke-width': px(3.5), 'stroke-linejoin': 'round' });
    lbl.textContent = topicName(b.topic);
    svg.appendChild(lbl);
    box.appendChild(svg);
    box.appendChild(el('div', 'bd-cap', T('{t} lit up on your map', { t: topicName(b.topic) })));
    const tf = function (v) { return 'translate(' + v.x.toFixed(1) + 'px,' + v.y.toFixed(1) + 'px) scale(' + v.s.toFixed(4) + ')'; };
    svg.style.transform = tf(v2);   // where it ends (also the still version)
    if (!blendStill() && svg.animate) svg.animate([{ transform: tf(v0) }, { transform: tf(v1), offset: 0.45 }, { transform: tf(v2) }], { duration: 1600, delay: 2500, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'backwards' });
    if (window.KW_BLEND_LOG) window.KW_BLEND_LOG.push({ map: b.topic, v0: v0, v1: v1, v2: v2, from: f0, to: f1 });   // for tests
  }
  function topicName(t) { const f = String(t).replace(/ and /g, ' & '), m = /^A2 · (.*)$/.exec(f); return m ? T(m[1]) + ' (A2)' : T(f); }   // as the map names it (map.js full)
  function topicsNow() { return Object.keys(topicGroups).map(topicState); }
  function noteGo() {   // the main button, Enter
    const o = mode === 'note' && current && current.note;
    if (!o || o.gone) return;
    o.gone = true;
    if (o.wait) { autoGo(3500); o.wait(function () { if (current && current.note === o) next(); }); return; }   // (its spin, then on)
    if (o.onGo) o.onGo();
    next();
  }
  function noteAgain() {   // Practice again (a group's end card): the same group once more, its first card next
    const o = mode === 'note' && current && current.note;
    if (!o || o.gone || !o.onAgain) return;
    o.gone = true;
    o.onAgain();
    next();
  }
  // The quiet button, Esc (Esc without one goes on). A group's end card without the map: Esc does nothing. Esc means
  // "leave", never "the whole group again" (a slip would start a long run), and Enter already plays on.
  function noteQuiet() {
    const o = mode === 'note' && current && current.note;
    if (!o || o.gone) return;
    if (!o.quiet) { if (!o.again) noteGo(); return; }
    const r = o.onQuiet ? o.onQuiet() : null;
    if (r === true) return;   // it stays (the map opened over it)
    o.gone = true;
    if (r) showNoteCard(r); else next();
  }
  window.kwNote = function () { return mode === 'note' && current ? current.note : null; };   // for tests
  window.kwNoteEl = function () {   // for tests: the note card as the old screens were read (h2: its title, button: its main button), one per note
    const o = window.kwNote();
    if (!o || o.gone) return null;
    return o.testEl || (o.testEl = { querySelector: function (q) { return q === 'h2' ? $('prompt') : $('groupCard').querySelector(q === 'button' ? '.gc-go' : q); } });
  };
  // [shop] Market Pier between beats: a card (what it is, Open the stall / Not now), then the game; its end goes back to the cards.
  // Never by voice, in the beginner's steps or with a preview open, and only when the course has a stall to stock.
  function shopOk() { return !!(window.KW_GAMES && window.KW_GAMES.shop) && !preview && !voiceOn() && !!shopStock(8); }
  function showShopCard() {
    showNoteCard({ label: T('Delivery · a game'), title: '🛍️ ' + T('Market Pier'),
      sub: T('Customers ask for your words: tap each thing as many times as they want, then hand it over.'),
      button: T('Open the stall'), quiet: T('Not now'),
      wait: function (done) { ladAnswer('played'); save(); if (!openGame('shop', { bonus: true })) done(); } });
  }
  window.kwShopCard = function () { ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); slideCard(); setCard(''); $('feedback').hidden = true; showShopCard(); return true; };   // for tests
  function swipeStraight() {
    mode = 'bonus';
    current = { bonus: true };
    introData().swipe++;
    ladAnswer('played');
    save();
    openGame('lazy', { bonus: true, swipes: swipeN() });
  }
  function bonusGo() {
    if (current && current.pier) { pierGo(); return; }   // the Market Pier card (showPierCard) is a bonus card too
    if (mode !== 'bonus' || $('groupCard').hidden) return;
    if (current && current.mintro) { const go = current.mintro; current.mintro = null; $('groupCard').hidden = true; go(); return; }   // the matching board's intro: the board
    ladAnswer('played');
    save();
    openGame('lazy', { bonus: true, swipes: swipeN() });
  }
  // ---- Market Pier's card between beats (ladder.js pierRound): a short round of a few customers, skippable. A card of the
  // bonus kind (mode 'bonus': Enter opens the stall, Esc, "Not now" and the wide button skip), its stall stocked when the
  // ladder asked (pierNext). The first two times in full (what it is, a little stall that plays an order through, three
  // steps one by one with soft rising notes); then short: the slogan, the little stall and the button.
  const PIER_CUSTOMERS = 6, PIER_FULL = 2;
  const PIER_CSS = `
.card.is-group.is-pier{border-color:#20c997;border-left-color:#20c997}
.card.is-group.is-pier .label{color:#20c997;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.card.is-pier .prompt{font-size:30px;font-weight:800;line-height:1.1;letter-spacing:-.01em;margin-top:8px}
.card.is-pier .prompt em{font-style:normal;background:linear-gradient(90deg,#20c997,#ffd43b);-webkit-background-clip:text;background-clip:text;color:transparent}
.card.is-pier .sub{color:var(--muted)}
.card.is-pier .group-card{gap:0;margin-top:0}
body.phone .card.is-pier .big-go{display:none}
.pi-rise{animation:piRise .5s cubic-bezier(.2,.8,.2,1) both}
.pi-stall{position:relative;flex:none;width:250px;height:230px;margin:12px auto 0;border-radius:16px;background:linear-gradient(#1c2333,#1a1d24);border:1px solid #30343a;overflow:hidden;color:#062b20}
.pi-awn{position:absolute;left:0;right:0;top:0;height:22px;background:repeating-linear-gradient(90deg,#20c997 0 22px,#e9ecef 22px 44px);opacity:.85;border-radius:0 0 10px 10px}
.pi-cust{position:absolute;left:150px;top:40px;width:70px;height:100px;animation:piHop 4.8s ease-in-out infinite}
.pi-bub{position:absolute;right:104px;top:34px;max-width:160px;overflow:hidden;text-overflow:ellipsis;padding:4px 10px;border-radius:12px 12px 2px 12px;background:#e9ecef;color:#1e2125;font-size:14px;font-weight:700;white-space:nowrap;transform-origin:100% 100%;animation:piBub 4.8s ease-in-out infinite}
.pi-ma{animation:piMA 4.8s steps(1) infinite}.pi-mb{opacity:0;animation:piMB 4.8s steps(1) infinite}
.pi-counter{position:absolute;left:0;right:0;bottom:0;height:78px;background:#2a2f3a;border-top:3px solid #3a4150}
.pi-tile{position:absolute;bottom:14px;width:50px;height:50px;box-sizing:border-box;border-radius:12px;background:#f1f3f5;border:2px solid #30343a;overflow:visible}
.pi-tile img{position:absolute;inset:4px;width:38px;height:38px;border-radius:8px;object-fit:cover}
.pi-t0{left:16px;animation:piPress 4.8s infinite}.pi-t1{left:72px}.pi-t2{left:128px}
.pi-badge{position:absolute;right:-7px;top:-8px;width:22px;height:22px;border-radius:50%;background:#20c997;color:#062b20;font-size:13px;font-weight:800;line-height:22px;text-align:center;opacity:0}
.pi-b1{animation:piB1 4.8s infinite}.pi-b2{animation:piB2 4.8s infinite}.pi-b3{animation:piB3 4.8s infinite}
.pi-give{position:absolute;right:10px;bottom:26px;padding:6px 10px;border-radius:10px;background:#20c997;color:#062b20;font-weight:800;font-size:14px;animation:piGive 4.8s infinite}
.pi-fly{position:absolute;left:28px;bottom:30px;width:26px;height:26px;border-radius:6px;object-fit:cover;opacity:0;animation:piFly 4.8s cubic-bezier(.45,0,.3,1) infinite}
.pi-coin{position:absolute;left:176px;top:70px;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd34d 45%,#c98a10);opacity:0;animation:piCoin 4.8s ease-out infinite}
.pi-steps{display:flex;flex-direction:column;gap:7px;margin-top:14px}
.pi-step{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:12px;background:color-mix(in srgb,var(--ink) 4%,var(--card));border:1px solid var(--line);font-size:15px;line-height:1.35;opacity:0}
.pi-step.on{animation:piStep .55s cubic-bezier(.2,1.3,.4,1) both}
.pi-step .pi-n{flex:none;width:22px;height:22px;border-radius:50%;background:#20c997;color:#062b20;font-size:12px;font-weight:800;line-height:22px;text-align:center}
.pi-step.on .pi-n{animation:piN .4s cubic-bezier(.3,1.8,.5,1) both}
.pi-step b{font-weight:650}.pi-step span span{display:block;font-size:13px;color:var(--muted)}
.pi-fill{flex:1 1 auto;min-height:10px}
.card.is-pier .gc-go.pi-go{flex:none;margin-top:0;height:52px;padding:0 12px;background:#20c997;color:#062b20;font-weight:800;font-size:19px;box-shadow:0 2px 0 #12866a}
.pi-not{flex:none;height:38px;margin-top:4px;border:0;background:none;color:var(--muted);font:inherit;font-size:14px;cursor:pointer;text-decoration:underline}
@keyframes piRise{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}
@keyframes piStep{0%{transform:translateX(-24px);opacity:0}60%{transform:translateX(3px);opacity:1}100%{transform:none;opacity:1}}
@keyframes piN{0%{transform:scale(0)}100%{transform:none}}
@keyframes piBub{0%,4%{transform:scale(0);opacity:0}10%,62%{transform:none;opacity:1}68%,100%{transform:scale(.6);opacity:0}}
@keyframes piPress{0%,15%,19%,26%,30%,36%,40%,100%{transform:none}17%,28%,38%{transform:scale(.88)}}
@keyframes piB1{0%,16%{opacity:0;transform:scale(.4)}18%,27%{opacity:1;transform:none}28%,100%{opacity:0}}
@keyframes piB2{0%,27%{opacity:0;transform:scale(.4)}29%,37%{opacity:1;transform:none}38%,100%{opacity:0}}
@keyframes piB3{0%,37%{opacity:0;transform:scale(.4)}39%,50%{opacity:1;transform:none}52%,100%{opacity:0}}
@keyframes piGive{0%,48%,54%,100%{transform:none}51%{transform:scale(.9)}}
@keyframes piFly{0%,51%{opacity:0;transform:none}53%{opacity:1}64%{opacity:1;transform:translate(130px,-120px) scale(.7)}68%,100%{opacity:0;transform:translate(140px,-110px) scale(.5)}}
@keyframes piHop{0%,64%,78%,100%{transform:none}69%{transform:translateY(-8px)}73%{transform:translateY(1px)}}
@keyframes piMA{0%{opacity:1}64%{opacity:0}92%{opacity:1}}
@keyframes piMB{0%{opacity:0}64%{opacity:1}92%{opacity:0}}
@keyframes piCoin{0%,66%{opacity:0;transform:none}70%{opacity:1}86%,100%{opacity:0;transform:translate(-40px,-60px)}}
@media (max-height:760px){.pi-stall{zoom:.8}.card.is-pier .prompt{font-size:26px}}
@media (max-height:640px){.pi-stall{zoom:.5;margin-top:6px}.card.is-pier .sub{display:none}.pi-steps{margin-top:8px;gap:4px}.pi-step{gap:9px;padding:4px 9px;font-size:13px;line-height:1.25}.pi-step span span{font-size:11.5px}.card.is-pier .prompt{font-size:22px;margin-top:4px}.card.is-pier .gc-go.pi-go{height:44px;font-size:17px}.pi-not{height:30px;margin-top:2px}}
@media (prefers-reduced-motion:reduce){.pi-rise,.pi-step,.pi-step .pi-n,.pi-cust,.pi-bub,.pi-tile,.pi-badge,.pi-give,.pi-fly,.pi-coin,.pi-ma,.pi-mb{animation:none!important}.pi-step,.pi-bub,.pi-ma{opacity:1}.pi-b3{opacity:1}.pi-mb,.pi-fly,.pi-coin{display:none}}
`;
  function showPierCard() {
    if (!document.getElementById('pierCss')) { const st = el('style'); st.id = 'pierCss'; st.textContent = PIER_CSS; document.head.appendChild(st); }
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const full = (data.pierSeen || 0) < PIER_FULL, cur = current = { bonus: true, pier: true };
    data.pierSeen = (data.pierSeen || 0) + 1;
    mode = 'bonus';
    bonusAt = performance.now();
    flag('de');
    setCard('is-group is-bonus is-pier');
    $('label').textContent = T('Market Pier · your own little shop');
    const pr = $('prompt');
    pr.textContent = '';
    pr.appendChild(document.createTextNode(T('Hear the order.')));
    pr.appendChild(el('br'));
    pr.appendChild(el('em', '', T('Hand it over.')));
    if (!still && pr.animate) pr.animate([{ transform: 'translateY(14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 500, delay: 100, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    setSub(full ? T('Customers ask for your words out loud. Understanding them is the whole trick.') : '');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    document.body.classList.add('sorting');   // nothing to type: the phone's keys make room for the card (next() brings them back)
    const box = $('groupCard');
    box.textContent = '';
    // the little stall: one of the stall's own words asked for with the course's own number word (3, else 2, else just it)
    const ws = (pierNext && pierNext.words || []).filter(function (w) { return w.pic; }), w = ws[0];
    const nums = numberWords(), n = nums[3] ? 3 : nums[2] ? 2 : 1, ask = w ? (n > 1 ? nums[n].text + ' · ' : '') + w.text : '';
    if (w) {
      const stall = el('div', 'pi-stall pi-rise');
      stall.style.animationDelay = '.4s';
      stall.dir = 'ltr';   // (the little scene reads the same way in a right-to-left page)
      stall.setAttribute('role', 'img');
      stall.setAttribute('aria-label', T('A customer asks for something, it is tapped and handed over'));
      let h = '<div class="pi-awn"></div><div class="pi-bub" dir="auto"></div>';
      h += '<svg class="pi-cust" viewBox="0 0 70 100" aria-hidden="true"><rect x="14" y="52" width="42" height="48" rx="14" fill="#748ffc"/><circle cx="35" cy="32" r="20" fill="#e8b894"/>' +
        '<path d="M15 28 Q16 10 35 10 Q54 10 55 28 Q48 18 35 19 Q22 18 15 28Z" fill="#7a4b2a"/><circle cx="28" cy="32" r="2.2" fill="#2b2522"/><circle cx="42" cy="32" r="2.2" fill="#2b2522"/>' +
        '<path class="pi-ma" d="M30 41 h10" stroke="#8a4b3a" stroke-width="2" stroke-linecap="round"/><path class="pi-mb" d="M28 39 Q35 46 42 39" stroke="#8a4b3a" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
      h += '<span class="pi-coin"></span><div class="pi-counter"></div>';
      [0, 1, 2].forEach(function (k) {
        const x = ws[k] || w;
        let b = '';
        if (k === 0) for (let j = 1; j <= n; j++) b += '<span class="pi-badge pi-b' + (j === n ? 3 : j) + '">' + j + '</span>';
        h += '<div class="pi-tile pi-t' + k + '"><img src="' + escAttr(x.pic) + '" alt="">' + b + '</div>';
      });
      for (let j = 0; j < n; j++) h += '<img class="pi-fly" src="' + escAttr(w.pic) + '" alt="" style="animation-delay:' + (j * .06) + 's">';
      h += '<div class="pi-give"></div>';
      stall.innerHTML = h;
      stall.querySelector('.pi-bub').textContent = ask;
      stall.querySelector('.pi-give').textContent = T('Give');
      box.appendChild(stall);
    }
    if (full) {   // the three steps, one by one, each with a soft note a little higher
      const steps = el('div', 'pi-steps');
      const ex = ask ? T('A number and a thing, in {L}: "{ex}"', { ex: ask }).replace('{L}', T((window.KW_COURSE || {}).name || 'German')) : T('Then press Give');
      [[T('Listen to the order'), ex], [T('Tap the picture that many times'), T('Then press Give')], [T('Make them happy'), T('Right: they smile and pay. Wrong: they ask again')]].forEach(function (x, k) {
        const s = el('div', 'pi-step'), t = el('span');
        s.appendChild(el('span', 'pi-n', String(k + 1)));
        t.appendChild(el('b', '', x[0]));
        t.appendChild(el('span', '', x[1]));
        t.dir = 'auto';
        s.appendChild(t);
        steps.appendChild(s);
        const show = function () { if (current !== cur || mode !== 'bonus') return; s.classList.add('on'); pierNote([523.25, 659.25, 783.99][k]); };
        if (still) s.classList.add('on'); else setTimeout(show, 1300 + k * 1100);
      });
      box.appendChild(steps);
    }
    box.appendChild(el('div', 'pi-fill'));
    const go = el('button', 'gc-go pi-go pi-rise', T('Open the stall · {n} customers', { n: PIER_CUSTOMERS }));
    go.type = 'button';
    go.style.animationDelay = full ? '4.4s' : '.6s';
    go.addEventListener('click', function (e) { e.stopPropagation(); pierGo(); });
    const not = el('button', 'pi-not pi-rise', T('Not now'));
    not.type = 'button';
    not.style.animationDelay = full ? '4.5s' : '.7s';
    not.addEventListener('click', function (e) { e.stopPropagation(); if (current === cur && mode === 'bonus') next(); });
    box.appendChild(go);
    box.appendChild(not);
    box.hidden = false;
    goLabel('skip');
    save();
  }
  function escAttr(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // a step of the pier's card: a soft sine note and its octave, quiet
  function pierNote(hz) {
    if (!data.sound || document.hidden || window.KW_QUIET) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const t = audio.currentTime;
      [[hz, 0, .35], [hz * 2, .04, .25]].forEach(function (x) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = 'sine'; o.frequency.value = x[0];
        g.gain.setValueAtTime(0, t + x[1]); g.gain.linearRampToValueAtTime(.09, t + x[1] + .01); g.gain.exponentialRampToValueAtTime(.001, t + x[1] + x[2]);
        o.connect(g); g.connect(window.KW_SND.out(audio)); o.start(t + x[1]); o.stop(t + x[1] + x[2] + .05);
      });
    } catch (e) { /* no sound */ }
  }
  window.kwPierCard = function () { pierCan(); if (!pierNext) return false; slideCard(); setCard(''); $('feedback').hidden = true; ladCard = { type: 'pier', why: 'beat' }; showPierCard(); return true; };   // for tests: the pier's card now
  function pierGo() {
    if (mode !== 'bonus' || !current || !current.pier || $('groupCard').hidden) return;
    ladAnswer('played');
    save();
    const st = pierNext;
    pierNext = null;
    openGame('shop', { bonus: true, customers: PIER_CUSTOMERS, stock: st });
  }
  window.kwLazy = function () { return data.lazy; };   // for tests
  window.kwLazyList = function () { return L.lagoonRound(data.lad, course(), Math.random).map(function (c) { return c.id; }); };   // for tests: a lagoon round now

  // ---- sorting a verb's forms: tap a form, then where it belongs (or drag it there; keys 1-6 on a computer)
  const sortSkipped = {}, sortRepeated = {};   // this sitting: a step skipped (or failed twice) goes on to writing; a step already repeated once
  function vsortOf(key) {   // key: "verb#part"
    let st = data.vsort[key];
    if (!st || typeof st !== 'object' || !st.done) {
      st = data.vsort[key] = { done: {} };
      const vp = vsplit(key), old = data.vsort[vp.v];
      if (vp.p === 0 && old && old.stage >= 2) st.done.people = true;   // the old sort and match of the present: done
    }
    return st;
  }
  // ---- a drag board holds still while it is played: sizes are taken once, when it is made.
  // A tile that leaves the tiles leaves an empty slot of its size; a line keeps the room of its whole answer from the start;
  // the line under the word keeps the height of the longest thing it will say on this board.
  function tileOut(t) {
    const p = t.parentNode;
    if (!p || !p.classList.contains('vs-tiles')) return;
    const r = t.getBoundingClientRect(), slot = el('span', 'vs-slot');
    slot.style.width = r.width + 'px';
    slot.style.height = r.height + 'px';
    t.kwSlot = slot;
    p.replaceChild(slot, t);
  }
  // Tiles glide to their new places (FLIP): glideFrom() takes where the board's tiles are before a change; the function it
  // gives, called after it, lets each tile that moved glide from there (a soft 0.3 s, transform only). `from`: where the moved
  // tile really starts (the dragged copy under the finger).
  let glideAt = 0;
  function glideFrom(box, moved, from, now) {   // now: measured at once (a board whose next stage may follow at once)
    if (!box || !document.body.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return function () {};
    const nodes = Array.prototype.slice.call(box.querySelectorAll('.vs-tile'));
    const quick = performance.now() - glideAt < 320;   // tapped again while the last one is still moving: everything moves faster
    glideAt = performance.now();
    if (quick) nodes.forEach(function (n) { if (n.kwGlide && n.kwGlide.playState === 'running') n.kwGlide.finish(); });   // its own glide only (not a nod or a shake)
    const first = nodes.map(function (n) { return n === moved && from ? from : n.getBoundingClientRect(); });
    const card = $('card'), c0 = card.getBoundingClientRect();
    // where they land is measured in the next frame, before it is drawn: the frame's own layout, not an extra one forced in the tap
    let asked = false;
    return function () {
      if (asked) return;
      asked = true;
      let ran = false;
      const run = function () { if (!ran) { ran = true; glideRun(nodes, first, moved, quick, card, c0); } };
      if (now) { run(); return; }
      requestAnimationFrame(run);
      setTimeout(run, 50);   // no frame comes (a page out of sight): it starts anyway
    };
  }
  function glideRun(nodes, first, moved, quick, card, c0) {
    const last = nodes.map(function (n) { return n.isConnected && n.getBoundingClientRect(); });   // all measured first: one layout
    // places on the card, not on the screen: the card itself moving meanwhile (still sliding in) is no move of the tiles
    const c1 = card.getBoundingClientRect(), ox = c1.left - c0.left, oy = c1.top - c0.top;
    nodes.forEach(function (n, k) {
      const a = first[k], b = last[k];
      if (!b || !b.width || !b.height || !a.width) return;
      const dx = a.left + ox + a.width / 2 - b.left - b.width / 2, dy = a.top + oy + a.height / 2 - b.top - b.height / 2;
      const sx = Math.max(0.3, Math.min(3, a.width / b.width)), sy = Math.max(0.3, Math.min(3, a.height / b.height));   // it starts the size it was
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.03 && Math.abs(sy - 1) < 0.03) return;
      const main = n === moved, bin = n.closest('.vs-bin');
      if (window.kwGlideLog) window.kwGlideLog.push(n.textContent + ' ' + Math.round(dx) + ',' + Math.round(dy) + ' x' + sx.toFixed(2) + '/' + sy.toFixed(2));   // for tests
      if (n.kwGlide && n.kwGlide.playState === 'running') n.kwGlide.cancel();   // a glide of a tap before: this one goes on from where that one was
      if (main) { n.style.position = 'relative'; n.style.zIndex = '5'; }   // over the tiles it passes
      if (bin) bin.style.overflow = 'visible';   // not cut off by its box on the way in
      const an = n.animate([{ transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + sx + ', ' + sy + ')' }, { transform: 'none' }],
        { duration: quick ? 150 : main ? 300 : 260, easing: 'cubic-bezier(.25, .8, .3, 1)' });
      n.kwGlide = an;
      an.onfinish = an.oncancel = function () { if (n.kwGlide !== an) return; if (main) { n.style.position = ''; n.style.zIndex = ''; } if (bin) bin.style.overflow = ''; };   // a newer glide of it keeps its styles
    });
  }
  // Keys on a board (a computer): Tab rings the next tile, Shift+Tab the one before (round and round); Enter tries the
  // ringed tile as a tap would. No tile ringed: Enter does what it always did. A finished ordering card: Tab goes through
  // the sentence's words, each with its meaning, and Enter goes on.
  let kfTile = null;
  function kfTiles() {
    const pc = mode === 'pic' && current && current.pic;
    if (pc && !pc.done) return pc.chips.filter(function (c) { return !c.found && c.node; }).map(function (c) { return c.node; });   // a picture's words: Tab rings one, Enter picks it
    const box = $('verbSort'), s = current && current.sort;
    if (box.hidden) return [];
    if (mode === 'sorted' && s && s.order && s.checked) return s.placed.map(function (x) { return x.node; });
    if (s && s.order && !s.checked && s.en && s.en.choice) return Array.prototype.filter.call(s.en.tiles.querySelectorAll('.en-opt'), function (t) { return !t.disabled; });   // which is its English: Tab rings a choice, Enter picks it
    if (!((mode === 'sort' && s) || (mode === 'tiles' && current && (current.ss || current.lt)))) return [];
    return Array.prototype.filter.call(box.querySelectorAll('.vs-tiles .vs-tile'), function (t) { return !t.disabled; });
  }
  function kfRing(t) {
    if (kfTile && kfTile !== t) kfTile.classList.remove('kf');
    kfTile = t || null;
    if (!t) return;
    t.classList.add('kf');
    const s = current && current.sort;
    if (s && s.order && s.checked) ordTip(s.placed.find(function (x) { return x.node === t; }));
  }
  // the ringed tile went to its place: the ring goes on to the next tile after the place it left (or the first one left)
  function kfSync() {
    if (!kfTile) return;
    const list = kfTiles();
    if (list.indexOf(kfTile) >= 0) return;
    const slot = kfTile.kwSlot;
    if (slot && slot.parentNode) for (let n = slot.nextElementSibling; n; n = n.nextElementSibling) if (list.indexOf(n) >= 0) return kfRing(n);
    kfRing(list[0] || null);
  }
  function kfKey(e) {
    if ((e.key !== 'Tab' && e.key !== 'Enter') || e.ctrlKey || e.altKey || e.metaKey || anyDialogOpen()) return false;
    const list = kfTiles();
    if (!list.length) return false;
    if (e.key === 'Tab') {
      e.preventDefault();   // the focus stays on the board
      const k = list.indexOf(kfTile), n = list.length;
      kfRing(list[k < 0 ? (e.shiftKey ? n - 1 : 0) : (k + (e.shiftKey ? n - 1 : 1)) % n]);
      kfHintDone();
      return true;
    }
    if (mode === 'sorted' || list.indexOf(kfTile) < 0) return false;   // done, or nothing ringed: Enter as always
    e.preventDefault();
    if (!e.repeat) { if (kfTile.kwTry) kfTile.kwTry(); else kfTile.click(); kfSync(); }
    return true;
  }
  // "Tab · Enter", once, on a computer: on the first board that can be played with them
  function kfHint(box) {
    if (COARSE || data.kfHint) return;
    data.kfHint = true;
    save();
    const h = el('div', 'kf-hint', T('Tab · Enter'));
    h.title = T('Tab: the next word · Enter: put it in');
    box.appendChild(h);
  }
  function kfHintDone() { const h = document.querySelector('#verbSort .kf-hint'); if (h) h.classList.add('gone'); }
  // A finished ordering card: a word tapped (or ringed) shows its meaning in a small bubble under it
  let ordAll = null;
  const ORD_ART = { der: 'the', die: 'the', das: 'the', den: 'the', dem: 'the', des: 'the', ein: 'a', eine: 'a', einen: 'a', einem: 'a', einer: 'a', eines: 'a' };
  function ordMeaning(s, it) {
    if (!it) return null;
    if (it.mean !== undefined) return it.mean;
    if (!ordAll || ordAll.src !== WORDS) {   // every word, then every verb's present forms (ist → sein)
      ordAll = { src: WORDS, map: {} };
      WORDS.forEach(function (w) { const k = lo(w.de); if (!(k in ordAll.map)) ordAll.map[k] = w.id; });
      Object.keys(VERBS).forEach(function (id) {
        const f = byId[id] && verbForms(id);
        if (f) f.slice(0, 6).forEach(function (x) { const k = lo(String(x).split(' ')[0]); if (!(k in ordAll.map)) ordAll.map[k] = id; });
      });
    }
    if (FL === 'de' && ORD_ART[lo(it.text)]) return (it.mean = { en: ORD_ART[lo(it.text)], base: '' });   // der, eine: no word of their own in the game
    const ids = (current.sent && current.sent.ids) || [];
    const cands = ids.filter(function (id) { return byId[id]; }).map(function (id) { return { id: id, de: byId[id].de, forms: verbForms(id) || [] }; });
    let id = E.tokenWord(it.text, cands, ordAll.map, lo);
    if (!id && FL === 'de') {   // an ending on a word of the game: diesem → dieser, tolle → toll, schönen → schön
      const t = lo(it.text).replace(/[.,!?;:]+$/, ''), stem = t.replace(/(em|en|er|es|e|n|s)$/, '');
      if (stem.length >= 3) ['er', '', 'e', 'en'].some(function (x) { const k = stem + x; if (k !== t && Object.prototype.hasOwnProperty.call(ordAll.map, k)) { id = ordAll.map[k]; return true; } return false; });
    }
    // [he-sent] a Hebrew word with a letter or two in front (ה ו ב ל מ ש כ): הילד → ילד, ובבית → בית
    for (let k = 1; !id && FL === 'he' && k <= 2 && /^[הובלמשכ]$/.test(it.text.charAt(k - 1)) && it.text.length - k >= 2; k++) id = E.tokenWord(it.text.slice(k), cands, ordAll.map, lo);
    const w = id && byId[id];
    if (!w || !w.en || !w.en.length) return (it.mean = null);
    const m = w.en.map(function (x) { return String(x).replace(/\s*\([^)]*\)/g, '').trim(); }).filter(Boolean);
    const base = lo(w.de) !== lo(it.text) ? E.display(w) : '';   // a form of it: its base too (höre: hören)
    return (it.mean = m.length ? { en: m.length > 1 && (m[0] + ', ' + m[1]).length <= 22 ? m[0] + ', ' + m[1] : m[0], base: base } : null);
  }
  function ordTip(it) {
    const s = current && current.sort;
    if (!s || !s.order || !s.checked) return;
    const line = s.places[0].node;
    let tip = line.querySelector('.ord-tip');
    s.placed.forEach(function (x) { x.node.classList.toggle('tipped', x === it); });
    const m = ordMeaning(s, it);
    if (!m) { if (tip) tip.remove(); return; }
    if (!tip) { tip = el('div', 'ord-tip'); line.appendChild(tip); }
    tip.textContent = '';
    if (m.base) tip.appendChild(el('span', 'ord-tip-base', m.base));
    tip.appendChild(el('span', 'ord-tip-en', m.en));
    // over its word (positions in the line, not on screen: a word still gliding has its place already), inside the line:
    // under the line come the English and the verdict, which it would cover
    const t = it.node, W = line.clientWidth, w = Math.min(tip.offsetWidth, W);
    let x = t.offsetLeft + t.offsetWidth / 2 - w / 2;
    x = Math.max(0, Math.min(W - w, x));
    tip.style.left = x + 'px';
    tip.classList.add('up');
    tip.style.top = (t.offsetTop - tip.offsetHeight - 6) + 'px';
    tip.style.setProperty('--ar', (t.offsetLeft + t.offsetWidth / 2 - x) + 'px');   // its little arrow points at the word
  }
  function lineHold(line, words) {
    const tmp = words.map(function (w) { const b = el('button', 'vs-tile', w); b.type = 'button'; line.appendChild(b); return b; });
    const h = line.getBoundingClientRect().height;
    tmp.forEach(function (b) { b.remove(); });
    if (!h) return;
    line.style.boxSizing = 'border-box';
    line.style.height = Math.ceil(h) + 'px';
  }
  function subHold(texts) {
    const sub = $('sub'), html = sub.innerHTML, cls = sub.className;
    let h = sub.getBoundingClientRect().height;
    sub.className = 'sub gold';
    texts.forEach(function (t) { sub.textContent = T(t, { n: 9 }); h = Math.max(h, sub.getBoundingClientRect().height); });
    sub.innerHTML = html;
    sub.className = cls;
    if (h) sub.style.minHeight = Math.ceil(h) + 'px';
    sub.className = 'sub gold';   // its top margin too, when it is larger
    const mt = Math.max(parseFloat(getComputedStyle(sub).marginTop) || 0, 0);
    sub.className = cls;
    if (mt > (parseFloat(getComputedStyle(sub).marginTop) || 0)) sub.style.marginTop = mt + 'px';
  }
  // kind 'when' (Time Traveller's board, `only`: its forms): Now · jetzt, Before · gestern, Later · morgen, as its cards say
  function showSort(key, kind, only) {
    const vp = vsplit(key), id = vp.v, forms = verbForms(id), w = byId[id];
    const round = kind.indexOf('.') >= 0 ? +kind.split('.')[1] : -1, whole = kind, tw = kind === 'when';
    kind = kind.split('.')[0];
    const inRound = function (i) { return tw ? only.indexOf(i) >= 0 : round < 0 || vhalf(i) === round; };
    mode = 'sort';
    setCard('is-sort');
    $('groupCard').hidden = true;   // one stage at a time: the tense chooser that opened this board goes (its round may start right here)
    $('artPick').hidden = true;
    flag('de');
    $('label').textContent = tw ? '⏳ ' + T('Time Traveller') + ' · ' + T('when is it?') : T(VNAMES[VTENSES[vp.p]]) + ' · ' + T(kind === 'people' ? 'who says it?' : 'which tense?') + (round >= 0 && !(ladCard && ladCard.time) ? ' · ' + T('{a} of {b}', { a: round + 1, b: 2 }) : '');
    $('prompt').textContent = w ? E.display(w) : id;
    setSub(w ? meanings(w) : '');
    $('sub').className = 'sub gold';
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('verbSort'), tiles = el('div', 'vs-tiles'), bins = el('div', 'vs-bins' + (kind === 'people' ? ' people' : '') + (kind === 'tense2' ? ' two' : ''));
    box.textContent = '';
    box.appendChild(tiles);
    box.appendChild(bins);
    let items = [], places = [];
    if (kind !== 'people') {   // by tense: present and past, or all three; a form of two tenses is one tile that fits both
      const tenses = VTENSES.slice(0, kind === 'tense3' || tw ? 3 : 2), seen = {}, twins = E.tenseTwins(FL, id, forms);
      forms.forEach(function (f, i) {
        if (!inRound(i)) return;
        [VSLOTS[i][2], twins[i]].forEach(function (t) {
          if (!t || tenses.indexOf(VSLOTS[i][2]) < 0 || tenses.indexOf(t) < 0) return;
          if (!seen[f]) { items.push(seen[f] = { text: f, ok: [t], i: i }); return; }
          if (seen[f].ok.indexOf(t) < 0) seen[f].ok.push(t);
        });
      });
      places = tenses.map(function (t) { return tw ? { key: t, name: (TT_MARK[t] || '') + ' ' + (ENV ? T(VNAMES[t]) : T(TT_WHEN[t])), en: TT_WORDS[t] || '', many: true } : { key: t, name: T(VNAMES[t]), many: true }; });
    } else {
      vslots(vp.p).forEach(function (i) { if (!inRound(i)) return; items.push({ text: forms[i], ok: [], i: i }); places.push({ key: forms[i], name: vWho(id, i), en: T(VSLOTS[i][3] || PRON_EN[VSLOTS[i][0]] || ''), many: false, i: i }); });
    }
    items = items.map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    current = { sort: { id: key, kind: whole, miss: 0, left: items.length, pick: null }, word: w || null };
    places.forEach(function (pl, k) {
      const b = el('div', 'vs-bin');
      b.appendChild(el('span', 'vs-name', (COARSE ? '' : (k + 1) + ' · ') + pl.name));
      if (pl.en) b.appendChild(el('span', 'vs-en' + (tw ? ' vs-tw' : ''), pl.en));
      b.appendChild(el('div', 'vs-in'));
      b.dataset.k = k;
      pl.node = b;
      b.addEventListener('click', function (e) { e.stopPropagation(); if (current.sort.pick) sortPlace(current.sort.pick, pl); });
      bins.appendChild(b);
    });
    if (places.length === 4) bins.classList.add('four');
    current.sort.places = places;
    current.sort.items = items;
    items.forEach(function (it) {
      const t = el('button', 'vs-tile', it.text);
      t.type = 'button';
      t.dir = 'auto';
      it.node = t;
      sortDrag(t, it);
      tiles.appendChild(t);
    });
    box.hidden = false;
    document.body.classList.add('sorting');   // nothing to type: the keyboard steps back
    goLabel('skip');
    subHold(['All in place!', 'Done, with one slip.', '{n} slips · again soon.', '{n} slips · back next time.']);   // one short line each: the board keeps its room
  }
  function sortPick(it) {
    const s = current && current.sort;
    if (!s || it.done) return;
    s.frozen = true;
    if (s.pick) s.pick.node.classList.remove('sel');
    s.pick = s.pick === it ? null : it;
    if (s.pick) it.node.classList.add('sel');
  }
  function sortFits(it, pl) { if (pl.line) return !it.placed; return pl.many ? it.ok.indexOf(pl.key) >= 0 : pl.key === it.text && !pl.taken; }
  function sortPlace(it, pl, shakeLater, from) {
    const s = current && current.sort;
    if (!s || it.done) return;
    const ok = sortFits(it, pl), start = from || it.node.getBoundingClientRect(), glide = ok ? glideFrom($('verbSort'), it.node, from) : null;
    it.node.classList.remove('sel');
    s.pick = null;
    if (!ok) {
      s.miss++; nope();
      if (shakeLater) setTimeout(function () { shake(it.node); }, shakeLater); else shake(it.node);
      pl.node.classList.remove('no'); void pl.node.offsetWidth; pl.node.classList.add('no');   // the box shakes its head, softly
      setTimeout(function () { pl.node.classList.remove('no'); }, 450);
      // and the right box nods, softly green: the next try can be right
      s.places.forEach(function (p2) {
        if (p2 === pl || p2.line || !sortFits(it, p2)) return;
        p2.node.classList.remove('yes'); void p2.node.offsetWidth; p2.node.classList.add('yes');
        setTimeout(function () { p2.node.classList.remove('yes'); }, 900);
      });
      return;
    }
    it.done = true;
    if (!pl.many) pl.taken = true;
    tileOut(it.node);   // its slot first, at the size it has among the tiles
    it.node.classList.add('ok');
    it.node.disabled = true;
    pl.node.querySelector('.vs-in').appendChild(it.node);
    pl.node.classList.add('got');
    if (s.match) pl.node.classList.add('pic-on');   // the matched box shows its picture, softly, on its side
    setTimeout(function () { pl.node.classList.remove('got'); }, 400);
    // a form of two tenses (Hebrew גר: he lives, he lived): a copy flies on to the other box
    if (pl.many && it.ok.length > 1) it.ok.forEach(function (k) {
      const other = k !== pl.key && s.places.find(function (p2) { return p2.key === k; });
      if (!other) return;
      const twin = it.node.cloneNode(true);
      twin.classList.add('twin');
      twin.style.visibility = 'hidden';
      other.node.querySelector('.vs-in').appendChild(twin);
      const a = start, b = twin.getBoundingClientRect();   // from where the tile was
      if (!document.body.animate) { twin.style.visibility = ''; return; }
      const fly = it.node.cloneNode(true);
      fly.style.cssText = 'position:fixed;margin:0;z-index:70;pointer-events:none;left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;';
      document.body.appendChild(fly);
      fly.animate([{ transform: 'translate(0, 0)', opacity: 0.55 }, { transform: 'translate(' + (b.left - a.left) + 'px, ' + (b.top - a.top) + 'px)', opacity: 1 }],
        { duration: 500, easing: 'cubic-bezier(.3, .7, .25, 1)', fill: 'forwards' });
      setTimeout(function () { fly.remove(); twin.style.visibility = ''; }, 510);
    });
    glide();   // the tile glides into its box, from where it was
    kfSync();
    // each word in its place is said at once (a light tick with it); without the voice, the sound of a right answer
    const voice = !data.muted && !window.KW_QUIET;
    if (--s.left) { if (voice) { tick(); dropSay(it, s); } else chime(); return; }
    chime();   // the last one: the sound of the board done first, then its word
    s.rung = true;
    s.said = voice ? dropSay(it, s) : null;
    if (s.said && s.said.then) { s.saying = true; s.said.then(function () { s.saying = false; }, function () { s.saying = false; }); }   // Continue waits for it
    sortDone();
  }
  function tick() {   // a form in its place: a small, light tick
    if (!data.sound || document.hidden || fxPlay('tick')) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;
      const t = audio.currentTime, osc = audio.createOscillator(), g = audio.createGain();
      osc.type = 'sine'; osc.frequency.value = 1318.5;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(g); g.connect(window.KW_SND.out(audio)); osc.start(t); osc.stop(t + 0.13);
    } catch (e) { /* no sound */ }
  }
  // A word dropped in its box: the word itself (a group's matching), or the person with the form (ich gehe, היא משלמת)
  // Drops in a row: each word waits for the one before to be said to its end (never cut off by the next drop); a word
  // of a board left behind is not said
  // (at most two wait: a third drop in a burst takes the place of the oldest waiting, so the voice never falls far behind)
  let dropQ = Promise.resolve(), dropWait = [];
  function dropSay(it, s) {
    const fn = it.w ? function () { return wordSay(it.w); } : s.id && it.i >= 0 ? function () { return formSay(verbItem(vsplit(s.id).v, it.i)); } : null;
    if (!fn) return null;
    const cur = current, me = { skip: false };
    dropWait.push(me);
    if (dropWait.length > 2) dropWait.shift().skip = true;
    const p = dropQ.then(function () {
      const i = dropWait.indexOf(me);
      if (i >= 0) dropWait.splice(i, 1);
      return me.skip || current !== cur ? false : Promise.race([fn(), wait(2600)]);
    });
    dropQ = p.catch(function () {});
    return p;
  }
  function ringAfter() {   // the chime at once, unless it rang already with the last drop (never after the word being said)
    if (current && current.sort && current.sort.rung) return;
    chimeNow();
  }
  function sortDone() {
    if (current.sort.match) {   // a group's matching: done, on to its cards
      if (data.group) data.group.matched = true;
      save();
      ringAfter();
      mode = 'sorted';
      setSub('All matched ✓');
      $('sub').className = 'sub gold done';   // done: in green
      $('card').classList.add('is-correct');
      goLabel('next');
      // on by itself: the board's last word said, a moment to see it all green
      const cur = current, on = function () { setTimeout(function () { if (current === cur && mode === 'sorted') next(); }, 700); };
      autoGo(SAID_MOST + 700);
      afterSpeech(cur.sort.said || Promise.resolve()).then(on, on);   // (a word that could not be said: on all the same)
      return;
    }
    const s = current.sort, st = vsortOf(s.id), allowed = /^tense3/.test(s.kind) && !/\./.test(s.kind) ? 2 : 1, tag = s.id + '|' + s.kind;
    const pass = s.miss <= allowed;
    let line;
    if (pass) { st.done[s.kind] = true; line = s.miss ? 'Done, with one slip.' : 'All in place!'; }
    else if (!sortRepeated[tag]) { sortRepeated[tag] = true; line = T('{n} slips · again soon.', { n: s.miss }); }
    else { sortSkipped[tag] = true; line = T('{n} slips · back next time.', { n: s.miss }); L.rest(data.lad, vsplit(s.id).v); }   // skipped: the verb rests a while
    if (ladCard && ladCard.type === 'warm') { if (ladCard.time) timeWarmed(pass); ladCard = null; }   // [rides] Time Traveller's board: its station, right or not
    // who says it, done: each box's person line becomes the whole phrase in English ("we" → "we search"), on the same line
    if (/^people/.test(s.kind)) s.places.forEach(function (pl) {
      const v = vsplit(s.id).v, e = pl.i >= 0 ? vEnglish(v, pl.i, 1) : '', n = pl.node.querySelector('.vs-en');
      if (!e || !n) return;
      const wide = function () { return n.scrollWidth > n.clientWidth + 1; };
      n.textContent = e;
      n.classList.add('said');
      if (wide()) n.classList.add('small');   // a long one: a size smaller
      if (wide()) n.textContent = vEnglish(v, pl.i, 2) || e;   // still too long: "he seeks" (the box says er / sie / es)
      if (wide()) n.classList.add('wrap');   // and still: two lines
    });
    // which tense, done: the room the tiles left holds each form with its English ("hat gesucht · he searched")
    const tiles = /^(tense|when)/.test(s.kind) && $('verbSort').querySelector('.vs-tiles'), rows = [];
    if (tiles) s.items.forEach(function (it) { const e = it.i >= 0 ? vEnglish(vsplit(s.id).v, it.i, 2) : ''; if (e) rows.push([it.text, e]); });
    if (rows.length) {
      const list = el('div', 'vs-said');
      rows.forEach(function (r) {
        const x = el('span', 'vs-said-i'), f = el('b', '', r[0]), e = el('span', '', r[1]);
        f.dir = 'auto'; e.dir = 'ltr';
        x.appendChild(f); x.appendChild(e);
        list.appendChild(x);
      });
      tiles.classList.add('said');
      tiles.appendChild(list);
    }
    save();
    ringAfter();
    mode = 'sorted';
    setSub(line);
    $('sub').className = 'sub gold' + (pass ? ' done' : '');   // in place: in green
    $('card').classList.add('is-correct');
    goLabel('next');
    shownNext(2500, 7000);   // on by itself, the forms (and their English) seen and the last one said: no Continue to press
  }
  // Drag a form onto its place (mouse or finger); a short tap only picks it.
  function sortDrag(t, it) {
    let start = null, ghost = null;
    t.kwTry = function () {   // Enter on the ringed tile: as a tap
      if (it.done || it.placed || mode !== 'sort' || !current || !current.sort) return;
      current.sort.frozen = true;
      if (current.sort.order) orderTap(it); else sortPick(it);
    };
    t.addEventListener('pointerdown', function (e) {
      if (it.done || mode !== 'sort') return;
      if (current && current.sort) current.sort.frozen = true;   // played: the board holds still from now on
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      try { t.setPointerCapture(e.pointerId); } catch (x) { /* old browser */ }
    });
    t.addEventListener('pointermove', function (e) {
      if (!start || e.pointerId !== start.id) return;
      if (!ghost && !it.placed && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 8) {
        ghost = t.cloneNode(true);
        ghost.classList.add('vs-ghost');
        document.body.appendChild(ghost);
        t.classList.add('lifted');
      }
      if (ghost) {
        ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
        // the place under the finger lights softly: that is where the tile goes when it is let go
        const under = document.elementFromPoint(e.clientX, e.clientY), bin = under && under.closest && under.closest('.vs-bin');
        document.querySelectorAll('.vs-bin.over').forEach(function (b) { if (b !== bin) b.classList.remove('over'); });
        if (bin) bin.classList.add('over');
      }
    });
    t.addEventListener('touchmove', function (e) { if (start && e.cancelable) e.preventDefault(); }, { passive: false });   // the page stays still
    const end = function (e) {
      if (!start || e.pointerId !== start.id) return;
      const was = ghost;
      start = null;
      if (!was) { if (current && current.sort && current.sort.order) orderTap(it); else sortPick(it); return; }
      ghost = null;
      document.querySelectorAll('.vs-bin.over').forEach(function (b) { b.classList.remove('over'); });
      const under = document.elementFromPoint(e.clientX, e.clientY), bin = under && under.closest && under.closest('.vs-bin');
      const pl = bin && current && current.sort && current.sort.places[+bin.dataset.k];
      const order = current && current.sort && current.sort.order, gr = was.getBoundingClientRect();   // a right drop glides on from the copy under the finger
      if (order && orderFits(it)) { was.remove(); t.classList.remove('lifted'); orderPlace(it, gr); return; }   // an ordering card: let go anywhere means "my next word"
      if (!order && pl && sortFits(it, pl)) { was.remove(); t.classList.remove('lifted'); sortPlace(it, pl, 0, gr); return; }
      // not here: the tile glides back to its place (0.3 s), and then shakes its head
      if (order) orderMiss(it, 300);
      else if (pl) sortPlace(it, pl, 300);
      const r = t.getBoundingClientRect();
      if (!was.animate) { was.remove(); t.classList.remove('lifted'); return; }
      was.animate([{ left: was.style.left, top: was.style.top }, { left: (r.left + r.width / 2) + 'px', top: (r.top + r.height * 0.6) + 'px' }],
        { duration: 300, easing: 'cubic-bezier(.3, .7, .3, 1)', fill: 'forwards' });
      setTimeout(function () { was.remove(); t.classList.remove('lifted'); }, 310);
    };
    t.addEventListener('pointerup', end);
    t.addEventListener('pointercancel', function (e) { if (ghost) { ghost.remove(); ghost = null; t.classList.remove('lifted'); } start = null; document.querySelectorAll('.vs-bin.over').forEach(function (b) { b.classList.remove('over'); }); });
    t.addEventListener('click', function (e) { e.stopPropagation(); });
  }

  // A card's worth in a group: its share of the way to the group's step on the ladder (1: done for the round)
  function groupTarget() { return 1; }
  function verbItem(id, i) {
    const form = verbForms(id)[i], sl = VSLOTS[i];
    return { de: sl[0] + ' ' + form, show: vWho(id, i) + ' ' + form, base: vName(id), kind: sl[2],   // [en-tenses] vWho, vName
      gaps: form.split(' '), en: byId[id] ? meanings(byId[id]) : '', ids: [], verb: { id: id, i: i } };
  }
  // ---- tenses on the ladder: each verb form is a card of its own ("verb@i", ladder.js addTense), brought in when its part
  // opens (its warm-ups done). A form is done for its part at step 3.
  const TENSE_DONE = 3, TENSE_EVERY = 12;
  function tenseKey(v, i) { return v + '@' + i; }
  function tenseCardOf(key) {
    const m = String(key).match(/^(.*)@(\d+)$/);
    if (!m || !VERBS[m[1]] || !byId[m[1]] || !VSLOTS[+m[2]] || data.ignored[m[1]] || voiceOn() || ONE && !VERBS[m[1]]) return null;
    const it = verbItem(m[1], +m[2]);
    it.part = m[1] + '#' + VTENSES.indexOf(VSLOTS[+m[2]][2]);
    return it;
  }
  function tenseV(v, i) { const s = L.tenseStep(data.lad, tenseKey(v, i)); return s >= TENSE_DONE ? 1 : s > 0 ? (s - 1) / (TENSE_DONE - 1) * 0.9 : 0; }
  function partOpened(v, p) { return vslots(p).some(function (i) { return !!data.lad.items[tenseKey(v, i) + '|tense']; }); }
  function openPart(id) {   // a part's warm-ups done (or skipped): its forms join the ladder
    const vp = vsplit(id);
    L.addTense(data.lad, vslots(vp.p).map(function (i) { return tenseKey(vp.v, i); }));
    (data.vcoach || (data.vcoach = {}))[id] = vslots(vp.p).length;   // said on its first form
    save();
  }
  // The next tense part to open, if one is due: a verb in play known well enough (familiar both ways), its part before done,
  // no other part still being learned, not resting, and not too soon after the last one.
  function tenseDue() {
    if (voiceOn() || !has('tenses') || data.group) return null;
    const S = data.lad;
    if (S.n - (S.tenseAt || 0) < TENSE_EVERY) return null;
    const learning = Object.keys(S.items).some(function (k) { const it = S.items[k]; return it.dir === 'tense' && it.step < TENSE_DONE && !L.parked(S, it.id); });
    if (learning) return null;
    const ids = Object.keys(S.words).filter(function (v) { return VERBS[v] && byId[v] && !data.ignored[v] && !L.parked(S, v) && L.wordStep(S, v) >= 4; });
    for (let k = 0; k < ids.length; k++) {
      const v = ids[k];
      for (let p = 0; p < 3; p++) {
        if (partOpened(v, p)) continue;
        if (p > 0 && !vslots(p - 1).every(function (i) { return tenseV(v, i) >= 1; })) break;
        if (tuHold === v + '#' + p) break;   // offered on its unlock card just now: not opened unannounced meanwhile
        return v + '#' + p;
      }
    }
    return null;
  }
  // A part's warm-up (which tense? who says it?): one card of it; all done, its forms come on the ladder
  function tenseWarm(id) {
    const st = vsortOf(id), step = vsteps(vsplit(id).p).filter(function (k) { return !vstepDone(st, k) && !sortSkipped[id + '|' + k] && !vsameAll(id, k); })[0];
    data.lad.tenseAt = data.lad.n;
    if (!step) { openPart(id); return false; }
    ladCard = { type: 'warm', id: vsplit(id).v, part: id };
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    showSort(id, step);
    return true;
  }
  // ---- [rides] Time Traveller (rides.js 'time', its arg "verb#part"): 8 stations about this verb's tenses only. Station 1:
  // one matching board, its forms into their tenses (the first board of the part's tense sort; for the present, present and
  // past); then its deck (ladder.js timeDeck): which time is it?, the right form for a time word, the form typed.
  function timeArg() { const r = window.KW_RIDES && window.KW_RIDES.state && window.KW_RIDES.state().ride; return r && r.kind === 'time' && r.arg ? String(r.arg) : ''; }
  function timeWarmed(ok) { const r = data.lad.ride; if (r && r.kind === 'time') { L.timeWarm(data.lad, ok); save(); } }
  // (the owner) The first ride of a verb's tense starts with its intro cards (ladder.js timeDeck 'tintro', showTimeIntro),
  // then the board, then its guessing cards; so the deck is made first, and the board comes once no intro card is next.
  function timeStation() {
    const S = data.lad, r = S.ride, arg = timeArg();
    if (!r || r.kind !== 'time' || !arg) return false;
    const vp = vsplit(arg), v = vp.v, f = verbForms(v);
    if (!f || !byId[v] || voiceOn()) return false;
    if (!r.deck) {
      const tw = E.tenseTwins(FL, v, f) || [], slots = [];
      VSLOTS.forEach(function (sl, i) {
        const t = VTENSES.indexOf(sl[2]);
        if (t < 0 || !f[i]) return;
        const same = function (j) { return j !== i && VSLOTS[j][2] !== sl[2] && f[j] === f[i]; };
        slots.push({ i: i, t: t, who: sl[0], pick: timeOpts(v, i).length >= 2, when: !tw[i] && !VSLOTS.some(function (x, j) { return same(j); }) });
      });
      const plan = L.timePlan(S, v, slots, vp.p);
      r.deck = L.timeDeck(S, v, slots, vp.p, null, plan);
      if (plan && plan.board.length >= 2) r.board = plan.board;   // (the owner) its board: the forms met on this ride, and one person met before
      if (plan && plan.intro.length) r.tl = plan.intro.slice().sort(function (x, y) { return [1, 0, 2][x.t] - [1, 0, 2][y.t]; }).map(function (x) { return (TT_MARK[VSLOTS[x.i][2]] || '') + ' ' + vWho(v, x.i) + ' ' + f[x.i]; });   // its destination: the forms met, before → now → later
      save();
    }
    if (r.deck.length && r.deck[0].type === 'tintro') return false;   // its intro cards first (served by the ladder)
    if (!r.warmed) {   // its board: once (left or done, the ride goes on)
      const k = vp.p === 2 ? 'tense3' : 'tense2', n = vslots(0).length + vslots(1).length + (k === 'tense3' ? vslots(2).length : 0);
      ladCard = { type: 'warm', id: v, part: arg, time: 1 };
      S.tenseAt = S.n;
      slideCard(); setCard(''); $('feedback').hidden = true;
      if (r.board) showSort(arg, 'when', r.board); else showSort(arg, n > 6 ? k + '.0' : k);
      return true;
    }
    if (!partOpened(v, vp.p)) { openPart(arg); save(); }   // its forms on the ladder (the ticket is ridden)
    return false;
  }
  // The forms to pick from for slot i: its own, and the same person's in the other tenses (one each, none the same)
  function timeOpts(v, i) {
    const f = verbForms(v), sl = VSLOTS[i], out = [{ i: i, f: f[i] }], seen = {};
    seen[f[i]] = 1;
    VTENSES.forEach(function (t) {
      if (t === sl[2]) return;
      const j = VSLOTS.findIndex(function (x, k) { return x[2] === t && x[0] === sl[0] && f[k]; });
      if (j >= 0 && !seen[f[j]]) { seen[f[j]] = 1; out.push({ i: j, f: f[j] }); }
    });
    return out.length >= 2 ? out : [];
  }
  // The word that tells the time (a sentence's hint), per course and tense
  const TT_WORDS = HE ? { present: 'עכשיו', past: 'אתמול', future: 'מחר' } : ES ? { present: 'ahora', past: 'ayer', future: 'mañana' }
    : EL ? { present: 'τώρα', past: 'χθες', future: 'αύριο' } : RU ? { present: 'сейчас', past: 'вчера', future: 'завтра' }
    : PL ? { present: 'teraz', past: 'wczoraj', future: 'jutro' } : ENV ? { present: 'every day', past: 'yesterday', perfect: 'already' }
    : { present: 'jetzt', past: 'gestern', future: 'morgen' };
  const TT_WHEN = { present: 'Now', past: 'Before', future: 'Later' };
  // A sentence of the course with this very form in it and a word of its time (gestern, morgen …): the gap to fill
  function timeSentence(v, i) {
    const f = verbForms(v)[i], t = VSLOTS[i][2], tw = TT_WORDS[t];
    if (!tw || !GRAMMAR.length) return null;
    for (let k = 0; k < GRAMMAR.length; k++) {
      const g = GRAMMAR[k];
      if (!g || g[2] !== t || (g[1] !== v && g[1] !== vName(v)) || g[3].join(' ') !== f) continue;
      if (g[0].toLowerCase().indexOf(tw.toLowerCase()) < 0) continue;
      const it = gramItem(k);
      if (it) return it;
    }
    return null;
  }
  function showTimeCard(c) {
    const m = String(c.id).match(/^(.*)@(\d+)$/);
    if (!m || voiceOn()) return false;
    const v = m[1], i = +m[2], f = verbForms(v), sl = VSLOTS[i], w = byId[v];
    if (!f || !sl || !w || !f[i]) return false;
    const t = sl[2], who = vWho(v, i), when = c.type === 'twhen';
    let opts;
    if (when) opts = VTENSES.map(function (x) { return { t: x, name: ENV ? T(VNAMES[x]) : T(TT_WHEN[x]), sub: ENV ? '' : T(VNAMES[x]), ok: x === t }; });
    else {
      const os = timeOpts(v, i);
      if (!os.length) return false;
      opts = os.map(function (o) { return { name: o.f, ok: o.i === i }; }).map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    }
    const sent = when ? null : timeSentence(v, i);
    lineMet(sent ? sent.ids : null, [sent ? sent.de : timeText(v, i, when, true)]);   // [met] every word of the course on it is met, as a story's line read
    mode = 'tpick';
    current = { tt: { v: v, i: i, when: when, opts: opts, miss: 0, sent: sent }, word: null, dir: 'e2d', practice: true };
    flag('de');
    setCard('is-tt');
    $('label').textContent = '⏳ ' + T('Time Traveller') + ' · ' + (when ? T('when is it?') : T('pick the form'));
    timePrompt(false);
    setSub(when ? T('Now, before or later?') : '(' + E.display(w) + (meanings(w) ? ' · ' + String(meanings(w)).split(/[,;·]/)[0].trim() : '') + ')');
    $('sub').className = 'sub';
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('timePick');
    box.textContent = '';
    box.className = 'st-opts tt-pick' + (when ? ' st-opts-en' : '');   // (the owner) the game's choice buttons, as a story's questions (story.css .st-opt); a time's name under it as a gist line's meaning
    opts.forEach(function (o, k) {
      const b = el('button', 'st-opt', o.name);
      b.type = 'button';
      b.dir = 'auto';
      b.dataset.k = k;
      if (o.sub) { const m = el('span', 'st-opt-en', o.sub); m.dir = 'auto'; b.appendChild(m); }
      b.addEventListener('click', function (e) { e.stopPropagation(); timeTap(k); });
      box.appendChild(b);
    });
    box.hidden = false;
    document.body.classList.add('sorting');   // nothing to type: the phone's keys go, the card gets the room (index.html)
    goLabel('next');
    return true;
  }
  // The card's line with no sentence of the course: the person and the form (which time is it?), or the time word, the person
  // and the form (a gap until answered)
  function timeText(v, i, when, done) {
    const f = verbForms(v)[i];
    return when ? vWho(v, i) + ' ' + f : (TT_WORDS[VSLOTS[i][2]] || '') + ' ' + vWho(v, i) + ' ' + (done ? f : '___');
  }
  // The card's line: the sentence with its gap (or its time word, the person and a gap); answered: the form in it. Its
  // words tapped show their meaning, as a story's (tapText).
  function timePrompt(done) {
    const tt = current.tt, v = tt.v, i = tt.i, f = verbForms(v)[i], t = VSLOTS[i][2], p = $('prompt');
    p.classList.add('sentence');
    if (HE) p.dir = 'rtl';
    if (tt.sent) { tapText(p, done ? tt.sent.de : gapText(tt.sent), null, ttOwn(v, i)); return; }
    tapText(p, timeText(v, i, tt.when, done), null, ttOwn(v, i));
    const toks = p.querySelectorAll(':scope > .st-tok'), n = STY ? STY.tokens(f).length : 0, head = tt.when ? 0 : STY ? STY.tokens(TT_WORDS[t] || '').length : 0;
    for (let k = 0; k < toks.length; k++) {   // its time word marked, and the form (or its gap)
      if (k < head) toks[k].classList.add('tt-word');
      else if (k >= toks.length - (tt.when || done ? n : 1)) toks[k].classList.add(tt.when && !done ? 'tt-form' : done ? 'tt-ok' : 'tt-gap');
    }
  }
  // the words of a verb's form on a Time Traveller card: the verb itself when tapped (Hebrew מראה "shows", never "mirror")
  function ttOwn(v, i) {
    const f = verbForms(v), ws = {};
    (STY && f && f[i] ? STY.tokens(f[i]) : []).forEach(function (x) { if (x.w) ws[lo(x.w)] = 1; });
    return function (w) { return ws[lo(w)] ? v : ''; };
  }
  function timeTap(k) {
    if (mode !== 'tpick' || !current || !current.tt) return;
    const tt = current.tt, o = tt.opts[k], bs = $('timePick').querySelectorAll('button'), b = bs[k];
    if (!o || !b || b.disabled) return;
    if (!o.ok) {   // a wrong tap takes that one away: the choice goes on between the ones left
      tt.miss++;
      b.disabled = true; b.classList.add('bad');
      buzz(); shake($('card'));
      return;
    }
    mode = 'tdone';
    bs.forEach(function (x, j) { x.disabled = true; if (j === k) x.classList.add('ok'); });   // (story.css: the right one green, the wrong ones tapped red)
    setCard(tt.miss ? 'is-almost is-tt' : 'is-correct is-tt');
    timePrompt(true);
    const t = VSLOTS[tt.i][2];
    setSub(T(VNAMES[t]) + (TT_WORDS[t] ? ' · ' + TT_WORDS[t] : ''));
    $('sub').className = 'sub gold';
    ladAnswer(tt.miss ? 'wrong' : 'right');
    chime();
    save();
    renderStats();
    const v = tt.v, i = tt.i;
    saidNext(function () { return data.muted ? Promise.resolve(false) : formSay(verbItem(v, i)); }, 1300);
  }
  // ---- [rides] Time Traveller's intro cards (ladder.js timeDeck 'tintro': the first ride of a verb's tense, one per form its
  // guessing cards ask), as Stranger Express's word intro card (meetIntro): the form arrives, big in its sentence (or the
  // person and the form), its time marked (now, before, later); a short look (a tap, or Enter, sooner); then its meaning
  // lands in gold (the gold thread), the verb's picture, the form said, a chime; then it is typed once, the keys leading
  // letter by letter (a copy: kbGuide, grey guide letters), and the card goes on by itself (no Continue). Its words are met.
  const TT_MARK = { present: '●', past: '◀', future: '▶', perfect: '✓' };
  function showTimeIntro(c) {
    const m = String(c.id).match(/^(.*)@(\d+)$/);
    if (!m || voiceOn()) return false;
    const v = m[1], i = +m[2], f = verbForms(v), sl = VSLOTS[i], w = byId[v];
    if (!f || !sl || !w || !f[i]) return false;
    const t = sl[2], it = verbItem(v, i), sent = timeSentence(v, i), text = sent ? sent.de : timeText(v, i, true, true);
    lineMet(sent ? sent.ids : null, [text, TT_WORDS[t] || '']);   // [met] its words met (its time word too), as on the other Time Traveller cards
    mode = 'tintro';
    const cur = current = { gram: it, sent: { de: it.de, en: it.en, ids: it.ids, kind: 'gram' }, dir: 'e2d', word: null, practice: true, tin: { v: v, i: i, t: t, sent: sent } };
    setCard('is-tt is-new kw-meet kw-meet-in tt-in');
    meetRoom(w);
    flag('de');
    $('label').textContent = '⏳ ' + T('Time Traveller') + ' · ' + T('a new form');
    const p = $('prompt');
    p.classList.add('sentence');
    if (HE) p.dir = 'rtl';
    tapText(p, text, null, ttOwn(v, i));
    const toks = Array.from(p.querySelectorAll(':scope > .st-tok')), want = STY ? STY.tokens(f[i]).map(function (x) { return lo(x.w || x.t); }) : [];
    const bare = function (x) { return lo(x).replace(/[^\p{L}\p{M}'’-]+/gu, ''); };
    let big = false;
    for (let k = 0; want.length && k + want.length <= toks.length; k++) {   // the form itself, big
      if (want.every(function (x, j) { return bare(toks[k + j].textContent) === bare(x); })) {
        for (let j = 0; j < want.length; j++) toks[k + j].classList.add('tt-big');
        big = true;
        break;
      }
    }
    if (!big && want.length > 1) {   // a form in two parts with words between them ("habe … gemacht"): each part, in order
      const hit = []; let k = 0;
      want.forEach(function (x) { while (k < toks.length && bare(toks[k].textContent) !== bare(x)) k++; if (k < toks.length) hit.push(toks[k++]); });
      if (hit.length === want.length) hit.forEach(function (t) { t.classList.add('tt-big'); });
    }
    // (the owner) the person and its form on one line when they can be: the big letters a little smaller until they fit (down to 0.75 of them)
    const fitOne = function () {
      if (current !== cur || !toks.length) return;
      const top = function (n) { return n.offsetTop; }, one = function () { return top(toks[toks.length - 1]) - top(toks[0]) < toks[0].offsetHeight * 0.5; };
      toks.forEach(function (n) { n.style.fontSize = ''; });
      if (sent || one()) return;
      for (let f = 1.35; f >= 1.0 && !one(); f -= 0.1) toks.forEach(function (n) { if (n.classList.contains('tt-big')) n.style.fontSize = f.toFixed(2) + 'em'; });
      if (!one()) toks.forEach(function (n) { n.style.fontSize = ''; });   // it cannot: as it was
    };
    cur.tin.fit = fitOne;   // (tests too)
    setTimeout(fitOne, 0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitOne);
    const when = el('div', 'tt-when', (TT_MARK[t] || '') + ' ' + (TT_WHEN[t] && !ENV ? T(TT_WHEN[t]) : T(VNAMES[t])) + (TT_WORDS[t] && !(sent && lo(sent.de).indexOf(lo(TT_WORDS[t])) >= 0) ? ' · ' + TT_WORDS[t] : ''));
    when.dir = 'auto';
    p.insertBefore(el('br'), p.firstChild);
    p.insertBefore(when, p.firstChild);   // the time it is, on its own line (aligned as the line is: Hebrew too): as twhen names it (Now, Before, Later)
    setSub('');
    $('sub').className = 'sub';
    $('answerArea').hidden = true;
    $('keyTab').hidden = true; $('keyHint').hidden = true;
    goSync();
    setTimeout(function () { if (current === cur && mode === 'tintro') $('card').classList.add('kw-meet-look'); }, 650);
    setTimeout(function () { if (current === cur) timeIntroReveal(); }, MEET_LOOK);
    return true;
  }
  function timeIntroReveal() {
    const cur = current;
    if (!cur || !cur.tin || cur.tin.rev || mode !== 'tintro') return;
    cur.tin.rev = true;
    const tin = cur.tin, w = byId[tin.v], card = $('card');
    const text = (tin.sent && tin.sent.en) || vEnglish(tin.v, tin.i) || (String(meanings(w) || '').split(/[,;·]/)[0].trim() + ' · ' + T(VNAMES[tin.t]));
    card.classList.remove('kw-meet-in', 'kw-meet-look');
    void card.offsetWidth;
    card.classList.add('kw-meet-rev', 'kw-meet-wait');
    const sub = $('sub');
    sub.className = 'sub gold';
    goldThread(sub, text);   // the meaning: the gold thread, as the word intro card's (meetReveal)
    ttMarkEn(sub.querySelector('.meet-m') || sub, tin.v, tin.i);   // (the owner) the form's English in its blue too
    meetPic(w);
    $('wordIcon').classList.add('meet-pop');
    chime();
    if (knewMotion()) setTimeout(function () { if (current === cur) meetSparks(); }, 180);
    if (!data.muted) setTimeout(function () { if (current === cur) formSay(cur.gram); }, 300);
    setTimeout(function () {   // then the form typed once (a copy: on by itself once it is right, submitCopy)
      if (current !== cur || mode !== 'tintro') return;
      mode = 'copy';
      cur.copyGuide = true;
      showAnswerBox(true, '');
      $('answerArea').classList.add('meet-in');
      card.classList.remove('kw-meet-wait');
      focusAnswer(); goSync();
    }, 1100);
  }
  // The English of the form in the meaning line, in the form's blue (.tt-en): its English as the labels build it ("was",
  // "will play", "plays"), else a word from the verb's own English ("worked" for to work). Not found: the line stays as it is.
  function ttMarkEn(node, v, i) {
    const w = byId[v], sl = VSLOTS[i], LGX = window.KW_LAZYGRAM;
    if (!node || !w || !sl) return;
    const text = node.textContent, cand = [], esc = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    const who = String(sl[3] || PRON_EN[sl[0]] || 'he').replace(/\s+/g, ' ').trim(), said = LGX && LGX.enSay ? LGX.enSay(meanings(w), who, sl[2], 3) || '' : '';
    const verb = said.indexOf(who + ' ') === 0 ? said.slice(who.length + 1) : '';   // ("he / she / it was": "was")
    verb.split(/\s*\/\s*/).forEach(function (x) { if (x) cand.push(esc(x)); });
    if (/^(was|were)( |$)/i.test(verb)) cand.push('was', 'were');
    let stems = 0;
    String(meanings(w) || '').replace(/\s*\([^)]*\)/g, '').split(/[,;·\/]/).forEach(function (m) {   // the verb's own word, any ending
      const h = m.trim().replace(/^to /i, '').split(' ')[0].toLowerCase();
      if (/^[a-z]{3,}$/.test(h)) { cand.push(esc(h.length > 4 && /e$/.test(h) ? h.slice(0, -1) : h) + '\\p{L}*'); stems++; }
    });
    const own = cand.length - stems, hits = [];   // every English form found ("made / did": both); none: the verb's own word
    const find = function (k) { const re = new RegExp('(^|[^\\p{L}])(' + cand[k] + ')(?!\\p{L})', 'giu'); let m; while ((m = re.exec(text))) { const at = m.index + m[1].length; if (!hits.some(function (h) { return at < h[1] && at + m[2].length > h[0]; })) hits.push([at, at + m[2].length]); } };
    for (let k = 0; k < own; k++) find(k);
    for (let k = own; k < cand.length && !hits.length; k++) find(k);
    if (!hits.length) return;
    hits.sort(function (x, y) { return x[0] - y[0]; });
    node.textContent = '';
    let at = 0;
    hits.forEach(function (h) { node.appendChild(document.createTextNode(text.slice(at, h[0]))); node.appendChild(el('span', 'tt-en', text.slice(h[0], h[1]))); at = h[1]; });
    node.appendChild(document.createTextNode(text.slice(at)));
  }
  $('card').addEventListener('pointerdown', function (e) { if (mode === 'tintro' && current && current.tin && !e.target.closest('#goRow')) timeIntroReveal(); });
  window.kwTimeIntro = function () { return current && current.tin ? { mode: mode, form: current.gram.gaps.join(' '), rev: !!current.tin.rev } : null; };   // for tests
  window.kwTimePick = function () { return current && current.tt ? current.tt.opts.findIndex(function (o) { return o.ok; }) : -1; };   // for tests: the right button
  // Forms practised before the ladder (their old confidences): moved onto it once, each at its step
  function tenseMigrate() {
    const old = data.oldVerbs;
    if (!old) return;
    delete data.oldVerbs;
    Object.keys(old).forEach(function (v) {
      const list = old[v];
      if (!Array.isArray(list) || !VERBS[v]) return;
      list.forEach(function (c, i) {
        if (!(+c > 0) || !VSLOTS[i]) return;
        const key = tenseKey(v, i);
        L.addTense(data.lad, [key]);
        const it = data.lad.items[key + '|tense'];
        it.step = Math.max(1, L.fromConfidence(+c));
        it.due = 0;
      });
    });
  }
  // A beginner's sentence, one of its two parts: right answers, and whether it was missed (then two are needed)
  function ssPart(gid, i, part) { const all = data.ss || (data.ss = {}), g = all[gid] || (all[gid] = {}), k = i + part; return g[k] || (g[k] = { r: 0, m: 0, at: -99 }); }
  function ssDone(gid, i, part) { const p = ssPart(gid, i, part); return p.r >= (p.m ? 2 : 1); }
  // One group as the game handles it: its cards with what each is worth.
  function groupInfo(kind, id) {
    let cards = [], title = '', size = '', words = [id];
    const S = data.lad;
    if (kind === 'verb') {
      const vp = vsplit(id);
      if (!VERBS[vp.v] || !byId[vp.v] || vp.p > 2) return null;
      cards = vslots(vp.p).map(function (i) { return { i: i, v: tenseV(vp.v, i) }; });
      title = 'Tenses of ' + vName(vp.v);   // [en-tenses]
      size = T('Part {a} of 3 · {t} · {n} forms', { a: vp.p + 1, t: T(VNAMES[VTENSES[vp.p]]), n: cards.length });
    } else {
      const g = groupById[id];
      if (!g) return null;
      words = g.words.filter(function (w) { return byId[w] && !data.ignored[w]; });
      if (words.length < 2) return null;
      // each card: how far it is to the group's step (every group and warm-up is played light, blending in: ladder.js
      // warmDone); asked groupLetGo times in the round, or resting: let go, done for the round. While its round is on,
      // a side not asked yet in it is not done (every side once, right or wrong: ladder.js groupOpen).
      const lg = S.group && S.group.key && S.group.key.indexOf(kind + ':' + id + '|') === 0 ? S.group : null;
      const live = !!(data.group && data.group.kind === kind && data.group.id === id && !data.group.again);
      const asked = lg ? lg.asks || {} : live ? data.group.asks || {} : null;
      const wu = g.welcome && data.warm ? data.warm.base || {} : null;   // the welcome back warm-up: the meaning side only, each a step up from where it was
      const done = S.p.warmDone;
      words.forEach(function (w) {
        ['d2e'].forEach(function (d) {   // blending in: the meaning side only (quick: the words met, not mastered)
          const it = S.items[w + '|' + d], asks = asked ? asked[w + '|' + d] || 0 : 0, top = wu ? Math.max(done, (wu[w] || 0) + 1) : done;
          const b = wu ? Math.min(wu[w] || 0, top - 1) : 0;   // (the warm-up's ring starts empty)
          const part = function () { return it ? Math.max(0, Math.min(0.95, (it.step - b) / (top - b))) : 0; };
          const v = !it ? 0 : L.parked(S, w) ? 1 : asked && !asks ? Math.min(0.5, part()) : it.step >= top || asks >= (S.group && S.group.letGo || S.p.groupLetGo) ? 1 : part();
          cards.push({ id: w, dir: d, v: v });
        });
      });
      if (g.sents) g.sents.forEach(function (sent, i) {   // a beginner's sentences: built from tiles, then (from step 4) understood by ear; never typed in a group
        ['tile'].concat(g.listen ? ['listen'] : []).forEach(function (part) { cards.push({ id: 'ss' + i, ss: String(i), part: part, dir: 'e2d', v: ssDone(id, i, part) ? 1 : ssPart(id, i, part).r ? 0.5 : 0 }); });
      });
      if (g.qa) g.qa.forEach(function (qa, j) {   // a question heard, answered from tiles
        cards.push({ id: 'qa' + j, ss: 'q' + j, part: 'reply', dir: 'e2d', v: ssDone(id, 'q' + j, 'reply') ? 1 : ssPart(id, 'q' + j, 'reply').r ? 0.5 : 0 });
      });
      title = g.name;
      size = T('{n} words', { n: words.length }) + (g.sents ? T(' · {n} sentences', { n: g.sents.length }) : '');
    }
    const progress = cards.length ? cards.reduce(function (a, c) { return a + Math.min(1, c.v); }, 0) / cards.length : 0;
    return { kind: kind, id: id, key: kind + ':' + id, title: title, size: size, cards: cards, progress: progress, words: words };
  }
  // ---- the welcome back warm-up (rounds.js welcomeBack): a short group round ('welcome', the light warmDone level) of a few
  // words in play that need it most: due first, then the weakest meaning step, then the most missed. Not brand-new words
  // (only met, never asked), not little function words, not words put aside or resting. Fewer than 3: no warm-up.
  const WARM_N = 5;
  function warmPick() {
    const S = data.lad;
    if (data.group || S.group || !S.words) return [];
    const it = function (id) { return S.items[id + '|d2e']; }, due = function (x) { return x.due <= S.n ? 0 : 1; }, known = startKnown();
    const ids = Object.keys(S.words).filter(function (id) {
      const w = byId[id], x = it(id);
      return w && !w.fn && !data.ignored[id] && !known[id] && x && (x.step >= 2 || (x.asks || 0) > 0) && !L.parked(S, id) && (x.step < 5 || x.due <= S.n);   // (brand-new: only met, at step 1, never asked)
    }).sort(function (a, b) {
      const x = it(a), y = it(b);
      return (due(x) - due(y)) || (x.step - y.step) || ((y.wrong || 0) - (x.wrong || 0)) || (S.words[a].at - S.words[b].at);
    }).slice(0, WARM_N);
    return ids.length >= 3 ? ids : [];
  }
  function warmBoard() { if (data.warm && data.warm.ids) groupById.welcome = { id: 'welcome', name: 'Warm-up', welcome: true, words: data.warm.ids.slice() }; }
  function warmGo(ids) {   // "Warm up" on the welcome back card: the round starts with the next card (false: none, the game goes on)
    const S = data.lad;
    ids = (ids || []).filter(function (id) { return byId[id] && S.words[id] && !data.ignored[id]; });
    if (ids.length < 2 || data.group) return false;
    const base = {};
    ids.forEach(function (id) { const x = S.items[id + '|d2e']; base[id] = x ? x.step : 0; });
    data.warm = { ids: ids, base: base };
    warmBoard();
    data.group = { kind: 'words', id: 'welcome', last: null, at: Date.now(), seen: {} };
    S.group = null;
    save();
    return true;
  }
  window.kwWarmPick = warmPick;   // for tests
  // [rides] what rides.js asks of the game: its state, its rounds and games, a word's picture and sound, a card cleared
  window.KW_APP = {
    data: function () { return data; }, L: L, course: function () { return course(); }, save: save, next: next, renderStats: renderStats, deck: deckRun,
    storyMet: function () { return lastStoryMet.slice(); },   // [rides] the story's destination: the words it brought in as met
    blank: function () {   // nothing on the card (a ride's screen covers it)
      document.body.classList.add('kw-blank');   // its Continue hidden too: nothing to continue from (a ride's arrival, the screens between)
      ['artPick', 'groupCard', 'verbSort', 'picCard', 'timePick'].forEach(function (k) { $(k).hidden = true; });
      ladCard = null; current = null; mode = 'idle'; setCard(''); $('feedback').hidden = true; $('answerArea').hidden = true;
      $('label').textContent = ''; $('prompt').textContent = ''; setSub(''); flag('');
    },
    word: function (id) { const w = byId[id]; if (!w) return null; const p = lazyPicFor(id); return { id: id, text: E.display(w), en: (w.en || []).slice(0, 2).join(', '), pic: p ? p.src : '' }; },
    say: function (id) { if (byId[id]) say(byId[id]); },
    warmPick: warmPick, warmGo: warmGo,
    groupStop: function () { data.group = null; data.lad.group = null; data.warm = null; save(); },
    blendWords: blendWords, blendGo: blendGo, blendOffer: blendOffer, groupName: function (gid) { return groupById[gid] ? groupById[gid].name : gid; },
    groupDone: function (gid) { return !!data.groupDone['words:' + gid]; },
    groupP: function () { return data.group && bsLast.key ? bsLast.p : 0; },   // the round's share done (0..1, as its bar over the cards: never going back)
    partName: function (part) { return String(vName(vsplit(part).v)).replace(/\s*\([^)]*\)/g, ''); }, partOpened: function (part) { const x = vsplit(part); return partOpened(x.v, x.p); },
    partRest: function (part) { return L.parked(data.lad, vsplit(part).v); },   // its warm-up left (Esc): the verb rests, the ride goes on with its cards
    tenseCand: function () { return tenseDue(); },
    storyOk: function () { return !voiceOn() && storyCan(); }, storyTitle: function () { return storyNext && storyNext.t ? storyNext.t[0] : ''; },
    story: function () { return storyCan() && storyGo(storyNext); },
    shopOk: function () { return !voiceOn() && !!(window.KW_GAMES && window.KW_GAMES.shop) && pierCan(); },
    shop: function () { ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); slideCard(); setCard(''); $('feedback').hidden = true; ladCard = { type: 'shop', why: 'ride' }; ladAnswer('played'); save(); return openGame('shop', { bonus: true }); },   // [rides] no Market Pier card first: the ticket said it
    susOk: function () { return has('suspect') && !voiceOn() && susCan(); },
    suspect: function (n) { susNext = null; const cs = suspectRideCase(n || 0); return !!cs && suspectGo(cs, false, n || 0); },   // [rides] n: the ride's case before this one (its 2nd, 3rd: the short cover)
    swipeOk: lagoonOk, swipe: function () { ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); slideCard(); setCard(''); $('feedback').hidden = true; swipeStraight(); return true; },   // (the owner) straight into the swipes
    party: function (o) { partyRun(o, 150); },   // (at the destination: no answer to show first, the card comes at once)
    partyOn: function () { return !!partyOn || partyQ.length > 0 || !!document.querySelector('.fp:not(.out), .kw-party'); }   // (one fading out: done, what comes next is drawn under it)
  };
  function groupOpenCards(info) {
    const fresh = groupInfo(info.kind, info.id);
    return fresh ? fresh.cards.filter(function (c) { return c.v < 1; }) : [];
  }
  // ---- a group's opening: its words sorted into boxes named by their meanings (the tense board: drag, or tap then tap); no score
  function showMatch(info, ids, part) {   // ids: the words of this board (a wave), part: ' · match 1/2'
    if (matchIntro(info, ids, part)) return;   // the very first board: its intro card first
    const ws = (ids || info.words).map(function (id) { return byId[id]; }).filter(Boolean);
    const en = function (w) {   // its meaning; two when both are short (la estación: season, station)
      const m = w.en.map(function (x) { return String(x).replace(/\s*\([^)]*\)/g, '').trim(); });
      return m.length > 1 && (m[0] + ', ' + m[1]).length <= 15 ? m[0] + ', ' + m[1] : m[0];   // one line in its box
    };
    const shuffle = function (a2) { return a2.map(function (x) { return [Math.random(), x]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); };
    slideCard(); setCard('is-sort is-match'); $('feedback').hidden = true;
    $('groupCard').hidden = true; $('artPick').hidden = true;   // one stage at a time
    mode = 'sort';
    flag('de');
    $('label').textContent = T(info.title).replace(/^(Step|Schritt|שלב) \d+ · |^(Warm-up|Aufwärmen|חימום) · /, '') + T(part || ' · match');
    $('prompt').textContent = '';
    $('prompt').classList.remove('listening', 'sentence');
    setSub(data.matchHint ? '' : 'Drag each word onto its meaning');   // said the first time only
    data.matchHint = true;
    $('sub').className = 'sub';
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('verbSort'), tiles = el('div', 'vs-tiles match'), bins = el('div', 'vs-bins match');
    box.textContent = '';
    box.appendChild(tiles);
    box.appendChild(bins);
    const items = shuffle(ws.map(function (w) { return { text: E.display(w), ok: [], w: w }; }));
    const places = shuffle(ws.map(function (w) { return { key: E.display(w), name: en(w), w: w }; }));
    current = { sort: { id: null, kind: 'match', match: true, miss: 0, left: items.length, pick: null, places: places, items: items }, word: null };
    places.forEach(function (pl, k) {
      const b = el('div', 'vs-bin');
      b.dataset.k = k;   // a dragged word finds its box by this
      // its picture, waiting unseen on the box's right side: it fades in softly once the right word is in (sortPlace)
      const pf = pl.w && (ICONS[pl.w.id] || null);
      if (pf) { const pic = el('i', 'vs-pic' + (/^pics\//.test(pf) ? ' drawn' : '')); pic.style.backgroundImage = 'url("' + iconSrc(pf) + '")'; b.appendChild(pic); }
      b.appendChild(el('span', 'vs-name', pl.name));
      b.appendChild(el('div', 'vs-in'));
      pl.node = b;
      b.addEventListener('click', function (e) { e.stopPropagation(); if (current.sort && current.sort.pick) sortPlace(current.sort.pick, pl); });
      bins.appendChild(b);
    });
    items.forEach(function (it) {
      const t = el('button', ('vs-tile ' + nounCls(it.w)).trim(), it.text);
      t.type = 'button';
      t.dir = 'auto';
      it.node = t;
      sortDrag(t, it);
      t.addEventListener('click', function () { if (!it.done) say(it.w); });
      const tap = t.kwTry;
      t.kwTry = function () { tap(); if (!it.done) say(it.w); };   // Enter: picked and said, as a tap
      tiles.appendChild(t);
    });
    box.hidden = false;
    document.body.classList.add('sorting');
    goLabel('skip');
    goSync();
    subHold(['All matched ✓']);
    matchFit();
    matchFitLater();
  }
  // The board fits its card on any screen: the boxes take the height left in the card (between 32 and 92 px),
  // the tiles shrink a step when even that is not enough, and short meanings go three to a row as a last step.
  // The room is measured with everything else on the card in place (labels, wrapped tile rows, the button row under it).
  function matchFit() {
    const bins = document.querySelector('#verbSort .vs-bins.match'), tiles = document.querySelector('#verbSort .vs-tiles.match');
    if (!bins || !tiles) return;
    const card = $('card'), boxes = bins.querySelectorAll('.vs-bin'), n = boxes.length, MIN = 32;
    const short = Array.prototype.every.call(boxes, function (b) { return b.textContent.length <= 11; });
    const pad = parseFloat(getComputedStyle(card).paddingBottom) || 0;
    // free height in the card with every box at the smallest height (the button row's auto margin taken out)
    const slack = function () {
      boxes.forEach(function (b) { b.style.height = MIN + 'px'; });
      const gr = $('goRow');
      if (gr) gr.style.marginTop = '0px';
      let low = 0;
      Array.prototype.forEach.call(card.children, function (e) {
        if (e.hidden || !e.offsetHeight) return;
        const p = getComputedStyle(e).position;
        if (p === 'absolute' || p === 'fixed') return;
        low = Math.max(low, e.getBoundingClientRect().bottom + (parseFloat(getComputedStyle(e).marginBottom) || 0));
      });
      if (gr) gr.style.marginTop = '';
      return card.getBoundingClientRect().bottom - pad - 2 - low;
    };
    // [columns, tile size, boxes closer together, the smallest box height that will do]
    const tries = [[2, '', 0, 56], [2, 'small', 0, 48], [2, 'tiny', 0, MIN]].concat(short ? [[3, 'tiny', 0, MIN]] : [])
      .concat([[2, 'micro', 1, MIN]]).concat(short ? [[3, 'micro', 1, MIN]] : []);
    let h = MIN;
    for (let k = 0; k < tries.length; k++) {
      tiles.classList.remove('small', 'tiny', 'micro');
      if (tries[k][1]) tiles.classList.add(tries[k][1]);
      bins.classList.toggle('three', tries[k][0] === 3);
      bins.classList.toggle('tight', !!tries[k][2]);
      h = MIN + Math.floor(slack() / Math.ceil(n / tries[k][0]));
      if (h >= tries[k][3]) break;
    }
    h = Math.max(24, Math.min(92, h));   // below 32 only when nothing else fits: tight, but in the card
    boxes.forEach(function (b) { b.style.height = h + 'px'; });
    // Each box must hold its meaning and its word's chip whole (the chip never cut by the box's bottom edge), centered
    // with even room above and below: a chip of each box's own word is tried in it, unseen, in the roomiest layout that
    // fits: the meaning over the chip, else side by side (wrapping), else on one row (a long meaning cut short with "…").
    const ghosts = [];
    boxes.forEach(function (b) {
      const pl = current && current.sort && current.sort.places && current.sort.places[b.dataset.k], inn = b.querySelector('.vs-in');
      if (!pl || !inn || inn.querySelector('.vs-tile')) return;
      const g = el('span', ('vs-tile ok kw-ghost ' + nounCls(pl.w)).trim(), pl.key);
      g.setAttribute('aria-hidden', 'true');
      inn.appendChild(g);
      ghosts.push(g);
    });
    const whole = function () {
      return Array.prototype.every.call(boxes, function (b) {
        const r = b.getBoundingClientRect(), cs = getComputedStyle(b), lo = r.bottom - (parseFloat(cs.borderBottomWidth) || 0) - 1, hi = r.top + (parseFloat(cs.borderTopWidth) || 0) + 1;
        return Array.prototype.every.call(b.querySelectorAll('.vs-name, .vs-in .vs-tile'), function (e) { const q = e.getBoundingClientRect(); return q.bottom <= lo && q.top >= hi; });
      });
    };
    bins.classList.remove('low', 'flat');
    if (!whole()) { bins.classList.add('low'); if (!whole()) bins.classList.add('flat'); }
    if (!whole()) {   // even one row does not fit: the boxes grow to hold it (only on the smallest screens with the biggest groups)
      let need = h;
      boxes.forEach(function (b) { b.style.height = 'auto'; need = Math.max(need, Math.ceil(b.getBoundingClientRect().height)); });
      boxes.forEach(function (b) { b.style.height = need + 'px'; });
    }
    ghosts.forEach(function (g) { g.remove(); });
    matchSeen = matchKey();
  }
  // again once the layout has settled (fonts, right-to-left text), and whenever the card changes its size
  // (the group's bar appears above it just after the board is made, and the card gets shorter)
  function matchOn() { return !!(current && current.sort && current.sort.match && mode === 'sort' && !current.sort.frozen); }   // once played, only a real resize fits it again
  window.kwMatchFit = function () { matchFit(); };   // for tests
  function matchFitLater() { if (window.requestAnimationFrame) requestAnimationFrame(function () { if (matchOn()) matchFit(); }); }
  window.addEventListener('resize', function () { if (current && current.sort && current.sort.match && mode === 'sort') matchFit(); });
  // (also when its tiles wrap into another row once a late font arrives): what the last fit saw, kept to know
  let matchSeen = '';
  const matchKey = function () {   // the card's height and the heights of everything on it but the boxes
    const t = document.querySelector('#verbSort .vs-tiles.match');
    return [$('card').offsetHeight, t ? t.offsetHeight + t.className : ''].concat(Array.prototype.map.call($('card').children, function (e) { return e.id === 'verbSort' ? 0 : e.offsetHeight; })).join('|');
  };
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(function () { if (matchOn() && matchKey() !== matchSeen) matchFit(); });
    ['card', 'verbSort', 'label', 'sub', 'goRow'].forEach(function (id) { if ($(id)) ro.observe($(id)); });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (matchOn()) matchFit(); });

  // ---- a picture card: a picture, and words under it. The words that are in the picture turn green when tapped; the others breathe red.
  // Every tap says the word and shows its meaning under it. Nothing is lost: a word found gets a light review, a wrong tap costs nothing.
  const PICS = window.KW_PICS || [];
  // things that are in almost every picture (or every color): never a wrong chip, as they may well be in it
  const PIC_PLAIN = { tree: 1, window: 1, plant: 1, lamp: 1, house: 1, sky: 1, cloud: 1, person: 1, man: 1, woman: 1, door: 1, table: 1, chair: 1, street: 1, road: 1,
    grass: 1, sun: 1, wall: 1, light: 1, floor: 1, city: 1, building: 1, flower: 1, picture: 1, red: 1, yellow: 1, blue: 1, green: 1, white: 1, black: 1, brown: 1, gray: 1,
    orange: 1, pink: 1, big: 1, small: 1, little: 1, old: 1, new: 1, young: 1, beautiful: 1, morning: 1, evening: 1, night: 1, afternoon: 1, nice: 1, here: 1, there: 1, this: 1, that: 1, see: 1, look: 1, i: 1, you: 1,
    he: 1, she: 1, we: 1, they: 1, it: 1, me: 1, yes: 1, no: 1, day: 1, today: 1, now: 1, happy: 1 };
  // people: in a picture with people in it, any of them might be there (a father, a friend): never a wrong chip there
  const PIC_PEOPLE = { man: 1, woman: 1, child: 1, boy: 1, girl: 1, baby: 1, father: 1, mother: 1, family: 1, friend: 1, grandfather: 1, grandmother: 1, neighbor: 1,
    teacher: 1, student: 1, tourist: 1, driver: 1, waiter: 1, seller: 1, person: 1, brother: 1, sister: 1, son: 1, daughter: 1, husband: 1, wife: 1, parents: 1, guest: 1 };
  // places and things where people are about, even when none is named (a bus has a driver)
  const PIC_BUSY = { bicycle: 1, bus: 1, car: 1, taxi: 1, train: 1, street: 1, city: 1, market: 1, shop: 1, station: 1, school: 1, park: 1, road: 1, class: 1 };
  let picMapOf = null, picMap = {};
  const picFailed = {};   // a picture that did not load (offline): not asked again this visit
  function picTags() {   // tag -> word ids, for the words of this course (made once, again only if the words change)
    if (picMapOf !== WORDS) { picMapOf = WORDS; picMap = window.KW_PIC_MAP ? window.KW_PIC_MAP(WORDS) : {}; }
    return picMap;
  }
  // The words that can be on a picture card: in play and met (a group's words count as met once matched)
  function picLive(extra) {
    const live = {};
    metIds().forEach(function (id) { if (!data.ignored[id]) live[id] = true; });
    Object.keys(extra || {}).forEach(function (id) { if (byId[id] && !data.ignored[id]) live[id] = true; });
    return live;
  }
  // The words of one picture that are in play, one per thing in it (a word of the group first)
  function picRight(p, live, prefer) {
    const map = picTags(), out = [], had = {};
    p.tags.forEach(function (t) {
      const ids = (map[t] || []).filter(function (id) { return live[id] && !had[id]; });
      if (!ids.length) return;
      const mine = ids.filter(function (id) { return prefer && prefer[id]; });
      const id = (mine.length ? mine : ids)[Math.floor(Math.random() * (mine.length || ids.length))];
      had[id] = true;
      out.push({ id: id, tag: t, mine: !!(prefer && prefer[id]) });
    });
    return out;
  }
  // Wrong chips: words in play that mean nothing in this picture, best from other topics and things another picture shows
  function picWrong(p, right, live, count) {
    const map = picTags(), norm = window.KW_PIC_NORM || function (x) { return x; }, means = window.KW_PIC_MEANS || function () { return []; };
    const near = {}, other = {}, topics = {}, shown = {};
    p.tags.forEach(function (t) { const n = norm(t); near[n] = near[n + 's'] = near[n.replace(/s$/, '')] = true; });
    const people = p.tags.some(function (t) { t = norm(t).replace(/s$/, ''); return PIC_PEOPLE[t] || PIC_BUSY[t]; });
    Object.keys(map).forEach(function (t) { if (p.tags.indexOf(t) < 0) map[t].forEach(function (id) { other[id] = true; }); });
    right.forEach(function (r) { topics[byId[r.id].topic || ''] = true; shown[E.display(byId[r.id])] = true; });
    const pool = Object.keys(live).filter(function (id) {
      const w = byId[id];
      if (!w || w.fn || shown[E.display(w)] || right.some(function (r) { return r.id === id; })) return false;
      return !means(w).some(function (m) { return near[m] || PIC_PLAIN[m] || (people && PIC_PEOPLE[m.replace(/s$/, '')]); });
    }).map(function (id) {
      const w = byId[id], verb = /^\s*to\s/i.test((w.ens || w.en)[0] || '');   // a doing word could be going on in almost any picture (eating, drinking): last
      return { id: id, score: (topics[w.topic || ''] ? 0 : 2) + (other[id] ? 1 : 0) - (verb ? 3 : 0) + Math.random() };
    }).sort(function (a, b) { return b.score - a.score; });
    return pool.slice(0, count).map(function (x) { return x.id; });
  }
  // 3 or 4 words of the picture (2 when a group has only 2 in it), the group's first; then wrong ones to make 5 or 6 chips
  function picSet(p, found, live) {
    const right = found.slice().sort(function (a, b) { return (b.mine - a.mine) || (Math.random() - 0.5); }).slice(0, 4);
    const wrong = picWrong(p, right, live, right.length >= 3 ? 2 : 3);
    if (right.length < 2 || wrong.length < 2) return null;
    return { p: p, right: right.map(function (r) { return r.id; }), wrong: wrong };
  }
  // A scene of the ladder (ladder.js sceneCard): its words in play to find, and wrong ones
  function sceneFor(c) {
    const p = PICS.filter(function (x) { return x.f === c.f; })[0];
    if (!p) return null;
    const mine = {};
    (c.ids || []).forEach(function (id) { mine[id] = true; });
    const live = picLive(mine), right = picRight(p, live, mine).filter(function (r) { return r.mine; });
    return right.length >= 2 ? picSet(p, right, live) : null;
  }
  function picMeaning(w) { return String(w.en[0] || '').replace(/\s*\([^)]*\)/g, '').trim(); }
  // ---- a hearing card (ladder.js hearCard): a sentence's recording plays; the player taps the words heard in it.
  // Right: 2 or 3 of its words (no little words); wrong: 3 words in play that look and sound close to them (Zug, Zeug),
  // never one whose form is in the sentence.
  function hearBare(w) {
    if (HEN) return HEN.bare(w);   // [en-hear]
    // [hear-he] Hebrew: the everyday spelling without nikud, final letters folded, an article ה or an infinitive's ל off
    if (HE) { const b = HEB.fold(w.de); return b.length > 3 && /^[הל]/.test(b) ? b.slice(1) : b; }
    return E.display(w).replace(/^(der|die|das|sich)\s+/i, '').toLowerCase();
  }
  // [en-hear] The English courses' hearing card (en, eh): which words are right and wrong, by ear (hear-en.js)
  const HEN = FLC === 'en' && window.KW_HEAR_EN ? window.KW_HEAR_EN(E, hearLike) : null;
  // How a word sounds, for picking sound-alikes: [hear-he] a Hebrew word by its transliteration (its letters leave the vowels out)
  // (a verb without its infinitive's le- / la-: the sentence says holchim, not lalechet)
  function hearSound(w) {
    if (!(HE && w.tr)) return hearBare(w);
    const verb = /^ל/.test(w.de) && (w.en || []).some(function (m) { return /^to /.test(m); });
    return HEB.trKey(verb ? w.tr.replace(/^l[aeiou]'?/, '') : w.tr);
  }
  // [hear-he] a chip is a word of its own: not a function word (German w.fn; Hebrew: pronouns, little words, question words)
  const HEAR_SMALL = HE ? { 'Pronouns': 1, 'Little words': 1, 'Question words': 1 } : {};
  function hearSmall(w) { return !!(w.fn || HEAR_SMALL[w.topic]); }
  function hearLike(a, b) {   // how close two words are: a shared start, shared letter pairs, a like length
    let p = 0;
    while (p < a.length && a[p] === b[p]) p++;
    const pairs = function (x) { const o = {}; for (let i = 0; i < x.length - 1; i++) o[x.substr(i, 2)] = (o[x.substr(i, 2)] || 0) + 1; return o; };
    const pa = pairs(a), pb = pairs(b);
    let n = 0, t = 0;
    Object.keys(pa).forEach(function (k) { t += pa[k]; if (pb[k]) n += Math.min(pa[k], pb[k]); });
    Object.keys(pb).forEach(function (k) { t += pb[k]; });
    return Math.min(p, 4) + (t ? 8 * n / t : 0) - Math.abs(a.length - b.length) * 0.3;
  }
  function hearFor(c, ids) {
    if (data.muted) return null;
    const t = HEAR_SENT.filter(function (x) { return x[0] === c.key; })[0];
    if (!t) return null;
    const inSent = {}, shown = {}, text = HE ? HEB.fold(t[0]) : t[0].toLowerCase();
    c.ids.forEach(function (id) { inSent[id] = true; });
    const right = (ids || c.ids.filter(function (id) { const w = byId[id]; return w && !hearSmall(w) && !data.ignored[id] && (!HEN || HEN.right(w, t[0])); })   // [en-hear] English: words heard in it
      .map(function (id) { return [Math.random(), id]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }).slice(0, 3));
    if (right.length < 2) return null;
    right.forEach(function (id) { shown[E.display(byId[id])] = true; if (HEN) shown['b:' + hearBare(byId[id])] = true; });
    const close = function (id) { const b = hearSound(byId[id]); return Math.max.apply(null, right.map(function (r) { return (HEN ? HEN.like : hearLike)(b, hearSound(byId[r])); })) + Math.random() * 0.5; };
    const bares = right.map(function (r) { return hearBare(byId[r]); });
    const kin = function (w) { const b = hearBare(w); return bares.some(function (r) { return b.indexOf(r) === 0 || r.indexOf(b) === 0; }); };   // berichten for Bericht: not wrong

    const wrong = [];
    metIds().filter(function (id) { const w = byId[id]; return !hearSmall(w) && !inSent[id] && !data.ignored[id] && !shown[E.display(w)] && text.indexOf(hearBare(w)) < 0 && !kin(w) && (!HEN || HEN.wrong(w, t[0], bares)); })
      .map(function (id) { return [close(id), id]; }).sort(function (a, b) { return b[0] - a[0]; })
      .forEach(function (x) { const d = HEN ? 'b:' + hearBare(byId[x[1]]) : E.display(byId[x[1]]); if (wrong.length < 3 && !shown[d] && !(HEN && wrong.some(function (o) { return HEN.kin(hearBare(byId[o]), hearBare(byId[x[1]])); }))) { wrong.push(x[1]); shown[d] = true; } });   // [en-hear] not close and closed
    if (wrong.length < 2) return null;
    return { p: { f: c.f || 'h:' + c.key }, right: right, wrong: wrong, hear: { de: t[0], en: t[1] } };
  }
  function hearSpeaker() {   // the speaker drawn where a picture would be
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    ['M11 5L6 9H2v6h4l5 4z', 'M15.5 8.5a5 5 0 0 1 0 7', 'M18.5 5.5a9 9 0 0 1 0 13'].forEach(function (d) { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); svg.appendChild(p); });
    return svg;
  }
  function showPic(set) {
    slideCard();
    if (set.single) {
      singleRecent = singleRecent.filter(function (f) { return f !== set.p.f; }).concat([set.p.f]).slice(-6);
    } else if (!set.hear) (data.pics || (data.pics = { recent: [] })).recent = data.pics.recent.filter(function (f) { return f !== set.p.f; }).concat([set.p.f]).slice(-10);
    save();
    setCard('is-pic');
    $('feedback').hidden = true;
    $('groupCard').hidden = true; $('artPick').hidden = true; $('verbSort').hidden = true;
    mode = 'pic';
    flag('de');
    $('label').textContent = T(set.hear ? 'Listen · tap the words you hear' : set.single ? 'Picture · which word is it?' : 'Picture · tap what you see');
    $('prompt').textContent = '';
    $('prompt').classList.remove('listening', 'sentence');
    setSub('');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const chips = set.right.map(function (id) { return { w: byId[id], ok: true }; }).concat(set.wrong.map(function (id) { return { w: byId[id], ok: false }; }))
      .map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    const key = (set.single ? 's/' : '') + set.p.f;
    const cur = current = { pic: { f: set.p.f, single: !!set.single, hear: set.hear || null, chips: chips, left: set.right.length, done: false }, word: null };
    const box = $('picCard'), frame = el('div', 'pic-frame'), img = document.createElement('img'), row = el('div', 'pic-chips');
    box.textContent = '';
    box.classList.toggle('pic-single', !!set.single);
    box.classList.toggle('pic-hear', !!set.hear);
    if (set.hear) {   // a hearing card: the speaker in the picture's place; the sentence written there once all is found
      const play = el('button', 'hear-play'), said = el('div', 'hear-said');
      play.type = 'button';
      play.setAttribute('aria-label', T('Play it again'));
      play.appendChild(hearSpeaker());
      play.addEventListener('click', function (e) { e.stopPropagation(); hearPlay(cur); });
      said.hidden = true;
      frame.classList.add('hear-frame');
      frame.appendChild(play);
      frame.appendChild(said);
      cur.pic.said = said; cur.pic.play = play;
    } else {
      img.className = 'pic-img';
      img.alt = '';
      img.decoding = 'async';
      img.onerror = function () { picFailed[key] = true; if (current === cur) next(); };   // no picture (offline, not stored yet): on to another card
      img.src = 'pics/' + key + '.webp';
      frame.appendChild(img);
    }
    box.appendChild(frame);
    chips.forEach(function (ch, k) {
      const b = el('button', 'pic-chip');
      b.type = 'button';
      b.dataset.k = k;
      const word = el('span', 'pic-w' + ((CO.id || 'de') === 'de' && gCls(ch.w) ? ' ' + gCls(ch.w) : ''), E.display(ch.w));   // German nouns in their article's colour
      word.dir = 'auto';
      b.appendChild(word);
      b.appendChild(el('span', 'pic-en', picMeaning(ch.w)));
      b.addEventListener('click', function (e) { e.stopPropagation(); picTap(ch); });
      ch.node = b;
      row.appendChild(b);
    });
    box.appendChild(row);
    box.hidden = false;
    document.body.classList.add('sorting');   // nothing to type: the keyboard steps back
    goLabel('skip');
    if (set.hear) setTimeout(function () { if (current === cur) hearPlay(cur); }, 350);   // after the card slid in
  }
  function hearPlay(cur) {   // the sentence's recording; the speaker glows while it plays
    const s = cur && cur.pic;
    if (!s || !s.hear || current !== cur) return Promise.resolve();
    s.play.classList.add('playing');
    const off = function () { s.play.classList.remove('playing'); };
    return sentDe(s.hear.de).then(off, off);
  }
  // A word found in the picture: a light review of its meaning (half an "almost"), as one card, with no rest or burst rules
  // (on the ladder: its meaning climbs to the picture step at most, as a picture card does; recognising is not recalling)
  function picCredit(w) {
    const it = data.lad.items[w.id + '|d2e'];
    if (it && it.step >= 1 && it.step < data.lad.p.picLift) it.step++;
  }
  function picTap(ch) {
    const s = current && current.pic;
    if (mode !== 'pic' || !s || s.done) return;
    const b = ch.node, voice = !data.muted && !window.KW_QUIET;
    b.classList.add('shown');   // its meaning under it, from now on
    if (!ch.ok) {   // not in the picture: a soft no, the chip breathes red and can be tapped again
      ch.tried = true;
      b.classList.add('tried');
      replay(b, 'pic-bad');
      clearTimeout(b.breathT);
      b.breathT = setTimeout(function () { b.classList.remove('pic-bad'); }, 380);
      nope();   // the same soft "nope" as every red shake
      s.slip = true;
      if (voice) sayNow(ch.w);
      return;
    }
    if (ch.found) { if (voice) sayNow(ch.w); return; }
    ch.found = true;
    b.classList.add('ok');
    if (!ladCard) picCredit(ch.w);   // a picture of the ladder is answered whole, below
    save();
    if (data.group) { groupHitMark(ch.w && ch.w.id); renderStats(); }   // a word found in a group's picture: its ring sparks too
    if (--s.left > 0) { if (voice) { tick(); wordSay(ch.w); } else chime(); return; }
    // all found: the last word to its end, the chime, a moment to look, the next card
    s.done = true;
    if (ladCard) { ladAnswer(s.slip ? 'almost' : 'right'); save(); }
    const cur = current;
    goLabel('next');
    if (s.hear) {   // a hearing card: the sentence written under the speaker, heard once more, then on
      chime();
      s.said.textContent = '';
      const said = s.said.appendChild(el('div', 'hear-de', s.hear.de));   // [en-hear] [hear-he] each line reads in its own direction
      said.dir = 'auto';
      if (HE) said.lang = 'he';
      s.said.appendChild(el('div', 'hear-en', s.hear.en)).dir = 'auto';
      s.said.hidden = false;
      autoGo(SAID_MOST + 900);
      const on = function () { setTimeout(function () { if (current === cur && mode === 'pic') next(); }, 500); };
      afterSpeech(wait(400).then(function () { return voice ? hearPlay(cur) : wait(1500); })).then(on, on);   // heard to its end, a breath
      return;
    }
    chime();   // the sound first, then the word
    // on as soon as the word is said (never longer than a moment); a single picture goes on at once, a scene keeps a short look
    // the chime, then the word said to its end (a moment for the chime first; never longer than ~3 s)
    autoGo(3200 + 300);
    const on = function () {
      if (current !== cur) return;
      setTimeout(function () { if (current === cur && mode === 'pic') next(); }, s.single ? 80 : 300);
    };
    (voice ? afterSpeech(wait(300).then(function () { return wordSay(ch.w); })) : Promise.race([wait(450), wait(s.single ? 1300 : 1700)])).then(on, on);   // the word said to its end
  }
  window.kwHearGo = function (text) {   // for tests: a hearing card of this sentence (or the first fitting one); its words met first
    const t = HEAR_SENT.filter(function (x) { return text ? x[0] === text : x[2].length >= 3 && x[0].length > (HE ? 20 : 30); })[0];   // [hear-he] Hebrew too
    if (!t) return null;
    t[2].forEach(function (id) { if (byId[id]) L.meet(data.lad, [byId[id]], 'test'); });
    let extra = 0;
    WORDS.forEach(function (w) { if (extra < 12 && !hearSmall(w) && !met(w.id)) { L.meet(data.lad, [w], 'test'); extra++; } });
    ladCard = null;
    const set = hearFor({ key: t[0], ids: t[2] });
    if (!set) return null;
    $('artPick').hidden = true; $('groupCard').hidden = true; $('verbSort').hidden = true;
    showPic(set);
    return { de: t[0], right: set.right, wrong: set.wrong };
  };
  window.kwPicGo = function (name) {   // for tests: this picture now (its words are brought into play first)
    const p = PICS.filter(function (x) { return x.f === name || x.f.indexOf(name) === 0; })[0];
    if (!p) return null;
    const map = picTags(), mine = {};
    const meet = function (id) { L.meet(data.lad, [byId[id]], 'test'); };
    p.tags.forEach(function (t) { (map[t] || []).slice(0, 1).forEach(function (id) { if (byId[id]) { meet(id); mine[id] = true; } }); });
    let extra = 0;   // and a few words from pictures with nothing of this one, for its wrong chips
    PICS.forEach(function (o) {
      if (extra >= 6 || o.tags.some(function (t) { return p.tags.indexOf(t) >= 0; })) return;
      o.tags.forEach(function (t) { const id = (map[t] || [])[0]; if (extra < 6 && id && byId[id] && !met(id)) { meet(id); extra++; } });
    });
    ladCard = null;
    const live = picLive(mine), set = picSet(p, picRight(p, live, mine), live);
    if (!set) return null;
    $('artPick').hidden = true; $('groupCard').hidden = true; $('verbSort').hidden = true;
    showPic(set);
    return { f: set.p.f, right: set.right, wrong: set.wrong };
  };

  // ---- a single-word picture card: one thing or one doing, and four words under it; one is right.
  // A gentle first meeting with a word (its first card in a round), and now and then in free play. The same taps as the picture card.
  const SINGLES = window.KW_SINGLES || [];
  let singleMapOf = null, singleIds = {}, singleWord = {}, singleRecent = [];
  function singleTags() {   // picture -> word ids, and word id -> its picture, for this course
    if (singleMapOf !== WORDS) {
      singleMapOf = WORDS;
      singleIds = window.KW_SINGLE_MAP ? window.KW_SINGLE_MAP(WORDS) : {};
      singleWord = {};
      SINGLES.forEach(function (p) { (singleIds[p.f] || []).forEach(function (id) { if (!singleWord[id]) singleWord[id] = p; }); });
    }
    return singleWord;
  }
  function isVerb(w) { return /^\s*to\s/i.test((w.ens || w.en)[0] || ''); }
  // Three wrong words: never one that means what the picture shows (or the answer), the same kind first (things or doings),
  // the round's other words first, then the words in play; too few: easy words of the same step or topic
  function singleWrong(id, p, group) {
    const means = window.KW_PIC_MEANS, ans = byId[id], verb = p.kind === 'action', bad = {}, shown = {}, mine = {}, out = [];
    means({ en: p.en }).concat(means(ans)).forEach(function (m) { bad[m] = true; });
    shown[E.display(ans)] = true;
    (group || []).forEach(function (x) { mine[x] = true; });
    const fits = function (w) {
      if (!w || w.id === id || w.fn || data.ignored[w.id] || shown[E.display(w)] || singleTags()[w.id] === p) return false;
      return !means(w).some(function (m) { return bad[m]; });
    };
    const take = function (ids, score) {
      ids.filter(function (x) { return fits(byId[x]); }).map(function (x) { return { id: x, s: score(byId[x]) + Math.random() }; })
        .sort(function (a, b) { return b.s - a.s; }).forEach(function (x) {
          const d = E.display(byId[x.id]), ms = means(byId[x.id]);
          if (out.length >= 3 || shown[d] || ms.some(function (m) { return bad[m]; })) return;   // two wrong words that mean the same: one of them
          shown[d] = true; out.push(x.id); ms.forEach(function (m) { bad[m] = true; });
        });
    };
    const live = picLive(mine);
    take(Object.keys(live), function (w) { return (isVerb(w) === verb ? 4 : 0) + (mine[w.id] ? 2 : 0); });
    if (out.length < 3) {   // the same beginner step, then the same topic: easy words, even if not in play yet
      const step = {}, near = [];
      STARTER_ALL.concat(STARTER_ALL.warm || []).forEach(function (g) { if (g.words.indexOf(id) >= 0) g.words.forEach(function (x) { step[x] = true; }); });
      WORDS.forEach(function (w) { if ((step[w.id] || (w.topic && w.topic === ans.topic)) && !/^[BC]/.test(w.lvl || '') && (w.diff || 1) <= 2) near.push(w.id); });
      take(near, function (w) { return (isVerb(w) === verb ? 4 : 0) + (step[w.id] ? 2 : 0); });
    }
    if (out.length < 3) take(WORDS.filter(function (w) { return !/^[BC]/.test(w.lvl || '') && (w.diff || 1) <= 1; }).map(function (w) { return w.id; }), function (w) { return isVerb(w) === verb ? 4 : 0; });   // still short: any easy word of the course (the picture always comes)
    return out;
  }
  function singleFor(id, group) {
    const p = singleTags()[id];
    if (!p || picFailed['s/' + p.f] || !window.KW_PIC_MEANS) return null;
    const wrong = singleWrong(id, p, group);
    if (wrong.length < 3) return null;
    return { p: p, right: [id], wrong: wrong, single: true };
  }
  window.kwSingleGo = function (name) {   // for tests: this single picture now (its word and the other pictures' words are brought into play first)
    const map = singleTags(), ids = Object.keys(map).filter(function (id) { return map[id].f === name; });
    if (!ids.length) return null;
    L.meet(data.lad, Object.keys(map).map(function (id) { return byId[id]; }).filter(Boolean), 'test');
    const set = singleFor(ids[0], null);
    ladCard = null;
    if (!set) return null;
    $('artPick').hidden = true; $('groupCard').hidden = true; $('verbSort').hidden = true;
    showPic(set);
    return { f: set.p.f, right: set.right, wrong: set.wrong };
  };

  // ---- a beginner's sentence: tiles in the right order, heard and understood, or a question heard and answered from tiles
  function ssText(gid, i) {
    const t = groupById[gid].sents[+i], me = data.me && data.me.name;
    if (!me || gid !== 'starter7' || +i !== 0) return t;
    return [t[0].replace(/\S+(?=[.!]?$)/, me + (/[.!]$/.test(t[0]) ? t[0].slice(-1) : '')), t[1].replace(MHE ? /\S+(?=\.?$)/ : /\b[A-Z][a-z]+(?=\.?$)/, me)];   // "My name is …" with the player's own name
  }
  function ssTokens(text) { return text.replace(/[¿?¡!;.,]/g, '').trim().split(/\s+/); }
  function ssSay(text) {   // the sentence's recording, or the device's voice
    const url = 'audio-sent/' + (FL === 'de' ? '' : FLC + '-') + sentKey(text) + '.mp3';
    if (data.muted && !voiceOn()) return Promise.resolve(false);
    if (FLC === 'en') return playUrl(url, text, '', SAY_START).then(function (ok) { return ok === false && navigator.onLine !== false ? playUrl(liveUrl(text, FLC), text, '', SAY_START) : ok; }).then(function (ok) { return ok === false ? speakAsync(text, 'de', VOICE_START) : ok; });   // the English course: the step sentences are recorded, the others go to the online voice
    return playUrl(url, text, '', SAY_START).then(function (ok) { return ok === false ? speakAsync(text, 'de', VOICE_START) : ok; });   // (a recording that stays silent: the voice, at once)
  }
  // English typed for a sentence heard: right when most of its words are there (articles and contractions aside)
  function enWords(text) {
    return String(text).toLowerCase().replace(/[’`]/g, "'").replace(/\bi'm\b/g, 'i am').replace(/\bit's\b/g, 'it is').replace(/\bi'd\b/g, 'i would').replace(/\bdon't\b/g, 'do not')
      .replace(/\bwhat's\b/g, 'what is').replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(function (w) { return w && !/^(a|an|the|please)$/.test(w); });
  }
  function enClose(typed, want) {
    const t = enWords(typed), w = enWords(want);
    if (!w.length) return false;
    let hit = 0;
    w.forEach(function (x) { if (t.some(function (y) { return y === x || (x.length > 3 && editDistance(x, y) <= 1); })) hit++; });
    return hit / w.length >= 0.75 && t.length <= w.length + 3;
  }
  // The group's words in a sentence (a verb by any of its forms, a noun with a plural ending, Hebrew with ה/ב/ל/ו… in front)
  const ssWordsMemo = {};
  function ssWords(gid, i) {
    const key = gid + '|' + i;
    if (ssWordsMemo[key]) return ssWordsMemo[key];
    const g = groupById[gid], text = lo(g.sents[+i][0]), toks = ssTokens(text).map(function (x) { return x.replace(/[¿?¡!;.,"'·]/g, ''); });
    const bare = function (s) { return lo(String(s).replace(/~.*$/, '').replace(/\s*\([^)]*\)/g, '').trim()); };
    const hit = function (tok, w) {
      if (tok === w) return true;
      if (w.length >= 4 && tok.indexOf(w) === 0 && tok.length - w.length <= 2) return true;   // Euro, Euros
      return HE && tok.length > w.length && /^[הבלוכמש]/.test(tok) && tok.slice(1) === w;   // השירותים
    };
    const out = g.words.filter(function (id) {
      const w = byId[id];
      if (!w) return false;
      const forms = (w.ml === 'de' ? [bare(w.de)].concat((w.deAlt || []).map(bare)).map(function (f) { return f.replace(/^to /, ''); }) : [bare(id)].concat((w.deAlt || []).map(bare)));   // the English course: its English words, "to" aside
      (verbForms(id) || []).forEach(function (f) { const p = String(f || '').split(/\s+/); if (p[0]) forms.push(lo(p[p.length - 1])); });
      return forms.some(function (f) {
        if (!f) return false;
        if (/\s/.test(f)) return (' ' + toks.join(' ') + ' ').indexOf(' ' + f + ' ') >= 0;   // a word of two (ein bisschen)
        return toks.some(function (tok) { return hit(tok, f); });
      });
    });
    ssWordsMemo[key] = out;
    return out;
  }
  // A sentence card may come once each group word in it was answered right in the round (the matching does not count),
  // and in a group of two waves only after the second board
  function ssWordsOk(gid, c) {
    if (c.ss === undefined) return true;
    if (data.group.wave === 1) return false;
    const g = groupById[gid], ok = data.group.ok || {};
    const list = c.part === 'reply' ? g.qa[+c.ss.slice(1)].map(function (k) { return String(k); }) : [c.ss];
    return list.every(function (i) { return ssWords(gid, i).every(function (id) { return ok[id]; }); });
  }
  window.kwSentWords = function (gid, i) { return ssWords(gid, i).slice(); };   // for tests
  window.kwSingleOf = function (id) { const p = singleTags()[id]; return p ? p.f : null; };   // for tests
  const SS_NEXT = { listen: 'tile' };   // a part comes once the one before it is done, two other cards later
  function ssReady(gid, c) {
    if (c.ss === undefined) return 1;
    const own = ssPart(gid, c.ss, c.part);
    if (own.m && data.group.n - own.at < 4) return 0.5;   // just missed: at least three other cards first
    if (c.part === 'tile') return 1;
    const g = groupById[gid];
    if (c.part === 'reply') return ssDone(gid, String(g.qa[+c.ss.slice(1)][1]), 'tile') ? 1 : 0;
    const before = SS_NEXT[c.part];
    if (!ssDone(gid, c.ss, before)) return 0;
    return data.group.n - ssPart(gid, c.ss, before).at >= 3 ? 1 : 0.5;   // 0.5: done, but only just
  }
  function ssResult(gid, i, part, right, text, extra) {
    if (part === 'heard') { data.sent.queue = []; if (roundAnswered(right ? 'right' : 'wrong')) data.sent.summary = ''; }   // a step's sentence heard again: on the ladder
    const p = ssPart(gid, i, part);
    p.w = (p.w || 0) + 1;   // times asked
    if (right) { p.r++; groupHitMark(); } else { p.m = 1; p.r = 0; }
    p.at = data.group ? data.group.n || 0 : 0;   // when it was last asked: a missed one waits a few cards before it comes again
    if (p.w >= 3) p.r = 2;   // asked three times: let go, done for the round
    mode = 'sorted';
    if (current && current.ssHush) chimeNow();   // a phone with the words still being said: the chime at once, over them (ssTiles)
    else if (right || (current && current.ssSlips)) chime(); else nope();
    setSub('');   // the result on the card itself: the sentence, green
    $('sub').className = 'sub ss-verdict ' + (right ? 'ok' : 'bad');
    $('sub').appendChild(el('span', 'ss-v', T(right ? '✓ Right' : '✗ Not quite · it is')));
    const said = el('span', 'ss-right');
    tapText(said, text);   // its words tapped for their meaning, as a story's
    $('sub').appendChild(said);
    if (extra) $('sub').appendChild(el('span', 'ss-en', extra));
    goLabel('next');
    shownNext(right ? 1500 : missRead(text), 8000);   // on by itself once seen (and said): no Continue to press
    save();
    renderStats();
  }
  function ssCard(gid, cls, label) {
    setCard(cls); $('feedback').hidden = true;
    $('label').textContent = T(groupById[gid].name) + ' · ' + T(label);
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    $('prompt').classList.remove('listening', 'sentence');
    $('prompt').title = '';
  }
  // the prompt as a speaker: tapped, the sentence is heard again
  function ssEar(text) {
    $('prompt').textContent = '🔊';
    $('prompt').classList.add('listening');
    $('prompt').title = T('Play it again');
    $('prompt').onclick = function (e) { e.stopPropagation(); ssSay(text); };
    setTimeout(function () { ssSay(text); }, 250);
  }
  // Tiles: the words of `answer` and two others, shuffled; tapped in order
  function ssTiles(gid, key, part, answer) {
    // (the owner) a few words a tile, as many tiles as the player's level (talkTiles: struggling 2, normal 3 or 4, strong 5);
    // a strong player gets two stray words from the circle's other sentences, a normal one one, a struggling one none
    const single = ssTokens(answer), lv = tierLv(), words = talkTiles(answer, single, lv), pool = [];
    groupById[gid].sents.forEach(function (x) { ssTokens(x[0]).forEach(function (w) { if (single.indexOf(w) < 0 && pool.indexOf(w) < 0) pool.push(w); }); });
    const extra = pool.sort(function () { return Math.random() - 0.5; }).slice(0, lv);
    const all = words.concat(extra).map(function (w) { return [Math.random(), w]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    const box = $('verbSort'), line = el('div', 'ss-line'), tiles = el('div', 'vs-tiles');
    line.dir = HE ? 'rtl' : 'ltr';
    box.textContent = '';
    box.appendChild(line);
    box.appendChild(tiles);
    // Word by word, like the matching board: the right next word lands at the end of the line (said at once);
    // another one stays where it is and shakes its head, a slip. The line full: right with no slip.
    const picked = [], cur = current;
    let slips = 0;
    // (ensent) Said as an ordering card says its words: the sentence's recording with its words' times (ordClip), one fluent
    // run while the words come in order; without one, word by word (ordSpeak). The recording is the step's own sentence: with
    // the player's name in it, the words up to the name come from it, the name is said alone.
    const g0 = groupById[gid], src = g0.sents[part === 'reply' ? +g0.qa[+String(key).slice(1)][1] : +key], orig = src ? src[0] : answer;
    ordClip(orig, ssTokens(orig));
    all.forEach(function (w) {
      const b = el('button', ('vs-tile ' + (w.indexOf(' ') < 0 ? tokCls(w) : '')).trim(), w);
      b.type = 'button';
      b.dir = 'auto';
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (mode !== 'tiles' || current !== cur || picked.indexOf(b) >= 0) return;
        if (w !== words[picked.length]) {   // not the next word (a twin of it would be: the same text)
          slips++;
          nope();
          shake(b);
          line.classList.remove('no'); void line.offsetWidth; line.classList.add('no');
          setTimeout(function () { line.classList.remove('no'); }, 450);
          return;
        }
        const glide = glideFrom(box, b, null, true);   // it glides into its place (the beginner's line: its next stage may come at once)
        b.kwWord = w;
        picked.push(b);
        tileOut(b);
        line.appendChild(b);
        glide();
        kfSync();
        line.classList.remove('got'); void line.offsetWidth; line.classList.add('got');
        setTimeout(function () { line.classList.remove('got'); }, 400);
        const voice = !data.muted && !window.KW_QUIET;   // a word placed is not said: the whole sentence is, once the line is full
        if (!COARSE || !voice) tick();   // each word as it is placed (the last one too); the whole sentence when the line is full, after them
        if (picked.length < words.length) return;
        line.classList.add('ok');
        cur.ssSlips = slips;   // a full line is a right one: its sound, also after slips
        cur.ssHush = voice && COARSE && ordPending();   // a phone: the chime at once all the same, over the words being said (ssResult)
        const keep = $('sub').innerHTML, keepCls = $('sub').className;
        ssResult(gid, key, part, slips <= 1, answer);   // one slip is forgiven
        // the verdict under the board, the line and the tiles left over stay where they are
        const ver = el('div', $('sub').className + ' ord-said');
        while ($('sub').firstChild) ver.appendChild($('sub').firstChild);
        $('sub').innerHTML = keep;
        $('sub').className = keepCls;
        if (slips) {
          ver.className = 'sub ss-verdict ok ord-said';
          const v = ver.querySelector('.ss-v');
          if (v) v.textContent = T(slips > 1 ? '✓ Done · {n} slips' : '✓ Done · {n} slip', { n: slips });
        }
        box.appendChild(ver);
        if (!voice) { ssSay(answer); return; }
        // then the whole sentence once the words end; just said in one go from its recording: not again
        ordThen(function () {
          if (!(orig === answer && (ordClipFluent(orig) || ordWhole(orig)))) ssSay(answer);
        });
      });
      tiles.appendChild(b);
    });
    box.hidden = false;
    document.body.classList.add('sorting');
    lineHold(line, words);
    kfHint(box);
    ordCoachSoon(tiles, words[0]);
    goLabel('skip');
    goSync();
  }
  function showTiles(gid, i) {
    const t = ssText(gid, i);
    lineMet(null, [t[0]]);   // [met] its words met
    mode = 'tiles';
    current = { ss: { gid: gid, i: i, part: 'tile', text: t[0] }, word: null, dir: 'e2d' };
    ssCard(gid, 'is-sort', 'build the sentence');
    flag('en');
    $('prompt').textContent = t[1];
    setSub('Tap the words in order');
    $('sub').className = 'sub';
    ssTiles(gid, i, 'tile', t[0]);
    sayText(t[1], 'en');
  }
  function showReply(gid, j) {
    const g = groupById[gid], q = ssText(gid, g.qa[j][0]), a = ssText(gid, g.qa[j][1]);
    lineMet(null, [q[0], a[0]]);   // [met] the words of the question and of its answer met
    mode = 'tiles';
    current = { ss: { gid: gid, i: 'q' + j, part: 'reply', text: a[0] }, word: null, dir: 'e2d' };
    ssCard(gid, 'is-sort', 'answer what you hear');
    flag('de');
    ssEar(q[0]);
    setSub(T('Someone says this to you. Answer: {a}', { a: a[1] }));
    $('sub').className = 'sub';
    ssTiles(gid, 'q' + j, 'reply', a[0]);
  }
  // Heard only: in a step the meaning is picked from three; heard again in the free game (later) it is typed in English
  function showListen(gid, i, later) {
    const g = groupById[gid], t = ssText(gid, i);
    lineMet(null, [t[0]]);   // [met] its words met
    if (later) {
      mode = 'question';
      current = { ss: { gid: gid, i: i, part: later ? 'heard' : 'listen', text: t[1], heard: t[0] }, word: null, dir: 'd2e', noFade: true };
      ssCard(gid, 'is-sent', later ? 'heard again' : 'listen');
      flag('de');
      ssEar(t[0]);
      setSub('Type what you hear, in English');
      goLabel('check');
      showAnswerBox(false, '');
      return;
    }
    mode = 'tiles';
    current = { ss: { gid: gid, i: i, part: 'listen', text: t[1], heard: t[0] }, word: null, dir: 'd2e' };
    ssCard(gid, 'is-sort', 'listen');
    flag('de');
    ssEar(t[0]);
    setSub('What does it mean?');
    $('sub').className = 'sub';
    const others = g.sents.map(function (x, k) { return ssText(gid, k)[1]; }).filter(function (x) { return x !== t[1]; }).sort(function () { return Math.random() - 0.5; }).slice(0, 2);
    const opts = others.concat([t[1]]).sort(function () { return Math.random() - 0.5; });
    const box = $('verbSort'), list = el('div', 'ss-picks'), cur = current;
    box.textContent = '';
    box.appendChild(list);
    opts.forEach(function (o) {
      const b = el('button', 'vs-tile ss-pick', o);
      b.type = 'button';
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (mode !== 'tiles' || current !== cur) return;
        const right = o === t[1];
        b.classList.add(right ? 'ok' : 'bad');
        if (!right) shake(b);
        ssResult(gid, i, 'listen', right, t[0], t[1]);
      });
      list.appendChild(b);
    });
    box.hidden = false;
    document.body.classList.add('sorting');
    goLabel('skip');
    goSync();
  }
  // the one typed beginner's sentence left: one heard again in the free game, its meaning typed in English
  function submitSS() {
    const c = current.ss, typed = (prefix + $('answer').value).trim();
    const right = !!typed && enClose(typed, c.text);
    if (!right) shake($('answer'));
    const only = boxOnly();   // typed on the lines: the answer shown in the box only
    if (right) abWave(); else if (only) abGold();
    $('answer').blur();
    ssResult(c.gid, c.i, c.part, right, c.heard, only ? '' : c.text);   // typed in English: nothing is said after it
    boxShown(only, right);
  }

  // A sentence of the steps, heard again in the free game: one every HEARD_EVERY cards, the one heard longest ago
  const HEARD_EVERY = 15;
  // ======== [suspect] "Who took the key?" (suspect.js): the hooks for the ladder ========
  // The ladder's card between beats takes turns, Market Pier, the Lazy Lagoon, then a case (ladder.js breakCard): course().suspect(S) says whether a case can be made
  // now (suspectCase), ladShow shows it (suspectStart), and each clue's words are booked as word answers of their meaning
  // side through the ladder (suspectResults). Also: a new game at A1 or A2 puts the words its level assumes high on the ladder (suspectKnown).
  const SUS = window.KW_SUSPECT || null;
  let susNext = null;   // the case made when the ladder asked if one could be (shown when its card comes)
  function susData() { return data.sus || (data.sus = { first: {} }); }
  function susClean(x) { const o = x && typeof x === 'object' ? x : {}; return { first: o.first && typeof o.first === 'object' ? o.first : {}, ride: Array.isArray(o.ride) ? o.ride.filter(Array.isArray).slice(-3) : [] }; }
  // A word a clue may use: a friend (its meaning at step 5 or more), known (a word set aside, or put high as known), or a
  // word of a beginner step or warm-up just finished (the first case)
  function susStepWord(id) { return STARTER_ALL.concat(STARTER_ALL.warm || []).some(function (g) { return !!data.groupDone['words:' + g.id] && g.words.indexOf(id) >= 0; }); }
  function susUsable(id) { return !!byId[id] && (!!data.ignored[id] || (met(id) && isFriend(id)) || susStepWord(id)); }
  // Words due first, then words still climbing; a close friend less often. fresh: the step just done, first of all.
  function susWeight(fresh) {
    return function (id) {
      if (fresh && fresh.indexOf(id) >= 0) return 6;
      const it = data.lad.items[id + '|d2e'];
      if (!it) return 0.4;
      if (it.due <= data.lad.n) return 4;
      return it.step >= 6 ? 1 : 2.5;
    };
  }
  // How hard (suspect.js TIERS): the ladder's tier (struggling 0, normal 1, strong 2)
  function suspectTier() { return { struggling: 0, normal: 1, strong: 2 }[L.tierOf(data.lad)] || 1; }
  function suspectCase(tier, fresh, any) {   // any: in a group round too (tests)
    if (!SUS || voiceOn() || (data.group && !fresh && !any)) return null;
    return SUS.make(FL, { usable: susUsable, weight: susWeight(fresh), tier: typeof tier === 'number' ? tier : suspectTier() });
  }
  // [rides] Platform Detective's case n (0, 1, 2): any word of the course a suspect can show (the player's own asked most),
  // never the clues of the ride's earlier cases (data.sus.ride), a kind of look not asked yet first (suspect.js rideCase).
  // cs.ride: a game, not a lesson: its words are never booked on the ladder (no step climbs, no friend made; suspectResults)
  function suspectRideCase(n) {
    if (!SUS || voiceOn()) return null;
    const d = susData();
    if (!n || !Array.isArray(d.ride)) d.ride = [];
    const cs = SUS.rideCase(FL, { usable: susUsable, exists: function (id) { return !!byId[id]; }, weight: susWeight(), tier: suspectTier() }, d.ride);
    if (!cs) return null;
    cs.ride = true;
    d.ride.push(cs.clues.map(function (o) { return { a: o.a, v: o.v, neg: o.neg }; }));
    return cs;
  }
  // the ladder asks (course().suspect); a beginner step or warm-up just done and its first case not had yet: that one (easy)
  function susCan() { const g = susFirstDue(); susNext = g ? suspectCase(0, g.words) : suspectCase(); if (g && susNext) susData().first[g.id] = true; return !!susNext; }
  function susFirstDue() { const d = susData(); return STARTER_ALL.concat(STARTER_ALL.warm || []).find(function (x) { return /^starter1$/.test(x.id) && !!data.groupDone['words:' + x.id] && !d.first[x.id]; }) || null; }
  // A case starts on its cover (as a story on its book): "Case · Listening", the title, a case file (its suspects peeking
  // out of it, a red CASE stamp slamming on, the key floating over its corner) and the three steps coming in one by one.
  // "Open the case" (the main button, Enter) swings the folder's flap open and the lineup begins (suspectPlay).
  // The full cover the first SUS_FULL times; then a short one: the title, the folder, the button.
  const SUS_FULL = 3;
  function suspectStart(cs, bare, n) {   // n: cases before it on this ride (then the short cover, "Case 2 of 3")
    mode = 'sort';
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    document.body.classList.add('sorting');   // the phone's keys fade, as on a board
    current = { sus: { cs: cs, cover: !bare }, word: null, dir: 'd2e' };
    if (bare) { suspectPlay(); return; }
    const cur = current, d = introData(), full = !n && (d.sus || 0) < SUS_FULL;
    d.sus = (d.sus || 0) + 1;
    setCard('is-sort is-sus is-cover' + (full ? '' : ' sus-short'));
    flag('de');
    const of = typeof n === 'number' && window.KW_RIDES && window.KW_RIDES.ROUNDS ? window.KW_RIDES.ROUNDS.detective : 0;
    $('label').textContent = of ? T('Case {a} of {b}', { a: n + 1, b: of }) : T('Case · Listening');   // [rides] Platform Detective: its 3 cases
    $('prompt').textContent = T('Who took the key?');
    setSub('');
    const box = $('verbSort');
    box.textContent = '';
    box.hidden = false;
    const folder = el('div', 'cf-folder'), paper = el('div', 'cf-paper'), front = el('div', 'cf-front');
    paper.innerHTML = SUS.DEFS + cs.people.map(function (p, i) { return SUS.draw(p, i + 1); }).join('');
    folder.appendChild(el('div', 'cf-tab'));
    folder.appendChild(el('div', 'cf-back'));
    folder.appendChild(paper);
    front.appendChild(el('span', '', T('Case file')));
    front.appendChild(el('b', '', T('The missing key')));
    front.appendChild(el('span', 'cf-count', T('{n} people · {m} clues', { n: cs.people.length, m: cs.clues.length })));
    folder.appendChild(front);
    folder.appendChild(el('div', 'cf-stamp', T('Case {n}', { n: String(d.sus).padStart(2, '0') })));
    const key = el('img', 'cf-key');
    key.src = 'icons/key.png';
    key.alt = '';
    folder.appendChild(key);
    folder.addEventListener('click', function (e) { e.stopPropagation(); suspectOpen(); });
    box.appendChild(folder);
    current.sus.folder = folder;
    if (full) {
      const steps = el('div', 'cf-steps');
      [['🎧', 'Listen to the witness'], ['🔎', 'Look at the lineup'], ['👆', 'Tap who did it']].forEach(function (s, i) {
        const row = el('div', 'sw-step cf-step'), txt = el('div');
        row.style.setProperty('--d', (1.3 + i * 1.1) + 's');
        row.appendChild(el('span', 'sw-n', String(i + 1)));
        row.appendChild(el('i', 'cf-ico', s[0]));
        txt.appendChild(el('b', '', T(s[1])));
        if (s[2]) txt.appendChild(el('span', '', T(s[2])));
        row.appendChild(txt);
        steps.appendChild(row);
      });
      box.appendChild(steps);
    }
    const alive = function () { return current === cur && cur.sus.cover; };
    introNotes(alive, [[900, 196, 'thud']], full ? 3 : 0);   // the stamp's thud; a note for each step (the short cover: none)
    goLabel('Open the case');
    goSync();
    setTimeout(function () { if (alive()) suspectOpen(); }, full ? 5000 : 1000);   // (the owner) no button: it opens by itself a second after it is all shown (its three steps in first)
    save();
  }
  // "Open the case": the folder's flap swings open (a soft low note), then the lineup
  function suspectOpen() {
    const c = current && current.sus;
    if (!c || !c.cover || c.opening) return;
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (still || !c.folder || !c.folder.isConnected) { suspectPlay(); return; }
    c.opening = true;
    c.folder.classList.add('open');
    introTone(196);
    const cur = current;
    autoGo(1000);   // the flap opening: Open the case is not shown again
    setTimeout(function () { autoGoEnd(cur); if (current === cur && c.cover) suspectPlay(); }, 1000);
  }
  window.kwSuspectOpen = suspectOpen;   // for tests
  // The lineup itself (suspect.js play): the witness's clues read, the suspects tapped
  function suspectPlay() {
    const cs = current.sus.cs;
    current.sus.cover = false;
    current.sus.folder = null;
    setCard('is-sort is-sus');
    flag('de');
    $('label').textContent = T('Lineup');
    $('prompt').textContent = T('Who took the key?');
    $('prompt').classList.add('sentence');
    const box = $('verbSort');
    box.textContent = '';
    box.hidden = false;
    const cur = current, sub = $('sub');
    SUS.play(box, cs, {
      T: T,
      say: function (text) { return current === cur ? ssSay(text) : Promise.resolve('stop'); },   // its recording (audio-sent/), else a voice
      hush: hush,
      alive: function () { return current === cur; },
      quiet: function () { return !!data.muted; },
      reduced: function () { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); },
      sfx: function (name) {
        fx.keep = true;
        try { if (name === 'stamp') nope(); else if (name === 'win') { fanfare(); confetti(); } else if (name === 'tick') tick(); } finally { fx.keep = false; }
      },
      // the #sub line: what to do next; kind 'bad' / 'good' as a verdict (its English under it), rtl: the line is Hebrew
      sub: function (main, more, kind, rtl, mrtl) {
        sub.textContent = '';
        sub.className = 'sub sus-sub' + (kind ? ' sus-' + kind : '') + (kind === 'bad' || kind === 'good' ? ' ss-verdict ' + (kind === 'good' ? 'ok' : 'bad') : '');
        const a = el('span', 'ss-v', main);
        a.dir = rtl ? 'rtl' : 'auto';
        sub.appendChild(a);
        if (more) { const b = el('span', 'ss-en', more); b.dir = mrtl ? 'rtl' : 'auto'; sub.appendChild(b); }
      },
      solved: function (res) {
        suspectResults(cs, res);
        if (window.KW_RIDES && window.KW_RIDES.gameOver) window.KW_RIDES.gameOver(true);   // [rides] Platform Detective: a case cracked
        mode = 'sorted';
        $('card').classList.add('is-correct');
        goLabel('next');
        shownNext(3000, 7000);   // the case solved: a moment to see it, then on by itself
        renderStats();
      }
    });
    goLabel('skip');
    goSync();
  }
  // Each clue word: a word answer of its meaning side (d2e). Right: the case solved, and no wrong pick was one its clue rules
  // out; wrong: a wrong pick its clue should have prevented. A case left unsolved books nothing (a skip is no answer).
  function suspectResults(cs, res) {
    if (cs.ride) return;   // [rides] Platform Detective: a game; its clue words climb nothing, make no friend
    (res.words || []).forEach(function (x) {
      const k = x.id + '|d2e', it = data.lad.items[k];
      if (!byId[x.id] || data.ignored[x.id] || !it) return;
      L.answer(data.lad, { type: 'word', key: k, id: x.id, dir: 'd2e', step: it.step }, x.ok ? (x.almost ? 'almost' : 'right') : 'wrong');
    });
    data.lad.t = Date.now();
    save();
  }
  function suspectGo(cs, bare, n) { slideCard(); setCard(''); $('feedback').hidden = true; suspectStart(cs, bare, n); save(); return true; }   // bare: straight to the lineup (tests)
  // A new game at A1 or A2: the words its level assumes (starter.js known) go on the ladder high, as known (step 6, both sides)
  const KNOWN_REST = 1e9;   // [level-pool] an A1 word an A2 player knows rests this many cards: for good
  function suspectKnown(lv) {
    // [level-pool] Hebrew A2 starts from nothing: no word assumed known, the A2 words only
    const fresh = {};   // the words the level check found new to the player are never assumed known
    (data.start && data.start.newIds || []).forEach(function (id) { fresh[id] = true; });
    const S = data.lad, k = HE && lv >= 2 ? [] : ((STARTER_ALL.known || [])[lv] || []).filter(function (id) { return byId[id] && !fresh[id]; });
    L.meet(S, k.map(function (id) { return byId[id]; }), 'known');
    k.forEach(function (id) { L.DIRS.forEach(function (d) { const it = S.items[id + '|' + d]; if (it) { it.step = 6; it.due = S.n + S.p.gaps[6]; } }); });
    // [level-pool] A2: every A1 word is known too: met, so sentences, questions and stories use it, but never asked as a card
    // (it rests on the ladder for good: no learning, friend or other card takes a resting word)
    const a1 = lv >= 2 && LEVELS && !HE ? WORDS.filter(function (w) { return w.lvl === 'A1' && !w.a2new && !w.custom && !data.ignored[w.id] && !S.words[w.id] && !fresh[w.id]; }) : [];
    L.meet(S, a1, 'known');
    a1.forEach(function (w) { S.park[w.id] = S.n + KNOWN_REST; L.DIRS.forEach(function (d) { const it = S.items[w.id + '|' + d]; if (it) { it.step = 6; it.due = S.n + KNOWN_REST; } }); });
    if (a1.length) courseC = null;
    if (k.length) courseC = null;
  }
  window.kwSuspectGo = function (tier, bare) { const cs = suspectCase(tier, null, true); return cs ? suspectGo(cs, bare) && { ans: cs.ans, n: cs.people.length, clues: cs.clues.map(function (c) { return c.text; }) } : null; };   // for tests: a case now
  window.kwSuspect = function () { return current && current.sus ? current.sus.cs : null; };   // for tests: the case on the card
  // ======== [/suspect] ========

  // ======== [story] Stories (story.js, stories.js): the hooks for the ladder and the card ========
  // The ladder's S slot asks course().story(S) on its story turn (ladder.js roundKinds); storyPick chooses the story (not read
  // yet, readable: 30% of its words met, at or below the level: the nearest level, then the highest share of words met).
  // The card: a title, the sentences one by one (a word tapped: its meaning in a bubble, and the word goes to
  // the player's cards, ladder.js lookedUp), then the questions (story.js plan) and what moved. Its answers are booked on
  // the ladder as word answers, but never count for the tier (that is the typed word cards' alone).
  const STY = window.KW_STORY || null, STORIES_ALL = window.KW_STORIES || {};
  let storyNext = null, storyIdxC = null, storyIdxW = null;
  storyReady = true;   // (the course built before this line: no story first yet; built again now)
  courseC = null;
  function storyData() { return data.story || (data.story = { read: {}, first: {}, ord: {} }); }
  function storyClean(x) { const o = x && typeof x === 'object' ? x : {}, ob = function (v) { return v && typeof v === 'object' ? v : {}; }; return { read: ob(o.read), first: ob(o.first), ord: ob(o.ord) }; }
  function storyList() { return STORIES_ALL[FL] || []; }
  function storyIdx() { if (!storyIdxC || storyIdxW !== WORDS) { storyIdxC = STY.index(WORDS, verbForms, lo); storyIdxW = WORDS; } return storyIdxC; }
  function storyWords(st) { return STY.words(st, storyIdx(), lo, FLC, FL); }
  // met: in play, or looked up / shown on a sentence card and waiting for its first card (S.wanted)
  function storyMetWord(id) { return met(id) || (data.lad.wanted || []).indexOf(id) >= 0; }
  function storyKnown(id) { return !!byId[id] && (storyMetWord(id) || !!data.ignored[id]); }
  // [met] every word of the course on a line shown (a sentence, a question and its answer, a beginner's sentence) is met
  // from then on: one not in play waits in S.wanted (as ladder.js shownMet does with a round's ids)
  function textIds(text) {
    if (!STY || !text) return [];
    const idx = storyIdx(), out = [];
    STY.tokens(String(text)).forEach(function (x) { const id = x.w && !STY.art(x.w, FL, lo) ? STY.match(x.w, idx, null, lo, FLC) : ''; if (id && byId[id] && out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function lineMet(ids, texts) {
    const S = data.lad;
    S.wanted = S.wanted || [];
    (texts || []).forEach(function (t) { ids = (ids || []).concat(textIds(t)); });
    const added = [];
    (ids || []).forEach(function (id) { if (id && byId[id] && !data.ignored[id] && !S.words[id] && S.wanted.indexOf(id) < 0) { S.wanted.push(id); if (!metNow(id)) added.push(id); } });
    return added;
  }
  // a word already counted as met some other way (Speed Dating's bank): not new again
  function metNow(id) { const S = data.lad; return !!(S.bank ? S.bank[id] && S.bank[id].n > 0 : S.lag && S.lag[id]); }
  // (the owner) a player whose own level is B1 or higher (Spanish) knows the little words: a story does not count them as met
  // (the A1 and A2 conjunctions, prepositions, pronouns and question words)
  const LITTLE_TOPICS = { Conjunctions: 1, Prepositions: 1, Pronouns: 1, 'Question words': 1 };
  function storySkipMet(id) {
    const w = byId[id];
    return !!w && (data.mode === 'b1' || data.mode === 'b2') && !!LITTLE_TOPICS[w.topic] && lvOf(w) !== 'b1' && lvOf(w) !== 'b2';
  }
  let lastStoryMet = [];   // the words the last story read brought in as met (its destination: "+n words met")
  window.kwTextIds = textIds;   // for tests
  function storyShare(st) { const ids = STY.idsOf(st, storyIdx(), lo, FLC, FL).filter(function (id) { return byId[id]; }); return ids.length ? ids.filter(storyKnown).length / ids.length : 0; }
  function storyStepDone(n) { const g = STARTER_ALL[n - 1]; return !!(g && data.groupDone['words:' + g.id]); }
  function storyLevel() { const lv = data.lad.level || 0; return lv > 0 ? lv : data.starter && data.starter.done ? 1 : 0; }
  function storyPick() {
    if (!STY) return null;
    const level = storyLevel();
    return STY.pick(storyList(), { level: level, read: function (id) { return !!storyData().read[id]; }, share: storyShare,   // readable only (story.js MIN met)
      open: function (st) { return st.lvl > 0 || level > 0 || storyStepDone(st.step || 1) || st.id === data.lad.storyTo; } });
  }
  // ---- [story first] The story the new words lead to (story.js target): chosen at the start (a beginner or A1 story at or
  // below the player's level, the fewest new words to readable), its running words (no names, no little words) put first
  // in the order new words come in (S.order, after the level check's new words), so the first Stranger Express rides bring
  // them; once it is read, the next one the same way (at or below the level), its words first of the words still to come.
  // Kept with the order on the ladder's state: S.storyTo (its id, '' none), S.storyN (how many were chosen; the first: a
  // beginner or A1 story), so a new order (the level chosen, start over) chooses again.
  function storyIds(st) { return STY.idsOf(st, storyIdx(), lo, FLC, FL).filter(function (id) { return byId[id] && !byId[id].custom && !data.ignored[id]; }); }
  function storyFront(S) {
    if (!storyReady || !STY || !Array.isArray(S.order) || !S.order.length) return false;
    const list = storyList(), d = storyData();
    if (!list.length || (S.storyTo && !d.read[S.storyTo] && list.some(function (x) { return x.id === S.storyTo; }))) return false;
    if (S.storyTo === '' && S.storyAt === S.order.length + ':' + Object.keys(d.read).length) return false;   // (none left: not sought again until one is read)
    const lv = storyLevel(), st = STY.target(list, { level: S.storyN ? lv : Math.min(1, lv), read: function (id) { return !!d.read[id]; }, ids: storyIds, met: storyMetWord });
    S.storyTo = st ? st.id : '';
    S.storyAt = S.order.length + ':' + Object.keys(d.read).length;
    if (!st) return false;
    S.storyN = (S.storyN || 0) + 1;
    const fresh = {}, isNew = {}, inOrder = {};
    S.order.forEach(function (id) { inOrder[id] = true; });
    const ids = storyIds(st).filter(function (id) { return !S.words[id] && inOrder[id]; });
    ids.forEach(function (id) { fresh[id] = true; });
    (data.start && data.start.newIds || []).forEach(function (id) { isNew[id] = true; });
    const head = S.order.filter(function (id) { return !fresh[id] && (S.words[id] || isNew[id]); });
    S.order = head.concat(ids, S.order.filter(function (id) { return !fresh[id] && !S.words[id] && !isNew[id]; }));
    S.newAt = 0;   // (the ladder's place in the order: found again)
    return true;
  }
  function storyTargetSt() { const t = storyReady ? data.lad.storyTo || '' : ''; return t ? storyList().find(function (x) { return x.id === t; }) || null : null; }
  function storyFrontIds() { const st = storyTargetSt(); return st ? storyIds(st) : []; }
  // its lines as sentences (course(): put in order, their meaning shown): [text, meaning, ids], key 'st:<story>:<line>'
  function storyLines() {
    const st = storyTargetSt();
    if (!st) return [];
    const out = [];
    st.s.forEach(function (x, i) {
      const t = storyLineOf('st:' + st.id + ':' + i);
      if (t && t[2].length) out.push({ key: 'st:' + st.id + ':' + i, ids: t[2], long: sentLong(t), story: true, top: 1, hear: false });
    });
    return out;
  }
  function storyLineOf(key) {
    const m = /^st:(.+):(\d+)$/.exec(key), st = m && storyList().find(function (x) { return x.id === m[1]; }), x = st && st.s[+m[2]];
    if (!x || !x[1]) return null;
    const ids = storyIds(Object.assign({}, st, { s: [x] }));
    return [x[0], x[1], ids.filter(function (id, i) { return ids.indexOf(id) === i; })];
  }
  function storyOk() { return !!STY && !voiceOn() && storyList().length > 0; }
  // the ladder asks (course().story): one can be shown now (not in a group round)
  function storyCan() { storyNext = storyOk() && !data.group ? storyPick() || storyForced() : null; return !!storyNext; }
  // (the owner) a new game's 5th ride is a story, always: none readable yet, the one the new words lead to (else the first unread, easiest)
  function storyForced() {
    if (!(window.KW_RIDES_OB && window.KW_RIDES_OB() === 'tales')) return null;
    const d = storyData(), list = storyList().filter(function (x) { return !d.read[x.id]; }).sort(function (a, b) { return (a.lvl || 0) - (b.lvl || 0); });
    return storyTargetSt() || list[0] || storyList()[0] || null;
  }
  function storyGo(st) { slideCard(); setCard(''); $('feedback').hidden = true; storyStart(st); save(); return true; }
  window.kwStoryGo = function (id) { const st = id ? storyList().find(function (x) { return x.id === id; }) : storyPick() || storyList()[0]; return st ? storyGo(st) && st.id : null; };   // for tests: a story now
  window.kwStory = function () { return current && current.story ? { id: current.story.st.id, phase: current.story.phase, at: current.story.at, qi: current.story.qi, qs: current.story.qs.map(function (q) { return q.kind + ':' + q.form; }) } : null; };   // for tests

  function storyStart(st) {
    const d = storyData(), ws = storyWords(st);
    d.read[st.id] = (d.read[st.id] || 0) + 1;
    if (st.id === data.lad.storyTo) courseC = null;   // [story first] read: the next story the new words lead to (course() → storyFront)
    const qs = STY.plan(st, { tier: data.lad.tier || 'normal', ws: ws.filter(function (x) { return x.id && byId[x.id]; }),
      step: function (id) { return met(id) ? L.meaningStep(data.lad, id) : 0; },
      skip: function (id) { const w = byId[id]; return !w || !!w.fn || !!data.ignored[id] || lo(STY.mainMeaning(w)) === lo(w.de.split('~')[0]); },   // never a word that means itself (so: so)
      content: function (id) { return STY.kindOf(byId[id]) !== 'other'; }, list: storyList(), seed: d.read[st.id], lo: lo, course: FL })
      .filter(function (q) { return q.kind === 'story' || q.kind === 'gist'; });   // at the end: 3 questions on the story, each of 2 (its words are asked sentence by sentence, storyAsk)
    current = { story: { st: st, ws: ws, phase: 'intro', at: -1, qi: -1, qs: qs, taps: {}, res: [], en: false, typing: false, asked: {} }, word: null, dir: 'd2e' };
    storyIntro();
  }
  function storyCard(label) {
    mode = 'story';
    abGhostsGone();   // nothing of an answer before (its lines' copy, letters in flight) stays over the story
    $('groupCard').hidden = true; $('picCard').hidden = true; $('artPick').hidden = true;   // (a story started straight from another card)
    setCard('is-sent is-story');
    flag('de');
    $('label').textContent = label;
    $('prompt').textContent = '';
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = false;
    const box = $('verbSort');
    if (current.story.ord) storyOrdOff();
    box.textContent = '';
    box.style.minHeight = '';
    box.hidden = false;
    document.body.classList.add('sorting');   // the phone's keys fade while reading
    current.story.typing = false;
    return box;
  }
  // A story's cover: its title (each word tapped: said, its meaning), and under it the story as a book, its front with a
  // picture of one of its words; "Open the story" swings the cover open (a swish, a thump, a warm chord), the first page
  // shows, and it comes up close into the reading.
  function storyIntro() {
    const c = current.story, st = c.st;
    const box = storyCard(T('Story') + ' · ' + T(['Beginner', 'A1', 'A2'][st.lvl || 0] || 'A1'));
    setSub('');
    const tl = el('div', 'st-line sc-title');
    tl.dir = 'auto';
    STY.words(Object.assign({}, st, { s: [[st.t[0], st.t[1]]] }), storyIdx(), lo, FLC, FL).forEach(function (x, k) {
      if (k) tl.appendChild(document.createTextNode(' '));
      const b = el('button', 'st-tok', x.t);
      b.type = 'button';
      b.addEventListener('click', function (e) { e.stopPropagation(); storyTap(x, b, tl); });
      tl.appendChild(b);
    });
    box.appendChild(tl);
    const en = el('div', 'st-title-en', st.t[1]);
    en.dir = 'auto';
    box.appendChild(en);
    const pic = storyCoverPic(c);
    const stage = el('div', 'sc-stage'), wrap = el('div', 'sc-wrap'), book = el('div', 'sc-book'), page = el('div', 'sc-page'), cover = el('div', 'sc-cover');
    const front = el('div', 'sc-face sc-front' + (pic ? '' : ' sc-nopic')), back = el('div', 'sc-face sc-back');
    stage.appendChild(el('div', 'sc-glow'));
    page.appendChild(el('i', 'sc-rule'));   // the inner page: paper and faint lines, no letters (the story itself is read at its own size)
    front.appendChild(el('i', 'sc-sh'));
    front.appendChild(el('div', 'sc-brand', 'KeyWord · ' + T('Stories')));
    if (pic) { const fr = el('div', 'sc-frame'), im = el('img'); im.src = pic; im.alt = ''; fr.appendChild(im); front.appendChild(fr); }
    const ft = el('div', 'sc-name', st.t[0]);
    ft.dir = 'auto';
    front.appendChild(ft);
    const meta = el('div', 'sc-meta');
    meta.appendChild(el('span', 'sc-lv', T(['Beginner', 'A1', 'A2'][st.lvl || 0] || 'A1')));
    meta.appendChild(el('span', '', T(st.s.length === 1 ? '{n} page' : '{n} pages', { n: st.s.length }) + (c.qs.length ? ' · ' + T(c.qs.length === 1 ? '{n} question' : '{n} questions', { n: c.qs.length }) : '')));
    front.appendChild(meta);
    back.appendChild(el('div', 'sc-ex'));
    cover.appendChild(front);
    cover.appendChild(back);
    book.appendChild(el('div', 'sc-pages'));
    book.appendChild(page);
    book.appendChild(cover);
    book.addEventListener('click', function (e) { e.stopPropagation(); storyOpen(); });
    wrap.appendChild(book);
    stage.appendChild(wrap);
    box.appendChild(stage);
    c.book = book;
    goLabel('Open the story');
    const me = current;
    setTimeout(function () { if (current === me && c.phase === 'intro' && !c.opening && book.isConnected) stage.classList.add('sc-tap'); }, 5000);   // (the owner) no button: the book is it; untouched 5 s, it glows to be tapped
    storySay(st.t[0]);
  }
  // The cover's picture: a word of the title first, then of the story (a scene before a single thing)
  function storyCoverPic(c) {
    const t = {}, ids = [];
    STY.words(Object.assign({}, c.st, { s: [[c.st.t[0], '']] }), storyIdx(), lo, FLC, FL).forEach(function (x) { if (x.id) t[x.id] = true; });
    Object.keys(t).concat(c.ws.map(function (x) { return x.id; })).forEach(function (id) { if (id && ids.indexOf(id) < 0) ids.push(id); });
    let any = null;
    for (let i = 0; i < ids.length; i++) {
      const p = lazyPicFor(ids[i]);
      if (!p) continue;
      if (p.kind === 'scene') return p.src;
      if (!any) any = p.src;
    }
    return any;
  }
  function storyOpen() {
    const c = current && current.story;
    if (!c || c.phase !== 'intro' || c.opening) return;
    const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (still || !c.book || !c.book.isConnected || !document.body.animate) { storyRead(0); return; }
    c.opening = true;
    tipsOff();
    // The cover's screen goes onto a layer over the board, where it is; under it the first page is laid out now, at its
    // final size (nothing of it moves or changes size after). The title fades, the cover swings open on its spine, and
    // the layer fades off the page: one motion of about 0.85 s, transform and opacity only.
    const box = $('verbSort'), r0 = box.getBoundingClientRect(), book = c.book;
    const bookT = getComputedStyle(book).transform;   // where its float is now: it settles from there, no snap
    const layer = el('div', 'sc-layer');
    while (box.firstChild) layer.appendChild(box.firstChild);
    c.hush = true;   // the sentence is said once the book is open
    storyRead(0);
    c.hush = false;
    c.opening = false; storyFit(true); c.opening = true;   // (the owner: nothing jumps) the page at its fitted size under the cover, never refitted once seen
    layer.style.height = r0.height + 'px';
    layer.style.padding = getComputedStyle(box).padding;
    layer.style.background = getComputedStyle($('card')).backgroundColor;   // it hides the page until it fades
    if (!document.body.classList.contains('phone')) box.style.minHeight = r0.height + 'px';   // the board keeps the cover's height while the story is read: nothing below it moves (a phone's board fills its card anyway)
    box.appendChild(layer);
    const anims = [];
    const go = function (node, frames, o) { const a = node.animate(frames, Object.assign({ fill: 'both' }, o)); anims.push(a); return a; };
    book.classList.add('open');
    go(book, [{ transform: bookT === 'none' ? 'none' : bookT }, { transform: 'translateX(48%)' }], { duration: 760, easing: 'cubic-bezier(.45,.05,.3,1)' });   // straightened, and moved so the open book is in the middle
    go(book.querySelector('.sc-cover'), [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-165deg)' }], { duration: 760, easing: 'cubic-bezier(.45,.05,.3,1)' });
    layer.querySelectorAll('.sc-title, .st-title-en').forEach(function (n) { go(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }); });
    go(layer, [{ opacity: 1 }, { opacity: 0 }], { delay: 470, duration: 380, easing: 'ease-in-out' });
    c.openAnims = anims;   // (for tests: sampled at any time of the opening)
    bookFx();
    const done = function () {
      if (!c.opening) return;
      c.opening = false;
      anims.forEach(function (a) { try { a.cancel(); } catch (e) { /* gone */ } });
      layer.remove();
      c.openAnims = null;
      if (current && current.story === c && c.phase === 'read') { storySayNow(); storyFitSoon(); storyCoachSoon(); if (!c.ask && !c.ord) storyAutoOn(1800); }   // (the first page with nothing asked: on by itself too)
    };
    setTimeout(done, 880);
  }
  window.kwStoryOpen = storyOpen;   // for tests
  window.kwStoryOpening = function () { const c = current && current.story; return c && c.openAnims ? c.openAnims : null; };   // for tests
  // A book opening: a paper swish as the cover turns (0-0.7 s), a soft thump as it lands (0.72 s), a warm little chord as
  // the page shows (from 0.8 s): with storyOpen's motion
  function bookFx() {
    if (!data.sound || document.hidden) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = window.KW_SND.live(); if (!audio) return;   // (now or not at all: none kept for later)
      const a = audio, t = a.currentTime, out = a.createGain();
      out.gain.value = 0.5;
      out.connect(window.KW_SND.out(a));
      const buf = a.createBuffer(1, Math.floor(a.sampleRate * 0.8), a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin(i / 900));
      const n = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      n.buffer = buf; f.type = 'bandpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.38); f.frequency.exponentialRampToValueAtTime(900, t + 0.72);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.16); g.gain.linearRampToValueAtTime(0.18, t + 0.5); g.gain.exponentialRampToValueAtTime(0.001, t + 0.76);
      n.connect(f); f.connect(g); g.connect(out); n.start(t);
      const th = a.createOscillator(), tg = a.createGain();
      th.frequency.setValueAtTime(150, t + 0.72); th.frequency.exponentialRampToValueAtTime(70, t + 0.92);
      tg.gain.setValueAtTime(0, t + 0.72); tg.gain.linearRampToValueAtTime(0.5, t + 0.74); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.97);
      th.connect(tg); tg.connect(out); th.start(t + 0.72); th.stop(t + 1.05);
      [523.25, 659.25, 783.99, 1046.5].forEach(function (hz, i) {
        const o = a.createOscillator(), og = a.createGain(), s0 = t + 0.8 + i * 0.07;
        o.type = 'triangle'; o.frequency.value = hz;
        og.gain.setValueAtTime(0, s0); og.gain.linearRampToValueAtTime(0.16, s0 + 0.02); og.gain.exponentialRampToValueAtTime(0.001, s0 + 1.4);
        o.connect(og); og.connect(out); o.start(s0); o.stop(s0 + 1.5);
      });
    } catch (e) { /* no sound */ }
  }
  // One sentence: its words as buttons (a tap: the meaning in a bubble over it), the sentences before it faded above
  function storyLine(si, opts) {
    const c = current.story, o = opts || {}, line = el('div', 'st-line' + (o.small ? ' st-small' : ''));
    line.dir = 'auto';
    c.ws.filter(function (x) { return x.si === si; }).forEach(function (x, k) {
      if (k) line.appendChild(document.createTextNode(' '));   // (a flex line shows no spaces; its text keeps them)
      if (o.gap && x.ti === o.gap.ti) { line.appendChild(el('span', 'st-tok st-gap', '_'.repeat(Math.max(3, Math.min(9, x.w.length))) + x.t.slice(x.t.indexOf(x.w) + x.w.length))); return; }
      const b = el(o.tap ? 'button' : 'span', 'st-tok' + (o.hit && x.ti === o.hit.ti ? ' st-hit' : ''), x.t);
      if (o.tap) { b.type = 'button'; b.addEventListener('click', function (e) { e.stopPropagation(); storyTap(x, b, line); }); }
      line.appendChild(b);
    });
    return line;
  }
  // The story so far, all of it: its title, the sentences read (white, a little smaller), the one being read (large). A new
  // sentence comes in under the others, which settle to their smaller size; the list scrolls up to show the whole story.
  function storyRead(i) { storyGlide(function () { storyRead0(i); }); }
  function storyRead0(i) {
    const c = current.story;
    $('card').classList.remove('st-asking');   // (the sentence before's word asked: its look goes with it)
    $('sub').style.minHeight = '';
    try {   // (the owner: every word of a story line read is met, to be practised later; the count in the header goes up at once)
      const ln = c.st.s[i];
      if (!c.newMet) c.newMet = lastStoryMet = [];
      if (ln) {
        const got = lineMet(textIds(Array.isArray(ln) ? ln[0] : ln).filter(function (id) { return !storySkipMet(id); }));
        if (got.length) { Array.prototype.push.apply(c.newMet, got); save(); renderStats(); }
      }
    } catch (e) { /* no words */ }
    autoGoEnd(current);   // (a wait cut short by Enter: its button back on the new step)
    const label = T('Story · {a}/{b}', { a: i + 1, b: c.st.s.length });
    let v = c.view;
    if (c.phase === 'read' && v && i === c.at + 1 && v.box.contains(v.list)) {   // on to the next sentence: in place
      c.at = i;
      $('label').textContent = label;
      v.list.querySelectorAll('.ord-tip').forEach(function (t) { t.remove(); });
      storyCoachOff(false);   // (the first stories' bubble that tells how: it goes with its sentence)
      v.cur.classList.remove('st-cur');
      v.cur.classList.add('st-past');
      v.cur.querySelectorAll('.st-ask').forEach(function (n) { n.classList.remove('st-ask'); });
      v.cur.querySelectorAll('.tipped').forEach(function (n) { n.classList.remove('tipped'); });
    } else {
      c.phase = 'read';
      c.at = i;
      const box = storyCard(label);
      v = c.view = { box: box, list: el('div', 'st-story'), cur: null };
      const head = el('div', 'st-head');
      const t0 = el('div', 'st-title', c.st.t[0]);   // (the title's meaning stays on the cover: here it would read as a sentence's)
      t0.dir = 'auto';
      head.appendChild(t0);
      v.list.appendChild(head);
      for (let k = 0; k < i; k++) { const p = storyLine(k, { tap: true }); p.classList.add('st-past'); v.list.appendChild(p); }
      box.appendChild(v.list);
      v.en = el('div', 'st-en');
      v.en.dir = 'auto';
      box.appendChild(v.en);
      v.tog = el('button', 'st-en-btn');
      v.tog.type = 'button';
      v.tog.addEventListener('click', function (e) {   // the meaning shown: this sentence's ordering is not asked
        e.stopPropagation();
        if (c.opening) return;
        c.en = !c.en;
        if (c.en && c.ord && !c.ord.done) storyOrdSkip(false);
        storyEn();
      });
      const row = el('div', 'st-btns');   // Meaning, and a speaker beside it: the sentence said again
      row.appendChild(v.tog);
      const hear = el('button', 'st-en-btn st-hear', '🔊');
      hear.type = 'button';
      hear.title = T('Hear it again');
      hear.setAttribute('aria-label', T('Hear it again'));
      hear.addEventListener('click', function (e) { e.stopPropagation(); storyReplay(); });
      row.appendChild(hear);
      box.appendChild(row);
      setSub('');
    }
    const line = storyLine(i, { tap: true });
    line.classList.add('st-cur');
    v.list.appendChild(line);
    v.cur = line;
    if (!c.hush) {   // (the first page under an opening cover: already in its place)
      line.classList.add('st-enter');
      void line.offsetWidth;   // its start (hidden, a little low) drawn first: then it glides in
      line.classList.remove('st-enter');
    }
    const end = function () { v.list.scrollTo({ top: v.list.scrollHeight, behavior: i ? 'smooth' : 'auto' }); };
    end();
    setTimeout(end, 380);   // once the sentence before has settled to its smaller size
    setSub('');
    $('sub').className = 'sub';
    c.en = false;   // each sentence: its meaning hidden, to be put in order (Meaning shows it instead)
    storyEn();
    if (!storyAsk(line)) storyOrd();   // its hardest word to translate first (typed); then its meaning put in order
    storyGoLabel();
    if (!c.ask && !c.ord && !c.hush) storyAutoOn(1800);   // (the owner) nothing asked on it: read, then on by itself
    if (!c.hush) { storySayNow(); storyFitSoon(); storyCoachSoon(); }
  }
  function storyGoLabel() {
    const c = current.story;
    if ((c.ask && !c.ask.done) || (c.ord && !c.ord.done)) { goLabel('skip'); return; }
    goLabel(c.at + 1 < c.st.s.length ? 'Next' : c.qs.length ? 'Questions' : 'Next');
  }
  // The sentence said (its promise kept: a sentence put in order goes on once it has been said)
  function storySayNow() {
    const c = current && current.story;
    if (!c) return;
    c.said = storyReplay() || Promise.resolve(false);
  }
  // The meaning of the sentence being read, under the story (shown when asked for)
  function storyEn() {
    const c = current.story, v = c.view;
    storyGlideFrom();   // (the meaning coming or going: the buttons under it glide, storyFit)
    v.en.textContent = c.st.s[c.at][1];
    v.en.hidden = !c.en;
    v.tog.textContent = T(c.en ? 'Hide meaning' : 'Meaning');
    storyFitSoon();
  }
  // The phone: a story's page always fits its room, whatever the sentence's length, its language and direction, the
  // keys up or down. Its parts never shrink into each other (story.css: each keeps its own height, the meaning and the
  // buttons always under the sentence); while they are taller than the room, a step at a time: smaller letters and
  // buttons (st-fit1); Meaning and the speaker up beside the card's name (st-fit2); smaller still (st-fit3); while a word
  // is typed, the ride's bar over the card steps aside for it (st-fit4); at the very last the page scrolls in its room,
  // the word asked kept in sight (st-fit-scroll). Asked anew whenever the page
  // changes (a sentence, the box coming or going, the meaning shown, the tiles) and when the screen does.
  const ST_FITS = ['st-fit1', 'st-fit2', 'st-fit3', 'st-fit4'];
  function storyFit(still) {   // still: no glide (the page not seen yet)
    const card = $('card'), box = $('verbSort'), c = current && current.story;
    const from = c && mode === 'story' && still !== true ? storyGlideFrom() : null;
    const was = box.scrollTop;   // (scrolled before: it stays where it was while what is asked is still in sight)
    card.classList.remove('st-fit1', 'st-fit2', 'st-fit3', 'st-fit4', 'st-fit-scroll');
    box.scrollTop = 0;
    storyFit.was = was;
    if (mode !== 'story' || !c || box.hidden || !document.body.classList.contains('phone')) return;
    if (c.opening) return;   // (the cover's layer over the page: asked again once it is open)
    // (the owner: a solid page) a size once needed stays to the story's end: its letters never grow back and shrink again
    const floor = c.fitFloor || (c.fitFloor = {});
    ['st-fit1', 'st-fit3'].forEach(function (k) { if (floor[k]) card.classList.add(k); });
    try { storyFit1(card, box, floor); } finally { ['st-fit1', 'st-fit3'].forEach(function (k) { if (card.classList.contains(k)) floor[k] = 1; }); if (from) storyGlideTo(from); }
  }
  function storyFit1(card, box, floor) {
    card.classList.add('st-measure');   // (no easing meanwhile: each step measured at its own size)
    const over = function () { return box.scrollHeight > box.clientHeight + 1; };
    try {
      for (let i = 0; i < ST_FITS.length && over(); i++) {
        if (ST_FITS[i] === 'st-fit4' && $('answerArea').hidden) continue;   // (only while a word is typed)
        card.classList.add(ST_FITS[i]);
        if (ST_FITS[i] === 'st-fit2' && !storyBtnsUp()) card.classList.remove('st-fit2');
      }
      if (card.classList.contains('st-fit2') && !storyBtnsUp()) card.classList.remove('st-fit2');   // (the card's name moved meanwhile)
      ['st-fit3', 'st-fit1'].forEach(function (k) {   // a later step made room enough: the earlier ones it no longer needs go
        if (!card.classList.contains(k) || floor[k] || over() || (k === 'st-fit1' && card.classList.contains('st-fit3'))) return;   // (fit3 is fit1's smaller still; a size the story needed before stays)
        card.classList.remove(k);
        if (card.classList.contains('st-fit2') && !storyBtnsUp()) { card.classList.add(k); storyBtnsUp(); return; }
        if (over()) { card.classList.add(k); if (card.classList.contains('st-fit2')) storyBtnsUp(); }
      });
      if (over()) {
        card.classList.remove('st-fit2');   // (scrolling: the buttons scroll with the page, never cut off over it)
        card.classList.add('st-fit-scroll');
        const t = box.querySelector('.st-cur .st-ask') || box.querySelector('.st-cur');
        box.scrollTop = storyFit.was || 0;
        if (t) { const b = box.getBoundingClientRect(), r = t.getBoundingClientRect(); if (r.bottom > b.bottom || r.top < b.top) box.scrollTop += r.top - b.top - 4; }
      }
    } finally {
      void card.offsetWidth;
      card.classList.remove('st-measure');
    }
  }
  // (the owner: nothing on a story's page jumps) the page's parts where they were (storyGlideFrom) and where they are now:
  // each one that moved glides from its old place to the new one (a part that just came in fades in). A change of the page
  // marks its start (storyGlideFrom); storyFit, which follows every change, glides it (storyGlideTo); storyGlide(fn): both.
  function storyGlideParts() {
    const box = $('verbSort');
    const aa = $('answerArea');   // (the box too: fading out after an answer, it moves with the page, never a step)
    return box.hidden ? [] : Array.from(box.querySelectorAll(':scope > :not(.sc-layer):not(.st-leave), :scope > .st-story > *')).concat(aa.hidden ? [] : [aa]);
  }
  function storyGlideFrom() {
    const c = current && current.story;
    if (!c || !document.body.classList.contains('phone') || !knewMotion()) return null;
    if (c.glide && (c.hold > 0 || Date.now() - c.glide.at < 60)) return c.glide;   // (one change: its first look kept until storyFit glides it; storyGlide: until its end)
    const m = new Map();
    storyGlideParts().forEach(function (n) { const r = n.getBoundingClientRect(); m.set(n, r.height || r.width ? r : null); });
    return (c.glide = { at: Date.now(), m: m });
  }
  function storyGlideTo(from) {
    const c = current && current.story;
    if (!from || !c || from !== c.glide || c.hold > 0) return;   // (inside storyGlide: the whole change glides at its end)
    c.glide = null;   // (used: the next change takes a look of its own)
    // measured in the same moment as its look before: a glide still running is in both, so only the page's change counts;
    // the new glide is added to it (composite add), never restarted
    storyGlideParts().forEach(function (n) {
      if (!from.m.has(n)) return;   // (new: its own way in, as a new sentence's)
      const was = from.m.get(n);
      // (the owner: smooth) a glide still running stops where it is now on screen (its look before was taken with it),
      // and one glide goes from there to the new place: glides never pile up and overshoot
      const old = n.getAnimations ? n.getAnimations().filter(function (x) { return x.id === 'st-glide'; }) : [];
      old.forEach(function (x) { x.cancel(); });
      const r = n.getBoundingClientRect();
      if (!r.height && !r.width) return;
      if (!was) { n.animate([{ opacity: 0 }, { opacity: getComputedStyle(n).opacity }], { duration: 300, easing: 'ease-out' }); return; }
      const dx = was.left - r.left, dy = was.top - r.top;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      n.animate([{ transform: 'translate(' + dx + 'px, ' + dy + 'px)' }, { transform: 'translate(0, 0)' }], { id: 'st-glide', duration: 380, easing: 'cubic-bezier(.2, .8, .2, 1)', composite: 'add' });
    });
  }
  function storyGlide(fn) {   // fn's changes, all of them, as one glide (a storyFit inside it measures, the glide waits for the end)
    const c = current && current.story, from = storyGlideFrom();
    if (c && from) c.hold = (c.hold || 0) + 1;
    try { fn(); } finally { if (c && from) c.hold--; if (from) storyGlideTo(from); }
  }
  // st-fit2: Meaning and the speaker on the line of the card's name (its far end), if they fit there beside it
  function storyBtnsUp() {
    const box = $('verbSort'), row = box.querySelector(':scope > .st-btns'), lab = $('label'), sub = $('sub'), fl = $('flag');
    if (!row || !lab.textContent || !lab.getClientRects().length) return false;
    const b = box.getBoundingClientRect(), l = lab.getBoundingClientRect(), r = row.getBoundingClientRect();
    const text = function (n) { if (!n.textContent || !n.getClientRects().length) return null; const rg = document.createRange(); rg.selectNodeContents(n); return rg.getBoundingClientRect(); };
    const f = fl && fl.getClientRects().length ? fl.getBoundingClientRect().bottom : -Infinity;
    // its foot on the name's line (the question under it stays clear), never up into the flag
    const top = Math.max(l.bottom + 1 - r.height, f + 1);
    row.style.setProperty('--st-bt', (top - b.top).toFixed(1) + 'px');
    const r2 = row.getBoundingClientRect();
    const clear = function (t) { return !t || r2.left >= t.right + 8 || r2.right <= t.left - 8 || r2.bottom <= t.top + 3 || r2.top >= t.bottom - 3; };   // (a line's box is a little taller than its letters)
    return clear(text(lab)) && clear(text(sub));   // (the name's and the question's own letters: never under the buttons)
  }
  function storyFitSoon() {
    storyFit();
    afterPaint(storyFit);
    clearTimeout(storyFitSoon.t);
    storyFitSoon.t = setTimeout(storyFit, 450);   // (the keys and the lines settled)
  }
  window.addEventListener('resize', function () { if (mode === 'story') storyFitSoon(); });
  window.kwStoryFit = function () { storyFit(); return ['st-fit1', 'st-fit2', 'st-fit3', 'st-fit4', 'st-fit-scroll'].filter(function (k) { return $('card').classList.contains(k); }).join(' '); };   // for tests
  // ---- each sentence's meaning put in order, as an ordering card's English: its words as tiles (the same tiles, line and
  // feedback), tapped into the line in order. A wrong word: it shakes its head, the line too, the right next one nods in
  // green (a slip). All in: a soft chime, the meaning stays on the line, and the story goes on by itself once the sentence
  // has been said. Meaning (the sentence's meaning shown) or Skip: not asked for that sentence. Booked lightly: on the
  // story's own record (data.story.ord: sentences built, of them without a slip, skipped), never on the ladder or the tier.
  // ---- each sentence: its hardest word marked, its meaning typed (a tap on it: the answer). Hardest: a word not met yet,
  // else the lowest on its ladder, a friend last; never a little word (der, und), a name, a word that means itself, one put
  // aside, or one asked already in this story. A noun, verb or adjective before another, the longer first. Booked as a
  // story's meaning question (storyBook). Then the sentence's meaning put in order, as before.
  function storyAskPick(si) {
    const c = current.story, S = data.lad;
    const rank = function (id) { return !met(id) ? 0 : isFriend(id) ? 10 : 1 + L.meaningStep(S, id) / 10; };
    const ok = c.ws.filter(function (x) {
      const w = x.si === si && x.id && !x.art && byId[x.id];
      return w && !w.fn && !data.ignored[x.id] && !c.asked[x.id] && lo(STY.mainMeaning(w)) !== lo(w.de.split('~')[0]) && lo(STY.mainMeaning(w)) !== lo(x.w);
    });
    ok.sort(function (a, b) {
      return (rank(a.id) - rank(b.id)) || ((STY.kindOf(byId[a.id]) === 'other') - (STY.kindOf(byId[b.id]) === 'other')) || (b.w.length - a.w.length);
    });
    return ok[0] || null;
  }
  function storyAsk(line) {
    const c = current.story, x = storyAskPick(c.at);
    c.ask = null;
    if (!x) return false;
    c.asked[x.id] = true;
    c.ask = { kind: 'mean', id: x.id, w: x.w, ti: x.ti, si: c.at, done: false, on: false, timer: 0 };
    storyOrdOff(true);
    const tok = line.querySelectorAll('.st-tok')[c.ws.filter(function (y) { return y.si === c.at; }).indexOf(x)];
    storyGlideFrom();   // (the page as it was: what moves now glides, storyFit)
    if (tok) tok.classList.add('st-ask');
    $('card').classList.add('st-asking');   // (the phone: the sentence alone while its word is typed)
    // (its line kept in sight by storyFit: its own scroll, gliding; never a jump of the page after the glide)
    setSub(T('What does {w} mean here? Type it', { w: x.w }));
    storyTypeBox(false, '');
    storyFitSoon();
    return true;
  }
  function storyAskTyped() {
    const c = current.story, a = c.ask, t = typed().trim();
    if (!a || a.done) return;
    // a story's page moves as the box goes (the sentence's other lines come back): no copy of the lines is left where the
    // box was (abWave, abGold would float over the story); the answer is told in the verdict line instead, in green when
    // right (the card's green line too), and the word asked turns green in the sentence
    if (!t) { storyAskDone('skip', false); boxShown(false, false); return; }
    let g = E.grade(byId[a.id], 'd2e', t, WORDS).grade;
    if (g === 'correct' && current.hint) g = 'almost';   // with the hint (abHint): helped
    if (g === 'wrong') shake($('answer')); else okLine();
    storyAskDone(g === 'correct' ? 'right' : g === 'almost' ? 'almost' : 'wrong', false);
    boxShown(false, g !== 'wrong');
  }
  // (the owner: smooth like butter) the line over the board keeps the room it had: a verdict there never pushes the page down
  function subKeep() { const sub = $('sub'), h = sub.offsetHeight; if (h) sub.style.minHeight = Math.max(h, parseFloat(sub.style.minHeight) || 0) + 'px'; }
  function storyAskDone(result, only) {
    const c = current.story, a = c.ask, cur = current;
    if (!a || a.done) return;
    storyGlideFrom();   // (the page as it was, before the verdict and the box going: all of it glides, storyFit)
    subKeep();
    a.done = true;
    a.result = result;
    storyBook(a.id, 'd2e', result);
    c.res.push({ id: a.id, result: result });
    const right = result === 'right' || result === 'almost';
    if (right) rightAnswer(); else if (result !== 'skip') buzz();
    setSub('');
    const sub = $('sub'), w = byId[a.id];
    sub.className = 'sub ss-verdict ' + (right ? 'ok' : 'bad');
    sub.appendChild(el('span', 'ss-v', T(result === 'right' ? '✓ Right' : result === 'almost' ? 'Close enough' : result === 'skip' ? 'Here it is' : 'Not quite')));
    const m = el('span', 'ss-en', a.w + ' = ' + (w ? STY.mainMeaning(w) : ''));
    m.dir = 'auto';
    if (!only) sub.appendChild(m);
    const tok = c.view && c.view.cur && c.view.cur.querySelector('.st-ask');
    if (tok) tok.classList.add(right ? 'st-ask-ok' : 'st-ask-no');
    c.typing = false;   // (st-asking stays to the sentence's end: its line keeps its place, storyRead takes it off)
    save();
    renderStats();
    storyGoLabel();
    storyFit();   // (the verdict: in the room the question had)
    // (the owner: smooth) the box fades out where it is, then the page glides into its room (never gone in one frame)
    const ar = $('answerArea'), gone = function () {
      ar.style.opacity = ''; ar.style.transition = '';   // (always: the next box shows whole)
      if (current !== cur || c.typing) return;
      storyGlideFrom();
      ar.hidden = true;
      document.body.classList.add('sorting');
      storyFitSoon();   // (the box gone: the page has its room back)
    };
    if (knewMotion() && !ar.hidden) { ar.style.transition = 'opacity .18s ease'; ar.style.opacity = '0'; setTimeout(gone, 190); } else gone();
    // on by itself to its meaning in order: once the word has been said (at least a moment to see the answer, at most 3 s)
    const t0 = Date.now(), least = right ? 1100 : 1700, q = { kind: 'mean', id: a.id };
    autoGo(SAID_MOST + least);   // no button meanwhile
    const on = function () {
      a.timer = setTimeout(function () { autoGoEnd(cur); if (current === cur && c.phase === 'read' && c.ask === a) storyAskOn(); }, Math.max(0, least - (Date.now() - t0), abWaveLeft() + 250));   // (the green wave seen to its end first)
    };
    afterSpeech(result === 'skip' ? null : storyAnswerSay(q)).then(on, on);   // said to its end, a breath
  }
  function storyAskOn() {
    abGhostsFade();   // the story's layout moves on: the answer's lines (the wave's copy) go, never left floating over it
    const c = current.story, a = c.ask;
    if (!a || a.on) return;
    a.on = true;
    clearTimeout(a.timer);
    autoGoEnd(current);
    storyGlideFrom();
    $('sub').style.minHeight = '';
    $('sub').className = 'sub';
    setSub('');
    storyOrd();
    storyGoLabel();
    if (!c.ord) storyAutoOn(1400);   // (the owner) no meaning to put in order: on by itself, no Next
    storyFitSoon();
    storyCoachSoon();   // (the first story: how a word's meaning is seen, once the word asked is done)
  }
  window.kwStoryAsk = function () { const c = current && current.story, a = c && c.ask; return a ? { id: a.id, w: a.w, en: byId[a.id] ? STY.mainMeaning(byId[a.id]) : '', done: a.done, on: a.on, result: a.result || '' } : null; };   // for tests
  // At most n tiles: the words in order, joined into n runs as even as can be (9 words, 4 tiles: 3 2 2 2)
  function tilesGroup(words, n) {
    if (words.length <= n) return words;
    const out = [], base = Math.floor(words.length / n), extra = words.length % n;
    let at = 0;
    for (let k = 0; k < n; k++) { const len = base + (k < extra ? 1 : 0); out.push(words.slice(at, at + len).join(' ')); at += len; }
    return out;
  }
  window.kwTilesGroup = tilesGroup;   // for tests
  function storyOrdOff(leave) {   // leave: the sentence before's line fades up and away where it is (out of the flow at once)
    const c = current.story, o = c.ord;
    c.ord = null;
    if (!o) return;
    clearTimeout(o.timer);
    const w = o.wrap;
    if (!w || !w.parentNode) return;
    if (!leave || !w.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) { w.remove(); return; }
    // (the owner: nothing jumps) it fades where it is on a layer of its own over the page, out of the page's room: a page
    // that scrolls in its room never scrolls to it, nor back once it is gone
    const box = w.parentNode, card = $('card'), cr = card.getBoundingClientRect(), br = box.getBoundingClientRect(), wr = w.getBoundingClientRect();
    const host = el('div', box.className + ' st-leave-host');
    host.style.cssText = 'position:absolute;margin:0;padding:0;pointer-events:none;overflow:visible;z-index:2;min-height:0;height:0;left:' + (br.left - cr.left) + 'px;top:' + (br.top - cr.top) + 'px;width:' + br.width + 'px;';
    w.classList.add('st-leave');
    w.style.cssText = 'position:absolute;margin:0;pointer-events:none;left:' + (wr.left - br.left) + 'px;top:' + (wr.top - br.top) + 'px;width:' + wr.width + 'px;';
    host.appendChild(w);
    card.appendChild(host);
    w.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    setTimeout(function () { host.remove(); }, 240);
  }
  // The tiles come in one by one from below (a soft ease, 70 ms apart) once their sentence is there: after the book has
  // opened, or after the line before has gone
  function storyOrdIn(o, base) {
    if (!document.body.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const anims = [o.line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: base, easing: 'ease-out', fill: 'backwards' })];
    o.items.forEach(function (it, k) {
      anims.push(it.node.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, delay: base + 60 + k * 70, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards' }));
    });
    o.inAnims = anims;
    setTimeout(function () { anims.forEach(function (a) { try { a.finish(); } catch (e) { /* gone */ } }); }, base + 60 + o.items.length * 70 + 480);   // (a page that draws no frames: in their places)
  }
  function storyOrd() {
    abGhostsFade();
    const c = current.story, v = c.view, mean = c.st.s[c.at][1] || '';
    const leaving = !!(c.ord && c.ord.wrap && c.ord.wrap.parentNode);
    storyOrdOff(true);
    const caps = c.caps || (c.caps = STY.meanCaps(c.st)), lv = tierLv(), one = STY.meanTiles ? STY.meanTiles(mean, caps) : [];
    // (the owner) as many tiles as the player's level: normal up to 4 as ever, struggling 2, strong up to 5 (talkTileCount)
    let words = STY.meanCuts ? (lv === 1 ? STY.meanCuts(mean, caps, 4, ML) : talkTileCount(one.length, lv)[1] >= one.length ? one : STY.meanCuts(mean, caps, talkTileCount(one.length, lv)[1], ML, { exact: true, min: talkTileCount(one.length, lv)[0], lean: talkTileCount(one.length, lv)[2] || undefined })) : tilesGroup(one, 4);   // (cut where a reader would pause)
    if (!words || !words.length) words = STY.meanCuts ? STY.meanCuts(mean, caps, 4, ML) : tilesGroup(one, 4);
    if (c.en || words.length < 2) return;
    const wrap = el('div', 'st-ord'), tiles = el('div', 'vs-tiles ord-tiles st-ord-tiles'), line = el('div', 'vs-bin ss-line ord-line st-ord-line');
    if (/[֐-׿]/.test(mean)) tiles.dir = line.dir = 'rtl';   // a Hebrew meaning is put in order from the right
    wrap.appendChild(line);   // the meaning's line right under the story, the words to put on it under that
    wrap.appendChild(tiles);
    v.box.insertBefore(wrap, v.en.nextSibling);
    const items = ordShuffle(words), o = c.ord = { si: c.at, words: words, items: items, placed: [], miss: 0, tiles: tiles, line: line, wrap: wrap, done: false, timer: 0 };
    items.forEach(function (it) {
      const b = el('button', 'vs-tile', it.text);
      b.type = 'button';
      b.dir = 'auto';
      it.node = b;
      b.addEventListener('click', function (e) { e.stopPropagation(); if (current && current.story === c && c.ord === o) storyOrdTry(it); });
      tiles.appendChild(b);
    });
    lineHold(line, words);
    ordCoachSoon(tiles, words[0]);
    tiles.style.minHeight = Math.ceil(tiles.getBoundingClientRect().height) + 'px';   // its room stays as its words leave: nothing under it moves
    storyOrdIn(o, c.hush ? 880 : leaving ? 260 : 200);
    setSub('Put its meaning in order');
    storyFitSoon();
  }
  function storyOrdTry(it) {
    const c = current.story, o = c.ord;
    if (!o || o.done || c.opening || it.placed || o.items.indexOf(it) < 0) return;
    if (it.text === o.words[o.placed.length]) { storyOrdPlace(it); return; }
    o.miss++;   // not the next word: it stays and shakes its head, the line too, softly; the right next one nods in green
    fx.keep = true; try { nope(); } finally { fx.keep = false; }
    shake(it.node);
    o.line.classList.remove('no'); void o.line.offsetWidth; o.line.classList.add('no');
    setTimeout(function () { o.line.classList.remove('no'); }, 450);
    const right = o.items.find(function (x) { return !x.placed && x.text === o.words[o.placed.length]; });
    if (right) { const b = right.node; b.classList.remove('yes'); void b.offsetWidth; b.classList.add('yes'); setTimeout(function () { b.classList.remove('yes'); }, 900); }
  }
  function storyOrdPlace(it) {
    const c = current.story, o = c.ord;
    const glide = glideFrom($('verbSort'), it.node);
    it.placed = true;
    it.node.classList.remove('yes');
    tileOut(it.node);   // its place among the words stays, empty: the words left never move under the finger
    o.line.appendChild(it.node);
    o.placed.push(it);
    const line = o.line;
    if (!line.classList.contains('got')) { line.classList.add('got'); setTimeout(function () { line.classList.remove('got'); }, 400); }
    glide();
    if (o.placed.length < o.items.length) { tick(); return; }
    o.done = true;   // all in: the meaning stays on its line, in green
    storyGlideFrom();   // (the owner: smooth) the tiles' room going, the verdict coming: the page glides there (storyFit)
    line.classList.add('ok');
    afterPaint(function () { chime(); });
    // the meaning (English, or Hebrew) is not said, not word by word, not as a whole: only the course's own language is
    c.said = Promise.resolve(false);
    storyOrdBook(o.miss ? 'slip' : 'right');
    $('sub').className = 'sub ss-verdict ok';
    setSub(T(o.miss ? '✓ Done' : '✓ Right') + (o.miss ? T(o.miss > 1 ? ' · {n} slips' : ' · {n} slip', { n: o.miss }) : ''));
    storyGoLabel();
    storyFitSoon();
    // on by itself, once the sentence has been said (at least a moment to see it, at most 3 s)
    const t0 = Date.now(), said = c.said || Promise.resolve(), cur = current;
    autoGo(SAID_MOST + 1100);   // no button meanwhile
    const on = function () {
      o.timer = setTimeout(function () { autoGoEnd(cur); if (current && current.story === c && c.ord === o && c.phase === 'read') storyOn(); }, Math.max(0, 1100 - (Date.now() - t0)));
    };
    afterSpeech(said).then(on, on);   // said to its end, a breath
  }
  // Skip (or Meaning): this sentence's ordering is not asked; Skip goes straight on
  function storyOrdSkip(on) {
    const c = current.story;
    if (!c.ord || c.ord.done) return;
    storyOrdBook('skip');
    storyOrdOff(true);
    setSub('');
    $('sub').className = 'sub';
    if (on) storyOn(); else { storyGoLabel(); storyAutoOn(3500); }   // (the owner) its meaning shown instead: a look at it, then on by itself
  }
  // On to the next sentence by itself, once this one has been said and a moment after (the same sentence still there)
  function storyAutoOn(ms) {
    const c = current && current.story, cur = current, at = c && c.at;
    if (!c) return;
    clearTimeout(c.autoT);
    const said = c.said || Promise.resolve();
    autoGo(SAID_MOST + ms);
    const go = function () {
      c.autoT = setTimeout(function () {
        autoGoEnd(cur);
        if (current === cur && c.phase === 'read' && c.at === at && !c.opening && !(c.ask && !c.ask.done) && !(c.ord && !c.ord.done)) storyOn();
      }, ms);
    };
    afterSpeech(said).then(go, go);
  }
  function storyOrdBook(how) {
    const d = storyData(), ord = d.ord || (d.ord = {}), id = current.story.st.id, r = ord[id] || (ord[id] = { n: 0, right: 0, skip: 0 });
    if (how === 'skip') r.skip++; else { r.n++; if (how === 'right') r.right++; }
    save();
  }
  window.kwStoryOrd = function () { const c = current && current.story, o = c && c.ord; return o ? { words: o.words.slice(), tiles: o.items.filter(function (x) { return !x.placed; }).map(function (x) { return x.text; }), placed: o.placed.map(function (x) { return x.text; }), miss: o.miss, done: o.done } : null; };   // for tests
  window.kwStoryOrdIn = function () { const o = current && current.story && current.story.ord; return o && o.inAnims ? o.inAnims : null; };   // for tests: the tiles coming in
  window.kwStoryOrdTap = function (text) { const c = current && current.story, o = c && c.ord, it = o && o.items.find(function (x) { return !x.placed && x.text === text; }); if (it) it.node.click(); return !!it; };   // for tests
  // on through the story: the next sentence, else the questions, else the game
  function storyOn() {
    abGhostsFade();
    const c = current.story;
    if (c.at + 1 < c.st.s.length) storyRead(c.at + 1); else if (c.qs.length) storyQ(0); else next();
  }
  // A story's sentence said: its recording, else the online voice, else the device's
  function storySay(text) {
    if (data.muted && !voiceOn()) return Promise.resolve(false);
    const url = 'audio-sent/' + (FL === 'de' ? '' : FLC + '-') + sentKey(text) + '.mp3';
    return playUrl(url, text).then(function (ok) { return ok === false && navigator.onLine !== false ? playUrl(liveUrl(text, FLC), text) : ok; })
      .then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });
  }
  function storyReplay() {
    const c = current && current.story;
    if (!c) return;
    if (c.phase === 'intro') return storySay(c.st.t[0]);
    if (c.phase === 'read') return storySay(c.st.s[c.at][0]);
    if (c.phase === 'q') { const q = c.qs[c.qi]; return q.kind === 'gist' ? Promise.resolve(false) : storySay(q.kind === 'story' ? c.st.q[0] : c.st.s[q.si][0]); }   // (a gist: its answer not said before it is picked)
  }
  // A word's meaning in the story: its own (a little word: der → the), or its word's first meanings, with its base form
  function storyMeaning(x) {
    if (x.art) return { en: x.art === '—' ? '' : x.art, base: '' };
    if (!x.id && x.w && current && current.story) return { en: STY.place(x.w, lo, FL === 'en' ? 1 : FL === 'eh' ? 2 : 0) || T('a name'), base: '' };   // a story's names: no card of their own
    const w = x.id && byId[x.id];
    if (!w || !w.en || !w.en.length) return null;
    const m = w.en.map(function (y) { return String(y).replace(/\s*\([^)]*\)/g, '').trim(); }).filter(function (y, i, all) { return y && all.indexOf(y) === i; });   // (you, you (informal): you once)
    return m.length ? { en: m.length > 1 && (m[0] + ', ' + m[1]).length <= 26 ? m[0] + ', ' + m[1] : m[0], base: lo(w.de.split('~')[0]) !== lo(x.w) ? E.display(w) : '' } : null;
  }
  // The first stories of a course: how a word's meaning is seen, said once. A small bubble over a word of the sentence
  // being read ("Tap any word to see what it means"), the word softly ringed; any tap takes it away (tipsOff). Never
  // while a word is typed (after it: storyAskOn). It comes again on the next stories until a story's word has been
  // tapped, at most three times; kept per course (localStorage).
  const COACH_KEY = 'kw.storyTap.' + CO.id;
  function coachState() { try { const o = JSON.parse(localStorage.getItem(COACH_KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function coachSave(o) { try { localStorage.setItem(COACH_KEY, JSON.stringify(o)); } catch (e) { /* storage unavailable */ } }
  function storyCoachSoon() {
    const c = current && current.story;
    if (!c || c.coached || c.phase !== 'read') return;
    const k = coachState();
    if (k.done || (k.n || 0) >= 3) return;
    clearTimeout(storyCoachSoon.t);
    storyCoachSoon.t = setTimeout(function () { storyCoach(c); }, 900);
  }
  function storyCoach(c) {
    if (!current || current.story !== c || mode !== 'story' || c.phase !== 'read' || c.opening || c.coached || (c.ask && !c.ask.on)) return;
    const line = c.view && c.view.cur;
    if (!line || !line.isConnected || line.querySelector('.ord-tip')) return;   // (a word's bubble open already: the player knows)
    const ws = c.ws.filter(function (x) { return x.si === c.at; }), toks = line.querySelectorAll('.st-tok');
    let b = null;
    ws.forEach(function (x, i) { if (!b && x.id && byId[x.id] && toks[i] && !toks[i].classList.contains('st-ask')) b = toks[i]; });
    if (!b) return;
    c.coached = true;
    const k = coachState();
    k.n = (k.n || 0) + 1;
    coachSave(k);
    const tip = el('div', 'ord-tip st-coach');
    tip.dir = 'auto';
    tip.appendChild(el('span', '', T('Tap any word to see what it means')));
    tip.setAttribute('role', 'status');
    line.appendChild(tip);
    const W = line.clientWidth, tw = Math.min(tip.offsetWidth, W);
    const left = Math.max(0, Math.min(W - tw, b.offsetLeft + b.offsetWidth / 2 - tw / 2));
    tip.style.left = left + 'px';
    tip.style.setProperty('--ar', (b.offsetLeft + b.offsetWidth / 2 - left) + 'px');
    tip.classList.add('up');
    tip.style.top = (b.offsetTop - tip.offsetHeight - 8) + 'px';
    const card = $('card').getBoundingClientRect(), lab = $('label').getBoundingClientRect();
    if (tip.getBoundingClientRect().top < Math.max(card.top + 4, lab.top)) {   // over it there is no room: under it
      tip.classList.remove('up');
      tip.style.top = (b.offsetTop + b.offsetHeight + 8) + 'px';
    }
    b.classList.add('st-coach-on');
  }
  function storyCoachOff(learned) {
    document.querySelectorAll('.st-coach').forEach(function (t) { t.remove(); });
    document.querySelectorAll('.st-coach-on').forEach(function (n) { n.classList.remove('st-coach-on'); });
    if (learned) { const k = coachState(); if (!k.done) { k.done = true; coachSave(k); } }
  }
  // (the owner) the first boards of words to put in order (a sentence, a question's answer, a story's meaning): the story's
  // bubble, over the word that comes first ("Tap the words in order"), that word ringed. Gone at the first tap; on the next
  // boards again until a first tap was that word, at most three times; kept per course (localStorage).
  const ORD_COACH = 'kw.ordTap.' + CO.id;
  function ordCoachState() { try { const o = JSON.parse(localStorage.getItem(ORD_COACH)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function ordCoachSave(o) { try { localStorage.setItem(ORD_COACH, JSON.stringify(o)); } catch (e) { /* storage unavailable */ } }
  let ordCoachT = 0;
  function ordCoachSoon(tiles, first) {
    clearTimeout(ordCoachT);
    ordCoachOff(false);
    const k = ordCoachState();
    if (k.done || (k.n || 0) >= 3 || !tiles) return;
    const cur = current;
    ordCoachT = setTimeout(function () {
      if (current !== cur || !tiles.isConnected || document.querySelector('.ord-tip')) return;
      const b = Array.prototype.find.call(tiles.querySelectorAll('.vs-tile'), function (x) { return x.parentNode === tiles && x.offsetParent !== null && (x.kwWord || x.textContent) === first; });
      if (!b || tiles.parentNode && tiles.parentNode.querySelector('.ss-line .vs-tile')) return;   // (a word already on the line: the player knows)
      const st = ordCoachState();
      st.n = (st.n || 0) + 1;
      ordCoachSave(st);
      if (getComputedStyle(tiles).position === 'static') tiles.style.position = 'relative';
      const tip = el('div', 'ord-tip st-coach ord-coach');
      tip.dir = 'auto';
      tip.appendChild(el('span', '', T('Tap the words in order')));
      tip.setAttribute('role', 'status');
      tiles.appendChild(tip);
      const W = tiles.clientWidth, tw = Math.min(tip.offsetWidth, W);
      const left = Math.max(0, Math.min(W - tw, b.offsetLeft + b.offsetWidth / 2 - tw / 2));
      tip.style.left = left + 'px';
      tip.style.setProperty('--ar', (b.offsetLeft + b.offsetWidth / 2 - left) + 'px');
      tip.style.top = (b.offsetTop + b.offsetHeight + 8) + 'px';   // under it (the card's own lines over the words stay readable)
      if (tip.getBoundingClientRect().bottom > $('card').getBoundingClientRect().bottom - 4) { tip.classList.add('up'); tip.style.top = (b.offsetTop - tip.offsetHeight - 8) + 'px'; }
      b.classList.add('st-coach-on');
      ordCoachSoon.b = b;
    }, 1200);
  }
  function ordCoachOff(learned) {
    document.querySelectorAll('.ord-coach').forEach(function (t) { t.remove(); });
    document.querySelectorAll('.vs-tile.st-coach-on').forEach(function (n) { n.classList.remove('st-coach-on'); });
    if (learned) { const k = ordCoachState(); if (!k.done) { k.done = true; ordCoachSave(k); } }
    ordCoachSoon.b = null;
  }
  document.addEventListener('pointerdown', function (e) {   // a tile touched: the bubble goes (it was learned when that tile was the one ringed)
    const t = e.target && e.target.closest ? e.target.closest('.vs-tile') : null;
    if (!t) return;
    clearTimeout(ordCoachT);
    if (ordCoachSoon.b || document.querySelector('.ord-coach')) ordCoachOff(t === ordCoachSoon.b);
  }, true);
  window.kwOrdCoach = function () { const t = document.querySelector('.ord-coach'); return { shown: t ? t.textContent : '', state: ordCoachState() }; };   // for tests
  window.kwStoryCoach = function () { const t = document.querySelector('.st-coach'); return { shown: t ? t.textContent : '', state: coachState() }; };   // for tests
  // A word tapped: its meaning over it, it is said, and it goes to the player's cards (once a story)
  function storyTap(x, b, line) {
    storyCoachOff(true);   // a story's word tapped: the bubble that tells how is not needed again
    const c = current.story, a = c.ask;
    if (c.phase === 'read' && a && !a.done && x.si === c.at && x.ti === a.ti) {   // the word asked, tapped: its answer, written into the box as I don't know does (then on as not known)
      if (freeTyping() && abLined() && !current.abShow) { const w = x.id && byId[x.id]; if (w) say(w); abShowAnswer(); return; }
      if (current.abShow) return;
      wordTip(x, b, line, null); storyAskDone('skip'); return;
    }
    wordTip(x, b, line, c.taps);
  }
  // A word of a line tapped (a story's, a sentence card's, a question card's): its meaning in a bubble over it, the word
  // said, and once a card (taps: id → what L.lookedUp did) the word to the player's cards. The line is the bubble's frame.
  function wordTip(x, b, line, taps) {
    storyCoachOff(false);   // (its bubble is never taken for the word's)
    if (b.classList.contains('tipped') && line.querySelector('.ord-tip')) { tipsOff(); return; }   // the same word again: the bubble goes
    const m = storyMeaning(x);
    line.querySelectorAll('.st-tok').forEach(function (n) { n.classList.toggle('tipped', n === b); });
    let tip = line.querySelector('.ord-tip');
    const w = x.id && byId[x.id];
    if (w && lo(w.de.split('~')[0]) === lo(x.w)) say(w); else sayText(x.w, 'de');
    if (!m) { if (tip) tip.remove(); return; }
    if (!tip) { tip = el('div', 'ord-tip'); line.appendChild(tip); }
    tip.textContent = '';
    tip.dir = 'auto';
    if (m.base) tip.appendChild(el('span', 'ord-tip-base', m.base));
    tip.appendChild(el('span', 'ord-tip-en', m.en));
    const W = line.clientWidth, tw = Math.min(tip.offsetWidth, W);
    let left = b.offsetLeft + b.offsetWidth / 2 - tw / 2;
    left = Math.max(0, Math.min(W - tw, left));
    tip.style.left = left + 'px';
    const sc = line.closest('.st-story'), high = b.offsetTop - tip.offsetHeight - 6;
    const under = !!sc && line.offsetTop + high < sc.scrollTop;   // over it would be scrolled out of sight
    tip.classList.toggle('up', !under);
    tip.style.top = (under ? b.offsetTop + b.offsetHeight + 6 : high) + 'px';
    tip.style.setProperty('--ar', (b.offsetLeft + b.offsetWidth / 2 - left) + 'px');
    if (w && taps && !taps[x.id] && !data.ignored[x.id]) {
      taps[x.id] = L.lookedUp(data.lad, x.id) || 'seen';
      data.lad.t = Date.now();
      save();
      renderStats();   // a new word looked up is met: the count at the top goes up
    }
  }
  // Every word bubble closed (a tap on the same word again, or anywhere else on the screen)
  function tipsOff() {
    storyCoachOff(false);
    document.querySelectorAll('.st-tok .ord-tip, .st-line .ord-tip, .tap-line .ord-tip').forEach(function (t) { t.remove(); });
    document.querySelectorAll('.st-tok.tipped').forEach(function (n) { n.classList.remove('tipped'); });
  }
  document.addEventListener('pointerdown', function (e) {
    if (!document.querySelector('.st-line .ord-tip, .tap-line .ord-tip')) return;
    if (e.target && e.target.closest && e.target.closest('.st-tok')) return;   // a word: its own tap decides
    tipsOff();
  }, true);
  // A German line of a card (a sentence card, a question card) as tappable words, with the bubble of a story's words.
  // A tap: wordTip (the card's taps kept on current.taps), then onTap(word) (a sentence to translate: the tap is a hint).
  function tapText(node, text, onTap, own) {   // own(word): the word's id when the card knows it (Time Traveller's form: its verb)
    node.textContent = '';
    if (!STY) { node.textContent = text; return; }
    node.classList.add('tap-line');
    const idx = storyIdx();
    STY.tokens(text).forEach(function (x, k) {
      if (k) node.appendChild(document.createTextNode(' '));
      const o = own && x.w ? own(x.w) : '', a = x.w && !o ? STY.art(x.w, FL, lo) : '', y = { w: x.w, t: x.t, id: o || (x.w && !a ? STY.match(x.w, idx, null, lo, FLC) : ''), art: a };
      if (!x.w || (!y.id && !y.art)) { node.appendChild(el('span', 'st-tok tap-plain', x.t)); return; }   // a name, a number: no meaning to show
      const b = el('span', 'st-tok tap-tok', x.t);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        const cur = current;
        if (cur && !cur.taps) cur.taps = {};
        wordTip(y, b, node, cur && cur.taps);
        if (onTap) onTap(y);
      });
      node.appendChild(b);
    });
  }
  // A word answer of the story on the ladder; the tier's answers stay as they were (only typed word cards make it)
  function storyBook(id, dir, result) {
    const S = data.lad, k = id + '|' + dir, it = S.items[k];
    if (!byId[id] || data.ignored[id]) return;
    if (!it) { if (result === 'wrong') L.lookedUp(S, id); return; }
    const h = S.hist.slice();
    L.answer(S, { type: 'word', key: k, id: id, dir: dir, step: it.step }, result);
    S.hist = h;
    S.t = Date.now();
  }
  function storyQ(i) {
    abGhostsFade();
    const c = current.story, q = c.qs[i];
    autoGoEnd(current);   // (a wait cut short by Enter: its button back on the new step)
    c.phase = 'q';
    c.qi = i;
    q.done = false;
    const st = c.st, w = q.id && byId[q.id];
    const name = q.kind === 'story' || q.kind === 'gist' ? T('Story · question') : q.kind === 'gap' ? T('Story · missing word') : T('Story · meaning');
    const box = storyCard(name);
    if (q.kind === 'gist') {   // "What happened in the story?": a line of it, a line of another story (story.js gists)
      const ql = el('div', 'st-line st-q st-gist-q', T('What happened in the story?'));
      ql.dir = 'auto';
      box.appendChild(ql);
      const opts = STY.gistLines(st, storyList(), q);
      storyOptions(box, opts.map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }), function (ok) { return ok ? 'right' : 'wrong'; });
      const list = box.querySelector('.st-opts'), tog = el('button', 'st-en-btn st-gist-en', T('Meaning'));   // the lines' meanings: shown when asked for, as a sentence's
      tog.type = 'button';
      tog.addEventListener('click', function (e) { e.stopPropagation(); const on = list.classList.toggle('st-opts-en'); tog.textContent = T(on ? 'Hide meaning' : 'Meaning'); storyFitSoon(); });
      box.appendChild(tog);
      setSub(T('Pick the answer'));
    } else if (q.kind === 'story') {
      const ql = el('div', 'st-line st-q');
      ql.dir = 'auto';
      tapText(ql, st.q[0]);   // its words tapped for their meaning, as the story's
      box.appendChild(ql);
      const qen = el('div', 'st-en' + (q.form === 'typed' ? ' st-typed-en' : ''), st.q[1]);   // (a short phone with its keyboard up: hidden, story.css)
      qen.dir = 'auto';
      box.appendChild(qen);
      if (st.ae) { const ae = el('div', 'st-en st-ae st-await', st.ae); ae.dir = 'auto'; box.appendChild(ae); }   // the answer's meaning: its room kept, shown once answered
      if (q.form === 'typed') {
        const right = st.a[0], k = String(st.k), at = lo(right).indexOf(lo(k));
        const line = el('div', 'st-line st-small');
        line.dir = 'auto';
        line.appendChild(document.createTextNode(right.slice(0, at)));
        line.appendChild(el('span', 'st-tok st-gap', '_'.repeat(Math.max(3, Math.min(9, k.length)))));
        line.appendChild(document.createTextNode(right.slice(at + k.length)));
        box.appendChild(line);
        setSub(T('Type the missing word of the answer'));
        storyTypeBox(true, k.charAt(0) + '…');
      } else {
        const opts = st.a.slice(0, q.n || 2).map(function (t, k) { return { t: t, ok: k === 0 }; });
        storyOptions(box, opts.map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }), function (ok) { return ok ? 'right' : 'wrong'; });
        setSub(T('Pick the answer'));
      }
    } else {
      if (q.si > 0) { const p = el('div', 'st-prev', st.s[q.si - 1][0]); p.dir = 'auto'; box.appendChild(p); }
      box.appendChild(storyLine(q.si, q.kind === 'gap' ? { gap: q } : { hit: q }));
      if (q.kind === 'gap') {
        const m = storyMeaning({ id: q.id, w: q.w }) || { en: '' };
        setSub(T('Type the missing word') + (m.en ? ' · ' + m.en : ''));
        storyTypeBox(true, q.w.charAt(0) + '…');
      } else if (q.form === 'typed') {
        setSub(T('What does {w} mean here? Type it', { w: q.w }));
        const mm = STY.mainMeaning(w);
        storyTypeBox(false, mm.slice(0, 2) + '…');
      } else {
        const pool = WORDS.filter(function (x) { return !x.custom && !data.ignored[x.id]; });
        storyOptions(box, STY.options(w, pool, q.n || 4, storyKnown), function (ok) { return ok ? 'right' : 'wrong'; });
        setSub(T('What does {w} mean here?', { w: q.w }));
      }
    }
    goLabel(q.form === 'typed' ? 'check' : 'skip');
    storyReplay();
    storyFitSoon();
  }
  function storyTypeBox(german, ph) {
    current.story.typing = true;
    document.body.classList.remove('sorting');
    showAnswerBox(german, ph);
  }
  function storyOptions(box, opts, judge) {
    const list = el('div', 'st-opts'), cur = current;
    opts.forEach(function (o) {
      const b = el('button', 'st-opt', o.t);
      b.type = 'button';
      b.dir = 'auto';
      if (o.en) { const m = el('span', 'st-opt-en', o.en); m.dir = 'auto'; m.style.textAlign = /[\u0590-\u05FF]/.test(o.t) ? 'right' : 'left'; b.appendChild(m); }   // (a gist's line: its meaning, shown when asked for, on the line's side)
      o.node = b;
      b.addEventListener('click', function (e) { e.stopPropagation(); if (current === cur) storyPicked(o, opts, judge(o.ok)); });
      list.appendChild(b);
    });
    box.appendChild(list);
  }
  function storyPicked(o, opts, result) {
    const c = current.story, q = c.qs[c.qi];
    if (q.done) return;
    q.done = true;
    opts.forEach(function (x) { x.node.disabled = true; if (x.ok) x.node.classList.add('ok'); });
    if (o && !o.ok) { o.node.classList.add('bad'); shake(o.node); }
    storyResult(q, o ? result : 'skip', !!o);   // (the right one lit on its button: no second copy of it over the board)
    // an answer picked: the right answer said, then on by itself once it has been said (at least 1 s, a wrong one a
    // little longer to see the right one; at most 3 s)
    const cur = current, qi = c.qi, t0 = Date.now(), least = o && o.ok ? 1000 : 2000;   // (the owner) wrong: 2 s with the right one shown, then on
    autoGo(SAID_MOST + least);
    const on = function () { setTimeout(function () { autoGoEnd(cur); if (current === cur && c.phase === 'q' && c.qi === qi && q.done) storyEnter(); }, Math.max(0, least - (Date.now() - t0), abWaveLeft() + 250)); };
    afterSpeech(storyAnswerSay(q)).then(on, on);   // said to its end, a breath
  }
  // A question's right answer said, after the answer's sound: the story's answer, else the word
  function storyAnswerSay(q) {
    const c = current.story, w = q.id && byId[q.id], cur = current, gap = Math.min(700, Math.max(0, fx.until - Date.now()));
    return wait(gap + 120).then(function () {
      if (current !== cur) return false;
      if (q.kind === 'story') return storySay(c.st.a[0]);
      if (q.kind === 'gist') return storySay(c.st.s[q.si][0]);
      return w ? wordSay(w) : false;
    });
  }
  function storyResult(q, result, only) {   // only: typed on the lines, the answer shown in the box only (boxShown)
    const c = current.story;
    storyGlideFrom();   // (the page as it was: what moves now glides, storyFit)
    subKeep();
    q.result = result;
    if (q.kind === 'mean') storyBook(q.id, 'd2e', result);
    else if (q.kind === 'gap') storyBook(q.id, 'e2d', result);
    if (q.id) c.res.push({ id: q.id, result: result });
    if (c.qi >= c.qs.length - 1 && window.KW_RIDES && window.KW_RIDES.gameOver) window.KW_RIDES.gameOver();   // [rides] the story's last question: its round over
    const right = result === 'right' || result === 'almost';
    if (right) rightAnswer(); else if (result !== 'skip') buzz();
    if (right) $('card').classList.add('is-correct');
    const st = c.st, w = q.id && byId[q.id];
    const shown = q.kind === 'story' ? st.a[0] : q.kind === 'gist' ? st.s[q.si][1] : q.kind === 'gap' ? q.w : w ? STY.mainMeaning(w) : '';
    if (q.kind === 'gist') { const ol = document.querySelector('#verbSort .st-opts'), tg = document.querySelector('#verbSort .st-gist-en'); if (ol) ol.classList.add('st-opts-en'); if (tg) tg.style.visibility = 'hidden'; }   // answered: both lines' meanings shown
    setSub('');
    const sub = $('sub');
    sub.className = 'sub ss-verdict ' + (right ? 'ok' : 'bad');
    const v = el('span', 'ss-v', T(result === 'right' ? '✓ Right' : result === 'almost' ? 'Close enough' : result === 'skip' ? 'Here it is' : 'Not quite'));
    sub.appendChild(v);
    const a = el('span', 'ss-en', shown);
    a.dir = 'auto';
    if (!only) sub.appendChild(a);
    // the story's question answered: the answer's meaning under the question's meaning
    const held = q.kind === 'story' && document.querySelector('#verbSort .st-ae.st-await');
    if (held) held.classList.remove('st-await');   // (its room was kept: it only fades in)
    const qen = !held && !only && q.kind === 'story' && st.ae && document.querySelector('#verbSort .st-en');
    if (qen && !qen.parentNode.querySelector('.st-ae')) {
      const ae = el('div', 'st-en st-ae', st.ae);
      ae.dir = 'auto';
      qen.insertAdjacentElement('afterend', ae);
    }
    $('answerArea').hidden = true;
    c.typing = false;
    document.body.classList.add('sorting');
    const lastQ = c.qi >= c.qs.length - 1 && window.KW_RIDES && window.KW_RIDES.on() && window.KW_RIDES.riding && window.KW_RIDES.riding() === 'tales';
    if (lastQ) {   // (the owner: the story's last question answered on a ride: no Continue, on to the destination by itself)
      document.body.classList.add('kw-blank');
      const mine = current;
      setTimeout(function () { if (current === mine) next(); }, 2400);
    } else goLabel('next');
    save();
    renderStats();
    storyFitSoon();
  }
  function storyCheckTyped() {
    const c = current.story, q = c.qs[c.qi], t = typed().trim();
    if (q.done) return;
    q.done = true;
    let g = 'wrong';
    if (t) {
      if (q.kind === 'mean') g = E.grade(byId[q.id], 'd2e', t, WORDS).grade;
      else if (q.kind === 'gap') { g = gradeGerman(q.w, t); if (g === 'wrong' && E.grade(byId[q.id], 'e2d', t, WORDS).grade !== 'wrong') g = 'almost'; }
      else g = gradeGerman(String(c.st.k), t);
    }
    if (g === 'correct' && current.hint) g = 'almost';   // with the hint (abHint): helped
    if (g === 'wrong' && t) shake($('answer'));
    if (t && g !== 'wrong') okLine();   // (no copy of the lines left where the box was: the answer is told in the verdict, storyAskTyped)
    storyResult(q, !t ? 'skip' : g === 'correct' ? 'right' : g === 'almost' ? 'almost' : 'wrong', false);
    boxShown(false, !!t && g !== 'wrong');
    // as a picked answer: the right answer said, then on by itself (at least 1 s, a wrong one longer to see it; at most 3 s)
    const cur = current, qi = c.qi, t0 = Date.now(), least = g !== 'wrong' ? 1500 : 2000;
    autoGo(SAID_MOST + least);
    const on = function () { setTimeout(function () { autoGoEnd(cur); if (current === cur && c.phase === 'q' && c.qi === qi && q.done) storyEnter(); }, Math.max(0, least - (Date.now() - t0), abWaveLeft() + 250)); };
    afterSpeech(storyAnswerSay(q)).then(on, on);   // said to its end, a breath
  }
  // Enter, or the wide button: on through the story
  function storyEnter() {
    const c = current.story;
    if (c.phase === 'intro') { storyOpen(); return; }
    if (c.phase === 'read') {
      if (c.opening) return;   // the book still opening
      if (c.ask && !c.ask.done) { storyAskTyped(); return; }
      if (c.ask && !c.ask.on) { storyAskOn(); return; }
      if (c.ord && !c.ord.done) storyOrdSkip(true); else storyOn();
      return;
    }
    if (c.phase === 'q') {
      const q = c.qs[c.qi];
      if (!q.done) { if (c.typing) storyCheckTyped(); else storyPicked(null, [], 'skip'); return; }
      if (c.qi + 1 < c.qs.length) storyQ(c.qi + 1); else next();   // the last one answered: on (what moved is the game's own business)
      return;
    }
    next();
  }
  // ======== [/story] ========

  const INTRO_STEP = /^starter(1|A1|A2)$/;   // the introductions (the warm-up, the first step)
  // ---- the level asked at the start of a new game: Beginner (level 0 and the steps), A1 (1) or A2 (2)
  // [level-pool] the level chosen sets the word mode (the pool new words come from): A2 the A2 list, else A1. Class mode is kept.
  function levelPool(lv, fresh) {
    if (!LEVELS || (!fresh && data.mode === 'class')) return;   // a new game: the level's pool; a level chosen again keeps the class mode
    data.mode = LVS[Math.max(0, Math.min(LVS.length - 1, (lv || 1) - 1))];   // [range] 0 and 1: A1, 2: A2, 3: B1, 4: B2 (as far as the course goes)
    courseC = null;
    showClassMode();
  }
  window.KW_LEVEL_ASK = function (done) {
    done = done || function () {};
    const fresh = !(data.lad.n > 1) && !Object.keys(data.lad.items).some(function (k) { const c = data.lad.items[k]; return c && (c.right || c.wrong); });
    const again = !fresh && !!data.needStart;   // a major version: the words are kept, the start comes again
    if ((!fresh && !again) || document.querySelector('.kw-level')) { done(); return; }
    const over = document.createElement('div'), box = document.createElement('div'), h = document.createElement('h2'), sub = document.createElement('p');
    over.className = 'round-end kw-level';
    over.setAttribute('role', 'dialog');
    box.className = 're-box';
    h.textContent = T('How much {l} do you know?', { l: LNAME });
    sub.className = 're-sub';
    sub.textContent = T(again ? 'A new start · your words are kept.' : 'The game starts at your level and adjusts as you play.');
    box.appendChild(h); box.appendChild(sub);
    const mine = LEVELS ? data.lad.level || 0 : 0;   // [levels] a course with no levels yet: Beginner only (A1 and A2 grayed out, coming soon)
    (again ? [['Keep my level · ' + ['Beginner', 'A1', 'A2'][Math.min(2, mine)], 'As chosen before', -1]] : []).concat([['Beginner', 'New to it: short first steps, one by one', 0], ['A1', 'I know the basics: a warm-up of five words for how people look', 1], ['A2', 'I can manage simple talks: a warm-up of five words', 2]]).forEach(function (o) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'kw-lv';
      b.innerHTML = '<b></b><span></span>';
      b.firstChild.textContent = T(o[0]);
      b.lastChild.textContent = T(o[1]);
      if (!LEVELS && o[2] > 0) { b.disabled = true; b.classList.add('off'); b.setAttribute('aria-disabled', 'true'); b.lastChild.textContent = T('Coming soon'); box.appendChild(b); return; }   // not selectable
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        data.needStart = false;
        data.resetV = RESET_V;
        data.intros = null; data.matchHint = false;
        if (window.KW_RIDES && window.KW_RIDES.firstStart) window.KW_RIDES.firstStart();   // [rides] its welcome, then Stranger Express   // a new start: the games' first-time intros (the matching board, the swipe card…) come again
        if (again) {   // the words stay; the level (unless kept) and the steps start again
          const lv = o[2] >= 0 ? o[2] : mine;
          if (lv !== data.lad.level) { data.lad.level = lv; data.lad.order = null; data.lad.newAt = 0; courseC = null; }   // the new words start at the level now
          if (o[2] >= 0) levelPool(lv);   // [level-pool] a level chosen again: its word pool too
          Object.keys(data.groupDone).forEach(function (k) { if (/^words:starter/.test(k)) delete data.groupDone[k]; });
          if (data.group && /^starter/.test(data.group.id)) data.group = null;
          data.ss = {};
          data.starter = { done: false, lv: lv };
          startWarm();
          suspectKnown(lv);   // [suspect] the words this level assumes known
          save();
          over.remove();
          current = null;
          next();
          done();
          return;
        }
        over.remove();
        startFresh(o[2], null);
        done();
      });
      box.appendChild(b);
    });
    over.appendChild(box);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { over.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(over);
  };
  // ---- a new game starts at a level: 0 Beginner (the steps), 1 A1, 2 A2 (a warm-up). res: what the level check (intro.js)
  // found: { newIds, knownIds } (null: a level picked as it is). The new words come first (the A1 / A2 warm-up is made of them,
  // and they lead the order new words come in); the known ones are kept out of warm-ups and the lagoon, nothing more.
  function gameFresh() { return !(data.lad.n > 1) && !Object.keys(data.lad.items).some(function (k) { const c = data.lad.items[k]; return c && (c.right || c.wrong); }); }
  function startFresh(lvl, res) {
    const lv = Math.min(2, lvl);   // [range] B1 and B2 (3, 4) start as A2 does (its order, warm-up and steps), in their own word pool
    if (window.KW_RIDES && window.KW_RIDES.firstStart) window.KW_RIDES.firstStart();   // [rides] a new game: its welcome, then Stranger Express
    data.needStart = false;
    data.resetV = RESET_V;
    data.start = res ? startClean(res) : null;
    if (data.start && !data.start.newIds.length && !data.start.knownIds.length) data.start = null;
    data.lad = freshLad(lv);   // the course order starts at the level chosen (ladder.js courseOrder)
    levelPool(lvl, true);   // [level-pool] and its word pool: A2 brings in the A2 words, Beginner and A1 the A1 words
    courseC = null;
    data.groupDone = {}; data.groupIds = {}; data.group = null; data.ss = {};
    if (LZ) data.lazy = LZ.clean();   // a new game: a new lagoon bank too
    data.starter = { done: false, lv: lv };   // every level starts with its own round: three steps, or a warm-up
    startWarm();
    suspectKnown(lv);   // [suspect] the words this level assumes known
    save();
    current = null;
    next();
  }
  function startClean(s) {
    const ids = function (x) { return (Array.isArray(x) ? x : []).filter(function (id) { return typeof id === 'string'; }).slice(0, 20); };
    return { newIds: ids(s.newIds), knownIds: ids(s.knownIds) };
  }
  function startKnown() { const o = {}; (data.start && data.start.knownIds || []).forEach(function (id) { o[id] = true; }); return o; }
  // The A1 / A2 warm-up: the words new to the player in the level check (up to 5), filled up with its own words (never one
  // the check found known). No check: the warm-up as written (starter.js).
  function startWarm() {
    WARM.forEach(function (g) {
      if (!g.w0) g.w0 = { words: g.words, name: g.name, about: g.about };
      g.words = g.w0.words; g.name = g.w0.name; g.about = g.w0.about;
    });
    const st = data.start, lv = data.starter && data.starter.lv;
    if (!st || !lv) return;
    const g = WARM.find(function (x) { return x.id === (lv === 1 ? 'starterA1' : 'starterA2'); });
    if (!g) return;
    const known = startKnown(), mine = st.newIds.filter(function (id) { return byId[id] && !data.ignored[id]; }).slice(0, 5);
    const own = g.w0.words.filter(function (id) { return !known[id] && mine.indexOf(id) < 0; });
    g.words = mine.concat(own).slice(0, Math.max(5, mine.length));
    if (g.words.length < 3) g.words = g.w0.words.slice();   // (never a warm-up of one or two words)
    if (mine.length) { g.name = 'Warm-up · Your first words'; g.about = 'The words that were new to you in the level check.'; }
  }
  startWarm();
  window.KW_START = {
    // what the start of this game needs: 'fresh' (a new game: the level check), 'again' (a major version: the level question), ''
    need: function () { return gameFresh() ? 'fresh' : data.needStart ? 'again' : ''; },
    set: function (lv, res) { if (!gameFresh()) return false; startFresh(LEVELS ? Math.max(0, Math.min(LVS.length, +lv || 0)) : 0, res); return true; },   // [levels] none yet: Beginner
    // the example word of the intro: the course's apple, else its first word with a picture
    example: function () {
      const ok = function (w) { return w && !w.custom && w.en && w.en.length; };
      let w = WORDS.find(function (x) { return ok(x) && (x.de === 'apple' || x.en.some(function (m) { return /^(an? )?apple$/i.test(String(m).trim()); })); });
      if (!w) w = WORDS.find(function (x) { return ok(x) && x.diff === 0 && !x.fn && lazyPicFor(x.id); }) || WORDS.find(ok);
      return w ? { w: E.display(w), m: String(w.en[0]).replace(/\s*\([^)]*\)/g, ''), cls: gCls(w) } : null;
    },
    show: function (w) { return E.display(w); },
    cls: function (w) { return gCls(w); },
    levels: LEVELS,
    top: LEVELS ? LVS.length : 0   // [range] the highest level the course has: 2 A2, 4 B2 (intro.js: the check goes up to it)
  };
  function activeGroup() {
    if (!data.group) return null;
    const info = groupInfo(data.group.kind, data.group.id);
    if (!info) data.group = null;
    return info;
  }

  // ---- the map (map.js): every topic of the course is a country. Its words come in groups of up to 10,
  // the easier ones first; a group is a normal group round ("topic:<topic>:<n>"), and its words join the game.
  const TOPIC_MAX = 10, topicGroups = {};
  (function () {
    const by = {};
    BASE.forEach(function (w) { if (w.topic) (by[w.topic] = by[w.topic] || []).push(w); });
    Object.keys(by).forEach(function (t) {
      const out = [];
      // [range] the A1 and A2 words first, as ever; then B1's and B2's in groups of their own after them (Spanish)
      ['a', 'b1', 'b2'].forEach(function (band) {
        const ws = by[t].filter(function (w) { const l = lvOf(w); return band === 'a' ? l !== 'b1' && l !== 'b2' : l === band; })
          .sort(function (a, b) { return E.difficulty(a) - E.difficulty(b); });   // the list's order within a level
        const n = Math.ceil(ws.length / TOPIC_MAX);
        for (let k = 0, at = 0; k < n; k++) {
          const size = Math.ceil((ws.length - at) / (n - k)), i = out.length + 1;   // groups of even size: 23 words are 8, 8 and 7
          out.push({ id: 'topic:' + t + ':' + i, name: t + ' · group ' + i, topic: t, n: i, words: ws.slice(at, at + size).map(function (w) { return w.id; }) });
          at += size;
        }
      });
      topicGroups[t] = out;
      out.forEach(function (g) { groupById[g.id] = g; });
    });
  })();
  window.kwTopicGroups = function () { const o = {}; Object.keys(topicGroups).forEach(function (t) { topicGroups[t].forEach(function (g) { o[g.id] = g.words.slice(); }); }); return o; };   // for tests
  // A word counts on the map when it is a friend (or more), when you said you know it, or when its group was finished.
  function mapWord(id) {
    if (data.ignored[id]) return 'friend';
    if (isMastered(id)) return 'close';
    if (met(id) && isFriend(id)) return 'friend';
    return met(id) ? 'met' : 'new';
  }
  function topicGroupDone(g) { return !!data.groupDone['words:' + g.id] || g.words.every(function (id) { const s = mapWord(id); return s === 'friend' || s === 'close'; }); }
  function topicState(t) {
    const gs = topicGroups[t] || [], counted = {};
    let n = 0, got = 0;
    const done = gs.map(function (g) {
      const d = topicGroupDone(g);
      g.words.forEach(function (id) { n++; const s = mapWord(id); if (d || s === 'friend' || s === 'close') { counted[id] = true; got++; } });
      return d;
    });
    const k = done.indexOf(false), nx = k >= 0 ? gs[k] : null;
    const gain = nx ? nx.words.filter(function (id) { return !counted[id]; }).length / Math.max(1, n) : 0;
    return { t: t, n: n, progress: n ? got / n : 0, known: Object.keys(counted), groups: gs.length, done: done.filter(Boolean).length, lastDone: done.lastIndexOf(true) + 1, next: nx ? { n: nx.n, gain: gain, size: nx.words.length } : null };
  }
  function mapText(w) { return HE ? w.de : E.display(w); }   // Hebrew as it is typed: no nikud
  // A round's place on the map: a first step, a tense, or the topic of its words
  function mapKey(g) {
    if (!g) return '';
    if (g.kind === 'verb') return 'tense:' + vsplit(g.id).p;
    if (/^starter/.test(g.id)) return g.id;
    const grp = groupById[g.id], w = grp && byId[grp.words[0]];
    return w && w.topic ? w.topic : '';
  }
  function mapPractice(t) {
    const st = topicState(t), g = st.next && topicGroups[t][st.next.n - 1];
    if (!g) return false;
    g.words.forEach(function (id) { data.groupIds[id] = true; });   // its matching board brings them in
    rebuildWords();
    data.group = { kind: 'words', id: g.id, last: null, at: Date.now() };
    save();
    keepCard(); closePreview();
    current = null;
    next();
    return true;
  }
  // The beginner's steps and the warm-ups: done (gold), being played (green), not started (grey). Any of them can be played from the map.
  function mapSteps() {
    const doneOf = function (g) { return !!data.groupDone['words:' + g.id]; };
    const k = STARTER.findIndex(function (g) { return !doneOf(g); });
    return STARTER.concat(WARM).map(function (g, i) {
      const done = doneOf(g), warm = i >= STARTER.length, playing = !!data.group && data.group.id === g.id;
      return { id: g.id, name: g.name, about: g.about || '', words: g.words.slice(), warm: warm, done: done, playing: playing, current: playing,
        next: !done && !warm && i === k, can: !playing };
    });
  }
  // From the map: the player's next step counts as that step (now, without the free cards before it);
  // a later one is a round of its own that marks it done (the steps go on without it); a step done already is played again.
  function mapStartStep(id) {
    const g = groupById[id], st = mapSteps().find(function (x) { return x.id === id; });
    if (!g || !st || !st.can) return false;
    if (data.group) data.group = null;   // a round in the middle waits (a step: it comes back in its turn)
    keepCard(); closePreview();
    current = null;
    g.words.forEach(function (w) { data.groupIds[w] = true; });
    rebuildWords();
    if (st.done && met(g.words[0])) groupAgain(g.id);   // played again: every card once more
    else data.group = { kind: 'words', id: g.id, last: null, at: Date.now(), seen: {} };
    save();
    if (window.KW_NOTE) { window.KW_NOTE({ label: T('Coming up'), title: T(g.name) + (st.done ? T(' · again') : ''), sub: T(g.about || ''), ids: g.words, button: T('Start') }); next(); }   // its card first, then its first card
    else if (!groupStep()) next();
    return true;
  }
  // ---- Grammar on the map: a country per tense. A tense is done for a verb when its part of the tense rounds is.
  const TENSE_NAMES = { de: ['Präsens', 'Perfekt', 'Futur'], he: ['הווה', 'עבר', 'עתיד'], es: ['Presente', 'Pretérito', 'Futuro'], el: ['Ενεστώτας', 'Αόριστος', 'Μέλλοντας'], ru: ['Настоящее', 'Прошедшее', 'Будущее'], pl: ['Teraźniejszy', 'Przeszły', 'Przyszły'] }[FL] || [];
  const GRAMMAR_OPENS = 10;   // verbs in play that open the bridge to Grammar
  function mapVerbs() { return metIds().filter(function (id) { return !!VERBS[id] && !!byId[id] && !data.ignored[id] && !!verbForms(id); }); }
  function mapTense(p) {
    const vs = mapVerbs(), playing = data.group && data.group.kind === 'verb' ? vsplit(data.group.id) : null;
    const verbs = vs.map(function (v) {
      const w = byId[v], mixing = partOpened(v, p);
      return { id: v, text: mapText(w), en: (w.en || [])[0] || '', state: vpartDone(v, p) ? 'close' : mixing || (playing && playing.v === v && playing.p === p) ? 'met' : 'new' };
    });
    const done = verbs.filter(function (x) { return x.state === 'close'; }).length, nx = verbs.find(function (x) { return x.state === 'new'; }) || verbs.find(function (x) { return x.state !== 'close'; });
    return { p: p, name: T(VNAMES[VTENSES[p]]), native: TENSE_NAMES[p] || '', n: verbs.length, done: done, progress: verbs.length ? done / verbs.length : 0,
      verbs: verbs, next: nx ? { id: nx.id, text: nx.text } : null, open: vs.length >= GRAMMAR_OPENS, need: GRAMMAR_OPENS, have: vs.length };
  }
  function mapTenseGo(p) {
    const t = mapTense(p);
    if (!t.open || !t.next) return false;
    const info = groupInfo('verb', t.next.id + '#' + p);
    if (!info) return false;
    keepCard(); closePreview();
    data.group = null;
    current = null;
    preview = info;
    preview.back = { mode: mode, go: '', tab: true, hint: true };
    startRound();
    return true;
  }
  window.KW_MAP_API = {
    course: FL, name: LNAME, he: HE,
    topics: function () { return Object.keys(topicGroups).map(topicState); },
    topic: function (t) {
      if (!topicGroups[t]) return null;
      const st = topicState(t), words = [];
      topicGroups[t].forEach(function (g) { g.words.forEach(function (id) { const w = byId[id]; if (w) words.push({ id: id, text: mapText(w), en: (w.en || [])[0] || '', state: mapWord(id), group: g.n }); }); });
      st.words = words;
      return st;
    },
    word: function (id) { const w = byId[id]; return w ? { id: id, text: mapText(w), en: (w.en || [])[0] || '', state: mapWord(id), g: nounCls(w) } : null; },
    practice: mapPractice,
    steps: mapSteps,
    tenses: function () { return TENSE_NAMES.length ? [0, 1, 2].map(mapTense) : []; },   // the English course: no tense rounds
    tense: mapTense,
    tenseGo: mapTenseGo,
    startStep: mapStartStep,
    group: function () { return data.group ? data.group.id : ''; },
    // where the map opens: the round being played (its country), else the last one, else the next first step
    game: gameState,
    gameGo: function (key) { return openGame(key); },
    focus: function () {
      if (mapGame) { const g = mapGame; mapGame = ''; return g; }   // back from a game: its islet
      const k = mapKey(data.group) || data.mapLast;
      if (k) return k;
      return '';
    }
  };
  function openMap() { if (window.KW_MAP_OPEN) window.KW_MAP_OPEN(); }

  // ---- the sticker book (stickers.js): every word of a map country is a sticker (its lagoon picture, else its word).
  // Collected when it passed its lagoon word check, or once it is a friend (or more) in the regular cards: the same
  // words that make a country gold. Kept for good in data.stickers (id -> day collected).
  const SK = window.KW_STICKERS || null;
  let stickerIds = null;
  function stickerWords() {   // the words of every country, once
    if (!stickerIds) { stickerIds = []; Object.keys(topicGroups).forEach(function (t) { stickerIds = stickerIds.concat(stickerTopic(t)); }); }
    return stickerIds;
  }
  function stickerTopic(t) { const out = []; (topicGroups[t] || []).forEach(function (g) { g.words.forEach(function (id) { out.push(id); }); }); return out; }
  function stickerKnown(id) { const s = mapWord(id); return s === 'friend' || s === 'close'; }
  // Words known well since the last look go in (a "new" dot on the map's book button); the first time after an old save, quietly
  function stickerSweep() {
    if (!SK || !data.stickers) return [];
    const back = !!data.stickers.back, got = SK.sweep(data.stickers, stickerWords(), stickerKnown, {}, SK.day());
    if (got.length || back) save();
    return got;
  }
  function stickerItem(id) {
    const w = byId[id], p = lazyPicFor(id, false);
    return { id: id, text: mapText(w), en: picMeaning(w), pic: p ? p.src : null, cls: nounCls(w) || '', got: SK.has(data.stickers, id), fresh: !!data.stickers.fresh[id] };
  }
  // A lagoon word check passed: its sticker, if it is new (shown at the end of the round, and flying to the corner book now)
  function stickerFromCheck(round, id, r) {
    if (!SK || !data.stickers || !byId[id] || stickerWords().indexOf(id) < 0) return;
    if (!SK.add(data.stickers, id, SK.day(), false)) return;
    const it = stickerItem(id);
    it.total = SK.total(data.stickers);
    (round.stickers = round.stickers || []).push(it);
    r.sticker = it;
  }
  window.kwStickers = function () { return data.stickers; };   // for tests
  if (SK) Object.assign(window.KW_MAP_API, {
    // every country's page: which are full (a gold frame on the map), how many in all, how many new since the last look
    stickers: function () {
      stickerSweep();
      const full = {};
      Object.keys(topicGroups).forEach(function (t) { if (SK.count(data.stickers, stickerTopic(t)).full) full[t] = true; });
      return { got: SK.total(data.stickers), n: stickerWords().length, full: full, fresh: SK.freshN(data.stickers) };
    },
    stickerPage: function (t) {
      if (!topicGroups[t]) return null;
      const ids = stickerTopic(t), c = SK.count(data.stickers, ids);
      c.words = ids.filter(function (id) { return byId[id]; }).map(stickerItem);
      return c;
    },
    stickersSeen: function () { if (SK.freshN(data.stickers)) { SK.seen(data.stickers); save(); } }
  });

  // ---- the arcade (Arcade Isles on the map): mini-games, one file each (games/<key>.js registers window.KW_GAMES[key]).
  // A game gets a host (KW_GAME_HOST): a full-screen box of its own with a close button, the player's words with their pictures,
  // the game's sounds and the words said, a light review of a word found, and the end screen with stars (the best kept in data.games).
  const GAME_INFO = {
    memory: { name: 'Memory Cove', icon: '🃏', about: 'Flip two cards: find each word and its picture.' },
    crush: { name: 'Word Crush', icon: '🍬', about: 'Swap pictures to line up three of a word. Pop!' },
    lazy: { name: 'Speed Dating', icon: '💘', about: 'One word at a time: swipe it to its picture.' },
    lineup: { name: 'Key Lineup', icon: '🔑', about: 'Five cases in a row: listen to the witness and catch who took the key.' },   // [lineup]
    shop: { name: 'Market Pier', icon: '🛍️', about: 'Customers ask for your words: tap each thing as many times as they want, then hand it over.' }
  };
  let mapGame = '', gameOn = null;
  function gameState(key) {
    const g = (window.KW_GAMES || {})[key], info = GAME_INFO[key] || {}, saved = (data.games || {})[key] || {};
    return { key: key, name: T((g && g.name) || info.name || key), icon: (g && g.icon) || info.icon || '🎮', about: T(info.about || ''), best: +saved.best || 0, plays: +saved.plays || 0, ready: !!(g && typeof g.start === 'function') };
  }
  // Up to n words for a game: the words in play (the ones met last first), with their single picture if they have one,
  // topped up with easy words of the course that have a picture. No two with the same text or the same picture.
  // The Lazy Lagoon's picture of a word (pics.js KW_LAZY_PICS: by any of its meanings): its single picture, else one of the
  // scenes it is in. { src, kind: 'single' | 'scene', f } or null. Worked out from the picture lists, so new pictures count at once.
  let lazyPicsOf = null, lazyPics = {};
  function lazyPicFor(id, pick) {
    if (lazyPicsOf !== WORDS) { lazyPicsOf = WORDS; lazyPics = window.KW_LAZY_PICS ? window.KW_LAZY_PICS(WORDS) : {}; }
    const m = lazyPics[id];
    if (!m) return null;
    if (m.single && !picFailed['s/' + m.single]) return { src: 'pics/s/' + m.single + '.webp', kind: 'single', f: m.single };
    const sc = m.scenes.filter(function (f) { return !picFailed[f]; });
    if (!sc.length) return null;
    const f = sc[pick ? Math.floor(Math.random() * sc.length) : 0];
    return { src: 'pics/' + f + '.webp', kind: 'scene', f: f };
  }
  window.kwLazyPicFor = lazyPicFor;   // for tests
  // The other real word of the lagoon's two-word cards (lazyvocab.js decoys: a look-alike or a word of the same topic),
  // its candidates worked out once per word
  let decoyOf = null, decoyC = {};
  function decoyCands(id) {
    if (decoyOf !== WORDS) { decoyOf = WORDS; decoyC = {}; }
    if (!(id in decoyC)) decoyC[id] = LZ && byId[id] ? LZ.decoys(E, byId[id], WORDS.filter(function (w) { return !data.ignored[w.id]; })) : null;
    return decoyC[id];
  }
  function hasDecoy(id) { const c = decoyCands(id); return !!c && (c.look.length > 0 || c.topic.length > 0); }
  // The word check's English meanings: its own and three real other ones (look-alikes' or words of its topic, then other
  // lagoon words: never one of its own meanings, never two alike). { right, wrong, wrongs: [up to 3] } or null.
  function checkPair(id) {
    const w = byId[id];
    if (!w) return null;
    // meanings compared in their own language (English for Hebrew speakers: Hebrew, which normEn would wipe out)
    const norm = function (m) { return (ML === 'he' ? E.normHe : ML === 'de' ? E.normDe : E.normEn)(m) || String(m).trim(); };
    const right = picMeaning(w), mine = (w.en || []).map(norm).concat([norm(right)]);
    const fine = function (x, taken) {
      const m = x && picMeaning(x);
      if (!m || x.id === id || (x.en || []).some(function (e) { return mine.indexOf(norm(e)) >= 0; })) return false;   // no synonym of the answer
      return !taken.some(function (t) { return norm(picMeaning(t)) === norm(m); });
    };
    const out = LZ.several(decoyCands(id), 3, fine);
    if (out.length < 3) LZ.several({ topic: metIds().slice(-40).map(function (x) { return byId[x]; }) }, 3 - out.length, function (x, t) { return out.indexOf(x) < 0 && fine(x, out.concat(t)); }).forEach(function (x) { out.push(x); });
    if (!out.length) return null;
    const wrongs = out.map(picMeaning);
    return { right: right, wrong: wrongs[0], wrongs: wrongs };
  }
  // The other pictures of a 4-way card (combo 8): up to 3 words of the same decoys (look-alikes, then its topic), each with a
  // lagoon picture of its own that does not show the word
  // Only words of the swipe bank or in play (lagoonPoolIds); not the pictures of the last swipes' words (avoid: their ids),
  // when there are others (the game tops the four up from its pool, those avoided too where it can).
  function fourOf(me, avoid) {
    const got = [];
    if (!me || !me.pic) return got;
    const stem = function (w) { return String(w && w.de || '').toLowerCase().replace(/^(der|die|das|to) /, ''); }, mine = stem(byId[me.id]);
    const inPool = {}, away = {};
    lagoonPoolIds().forEach(function (id) { inPool[id] = true; });
    (avoid || []).forEach(function (id) { const p = lazyPicFor(id); away[id] = true; if (p) away[p.src] = true; });
    LZ.several(decoyCands(me.id), 3, function (x) {
      if (!inPool[x.id] || away[x.id]) return false;
      const st = stem(x);   // a word made from the same word (Kleid / Kleidung): its picture may show this one too
      if (mine.length >= 4 && st.length >= 4 && (st.indexOf(mine) >= 0 || mine.indexOf(st) >= 0)) return false;
      const it = gameItem(x.id, true, true);
      if (!it || !it.pic || it.pic === me.pic || away[it.pic] || got.some(function (g) { return g.pic === it.pic; })) return false;
      if ((it.shows || []).some(function (t) { return (me.means || []).indexOf(t) >= 0; })) return false;
      got.push(it);
      return true;
    });
    return got;
  }
  // The Swipe game's words for its wrong pictures: the whole swipe bank (ladder.js lagoonBank) and the words in play, each a lagoon word
  function lagoonPoolIds() {
    const S = data.lad, lag = course().lagoon || {}, had = {}, out = [];
    let bank = [];
    try { bank = L.lagoonBank(S, course()); } catch (e) { bank = []; }
    bank.concat(Object.keys(S.words)).forEach(function (id) { if (lag[id] && byId[id] && !data.ignored[id] && !had[id]) { had[id] = true; out.push(id); } });
    return out;
  }
  window.kwCheckPair = checkPair;   // for tests
  function gameItem(id, lazy, bare) {   // one word for a game: its text, its meaning, its picture (the lagoon's: by lazyPicFor); bare: no other word looked for
    const w = byId[id], p = lazy ? null : singleTags()[id];
    if (!w) return null;
    const out = { id: id, text: E.display(w), en: picMeaning(w), pic: p && !picFailed['s/' + p.f] ? 'pics/s/' + p.f + '.webp' : null, cls: nounCls(w) || '' };
    if (lazy) {   // what the picture shows and what the word means: a wrong picture never shows the word; and its topic
      const lp = lazyPicFor(id, true);
      out.pic = lp ? lp.src : null;
      out.kind = lp ? lp.kind : '';
      out.shows = lp && window.KW_PIC_SHOWS ? window.KW_PIC_SHOWS(lp.f) : [];
      out.means = window.KW_PIC_MEANS ? window.KW_PIC_MEANS(w) : [];
      out.topic = w.topic || '';
      const d = LZ && !bare ? LZ.decoy(decoyCands(id)) : null;   // the other real word for the two-word cards (combo 4), null when none fits
      out.decoy = d ? { id: d.w.id, text: E.display(d.w), cls: nounCls(d.w) || '', kind: d.kind } : null;
    }
    return out;
  }
  function gameWords(n, opts) {
    opts = opts || {};
    n = Math.max(0, Math.floor(+n || 0));
    const map = singleTags(), out = [], hadText = {}, hadPic = {};
    const mix = function (a) { return a.map(function (x) { return [Math.random(), x]; }).sort(function (a2, b2) { return a2[0] - b2[0]; }).map(function (x) { return x[1]; }); };
    const picOf = function (id) { const p = map[id]; return p && !picFailed['s/' + p.f] ? p : null; };
    const picFirst = function (ids) { return ids.filter(picOf).concat(opts.pic ? [] : ids.filter(function (id) { return !picOf(id); })); };
    const add = function (ids) {
      ids.forEach(function (id) {
        const w = byId[id], p = picOf(id);
        if (out.length >= n || !w || w.fn || data.ignored[id] || (opts.pic && !p) || (opts.only && !opts.only[id])) return;
        const text = E.display(w);
        if (hadText[text] || (p && hadPic[p.f])) return;
        hadText[text] = true;
        if (p) hadPic[p.f] = true;
        out.push({ id: id, text: text, en: picMeaning(w), pic: p ? 'pics/s/' + p.f + '.webp' : null, cls: nounCls(w) || '' });
      });
    };
    if (opts.level) {   // the level chosen at the start (beginner and A1: A1 words; A2: A2), met or not; then the levels next to it
      const want = data.starter && data.starter.lv >= 2 ? 'A2' : 'A1';
      const withPic = Object.keys(map).filter(function (id) { return byId[id]; });
      add(mix(withPic.filter(function (id) { return (byId[id].lvl || 'A1') === want; })));
      add(mix(withPic));
      return out;
    }
    const live = picLive(), mine = metIds().filter(function (id) { return live[id]; }).reverse(), near = Math.max(12, n * 2);
    add(picFirst(mix(mine.slice(0, near))));   // the recent ones, a little shuffled
    add(picFirst(mix(mine.slice(near))));
    const easy = function (w) { return !/^[BC]/.test(w.lvl || '') && (w.diff === undefined ? E.difficulty(w) : w.diff) <= 2; };
    add(mix(Object.keys(map).filter(function (id) { return byId[id] && easy(byId[id]); })));
    add(mix(Object.keys(map)));   // still short: any word of the course with a picture
    return out;
  }
  const GAME_CSS =
    'body.kwg-on > :not(.kwg):not(header):not(dialog):not(.kwm):not(.course-pick):not(#kwMajor) { visibility: hidden; }' +   // (the menu, what it opens (settings, words, map, language) still show over a game: hidden, an open dialog took every tap unseen)
    '.kwg { position: fixed; inset: 0; z-index: 60; overflow: hidden; color: #fff; touch-action: none; user-select: none; -webkit-user-select: none; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;' +
    ' background: radial-gradient(120% 70% at 50% 0%, #3a1478 0%, #1c0b46 45%, #0b0620 100%); }' +
    '.kwg::before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .22; background-image: linear-gradient(rgba(52,231,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,79,216,.22) 1px, transparent 1px); background-size: 34px 34px; mask-image: linear-gradient(transparent 40%, #000); -webkit-mask-image: linear-gradient(transparent 40%, #000); }' +
    '.kwg-x { position: absolute; z-index: 90; right: max(10px, env(safe-area-inset-right)); top: max(10px, env(safe-area-inset-top)); width: 40px; height: 40px; border-radius: 12px; border: 2px solid rgba(255,79,216,.7); background: rgba(20,8,48,.8); color: #fff; font: 700 20px/1 system-ui, sans-serif; padding: 0; cursor: pointer; box-shadow: 0 0 12px rgba(255,79,216,.45); }' +
    '.kwg-end { position: absolute; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; padding: 16px; box-sizing: border-box; background: rgba(8,3,24,.62); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); animation: kwgFade .25s ease-out; }' +
    '.kwg-panel { position: relative; width: min(340px, 100%); box-sizing: border-box; padding: 20px 18px 18px; border-radius: 24px; text-align: center; background: linear-gradient(160deg, #3b1683, #1b0a45); border: 2px solid #ff4fd8; box-shadow: 0 0 0 4px rgba(52,231,255,.18), 0 0 34px rgba(255,79,216,.5), 0 18px 40px rgba(0,0,0,.5); animation: kwgPop .5s cubic-bezier(.2,1.6,.4,1); }' +
    '.kwg-panel h2 { margin: 0; font-size: 30px; letter-spacing: .02em; color: #ffd34d; text-shadow: 0 0 14px rgba(255,211,77,.7), 0 2px 0 #7a3aa8; }' +
    '.kwg-game { margin: 2px 0 0; color: #b9a8e8; font-size: 14px; }' +
    '.kwg-stars { display: flex; justify-content: center; gap: 8px; margin: 14px 0 8px; font-size: 50px; line-height: 1; }' +
    '.kwg-stars span { color: rgba(255,255,255,.16); transform: scale(.6); transition: transform .3s cubic-bezier(.2,1.8,.4,1), color .2s; }' +
    '.kwg-stars span.on { color: #ffd34d; transform: scale(1); text-shadow: 0 0 16px rgba(255,211,77,.9), 0 0 4px #fff; }' +
    '.kwg-stars span.off { transform: scale(.85); }' +
    '.kwg-score { font-size: 18px; font-weight: 700; color: #34e7ff; text-shadow: 0 0 10px rgba(52,231,255,.6); }' +
    '.kwg-best { display: inline-block; margin-top: 8px; padding: 3px 12px; border-radius: 999px; font-size: 14px; font-weight: 800; color: #1a0a3a; background: #b6ff3c; box-shadow: 0 0 14px rgba(182,255,60,.7); animation: kwgWiggle 1s ease-in-out .6s 2; }' +
    '.kwg-old { margin-top: 8px; font-size: 14px; color: #b9a8e8; }' +
    '.kwg-row { display: flex; flex-direction: column; gap: 10px; margin-top: 16px; }' +
    '.kwg-row button { font: inherit; cursor: pointer; border-radius: 16px; padding: 13px 14px; font-size: 18px; font-weight: 800; }' +
    '.kwg-again { border: 0; color: #1a0a3a; background: linear-gradient(90deg, #ffd34d, #ff4fd8); box-shadow: 0 4px 0 #8a2a86, 0 0 18px rgba(255,79,216,.55); }' +
    '.kwg-again:active { transform: translateY(3px); box-shadow: 0 1px 0 #8a2a86; }' +
    '.kwg-back { border: 2px solid rgba(52,231,255,.6); color: #dff9ff; background: rgba(52,231,255,.08); }' +
    '.kwg-bit { position: absolute; left: 50%; top: 38%; width: 9px; height: 9px; border-radius: 2px; pointer-events: none; animation: kwgBit 1.1s cubic-bezier(.15,.7,.4,1) forwards; }' +
    '.kwg-lzs { margin-top: 10px; text-align: left; }' +
    '.kwg-lzh { font-size: 17px; font-weight: 800; color: #b6ff3c; text-shadow: 0 0 10px rgba(182,255,60,.5); text-align: center; }' +
    '.kwg-lzh.kwg-lzup { margin-top: 8px; font-size: 15px; color: #34e7ff; text-shadow: 0 0 10px rgba(52,231,255,.5); }' +
    '.kwg-lzl { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; max-height: 30vh; overflow-y: auto; touch-action: pan-y; -webkit-overflow-scrolling: touch; }' +
    '.kwg-lzw { display: flex; align-items: center; gap: 10px; padding: 5px 8px 5px 5px; border-radius: 14px; background: rgba(255,255,255,.07); border: 1px solid rgba(182,255,60,.35); animation: kwgPop .45s cubic-bezier(.2,1.6,.4,1) both; }' +
    '.kwg-lzw img { flex: none; width: 42px; height: 42px; border-radius: 10px; object-fit: cover; background: #fff; }' +
    '.kwg-lzt { min-width: 0; display: flex; flex-direction: column; line-height: 1.2; }' +
    '.kwg-lzt b { font-size: 17px; font-weight: 800; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' +
    '.kwg-lzt b.kwg-g-der { color: #7fa8ff; } .kwg-lzt b.kwg-g-die { color: #ff7fb8; } .kwg-lzt b.kwg-g-das { color: #3cc8b6; }' +
    '.kwg-lzt span { font-size: 14px; color: #b9a8e8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' +
    '.kwg-panel.kwg-lz { max-height: calc(100% - 8px); overflow: hidden; display: flex; flex-direction: column; }' +
    '@media (max-height: 600px) { .kwg-panel.kwg-lz { padding: 14px 14px 14px; } .kwg-lz h2 { font-size: 24px; } .kwg-lz .kwg-stars { font-size: 36px; margin: 8px 0 4px; } .kwg-lz .kwg-row { margin-top: 10px; } .kwg-lzl { max-height: 24vh; } }' +
    '.kwg-msg { position: absolute; left: 20px; right: 20px; top: 42%; text-align: center; color: #b9a8e8; font-size: 16px; }' +
    '@keyframes kwgFade { from { opacity: 0; } }' +
    '@keyframes kwgPop { from { transform: scale(.6); opacity: 0; } }' +
    '@keyframes kwgWiggle { 25% { transform: rotate(-5deg) scale(1.08); } 75% { transform: rotate(5deg) scale(1.08); } }' +
    '@keyframes kwgBit { from { transform: translate(-50%, -50%) rotate(0); opacity: 1; } to { transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--r)); opacity: 0; } }' +
    // the swipe card (games/lazy.js): the game's own calm card look, its colours from the page (light and dark), the course's flag along the top
    '.kwg.kwg-calm { background: var(--bg); color: var(--ink); }' +
    '.kwg.kwg-calm::before { display: none; }' +
    '.kwg-calm .lang-flag.kwg-flag { position: absolute; left: 0; right: 0; top: 0; height: 6px; border-radius: 0; z-index: 85; }' +
    '.kwg-calm .kwg-x { border: 2px solid var(--line); background: var(--card); color: var(--muted); box-shadow: none; font-weight: 500; font-size: 18px; }' +
    '.kwg-calm .kwg-end { background: color-mix(in srgb, var(--bg) 84%, transparent); }' +
    '.kwg-calm .kwg-panel { background: var(--card); border: 2px solid var(--line); border-radius: 12px; box-shadow: 0 12px 28px -10px rgba(0,0,0,.5); animation: kwgFade .25s ease-out; }' +
    '.kwg-calm .kwg-game { margin: 0 0 4px; color: var(--muted); font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; }' +
    '.kwg-calm .kwg-panel h2 { font-size: 26px; font-weight: 600; letter-spacing: 0; color: var(--ink); text-shadow: none; }' +
    '.kwg-calm .kwg-stars { font-size: 26px; gap: 6px; margin: 10px 0 6px; }' +
    '.kwg-calm .kwg-stars span { color: var(--line); }' +
    '.kwg-calm .kwg-stars span.on { color: var(--gold); text-shadow: none; }' +
    '.kwg-calm .kwg-score { font-size: 14px; font-weight: 500; color: var(--muted); text-shadow: none; }' +
    '.kwg-calm .kwg-run { margin-top: 2px; font-size: 14px; color: var(--muted); }' +
    '.kwg-calm .kwg-best { align-self: center; color: var(--good); background: var(--good-bg); border: 1px solid color-mix(in srgb, var(--good) 40%, var(--line)); box-shadow: none; font-weight: 600; animation: none; }' +
    '.kwg-calm .kwg-old { color: var(--muted); }' +
    '.kwg-calm .kwg-row button { border-radius: 12px; padding: 12px 14px; font-size: 17px; font-weight: 700; }' +
    '.kwg-calm .kwg-again { color: #fff; background: var(--accent); box-shadow: 0 2px 0 color-mix(in srgb, var(--accent) 70%, #000); }' +
    '.kwg-calm .kwg-again:active { transform: translateY(1px); box-shadow: none; }' +
    '.kwg-calm .kwg-back { border: 2px solid var(--line); color: var(--ink); background: var(--card); font-weight: 600; }' +
    '.kwg-calm .kwg-lzs { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--line); }' +
    '.kwg-calm .kwg-lzh { font-size: 15px; font-weight: 600; color: var(--ink); text-shadow: none; text-align: left; }' +
    '.kwg-calm .kwg-lzh.kwg-lzup { margin-top: 8px; font-size: 14px; font-weight: 500; color: var(--muted); text-shadow: none; }' +
    '.kwg-calm .kwg-lzw { background: var(--bg); border: 1px solid var(--line); border-radius: 10px; animation: kwgFade .3s ease-out both; }' +
    '.kwg-calm .kwg-lzw img { border-radius: 8px; background: var(--bg); }' +
    '.kwg-calm .kwg-lzt b { font-weight: 600; color: var(--ink); }' +
    '.kwg-calm .kwg-lzt b.kwg-g-der { color: var(--g-der); } .kwg-calm .kwg-lzt b.kwg-g-die { color: var(--g-die); } .kwg-calm .kwg-lzt b.kwg-g-das { color: var(--g-das); }' +
    '.kwg-calm .kwg-lzt span { color: var(--muted); }' +
    '.kwg-calm .kwg-msg { color: var(--muted); }' +
    '@media (prefers-reduced-motion: reduce) { .kwg-panel, .kwg-best, .kwg-end, .kwg-lzw { animation: none; } .kwg-bit { display: none; } }';
  // ---- the lagoon's grammar cards (lazygram.js): der/die/das doors, one or many, yesterday/now/tomorrow, who is doing it.
  // Only words the player knows (lagoon confidence 55%+, as the listening cards; a word only in the main vocabulary: its
  // meaning side). Each grammar item has its own confidence (data.lazy.gram): the word's own never moves.
  let gramTb = null, gramTbOf = null;
  function gramTables() {
    // eh: the Hebrew course's verbs (the words share their ids); another course: its own tables
    if (gramTbOf !== WORDS) { gramTbOf = WORDS; gramTb = FL === 'de' ? LG.tables(WORDS, GRAMMAR, VERBS) : LG.tables(WORDS, [], FL === 'eh' ? window.VERBS_HE || {} : VERBS, FL); }
    return gramTb;
  }
  function gramKnown(id) {
    // the lower of its lagoon confidence and its meaning (German → English) in the regular cards: a word met only now and then gets none
    // a word far enough up its ladder (ladder.js lagoonGrammarOk)
    return met(id) && L.lagoonGrammarOk(data.lad, [id]);
  }
  function gramPic(id) { const p = lazyPicFor(id); return p && p.kind === 'single' ? p : null; }   // the doors and the pile: a picture of the thing itself
  // Every grammar item the player may get now
  function gramKeys() {
    if (!LG || !LZ || !data.lazy || !data.lazy.gram) return [];
    const tb = gramTables(), seen = {}, out = [];
    metIds().forEach(function (id) {
      if (seen[id]) return;
      seen[id] = true;
      const w = byId[id];
      if (!w || w.fn || data.ignored[id] || !LG.eligible(gramKnown(id))) return;
      LG.itemsOf(id, w, tb, !!gramPic(id)).forEach(function (k) { out.push(k); });
    });
    const force = window.kwGramForce;   // tests: only this kind ('art', 'pl', 'tense', 'person')
    return force ? out.filter(function (k) { return LG.parse(k).kind === force; }) : out;
  }
  window.kwGramKeys = gramKeys;   // for tests
  window.kwGramConf = function (key) { return LG ? LG.confOf(data.lazy.gram, key) : null; };   // for tests
  // One grammar card for the game: { id, text, pic, gram: lazygram card + what the game shows }
  function lagoonGramItem(key) {
    const k = LG.parse(key), w = byId[k.id], g = w && LG.card(key, w, gramTables());
    if (!g) return null;
    const p = gramPic(k.id);
    const item = { id: k.id, text: '', en: picMeaning(w), pic: p ? p.src : null, cls: '', gram: g };
    if (g.kind === 'art') item.text = g.bare;
    else if (g.kind === 'pl') {
      g.isMany = Math.random() < 0.5;
      g.text = g.isMany ? g.many : g.one;
      g.listen = Math.random() < (typeof window.lazyListen === 'number' ? window.lazyListen : 1 / 3);   // a listening card: only heard
      item.text = g.text;
    } else item.text = g.form;
    if ((g.kind === 'art' || g.kind === 'pl') && !item.pic) return null;
    item.conf = LG.confOf(data.lazy.gram, key);
    // the choices shown grow with the item's confidence: 2 while it is weak, every one once it is known (lazygram.js)
    const forced = window.kwGramConfAs;   // tests: as if the item were this sure
    if (g.kind !== 'pl') g.show = LG.choices(g, typeof forced === 'number' ? forced : item.conf);
    return item;
  }
  // The online voice (or the device's) for a text with no recording (a plural: "die Äpfel")
  function freeSay(text) {
    if (data.muted || window.KW_QUIET) return Promise.resolve(false);
    if (navigator.onLine === false) return speakAsync(text, 'de');
    return playUrl(liveUrl(text, FLC), text).then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });
  }

  // The course's words for 2 to 6 ({ id, text } at their number, null where it has none): the first word whose main meaning
  // (or its own text, for the English courses) is that number
  const NUM_NAMES = [[], [], ['two', 'zwei'], ['three', 'drei'], ['four', 'vier'], ['five', 'fünf'], ['six', 'sechs']];
  let numsOf = null, numsW = [];
  function numberWords() {
    if (numsOf !== WORDS) {
      numsOf = WORDS;
      numsW = NUM_NAMES.map(function (names, n) {
        if (n < 2) return null;
        const w = WORDS.find(function (x) { return !x.fn && (names.indexOf(String(x.en && x.en[0] || '').trim().toLowerCase()) >= 0 || names.indexOf(E.display(x).toLowerCase()) >= 0); });
        return w ? { id: w.id, text: E.display(w) } : null;
      });
    }
    return numsW;
  }
  window.kwNumberWords = numberWords;   // for tests
  // Market Pier's stall: one topic of things to buy (food, drinks, clothes, things at home …), picked by the player's own
  // words in it with a picture (the more, the likelier); its words as host.words gives them, the player's first.
  // own (the pier as the card between beats): only words the player has met, the topic's first, then their others.
  // { topic, words } or null. Too few in it: another such topic tops it up.
  window.kwShopStock = function (n, own) { return shopStock(n || 8, own); };   // for tests
  const SHOP_TOPIC = /food|drink|fruit|veg|cloth|accessor|kitchen|furniture|things|belonging/i;
  function shopStock(n, own) {
    const pics = singleTags(), live = picLive(), byTopic = {}, arts = WORDS.some(function (w) { return w.art; });   // a course with articles: nouns only
    WORDS.forEach(function (w) {
      if (!w.topic || !SHOP_TOPIC.test(w.topic) || !pics[w.id] || w.fn || data.ignored[w.id] || isVerb(w) || (arts && !w.art)) return;
      if (own && !live[w.id]) return;
      (byTopic[w.topic] = byTopic[w.topic] || []).push(w.id);
    });
    const topics = Object.keys(byTopic).filter(function (t) { return byTopic[t].length >= (own ? 3 : 4); });
    if (!topics.length) return own ? pierOwn(n, null, []) : null;
    const weight = function (t) { return 1 + byTopic[t].filter(function (id) { return live[id]; }).length; };
    let r = Math.random() * topics.reduce(function (a, t) { return a + weight(t); }, 0), topic = topics[0];
    for (let i = 0; i < topics.length; i++) { r -= weight(topics[i]); if (r <= 0) { topic = topics[i]; break; } }
    const only = {};
    byTopic[topic].forEach(function (id) { only[id] = true; });
    let words = gameWords(n, { pic: true, only: only });
    if (words.length < n) {   // a small topic: the other such topics top it up
      topics.filter(function (t) { return t !== topic; }).forEach(function (t) { byTopic[t].forEach(function (id) { only[id] = true; }); });
      const more = gameWords(n, { pic: true, only: only }).filter(function (x) { return !words.some(function (y) { return y.id === x.id; }); });
      words = words.concat(more).slice(0, n);
    }
    return own ? pierOwn(n, T(topic), words) : { topic: T(topic), words: words };
  }
  // The pier between beats: a stall still short is topped up with the player's other words with a picture (nouns first in a
  // course with articles), so every customer asks for a word the player has met
  function pierOwn(n, topic, words) {
    if (words.length < n) {
      const live = picLive(), only = {}, arts = WORDS.some(function (w) { return w.art; });
      Object.keys(live).forEach(function (id) { const w = byId[id]; if (w && !w.fn && !isVerb(w) && (!arts || w.art)) only[id] = true; });
      const more = gameWords(n, { pic: true, only: only }).filter(function (x) { return !words.some(function (y) { return y.id === x.id || y.pic === x.pic; }); });
      words = words.concat(more).slice(0, n);
    }
    return { topic: words.length >= n ? topic : null, words: words };
  }
  // Market Pier can be the card between beats (ladder.js pierRound): the game is there, not in the beginner's steps, by voice
  // or with a preview open, and the player has met 8 words with pictures for its stall
  let pierNext = null;
  function pierCan() {
    pierNext = null;
    if (!(window.KW_GAMES && window.KW_GAMES.shop) || preview || voiceOn() || data.group) return false;
    const st = shopStock(8, true);
    if (!st || st.words.length < 8) return false;
    pierNext = st;
    return true;
  }
  // The host of one game: everything a game may use of the app
  window.KW_GAME_HOST = function (key) {
    if (!document.getElementById('kwgCss')) { const st = el('style'); st.id = 'kwgCss'; st.textContent = GAME_CSS; document.head.appendChild(st); }
    const box = el('div', 'kwg kwg-' + key), x = el('button', 'kwg-x', '✕'), root = el('div', 'kwg-root'), credited = {};   // (kwg-<game>: a game's own colours, e.g. the swipe game's Speed Dating pink)
    root.style.cssText = 'position:absolute;inset:0;';
    if (key === 'lazy') {   // the swipe card: the calm look of the cards, the course's flag along the top
      box.classList.add('kwg-calm');
      box.appendChild(el('i', 'lang-flag kwg-flag ' + FLC));
    }
    box.setAttribute('role', 'dialog');
    box.tabIndex = -1;
    x.type = 'button';
    x.setAttribute('aria-label', T('Close the game'));
    box.appendChild(root);
    box.appendChild(x);
    let done = false, round = null, saying = null;
    const host = {
      key: key,
      root: root,
      closed: false,
      words: gameWords,
      say: function (id) {
        const w = byId[id];
        if (!w || host.closed) return Promise.resolve(false);
        const s = saying = { at: Date.now(), done: false };
        return new Promise(function (res) {
          afterFx(function () {
            if (host.closed) { res(false); return; }
            Promise.race([wordSay(w), wait(5000)]).then(res, function () { res(false); });
          });
        }).then(function (v) { s.done = true; return v; });
      },
      // A text said (the grammar cards): verb: a verb form with its person ("du spielst", its recording); else a plural
      sayText: function (text, verb) {
        if (!text || host.closed) return Promise.resolve(false);
        const s = saying = { at: Date.now(), done: false };
        return new Promise(function (res) {
          afterFx(function () {
            if (host.closed) { res(false); return; }
            // a verb form with no recording of its own ("ella come", the English course's "he eats"): the online voice
            const p = data.muted || window.KW_QUIET ? Promise.resolve(false) : verb ? playUrl('audio-verb/' + FLC + '-' + sentKey(text) + '.mp3', text).then(function (ok) { return ok === false ? freeSay(text) : ok; }) : freeSay(text);
            Promise.race([p, wait(5000)]).then(res, function () { res(false); });
          });
        }).then(function (v) { s.done = true; return v; });
      },
      // How long the word said last still has to go, in ms (0: it is over): from its recording's own clock; the device's
      // voice, or a word not started yet: 1000 until it ends (the game caps its wait)
      sayLeft: function () {
        const s = saying;
        if (!s || s.done || host.closed) return 0;
        if (synth && synth.speaking) return 1000;
        if ((player.kwAt || 0) >= s.at) {
          if (player.paused) return 0;   // over, or cut off
          const d = player.duration;
          return isFinite(d) && d > 0 ? Math.max(0, (d - player.currentTime) * 1000) : 1000;
        }
        return Date.now() - s.at < 4000 ? 1000 : 0;
      },
      sfx: function (name, keep, step) {   // keep: the word being said goes on under the sound (the lagoon); step: its combo, for a rising chime
        if (host.closed) return;
        fx.keep = !!keep;
        try {
          if (name === 'right') chime(step || 0); else if (name === 'wrong') nope(); else if (name === 'tick') tick(); else if (name === 'win') fanfare(); else if (name === 'pop') pop(); else if (name === 'joined') joinedFx();
        } finally { fx.keep = false; }
      },
      credit: function (id, ok) {   // a word found: a light review, once per game
        if (round) {   // the Lazy Lagoon: every swipe moves the word's lagoon confidence (its own, apart from the regular cards)
          if (host.closed || !byId[id]) return null;
          // the ladder (ladder.js lagoonSwipe): right on a new word brings it in; right on a heard word lifts its meaning
          const card = round.cards[id] || { type: 'swipe', id: id, heard: false }, was = L.meaningStep(data.lad, id), fresh = !met(id);
          const res = L.lagoonSwipe(data.lad, course(), card, !!ok, data.lazy.rounds || 0);   // a new word joins only by its word check
          const r = { joined: fresh && res === 'joined', rose: L.meaningStep(data.lad, id) > was };
          r.passed = r.joined;
          if (r.joined) { round.brought.push(id); rebuildWords(); }
          if (r.rose) round.rising.push(id);
          if (r.joined) stickerFromCheck(round, id, r);   // its word check passed: its sticker, if it is new (r.sticker). A word in play that only rose (step 1 to 2) gets none: its sticker comes as a friend
          save();
          return r;
        }
        if (!ok || host.closed || credited[id] || !byId[id]) return;
        credited[id] = true;
        picCredit(byId[id]);
        save();
      },
      tally: function (res) {   // [rides] the numbers as the last card goes (before the end, which waits for its word to be said)
        if (done || host.closed || !res) return;
        window.KW_GAME_LAST = { key: key, items: 0, right: Math.round(+res.right || 0), swipes: Math.round(+res.swipes || 0), score: Math.round(+res.score || 0) };
        if (window.KW_RIDES && window.KW_RIDES.gameNums) window.KW_RIDES.gameNums();
      },
      end: function (res) {
        if (done || host.closed) return;
        done = true;
        res = res || {};
        const stars = Math.max(0, Math.min(3, Math.round(+res.stars || 0))), score = Math.round(+res.score || 0);
        window.KW_GAME_LAST = { key: key, items: Math.round(+res.items || 0), right: Math.round(+res.right || 0), swipes: Math.round(+res.swipes || 0), score: score };   // [rides] the destination's numbers (Station Market: the things served)
        if (window.KW_RIDES && window.KW_RIDES.gameOver) window.KW_RIDES.gameOver();   // [rides] a game ride's game: its round over (a reload now: the destination)
        if (window.KW_RIDES && window.KW_RIDES.gameNums) window.KW_RIDES.gameNums();   // [rides] Speed Dating's destination already drawn: its numbers now
        data.games = data.games || {};
        const g = data.games[key] || { best: 0, plays: 0 }, was = g.best || 0;
        g.plays = (g.plays || 0) + 1;
        g.best = Math.max(was, stars);
        data.games[key] = g;
        let lazy = null;
        if (round) {   // what the round did: the words that passed their word check (with their pictures) and how many went up
          data.lazy.rounds++;   // the words it brought in (with their pictures), and how many rose
          lazy = { friends: round.brought.map(function (id) { return gameItem(id, true); }).filter(Boolean), rising: round.rising.length, stickers: round.stickers || [] };
        }
        save();
        gameEnd(host, box, { stars: stars, score: score, best: g.best, newBest: stars > was && g.plays > 0 && stars > 0, lazy: lazy,
          right: Math.round(+res.right || 0), swipes: res.swipes == null ? null : Math.round(+res.swipes || 0), run: Math.round(+res.run || 0) });
      }
    };
    // the Lazy Lagoon plays the lazy list: 30 seconds of swipes, its words one by one
    if (key === 'lazy' && LZ) {
      // the round's swipes come from the ladder (ladder.js lagoonRound): words of the swipe bank (words not known yet), each
      // twice, and two weak own words
      round = { q: [], cards: {}, seq: [], brought: [], rising: [], stickers: [] };
      stickerSweep();   // words known well in the cards are in the book already
      window.kwLazyOrder = function () { return round.seq.map(function (id, i) { return round.seq.indexOf(id) === i ? 'N' : 'R'; }).join(''); };   // for tests: N a word's first swipe of the round, R again
      let gramLast = false;
      const gramRecent = [], GRAM_MAX = 3;   // at most 3 grammar cards in a round of the bank's swipes
      host.lazy = {
        // A grammar answer: its own item's confidence (the word's never moves). Returns { before, after }.
        gram: function (key, ok) {
          if (host.closed || !LG) return null;
          const r = LG.answer(data.lazy.gram, key, !!ok);
          save();
          return r;
        },
        next: function (o) {   // o.known: a two-word card comes, a word the player knows (with another real word to pair) if there is one;
          // o.four: a 4-way card may come (combo 8): a word the player knows, with the 3 other pictures (item.four)
          // Now and then a grammar card (one in four when one fits, never two in a row), weighted toward the weak items
          // [rides] none on Speed Dating: its 10 swipes are its words' (ladder.js focusTail: all right, 2 or 3 new words)
          const share = typeof window.kwGramShare === 'number' ? window.kwGramShare : rideKind() === 'swipe' ? 0 : LG ? LG.SHARE : 0;
          if (LG && !gramLast && (round.gramN || 0) < GRAM_MAX && Math.random() < share) {
            const keys = gramKeys();
            for (let t = 0; t < 3 && keys.length; t++) {
              const gk = LG.pick(data.lazy.gram, keys, gramRecent);
              const gi = gk && lagoonGramItem(gk);
              if (gi) { gramLast = true; round.gramN = (round.gramN || 0) + 1; if (round.flow) round.flow.last = false; gramRecent.push(gk); if (gramRecent.length > 8) gramRecent.shift(); return gi; }
              keys.splice(keys.indexOf(gk), 1);
            }
          }
          gramLast = false;
          const S = data.lad;
          // (a bank word that joined meanwhile keeps its other card of the round: a swipe of a word in play now, the spacing kept)
          if (!round.q.length) { round.q = L.lagoonRound(S, course(), Math.random); round.flow = { n: 0, last: false, checks: 0, done: {} }; round.gramN = 0; }
          if (!round.q.length) return null;
          // a two-word or 4-way card: a word in play with another real word to pair, when the round has one
          let k = 0;
          if (o && (o.known || o.four)) { const j = round.q.findIndex(function (c) { return met(c.id) && hasDecoy(c.id); }); if (j > 0) k = j; }
          const c = round.q.splice(k, 1)[0], id = c.id;
          round.cards[id] = c;
          round.seq.push(id);
          S.lagRecent = round.seq.slice(-3);   // the words really served (the next round's "no word again within 3"; the cards left over are not)
          const item = gameItem(id, true);
          // its word check (ladder.js lagoonCheckNow, lagoonSwipe): a bank word with its right swipes in a row; its picture, four meanings
          L.lagoonCheckNow(S, c, round.flow);
          if (item && c.check) item.check = checkPair(id);
          if (c.check && !(item && item.check)) { c.check = false; round.flow.checks--; round.flow.last = false; delete round.flow.done[id]; }   // no four meanings for it: a picture
          if (item && o && o.four && !item.check) item.four = fourOf(item, round.seq.slice(-4, -1));
          if (item) item.conf = met(id) ? (c.heard ? 0.6 : 0.3) : null;   // seen before: it may come heard
          return item;
        },
        pool: function () {   // the pictures a wrong one is taken from: the whole swipe bank and the words in play, a few more when short
          const out = lagoonPoolIds().map(function (id) { return gameItem(id, true, true); }).filter(function (x) { return x && x.pic; });
          if (out.length < 6) gameWords(8, { pic: true }).forEach(function (x) { if (!out.some(function (y) { return y.id === x.id || y.pic === x.pic; })) out.push(gameItem(x.id, true) || x); });
          return out;
        }
      };
    }
    // [lineup] Key Lineup (games/lineup.js) plays the suspect card's cases (suspect.js): the course, the words a clue may use
    // (the card's own: friends and known words; easy course words to top up), and the clue sentences said from their recordings
    if (key === 'lineup' && SUS) {
      host.lineup = {
        course: FL,
        usable: susUsable,
        easy: function (id) { const w = byId[id]; return !!w && !data.ignored[id] && !/^[BC]/.test(w.lvl || '') && (w.diff === undefined ? E.difficulty(w) : w.diff) <= 2; },
        weight: susWeight(null),
        say: function (text) {   // → Promise: true said, false not (muted, no clip and no voice)
          if (!text || host.closed) return Promise.resolve(false);
          return new Promise(function (res) {
            afterFx(function () {
              if (host.closed) { res(false); return; }
              Promise.race([ssSay(text), wait(6000)]).then(res, function () { res(false); });
            });
          });
        },
        hush: hush
      };
    }
    // [/lineup]
    // Market Pier (games/shop.js): the course's own number words, so a customer can ask for "vier · der Apfel"
    // clip: a word's recording (url, or '' when it has none: host.say speaks it); muted: the words are not said
    if (key === 'shop') host.shop = { nums: numberWords(),
      // the stall: as the card between beats stocked it (only the player's own words), else a topic picked now
      stock: function (n) { const st = host.opts && host.opts.stock; return st && st.words && st.words.length >= Math.min(n, 3) ? st : shopStock(n); },
      clip: function (id) { return AUDIO[id] ? AUDIO_DIR + AUDIO[id] + '.mp3' : ''; },
      muted: function () { return !!(data.muted || window.KW_QUIET); },
      sound: function () { return !!data.sound && !window.KW_QUIET; },   // the stall's own little sounds: the app's sound switch
      webAudio: !COARSE };   // a phone: the app's own sounds and voice (an iPhone keeps the page's Web Audio silent on its silent switch, and before a touch)
    host.close = function (toMap) {
      if (host.closed) return;
      host.closed = true;
      box.remove();
      if (!document.querySelector('.kwg')) document.body.classList.remove('kwg-on');
      window.removeEventListener('keydown', host.keys, true);
      if (gameOn === host) gameOn = null;
      if (host.bonus) { next(); return; }   // from the bonus card: back to the cards
      if (toMap !== false && window.KW_MAP_OPEN) { mapGame = key; window.KW_MAP_OPEN(function () { if (window.kwMapTap) window.kwMapTap(key); }); }
    };
    // keys stay in the game: Escape closes it, the rest goes to the game and never to the card behind. A key from outside
    // the game (the focus was somewhere else): the game gets it all the same, and the focus comes back to the game.
    host.keys = function (e) {
      if (host.closed) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); host.close(); return; }
      if (!box.contains(e.target)) {
        e.stopPropagation();
        try { box.focus({ preventScroll: true }); } catch (err) { box.focus(); }
        const k = new KeyboardEvent('keydown', { key: e.key, code: e.code, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, repeat: e.repeat, bubbles: true, cancelable: true });
        box.dispatchEvent(k);
        if (k.defaultPrevented || (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)) e.preventDefault();   // no letter typed behind
      }
    };
    box.addEventListener('keydown', function (e) { e.stopPropagation(); });
    // Tab never leaves the game: a key the game did not take goes round the game's own buttons (the close button, the end
    // screen's). Set after the game has started, so that its own keys come first.
    host.trapTab = function () {
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'Tab' || e.defaultPrevented || host.closed) return;
        e.preventDefault();
        const bs = Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return !b.disabled && b.offsetParent !== null; });
        if (!bs.length) return;
        const i = bs.indexOf(document.activeElement);
        bs[e.shiftKey ? (i <= 0 ? bs.length - 1 : i - 1) : (i + 1) % bs.length].focus();
      });
    };
    x.addEventListener('click', function () { host.close(); });
    window.addEventListener('keydown', host.keys, true);
    document.body.appendChild(box);
    document.body.classList.add('kwg-on');   // the app under a game is not drawn: its glows would keep repainting under it
    try { box.focus({ preventScroll: true }); } catch (e) { /* fine */ }
    return host;
  };
  // The end of a game: its stars one by one, the score, a new best; play again or back to the map
  function gameEnd(host, box, r) {
    if (r.lazy && r.lazy.stickers && r.lazy.stickers.length && SK && SK.showcase && !r.shown) {   // the lagoon: the round's new stickers first, one by one into the book
      r.shown = true;
      SK.showcase(box, r.lazy.stickers, { total: SK.total(data.stickers) - r.lazy.stickers.length, still: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
        sound: function () { if (!host.closed) stickerFx(); }, closed: function () { return host.closed; } }, function () { gameEnd(host, box, r); });
      return;
    }
    if (host.key === 'lazy') { host.close(); return; }   // (the owner) the swipe game has no end screen: on at once (a ride: its arrival)
    const st = gameState(host.key), end = el('div', 'kwg-end'), panel = el('div', 'kwg-panel');
    const calm = host.key === 'lazy';   // the swipe card: calm, as the cards ("12 of 15 right", the best run)
    if (calm) panel.appendChild(el('p', 'kwg-game', host.bonus ? T('Swipe') : st.icon + ' ' + st.name));
    panel.appendChild(el('h2', '', calm && r.swipes != null ? T('{n} of {m} right', { n: r.right, m: r.swipes }) : T(['Good try!', 'Nice!', 'Great!', 'Perfect!'][r.stars])));
    if (!calm) panel.appendChild(el('p', 'kwg-game', st.icon + ' ' + st.name));
    const row = el('div', 'kwg-stars'), stars = [];
    for (let i = 0; i < 3; i++) { const s = el('span', '', '★'); row.appendChild(s); stars.push(s); }
    panel.appendChild(row);
    panel.appendChild(el('div', 'kwg-score', T('Score {n}', { n: r.score })));
    if (calm && r.run >= 2) panel.appendChild(el('div', 'kwg-run', T('Best run: {n} in a row', { n: r.run })));
    if (r.newBest) panel.appendChild(el('div', 'kwg-best', T('New best!')));
    else if (r.best && !r.lazy) panel.appendChild(el('div', 'kwg-old', 'Best: ' + '★★★'.slice(0, r.best) + '☆☆☆'.slice(r.best)));
    if (r.lazy) {   // the lagoon's new friends, each with its picture, word and meaning; then how many are rising
      panel.classList.add('kwg-lz');
      const sm = el('div', 'kwg-lzs');
      sm.appendChild(el('div', 'kwg-lzh', calm ? T('New words: {n}', { n: r.lazy.friends.length }) : T('New friends: {n}', { n: r.lazy.friends.length })));
      if (r.lazy.friends.length) {
        const list = el('div', 'kwg-lzl');
        r.lazy.friends.forEach(function (w) {
          const row = el('div', 'kwg-lzw');
          if (w.pic) { const img = el('img'); img.src = w.pic; img.alt = ''; row.appendChild(img); }
          const t = el('div', 'kwg-lzt');
          t.appendChild(el('b', w.cls ? 'kwg-' + w.cls : '', w.text));
          t.appendChild(el('span', '', w.en));
          row.appendChild(t);
          list.appendChild(row);
        });
        sm.appendChild(list);
      }
      sm.appendChild(el('div', 'kwg-lzh kwg-lzup', calm ? T('On their way up: {n}', { n: r.lazy.rising }) : '↗ ' + T('Rising: {n}', { n: r.lazy.rising })));
      panel.appendChild(sm);
    }
    const btns = el('div', 'kwg-row'), again = el('button', 'kwg-again', T(host.bonus ? 'Play on' : 'Play again')), back = el('button', 'kwg-back', T('Back to the map'));
    again.type = back.type = 'button';
    btns.appendChild(again);
    if (!host.bonus) btns.appendChild(back);   // from the bonus card: only on, back to the cards
    panel.appendChild(btns);
    end.appendChild(panel);
    box.appendChild(end);
    again.addEventListener('click', function () { if (host.bonus) { host.close(); return; } host.close(false); openGame(host.key); });
    back.addEventListener('click', function () { host.close(); });
    if (r.stars) host.sfx('win');
    stars.forEach(function (s, i) {
      setTimeout(function () {
        if (host.closed) return;
        if (i < r.stars) { s.className = 'on'; host.sfx('pop'); if (!calm) burst(end, i); } else s.className = 'off';   // calm: no neon bits
      }, 450 + i * 320);
    });
  }
  function burst(end, i) {   // a handful of neon bits flying out of a star
    const cols = ['#ff4fd8', '#34e7ff', '#b6ff3c', '#ffd34d'];
    for (let k = 0; k < 14; k++) {
      const b = el('i', 'kwg-bit'), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      b.style.background = cols[(k + i) % 4];
      b.style.marginLeft = ((i - 1) * 58) + 'px';
      b.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px');
      b.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px');
      b.style.setProperty('--r', Math.round(Math.random() * 540) + 'deg');
      end.appendChild(b);
      setTimeout(function () { b.remove(); }, 1200);
    }
  }
  // A game opened: its host, then the game itself (a game file not there yet: false)
  function openGame(key, opts) {
    const g = (window.KW_GAMES || {})[key];
    if (!g || typeof g.start !== 'function') return false;
    if (gameOn) gameOn.close(false);
    if (window.KW_MAP_CLOSE) window.KW_MAP_CLOSE();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    endHold();
    const host = gameOn = window.KW_GAME_HOST(key);
    host.bonus = !!(opts && opts.bonus);   // opened from the bonus card: it ends back on the cards
    host.opts = opts || {};   // a game's own options (Market Pier: customers, a round of so many instead of the clock)
    try { g.start(host); } catch (e) {
      host.root.appendChild(el('div', 'kwg-msg', T('This game could not start.')));
      if (window.console) console.error(e);
    }
    host.trapTab();
    return true;
  }
  window.KW_GAME_OPEN = openGame;   // for tests too
  function chip(text) { return el('span', 'go-chip', T(text)); }
  function iconOf(id) { const f = ICONS[id]; return f ? iconSrc(f) : ''; }
  // Under the live card, or (forWord) under a card from before that is being looked at.
  function renderOffer(forWord) {
    const box = $('groupOffer');
    const word = forWord || (current && current.word && !current.gram && !current.sent && (mode === 'feedback' || mode === 'copy') && (!current.adv || mode === 'feedback') ? current.word : null);   // only once the card is answered (also while its answer is typed again)
    const can = !data.group && !preview && !!word;
    offer = null;   // no invite under the card: groups come from the map and the steps
    box.hidden = !offer;
    if (!offer) { offerKey = ''; return; }
    const key = offer.key + '|' + word.id + '|' + Math.round(offer.progress * 100);
    if (key === offerKey && box.firstChild) return;   // same offer: the floating arrow keeps its beat
    offerKey = key;
    box.textContent = '';
    box.appendChild(el('span', 'go-arrow', '↓'));
    box.appendChild(el('span', 'go-name', T(offer.title)));
    const line = el('span', 'go-line');
    line.appendChild(document.createTextNode(T('Press ')));
    line.appendChild(el('kbd', '', '↓'));
    line.appendChild(document.createTextNode(T(offer.kind === 'verb' ? ' to practice these tenses' : ' to practice the group')));
    box.appendChild(line);
    const meta = el('span', 'go-meta');
    if (offer.kind === 'verb') VTENSES.forEach(function (k) { meta.appendChild(chip(k)); });   // [en-tenses] the course's own three
    else {
      // three of the other words: their pictures, or the words themselves
      const others = offer.words.filter(function (id) { return id !== word.id; });
      const withIcon = others.filter(iconOf);
      const pickFrom = withIcon.length >= 3 ? withIcon : others;
      pickFrom.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3).forEach(function (id) {
        if (withIcon.length >= 3) { const img = el('img', 'go-icon'); img.src = iconOf(id); img.alt = ''; img.title = E.display(byId[id]); meta.appendChild(img); }
        else meta.appendChild(chip(byId[id].de));
      });
    }
    meta.appendChild(el('span', 'go-size', offer.size));
    box.appendChild(meta);
  }
  // The group unfolded under the card: every word with its answer.
  function openPreview() {
    if (!offer || preview || anyDialogOpen()) return;
    endHold();
    if (voiceOn()) { stopVoice(); heardLine(''); }
    fastBar(0);
    preview = offer;
    preview.back = { mode: mode, go: goEn, tab: $('keyTab').hidden, hint: $('keyHint').hidden };
    if (current) current.since = 0;   // the answers were on screen: no fast answer after this
    mode = 'preview';
    const panel = $('groupPanel'), inner = $('groupIn');
    inner.textContent = '';
    const head = el('div', 'gp-head');
    head.appendChild(el('b', '', T(preview.title)));
    head.appendChild(el('span', '', T(preview.size)));
    inner.appendChild(head);
    const grid = el('div', 'gp-grid');
    const add = function (n, icon, main, sub, v, g) {
      const c = el('div', 'gcard');
      c.style.setProperty('--i', n);
      if (icon) { const img = el('img'); img.src = icon; img.alt = ''; c.appendChild(img); }
      const t = el('div', 'gt');
      t.appendChild(el('b', g || '', main));
      t.appendChild(el('span', '', sub));
      c.appendChild(t);
      c.appendChild(el('i', v >= groupTarget(preview.kind) ? 'ok' : '', v >= groupTarget(preview.kind) ? '✓' : ''));   // no numbers: a tick when it is learned
      grid.appendChild(c);
    };
    if (preview.kind === 'verb') {
      preview.cards.forEach(function (c, n) { const it = verbItem(vsplit(preview.id).v, c.i); add(n, '', it.show, it.kind, c.v); });
    } else {
      preview.words.forEach(function (id, n) {
        const w = byId[id], vs = preview.cards.filter(function (c) { return c.id === id && !c.side; }).map(function (c) { return c.v; });   // what counts: German → English
        add(n, iconOf(id), E.display(w), meanings(w), Math.min.apply(null, vs), gCls(w));
      });
    }
    inner.appendChild(grid);
    const foot = el('div', 'gp-foot');
    const go = el('button', 'gp-go', T('Start the round')), back = el('button', 'gp-back', T('Close'));
    go.type = back.type = 'button';
    go.addEventListener('click', function (e) { e.stopPropagation(); startRound(); });
    back.addEventListener('click', function (e) { e.stopPropagation(); foldPreview(); });
    foot.appendChild(go);
    foot.appendChild(back);
    foot.appendChild(el('span', '', T(preview.kind === 'verb' ? 'Enter starts · ↑ folds it back' : 'Enter starts · ↑ folds it back · the words join your vocabulary')));
    inner.appendChild(foot);
    $('groupOffer').hidden = true;
    offerKey = '';
    $('keyHint').hidden = true;
    goLabel('start the round');
    $('keyTab').hidden = true;
    $('openSettings').textContent = T('close');
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
  }
  // Up arrow (or Esc) in the unfolded group: it rolls back up and the card is as it was.
  function foldPreview() {
    if (!preview) return;
    const b = preview.back;
    closePreview();
    if (!b || voiceOn() || !current) { next(); return; }
    mode = b.mode;
    goLabel(b.go);
    $('keyTab').hidden = b.tab;
    $('keyHint').hidden = b.hint;
    renderStats();
    focusAnswer();
  }
  function closePreview() {
    if (!preview) return;
    preview = null;
    $('card').classList.remove('dimmed');
    $('groupPanel').classList.remove('open');
    $('groupPanel').setAttribute('aria-hidden', 'true');
  }
  // Enter in the unfolded group: its words join the game for good and the round begins.
  function startRound() {
    const info = preview;
    if (!info) return;
    if (info.kind === 'words') {
      info.words.forEach(function (id) { data.groupIds[id] = true; });   // the matching board brings them in
      rebuildWords();
    } else {   // a tense part: its warm-ups first, then its forms on the ladder
      save();
      keepCard(); closePreview();
      if (tenseWarm(info.id)) { renderStats(); return; }
      next();
      return;
    }
    data.group = { kind: info.kind, id: info.id, last: null, at: Date.now() };
    save();
    next();
  }
  // ---- details (F1)
  // What a card did to the numbers: one entry per answer, the newest on top,
  // in a panel that can be scrolled back. Not part of the regular screen.
  const dbg = [];
  function debugLog(title, lines) {
    dbg.unshift({ title: title, lines: lines.filter(function (x) { return !!x; }), n: data.lad.n });
    if (dbg.length > 40) dbg.pop();
    renderDebug();
  }
  function renderDebug() {
    const box = $('debug');
    box.hidden = !data.debug;
    document.body.classList.toggle('with-debug', !!data.debug);
    $('toggleDebug').className = data.debug ? 'on' : '';
    if (!data.debug) return;
    box.textContent = '';
    box.appendChild(el('div', 'dbg-head', 'Details · newest first · F1 closes'));
    // where the game stands right now
    const S = data.lad, now = el('div', 'dbg-now');
    now.appendChild(el('div', '', 'Ladder: card ' + S.n + ' · ' + S.tier + ' · beat ' + (S.beat || '–') + ' at ' + S.at + ' · ' + Object.keys(S.words).length + ' words in play, ' + L.lowCount(S) + ' still learning · ' + (S.newCount || 0) + ' new so far'));
    if (data.group) now.appendChild(el('div', '', 'Group round: ' + data.group.kind + ' ' + data.group.id));
    box.appendChild(now);
    if (!dbg.length) box.appendChild(el('div', 'dbg-empty', 'Answer a card and what it changed is listed here.'));
    dbg.forEach(function (e, i) {
      const item = el('div', 'dbg-item' + (i === 0 ? ' new' : ''));
      item.appendChild(el('b', '', e.title));
      e.lines.forEach(function (l) { item.appendChild(el('div', '', l)); });
      box.appendChild(item);
    });
    box.scrollTop = 0;
  }
  function toggleDebug() { data.debug = !data.debug; save(); renderDebug(); }

  // ---- the last cards again
  // Left arrow slides back to the card before, as it looked with its answer
  // (up to five of them); right arrow comes forward again. Looking only:
  // nothing in them can be changed.
  const past = [];
  let pastAt = -1, pastBack = null;
  function keepCard() {
    const card = $('card');
    if (!(mode === 'feedback' || (mode === 'intro' && current && (current.stage === 'reveal' || current.stage === 'meaning')))) return;
    const copy = card.cloneNode(true);
    copy.removeAttribute('id');
    copy.querySelectorAll('#advAdd, #advTake').forEach(function (n) { n.remove(); });   // a card of before gets its own, live one
    copy.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    copy.querySelectorAll('input, button').forEach(function (n) { n.disabled = true; n.tabIndex = -1; });
    copy.classList.remove('dimmed', 'copying');
    copy.classList.add('card-past');
    copy.word = current && current.word && byId[current.word.id] ? current.word : null;   // for the offer of its group
    past.push(copy);
    if (past.length > 5) past.shift();
  }
  let swipeFrom = 0;   // phone: a swipe is under way, and the next card comes in from this far (px)
  function historyShow(at, from) {
    const box = $('pastBox');
    pastAt = at;
    box.textContent = '';
    const note = el('div', 'past-note', T('Previous card · {a} of {b} back · ', { a: past.length - at, b: past.length }));
    const older = el('kbd', '', '←'), newer = el('kbd', '', '→');
    older.addEventListener('click', function (e) { e.stopPropagation(); historyBack(); });   // the arrows can be tapped too
    newer.addEventListener('click', function (e) { e.stopPropagation(); historyForward(); });
    note.appendChild(older);
    note.appendChild(document.createTextNode(T(' older · ')));
    note.appendChild(newer);
    note.appendChild(document.createTextNode(T(at === past.length - 1 ? ' back to your card' : ' newer')));
    box.appendChild(note);
    // the card of before keeps its look, but its big button leads back (on a phone it is the only one in sight)
    past[at].querySelectorAll('.hint-bar').forEach(function (n) { n.style.display = 'none'; });   // the card of before: no hint
    past[at].querySelectorAll('.big-go').forEach(function (b, k) {
      if (k > 0 || b.closest('[hidden]')) { b.style.display = 'none'; return; }
      b.disabled = false; b.tabIndex = 0;
      b.classList.remove('kb-breathe');
      b.textContent = T(at === past.length - 1 ? 'Back to your card' : 'Newer');
      if (!b.kwBack) { b.kwBack = true; b.addEventListener('click', function (e) { e.stopPropagation(); historyForward(); }); }
    });
    box.appendChild(past[at]);
    box.hidden = false;
    $('card').hidden = true;
    renderOffer(past[at].word);
    if (past[at].animate && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      if (swipeFrom) past[at].animate([{ transform: 'translate3d(' + swipeFrom + 'px, 0, 0)' }, { transform: 'translate3d(0, 0, 0)' }], { duration: 300, easing: 'cubic-bezier(.25, .6, .3, 1)' });
      else past[at].animate([{ transform: 'translateX(' + from + 'px) scale(.98)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
        { duration: 300, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    }
  }
  // An adventure word on a card of before can still be taken into the game,
  // as long as it has not joined.
  function historyBack() {
    if (voiceOn() || anyDialogOpen()) return false;
    if (mode === 'history') { if (pastAt > 0) historyShow(pastAt - 1, -72); return true; }
    if (!past.length || mode === 'idle' || mode === 'preview') return false;
    endHold();
    fastBar(0);
    if (current) current.since = 0;   // time spent looking back is not thinking time
    pastBack = { mode: mode, go: goEn };
    mode = 'history';
    goLabel('back to your card');
    historyShow(past.length - 1, -72);
    return true;
  }
  function historyForward() {
    if (mode !== 'history') return;
    if (pastAt < past.length - 1) historyShow(pastAt + 1, 72); else historyClose();
  }
  // The down arrow on a card from before: back to the live card, with that group unfolded.
  function offerGo() {
    if (mode !== 'history') { openPreview(); return; }
    const o = offer;
    if (!o) return;
    historyClose();
    offer = o;
    openPreview();
  }
  function historyClose() {
    if (mode !== 'history') return;
    $('pastBox').hidden = true;
    $('pastBox').textContent = '';
    const card = $('card');
    card.hidden = false;
    mode = pastBack.mode;
    goLabel(pastBack.go);
    renderOffer();
    if (card.animate && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      if (swipeFrom) card.animate([{ transform: 'translate3d(' + swipeFrom + 'px, 0, 0)' }, { transform: 'translate3d(0, 0, 0)' }], { duration: 300, easing: 'cubic-bezier(.25, .6, .3, 1)' });
      else card.animate([{ transform: 'translateX(72px) scale(.98)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }],
        { duration: 300, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    }
    focusAnswer();
  }

  // "I know this word": it is never asked again and no longer brought in.
  // It stays listed under Words > Ignored, where it can be taken back.
  function ignorable() { return !!current && !!current.word && !current.adv && mode !== 'idle' && mode !== 'preview' && !!byId[current.word.id]; }
  function ignoreWord() {
    if (!ignorable() || anyDialogOpen()) return;
    const w = current.word;
    data.ignored[w.id] = true;
    rebuildWords();
    notice = T('“{w}” is ignored from now on · take it back in the word list (F2), tab Ignored.', { w: E.display(w) });
    save();
    next();
  }
  function escAction() { if (mode === 'history') historyClose(); else if (mode === 'preview') foldPreview(); else if (mode === 'note') { if (performance.now() - noteAt >= 500) noteQuiet(); } else if (mode === 'bonus' || mode === 'group') next(); else if (data.group) leaveRound(); else openSettings(); }
  function leaveRound() {
    if (!data.group) return;
    data.group = null;
    notice = T('Group round left · its progress is kept.');
    save();
    next();
  }
  // The next card of the running round. False when the round is over (or gone).
  // Verb parts whose forms are practiced in between the regular cards (after their warm-ups).
  // A form comes up more often than a word, about like a weak word does, and not twice in a row.
  // The two waves of a group's matching: the words of the current board (wave 1: the first ones, wave 2: the rest, else all)
  function waveWords(info) {
    const g = data.group, w1 = (g && g.w1) || [];
    if (!g || !g.wave) return info.words;
    return info.words.filter(function (id) { return (w1.indexOf(id) >= 0) === (g.wave === 1); });
  }
  // the second board is due: the group's word cards ~30% done, or nothing left of the first wave
  function waveTwo(info) {
    const w1 = data.group.w1 || [], wc = info.cards.filter(function (c) { return c.ss === undefined && w1.indexOf(c.id) >= 0; });
    const done = wc.reduce(function (s, c) { return s + Math.min(c.v, 1); }, 0) / Math.max(1, wc.length);
    return done >= 0.5 || !wc.some(function (c) { return c.v < 1; });
  }
  // "Practice again" on a group's end card: the group once more as a fresh run of its own. Its cards are all done for the
  // round by now, so the usual round would end at once: here each word card (each way it has) comes once, shuffled
  // (E.againRun), right or wrong, and the run ends when all are answered. Scoring stays as on any card; no matching,
  // pictures or sentences. The bar fills by cards answered.
  function groupAgain(id) {
    const info = groupInfo('words', id);
    if (!info) return false;
    const cards = info.cards.filter(function (c) { return c.ss === undefined && byId[c.id]; });
    if (!cards.length) return false;
    data.group = { kind: 'words', id: id, last: null, at: Date.now(), seen: {}, again: E.againRun(cards) };
    save();
    return true;
  }
  function againStep(info) {
    const run = data.group.again;
    let c = E.againNext(run);
    while (c && !(byId[c.id] && info.cards.some(function (x) { return x.id === c.id && x.dir === c.dir; }))) { E.againAnswered(run); c = E.againNext(run); }   // a word put aside meanwhile: skipped
    if (!c) return false;   // all answered: the group's end card (groupStep)
    data.group.last = c.id;
    save();
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    ladCard = L.cardOf(data.lad, c.id, c.dir, course());
    showQuestion(byId[c.id], c.dir, false);
    return true;
  }
  window.kwGroupAgain = function () { return data.group && data.group.again ? { left: data.group.again.q.length, n: data.group.again.n, done: data.group.again.done } : null; };   // for tests
  // A group round on the ladder (ladder.js startGroup): its words only, until each card reaches the group's step or is let go.
  // It opens with its words matched to their meanings (7 words or more: two boards, the easier half first); the board
  // brings them in (ladder.js meet), and a word's first card is its own picture when it has one. A beginner's step also has
  // its sentences (tiles, heard) and questions, every other card once their words are in.
  function groupStep() {
    const info = activeGroup();
    if (!info) return false;
    if (info.kind === 'verb') { data.group = null; save(); return tenseWarm(info.id); }   // a tense part: its warm-ups, then its forms on the ladder
    if (data.group.again && againStep(info)) return true;   // a finished group practised again: its own simple run (its end: below)
    const g = data.group, S = data.lad, warm = WARM.some(function (x) { return x.id === info.id; }), wu = info.id === 'welcome' && !!data.warm;   // wu: the welcome back warm-up
    let open = g.again ? [] : info.cards.filter(function (c) { return c.v < 1; });
    const blends = blendable(info.id) && !g.again && !warm && !wu;   // a group of words (not a step, not a warm-up): it ends with "You blended in!"
    if (blends && g.mapFrom === undefined) { const bt = blendTopic(info.id); g.mapFrom = bt ? topicState(bt).progress : -1; }   // its country as it was (the map moment at its end)
    if (!open.length) {
      const wasDone = !!data.groupDone[info.key];
      data.groupDone[info.key] = true;
      const at = g.at;
      data.mapLast = mapKey(g);   // the map opens on it next time
      data.group = null;
      S.group = null;
      if (warm && S.p.lagoonAfterWarm) S.queue.push({ type: 'lagoon', why: 'warm-up' });
      notice = T('Group finished: {t}.', { t: T(info.title) });
      const ids = info.words.slice();
      if (window.KW_CIRCLE_TICK && INTRO_STEP.test(info.id)) {   // the introductions done: the first circle's card comes in place of the end card
        notice = '';
        save();
        window.KW_CIRCLE_TICK();
        if (noteCard()) return true;
      }
      if (blends && window.KW_NOTE) {   // blended in: the faces join hands, then its country lights up on the map
        notice = '';
        window.KW_NOTE(blendedNote(info, g.mapFrom, wasDone));
        save();
        return noteCard();
      }
      if (window.KW_NOTE) {   // the end card of the rounds: the group's words with their meanings (the next card comes after it)
        notice = '';
        const sub = T('{n} words', { n: ids.length }) + (at && Date.now() - at < 3600000 && window.KW_ROUND_MINUTES ? T(' · done in {t}', { t: window.KW_ROUND_MINUTES(Date.now() - at) }) : '') + (wu ? '' : T(' · they stay in your game'));   // (the warm-up's words were in the game already)
        // the last beginner step and the warm-ups: the map is offered too (the rest of the world to explore)
        const end = (STARTER.length && info.id === STARTER[STARTER.length - 1].id) || /^starterA[12]$/.test(info.id);
        window.KW_NOTE({ kind: 'group', label: T('Well done'), title: T('{t} done!', { t: T(info.title) }), sub: sub, ids: ids, chime: true,
          again: T('Practice again'), onAgain: function () { groupAgain(info.id); },
          quiet: end && window.KW_MAP_OPEN ? T('Explore the map') : '', onQuiet: function () { openMap(); return true; } });
        save();
        return noteCard();
      }
      save();
      return false;
    }
    // the matching boards
    if (!g.matched && g.wave === undefined) {
      const n = info.words.length, k = Math.min(5, Math.ceil(n / 2));
      g.wave = n >= 7 ? 1 : 0;
      if (g.wave) g.w1 = info.words.map(function (id, i) { return { id: id, d: E.difficulty(byId[id]) * 100 + i }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, k).map(function (x) { return x.id; });
    }
    if (g.wave === 1 && g.matched && waveTwo(info)) { g.wave = 2; g.matched = false; save(); }
    if (!g.matched) { showMatch(info, g.wave ? waveWords(info) : null, g.wave ? ' · match ' + g.wave + '/2' : ''); return true; }
    const ids = g.wave === 1 ? waveWords(info) : info.words;
    L.meet(S, ids.map(function (id) { return byId[id]; }).filter(Boolean), 'group');   // the board brought them in
    const gkey = info.key + '|' + (g.wave || 0);
    if (!S.group || S.group.key !== gkey) {   // every group and warm-up light (blending in: warmDone, every side once); its asks go on into its second board
      const was = S.group && S.group.key && S.group.key.indexOf(info.key + '|') === 0 ? S.group.asks : g.asks;
      L.startGroup(S, ids, S.p.warmDone, warm || wu, Object.assign({ asks: was || {} }, wu ? { base: data.warm.base, dirs: ['d2e'], calm: true } : { dirs: ['d2e'], letGo: 2 }));   // blending in: quick, each word's meaning side once (a miss: once more)   // the welcome warm-up: its meaning side a step up each, no swipe card after it
      S.group.key = gkey;
    }
    g.asks = S.group.asks;   // (kept with the round too: the rings know a side not asked yet)
    if (g.wave === 1) {   // the first board: only its words, no sentence yet (they use the others)
      const o1 = open.filter(function (c) { return c.ss === undefined && ids.indexOf(c.id) >= 0; });
      if (o1.length) open = o1; else { g.wave = 2; g.matched = false; save(); return groupStep(); }
    }
    g.n = (g.n || 0) + 1;
    // a beginner's sentence or question: every other card, once its words are in (only those left: they come anyway)
    const words = open.filter(function (c) { return c.ss === undefined; });
    const ssAll = open.filter(function (c) { return c.ss !== undefined; }), ssOk = ssAll.filter(function (c) { return ssWordsOk(info.id, c); });
    const ss = ssOk.length || words.length ? ssOk : ssAll;   // only sentences left: they come anyway
    const ready = ss.filter(function (c) { return ssReady(info.id, c) === 1; });
    if (ss.length && (!words.length || (g.n % 2 === 0 && ready.length))) {
      const c = (ready.length ? ready : ss)[0];
      save();
      slideCard(); setCard(''); $('feedback').hidden = true; $('prompt').onclick = null;
      if (c.part === 'listen') showListen(info.id, c.ss); else if (c.part === 'reply') showReply(info.id, +c.ss.slice(1)); else showTiles(info.id, c.ss);
      return true;
    }
    if (!words.length) return false;
    const c = L.next(S, course());
    save();
    // a word's first card in the round, when it has a picture of its own: that picture, with four words to choose from
    const sg = g.sing || (g.sing = {});
    if (c.type === 'word' && byId[c.id] && !sg[c.id] && !voiceOn() && !wu) {   // (the warm-up: short, its words' own cards only)
      sg[c.id] = 1;
      const one = singleFor(c.id, ids);
      if (one) { ladCard = { type: 'picture', id: c.id, ids: [c.id], f: one.f }; one.ladWord = false; showPic(one); return true; }
    }
    if (c.id) sg[c.id] = sg[c.id] || 1;
    return ladShow(c);
  }

  function showGrammar(it, practice) {
    const s = data.gram;
    if (!(current && current.gram === it)) hintOpen(false);
    mode = 'question';
    current = { gram: it, sent: { de: it.de, en: it.en, ids: it.ids, kind: 'gram' }, dir: 'e2d', word: null, practice: !!practice };
    setCard('is-sent');
    flag('de');
    $('label').textContent = it.verb ? 'Tenses · ' + it.base + (practice ? ' · practice' : '') + ' · ' + (ENV ? T(VNAMES[it.kind]) : it.kind) :   // [en-tenses] English: the tense by its name
      ENG ? T(practice ? 'Grammar · practice · {k}' : 'Grammar · {n} · {k}', { n: (s.total - s.queue.length + 1) + '/' + s.total, k: T(ENG.ask[it.kind]) }) :   // [en-grammar]
      'Grammar · ' + (practice ? 'practice' : (s.total - s.queue.length + 1) + '/' + s.total) + ' · ' + it.kind;
    $('prompt').textContent = it.show ? gapText({ de: it.show, gaps: it.gaps }) : gapText(it);
    const whoEn = it.verb ? VSLOTS[it.verb.i][3] || PRON_EN[VSLOTS[it.verb.i][0]] || '' : '';
    const gapped = $('prompt').textContent, who = it.verb ? vWho(it.verb.id, it.verb.i) : VSLOTS[0][1];   // [en-tenses] vWho
    if (whoEn && gapped.indexOf(who) === 0 && who.indexOf('(') < 0) {   // ("sie (they)" says it already)   // the person in English, small, right under it (ruby: no room taken on the line): er / sie / es over "he / she / it"
      $('prompt').textContent = '';
      const r = el('ruby', 'vwho', who), g = el('rt', '', T(it.verb && who !== VSLOTS[it.verb.i][1] ? whoEn.split(' / ')[0] : whoEn));   // [en-tenses] "he washes himself": er, not er / sie / es
      g.dir = 'ltr';
      r.appendChild(g);
      $('prompt').appendChild(r);
      $('prompt').appendChild(document.createTextNode(gapped.slice(who.length)));
    }
    const mean = it.verb && it.en ? String(it.en).split(/[,;·]/)[0].trim() : '';
    if (it.verb) $('prompt').appendChild(el('span', 'vmean', ' (' + it.base + (mean ? ' · ' + mean : '') + ')'));   // the verb and its meaning: "wir ___ (sehen · to see)"
    $('prompt').classList.add('sentence');
    $('prompt').title = '';
    goLabel('check');
    $('keyTab').hidden = true;
    const what = gramWhat(it);   // [en-grammar] gramWhat
    if (it.verb && !voiceOn()) {   // a tense form: what to type, plainly; its first form also says how the part is done
      const who = vWho(it.verb.id, it.verb.i);   // [en-tenses]
      setSub(T('Type the {t} form for {p}', { t: T(vAsk(it.kind)), p: who }) + (practice ? T(' · from memory') : ''));
      $('sub').className = 'sub';
      if (it.part && data.vcoach && data.vcoach[it.part] && !practice) {
        $('sub').appendChild(el('span', 'vcoach', T('{n} forms · get each one right once and the {t} of {v} is done.', { n: data.vcoach[it.part], t: T(vAsk(it.kind)), v: it.base })));
        delete data.vcoach[it.part];
      }
      nudge(true);
      showAnswerBox(true, '');
      return;
    }
    if (voiceOn()) { voiceGrammar(what); return; }
    if (ENG) setSub(T('{w} · type the missing ' + (it.gaps.length > 1 ? 'words' : 'word') + (practice ? ' from memory' : ''), { w: what }));   // [en-grammar]
    else setSub(what + ' · type the missing ' + (it.gaps.length > 1 ? 'words' : 'word') + (practice ? ' from memory' : ''));
    if (it.part && data.vcoach && data.vcoach[it.part] && !practice) {   // the first form of a part: what it asks for
      setSub(data.vcoach[it.part] + ' forms. Get each one right once and it\'s done.');
      $('sub').className = 'sub coach';
      delete data.vcoach[it.part];
    }
    nudge(true);
    showAnswerBox(true, '');
  }
  // After a miss: the missing words are typed while the sentence is on screen
  // (optional), then the same card comes again until it is answered right.
  function grammarCopy() {
    mode = 'copy';
    $('card').classList.add('copying');
    showAnswerBox(true, 'Type the missing word');   // written in full to go on
    goLabel('try the card again');
  }
  function grammarRecall() {
    const it = current.gram;
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    $('sub').className = 'sub';
    showGrammar(it, true);
  }
  // Right when the answer is exactly the missing words, or the whole sentence with them in it.
  // Spanish and Hebrew tense forms: accents, nikud and final letters folded, any letters kept.
  function looseTokens(text) {
    return String(text).normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05C7]/g, '').toLowerCase().replace(/[’`]/g, "'")
      .replace(/[ךםןףץ]/g, function (c) { return 'כמנפצ'['ךםןףץ'.indexOf(c)]; }).replace(/[^\p{L}\p{N}' ]+/gu, ' ').split(/\s+/).filter(Boolean);
  }
  function gradeGrammar(it, text, spoken) {
    if (HEG && !it.verb) return HEG.grade(it, text, spoken);   // [he-grammar] other accepted answers, Latin letters
    const tok0 = ONE ? looseTokens : function (x) { return plainTokens(x, true); };
    const tok = !(ENV && it.verb && window.KW_EN_SPELL) ? tok0 : function (x) { return tok0(x).map(window.KW_EN_SPELL); };   // [en-tenses] British or American spelling
    const want = tok(it.gaps.join(' ')), got = tok(text), full = tok(it.de);
    if (!got.length) return false;
    if (got.join(' ') === want.join(' ') || got.join(' ') === full.join(' ')) return true;
    if (!spoken) return false;
    // spoken: the missing words in their order, within something no longer than the sentence
    let k = 0;
    const all = want.every(function (w) { const j = got.indexOf(w, k); if (j < 0) return false; k = j + 1; return true; });
    return all && got.length <= full.length + 1;
  }
  function submitGrammar(heardTexts) {
    const s = data.gram, it = current.gram, voice = voiceOn();
    const texts = heardTexts || [$('answer').value];
    let said = texts[0] || '', right = false;
    texts.forEach(function (x) { if (!right && gradeGrammar(it, x, !!heardTexts)) { right = true; said = x; } });
    const empty = !said.trim(), key = it.base + '|' + it.kind, seenKey = it.de + '|' + it.kind + '|' + it.base;
    // A wrong answer gets one more try before it counts; an empty one goes straight to the answer.
    if (!right && !empty && !current.second && !(voice && current.practice)) {
      current.second = true;
      buzz();
      if (voice) {
        setSub('', true);
        shake($('voiceTap'));
        voiceAgain();
        return;
      }
      setSub('', true);
      // a form of a verb group: the rule slides open by itself for the second try
      if (it.verb && !$('hintBoard').classList.contains('open')) { nudge(false); $('hintIn').innerHTML = hintHtml(it); hintOpen(true); }
      abMiss();   // the right letters stay on their lines
      shake($('answer'));
      return;
    }
    const practice = !!current.practice, secondTry = !!current.second && right;
    let over = false, verbNote = '', roundDone = false, partDone = '';
    const result = empty ? 'skip' : !right ? 'wrong' : secondTry || current.hint ? 'almost' : 'right';
    if (!practice && it.verb) {   // a tense form: its own card on the ladder
      const was = L.tenseStep(data.lad, tenseKey(it.verb.id, it.verb.i));
      ladAnswer(result);
      verbNote = 'This form: step ' + was + ' → ' + L.tenseStep(data.lad, tenseKey(it.verb.id, it.verb.i));
      const info = it.part && groupInfo('verb', it.part);
      if (info && !groupOpenCards(info).length && !data.groupDone[info.key]) {   // its part done now
        data.groupDone[info.key] = true;
        const vp = vsplit(it.part);
        partDone = VNAMES[VTENSES[vp.p]] + ' of ' + vName(vp.v) + ' done ✓';   // [en-tenses] vName
      }
      save();
    } else if (!practice) {   // a grammar round's gap sentence
      s.queue.shift();
      if (right) s.right++;
      over = roundAnswered(result);
      typedCredit(it.gaps, result);   // its gap words typed: each one's German side on its ladder
      if (over) s.summary = T('Grammar done · {r} of {n} right.', { r: s.right, n: s.total });   // [en-grammar] T: in the player's language
      save();
    }

    const only = !voice && boxOnly();   // typed on the lines: the answer is shown there only (boxShown)
    if (right) abWave();   // the lines green with a soft glow, where the box stands now (before the card changes)
    else if (only) abGold();   // a miss: the right words fill the lines in gold
    mode = 'feedback';
    setCard('is-' + (right ? 'correct' : 'wrong') + ' was-sent');
    hintOpen(false);   // the answer takes the room of the rule board
    $('prompt').classList.add('sentence');
    if (!only) $('prompt').textContent = it.show ? gapText({ de: it.show, gaps: it.gaps }) : gapText(it);   // the answer is on its line below, once (typed: the question stays as it was, the answer is in the box)
    const vEn = it.verb ? vEnglish(it.verb.id, it.verb.i) : '';
    if (it.verb && !only) {   // a tense form: the answer in its place ("wir braten", in green; a wrong one struck through before it), its English under it
      $('prompt').textContent = vWho(it.verb.id, it.verb.i) + ' ';   // [en-tenses]
      if (!right && !empty) $('prompt').appendChild(el('span', 'vform was', said.trim()));
      $('prompt').appendChild(el('span', 'vform', it.gaps.join(' ')));
    }
    setSub(only ? '' : vEn || it.en);   // (typed: nothing written under the question)
    $('sub').className = 'sub gold';
    if (right) rightAnswer(); else buzz();
    $('answerArea').hidden = true;
    $('feedback').hidden = false;
    setVerdict(secondTry ? 'Correct on the second try' : right ? 'Correct' : empty ? 'Here it is' : 'Not quite');
    $('typedKey').textContent = voice ? 'You said' : 'You typed';
    $('typedKey').hidden = false;
    const row = $('typedRow');
    row.hidden = false;
    row.textContent = '';
    row.appendChild(el('span', empty ? 'none' : '', empty ? 'no answer' : said));
    row.hidden = $('typedKey').hidden = true;   // what was typed is not repeated on a line of its own
    $('correctRow').textContent = it.gaps.join(it.verb || HEG ? ' ' : ' … ');   // [he-grammar] a Hebrew item's missing words stand together (את התיק)
    $('correctRow').classList.remove('plain');
    $('correctRow').classList.add('one');
    if (!right && !empty) $('correctRow').insertBefore(el('span', 'was', said), $('correctRow').firstChild);
    if (it.verb) $('correctRow').textContent = '';   // a tense form: the answer stands in the sentence above
    boxShown(only, right);
    current.copyGuide = true;   // a form to copy after a miss: on its lines, in grey, typed over
    const notes = $('notes');
    notes.textContent = '';
    notes.appendChild(el('div', '', (ENG && !it.verb ? ENG.what(it, T) : '(' + it.base + ') · ' + (ENV ? T(vAsk(it.kind)) : GRAM_ASK[it.kind])) + (HEG && !it.verb && it.tr ? ' · ' + it.tr : '')));   // [en-grammar] its card; [en-tenses] the tense by its name; [he-grammar] the answer as it sounds
    if (it.verb && !practice) debugLog(it.show + ' · ' + it.kind + ' · ' + verdictFull, [verbNote]);
    else notes.appendChild(el('div', '', T(practice ? 'Practice round · nothing changes' :   // [en-grammar] T
      right && !secondTry ? 'Practice only · the words in it are refreshed, so they fade more slowly' : 'Practice only · this form comes back in the next grammar round')));
    if (over) notes.appendChild(el('div', '', s.summary));
    if (roundDone) addVerdict('group finished!');
    if (partDone) { addVerdict(partDone); notes.appendChild(el('div', 'gold part-done', partDone)); fanfare(); confetti(); }   // a part of a verb finished in between the regular cards
    const flag = el('button', 'flag', 'Report this sentence');
    flag.hidden = !!it.verb;
    flag.type = 'button';
    flag.addEventListener('click', function (e) {
      e.stopPropagation();
      if (data.sent.flagged.indexOf(it.de) < 0) data.sent.flagged.push(it.de);
      save();
      flag.disabled = true;
      flag.textContent = 'Reported · it will not be shown again here';
      showFlagged();
    });
    notes.appendChild(flag);
    goLabel('next');
    $('keyTab').hidden = false;
    renderStats();
    if (!right && !empty) shake($('card'));
    const shownAt = Date.now();
    if (voice) {
      const cur = current;
      heardLine('');
      vs.skip = true;
      setPhase('busy');
      lastVoiceDir = '';
      chain([function () { return wait(600); }, function () { return formSay(it); }, function () { return wait(250); },
        function () { return speakAsync(it.en, 'en'); }, function () { return wait(right ? 700 : 2500); }]).then(function (ok) {
        if (!ok || current !== cur) return;
        // a miss is asked again from memory, up to three times
        if (right) next();
        else if (!it.verb) next();   // a sentence: no practice, the next card
        else next();   // a form of a verb: it comes back by the ladder
      });
    } else {
      if (data.muted && !voiceOn()) { /* quiet */ } else {
        // the answer is heard to its end before the next card: Enter meanwhile waits for it (enterAction)
        const cur = current;
        cur.saying = true;
        cur.said = Promise.resolve(formSay(it)).catch(function () {}).then(function () { cur.saying = false; });
      }
      if (!right && it.verb) grammarCopy();   // only a tense of a verb group is practiced
      else if (!right) { const cur = current; saidNext(function () { return cur.said || null; }, missRead(it.gaps.join(' '))); }   // a sentence: its answer read (and heard), then on by itself
      else if (roundDone) celebrate();
      else typedNext(6000);   // said to its end, then on by itself
    }
  }
  // By voice: the English sentence is said, then a tap starts the answer.
  function voiceGrammar(what) {
    const cur = current, it = cur.gram;
    const model = function () { return speakAsync(it.en, 'en'); };
    setSub(what + ' · say the missing ' + (it.gaps.length > 1 ? 'words' : 'word') + ', or the whole sentence');
    ask('de', [function () { return phrase('now-in-german'); }, function () { return wait(150); }, model], model,
      function (alts) { if (current === cur) submitGrammar(alts.length ? alts : ['']); });
  }

  // ------------------------------------------------------------- adventure
  // Now and then: a run of random German words from outside the words in
  // play, in the pool of the current mode. One guess each. A word guessed
  // right joins the game; any other one is practiced up to twice and then
  // left as if it had never been seen.

  // ------------------------------------------------------------- say it out loud
  // (the owner) An "almost friends" word that did not become a friend on its card (missed, or right only with help): before
  // the copy, the keyboard steps aside and a panel takes its place. It comes in a little at a time: first what we are doing
  // and why, then the word, then the rest. The word's recording plays and the player says it after it, three times; then the
  // keyboard comes back for the copy, as always. "I said it" (or Enter) moves on sooner, Skip (or Escape) goes to the copy at
  // once. Nothing is scored. On a PC (no keyboard of the game's own) the panel stands at the bottom of the screen.
  let sayRun = null;
  function sayAloud(word, kind, then) {
    const cur = current, still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    mode = 'say';   // nothing moves the card on meanwhile (autoNext, typedNext, Enter: all wait for feedback)
    const kb = $('gkb'), kbOn = kb && kb.offsetHeight > 0;
    const p = el('div', 'say-panel' + (kbOn ? ' on-kb' : ''));
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-live', 'polite');
    const txt = [kind === 'hint' ? T('Now say it out loud.') : T('So close! Say it out loud first.'), T('Out loud, it sticks. Trust the process ✨')];
    const head = el('div', 'sy-h sy-st'); head.appendChild(el('b', '', txt[0])); head.appendChild(el('small', '', txt[1]));
    const wrow = el('div', 'sy-w sy-st');
    const hear = el('button', 'sy-hear'); hear.type = 'button'; hear.setAttribute('aria-label', T('Hear it again'));
    hear.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a4.5 4.5 0 0 1 0 7M18.5 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    const ww = el('div', 'sy-word'); ww.dir = 'auto';
    const shown = E.display(word);
    if (word.art && shown.indexOf(word.art + ' ') === 0) { const a = el('em', 'sy-art', word.art); a.dataset.art = word.art; ww.appendChild(a); ww.appendChild(document.createTextNode(' ' + shown.slice(word.art.length + 1))); }
    else ww.textContent = shown;
    const mw = el('div', 'sy-mic');
    mw.innerHTML = '<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" fill="none" class="sy-r0" stroke-width="4"/><circle cx="36" cy="36" r="33" fill="none" class="sy-r1" stroke-width="4"/></svg><span><i></i><i></i><i></i><i></i><i></i></span>';
    // (the owner) said as a translation: the meaning, then the word ("dog, Hund"); the first time both repeated, then twice the meaning alone, the word answered
    const wcol = el('div', 'sy-col'), mean = el('div', 'sy-mean', spokenEnglish(word));
    mean.dir = 'auto'; wcol.appendChild(mean); wcol.appendChild(ww);
    const sayNow = function () { return rep === 0 ? sayEn(word).then(function () { return alive() && !run.skip ? later(250).then(function () { return alive() && !run.skip ? sayDe(word) : null; }) : null; }) : sayEn(word); };
    wrow.appendChild(hear); wrow.appendChild(wcol); wrow.appendChild(mw);
    const mid = el('div', 'sy-m sy-st'), stat = el('div', 'sy-s', T('Listen…')), reps = el('div', 'sy-reps');
    for (let i = 0; i < 3; i++) reps.appendChild(el('i'));
    mid.appendChild(stat); mid.appendChild(reps);
    const bt = el('div', 'sy-b sy-st'), skip = el('button', 'sy-skip', T('Skip')), said = el('button', 'sy-said', T('I said it'));
    skip.type = said.type = 'button'; said.disabled = true;
    bt.appendChild(skip); bt.appendChild(said);
    [head, wrow, mid, bt].forEach(function (n) { p.appendChild(n); });
    if (kbOn) { const r = kb.getBoundingClientRect(); p.style.top = r.top + 'px'; p.style.height = r.height + 'px'; }
    document.body.appendChild(p);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const run = sayRun = { cur: cur, next: null, skip: false, done: false };
    const alive = function () { return sayRun === run && current === cur && !run.done; };
    const later = function (ms) { return new Promise(function (r) { setTimeout(r, still ? Math.min(ms, 150) : ms); }); };
    const step = function () { const f = run.next; run.next = null; if (f) f(); };
    skip.onclick = function () { run.skip = true; hush(); step(); };
    said.onclick = function () { if (!said.disabled) step(); };
    hear.onclick = function () { sayNow(); };
    run.key = function (e) {   // a hardware keyboard: Enter or space says "I said it", Escape skips; no other key reaches the card
      if (!alive()) return;
      if (e.key === 'Enter' || e.key === ' ') { if (!said.disabled) step(); }
      else if (e.key === 'Escape') skip.onclick();
      else return;
      e.preventDefault(); e.stopImmediatePropagation();
    };
    window.addEventListener('keydown', run.key, true);
    const quietFirst = function () { return new Promise(function (r) { const t0 = Date.now(); (function w() { if (!alive() || quiet() || Date.now() - t0 > 5000) r(); else setTimeout(w, 120); })(); }); };
    // in: the keyboard eases down and fades, the panel rises into its place, its text first, centred, then the rest
    requestAnimationFrame(function () {
      if (kbOn) { const h = p.clientHeight; p.style.setProperty('--cy', Math.max(0, h / 2 - head.offsetTop - head.offsetHeight / 2 - 8) + 'px'); p.classList.add('sy-intro'); }
      if (kbOn) kb.classList.add('sy-away');
    });
    let rep = 0;   // (sayNow above reads it)
    // (the owner) from the guess to the first word said: about 30% sooner than it was (3.65 s of steps, was 5.2 s)
    later(180).then(function () { if (!alive()) throw 0; p.classList.add('up'); return later(300); })
      .then(function () { if (!alive()) throw 0; head.classList.add('in'); return later(1600); })
      .then(function () { if (!alive()) throw 0; p.classList.remove('sy-intro'); return later(250); })
      .then(function () { if (!alive()) throw 0; wrow.classList.add('in'); return later(500); })
      .then(function () { if (!alive()) throw 0; mid.classList.add('in'); return later(320); })
      .then(function () { if (!alive()) throw 0; bt.classList.add('in'); return Promise.all([later(500), quietFirst()]); })
      .then(function turn() {
        if (!alive() || run.skip || rep >= 3) return;
        Array.prototype.forEach.call(reps.children, function (x, j) { x.className = j < rep ? 'done' : j === rep ? 'on' : ''; });
        stat.textContent = T('Listen…'); p.classList.add('listen'); p.classList.remove('turn'); said.disabled = true;
        ww.classList.toggle('sy-hide', rep > 0);   // the meaning alone: the word is the player's to say
        return new Promise(function (r) { run.next = r; sayNow().then(r, r); })
          .then(function () {
            if (!alive() || run.skip) return;
            p.classList.remove('listen'); p.classList.add('turn'); said.disabled = false;
            stat.textContent = rep === 0 ? T('Your turn: say both · {n} of 3', { n: rep + 1 }) : T('Your turn: say the word · {n} of 3', { n: rep + 1 });
            const ring = mw.querySelector('.sy-r1'); ring.classList.remove('go'); void ring.getBoundingClientRect(); ring.classList.add('go');
            return new Promise(function (r) { run.next = r; setTimeout(r, 3500); });
          })
          .then(function () {
            if (!alive() || run.skip) return;
            reps.children[rep].className = 'done'; p.classList.remove('turn'); ww.classList.remove('sy-hide'); rep++;   // (the word shown again: was it right?)
            return later(350).then(turn);
          });
      })
      .then(function () {
        if (!alive() || run.skip) return;
        stat.textContent = T("Lovely! Now let's write it."); p.classList.add('good'); said.disabled = true;
        return later(1300);
      })
      .catch(function () { })
      .then(function () { finish(); });
    // out: the panel's contents fade, it slides down, the keyboard eases back, and the card goes on to its copy
    function finish() {
      if (run.done) return;
      run.done = true; run.next = null;
      window.removeEventListener('keydown', run.key, true);
      if (sayRun === run) sayRun = null;
      Array.prototype.forEach.call(p.querySelectorAll('.sy-st'), function (n) { n.classList.remove('in'); });
      setTimeout(function () { p.classList.remove('up'); }, still ? 0 : 250);
      setTimeout(function () { if (kb) { kb.classList.add('sy-back'); kb.classList.remove('sy-away'); setTimeout(function () { kb.classList.remove('sy-back'); }, 800); } }, still ? 0 : 450);
      setTimeout(function () { p.remove(); }, still ? 50 : 1100);
      if (current !== cur || mode !== 'say') return;   // the card was left meanwhile
      mode = 'feedback';
      setTimeout(function () {
        if (current !== cur || mode !== 'feedback') return;
        then();
        if (mode === 'feedback') typedNext(3000);   // no copy on this card: on to the next one, as after a right answer
      }, still ? 0 : 450);
    }
    run.finish = finish;
  }
  window.kwSay = function (kind) { if (!current || !current.word) return false; sayAloud(current.word, kind || 'miss', function () { startCopy(); }); return true; };   // for tests: the panel now, on the card shown
  // a new card, a dialog or the menu while the panel is up: it goes, nothing follows
  function sayAway() { if (sayRun) { const r = sayRun; sayRun = null; r.done = true; window.removeEventListener('keydown', r.key, true); document.querySelectorAll('.say-panel').forEach(function (n) { n.remove(); }); const kb = $('gkb'); if (kb) kb.classList.remove('sy-away'); } }

  function startCopy() {
    mode = 'copy';
    $('card').classList.add('copying');
    requestAnimationFrame(fitCopy);
    const toGerman = current.dir === 'e2d';
    showAnswerBox(toGerman, current.write ? (current.again ? 'Type it once more in GERMAN' : 'Now type it in GERMAN') : toGerman ? 'Type the green word' : 'Type the meaning to practice, or press Enter');   // the foreign word: no skipping it
    goLabel('next');
  }

  // In the copy box the answer must be in sight. A long question (a word with
  // many meanings) would push it out of a phone's card: the question gets
  // smaller, then shorter, until the green word fits.
  function fitCopy() {
    const card = $('card'), fb = $('feedback'), row = $('correctRow');
    card.classList.remove('fit1', 'fit2', 'fit3');
    if (mode !== 'copy' || current.gram || (current.write && !current.again) || fb.hidden || row.hidden || !row.textContent || fb.classList.contains('box-only')) return;   // (shown in the box only: its guide letters)
    // (after a German → English card the word to type is the question itself: nothing to do)
    const inSight = function () { const f = fb.getBoundingClientRect(), r = row.getBoundingClientRect(); return r.height > 0 && r.top >= f.top - 1 && r.bottom <= f.bottom + 1; };
    ['fit1', 'fit2', 'fit3'].some(function (k) { if (inSight()) return true; card.classList.add(k); return false; });
    if (!inSight()) fb.scrollTop += row.getBoundingClientRect().top - fb.getBoundingClientRect().top;   // still too tight: the notes scroll, the green word stays at the top
  }

  // A copy of a word that is on screen: article, capitals and umlauts all right.
  function exactCopy(word, typed) {
    const r = E.grade(word, 'e2d', typed, WORDS);
    return r.grade === 'correct' && !r.articleWrong && (EL || RU || r.ops.every(function (op) { return op.kind !== 'plain'; }));   // Greek and Russian: е for ё and a missing stress mark are fine
  }

  // Enter on a new-word card: an empty box moves on, anything typed must
  // match the word before the game continues.
  // A box that may be skipped: Continue a second time on the same text skips it, as an empty box would.
  function goWord() { return document.body.classList.contains('phone') ? 'Skip' : 'Enter'; }
  function againSame(input) {
    const v = input.value;
    if (current.tried === v) return true;
    current.tried = v;
    return false;
  }
  function submitIntro() {
    if (current.stage === 'meet') { meetReveal(); return; }   // (Enter on a word intro card: its meaning now)
    const input = $('answer'), word = current.word;
    if (current.stage === 'guess') {
      const said = (prefix + input.value).trim(), hinted = !!current.hint;
      const g = said === '' || said === prefix.trim() ? null : E.grade(word, 'd2e', said, WORDS).grade;
      if (g && g !== 'correct' && g !== 'almost') nope();   // a wrong guess: a soft no (an empty box is no guess)
      current.hinted = hinted;
      // a friend only when guessed without help: a guess right with the hint is a word met, and goes on as an unknown word (no red: it was not wrong)
      current.partRight = (g === 'correct' || g === 'almost') && hinted;   // right with the hint: no friend, but no miss in the run of new words either
      const right = g === 'correct' || g === 'almost';
      const reveal = function (quiet) { setPrefix(''); revealIntro(right && !hinted, g && !right ? said : '', right, quiet); save(); };
      if (g !== 'correct' || !abLined()) { if (g === 'correct') okLine(); reveal(); return; }
      // right (with a hint too): its chime at once, with the press (never after the animation); the green moment; once its
      // wave has played, the green letters fly one by one up into their places under the word (the meaning, in green:
      // knewFly) and the box for the German word comes
      chime();
      current.kbOn = true;   // (the owner) the same card goes on in the other language: the keys stay (kbFold), the green brings the new ones (kbSweep)
      abWave();
      const cur = current, wait = Math.max(500, abWaveLeft() + 60);
      cur.abDone = true;   // its green moment: Enter and the keys change nothing meanwhile
      $('answerArea').hidden = true;
      autoGo(wait, cur);   // it goes on by itself: no Continue meanwhile (the box is away, so its lines' auto-check no longer hides it)
      setTimeout(function () {
        if (current !== cur || mode !== 'intro' || cur.stage !== 'guess') return;
        cur.abDone = undefined;
        const from = knewFrom();
        reveal(true);   // (its chime rang with the press)
        autoGoEnd(cur);   // the German word's box is there now (its lines check themselves: no Continue there either)
        if (from) knewFly(from, cur);
      }, wait);
      return;
    }
    if (current.stage === 'meaning') {
      const g = (input.value.trim() === '' || againSame(input)) ? 'skip' : E.grade(word, 'd2e', input.value, WORDS).grade;
      if (g !== 'skip' && g !== 'correct' && g !== 'almost') {
        $('copyMsg').textContent = T('Not the meaning yet. It is written above in gold. Or press {k} again to skip.', { k: T(goWord()) });
        nope(); abMiss();
        return;
      }
      const on = function () { current.stage = 'reveal'; showAnswerBox(true, 'Now type it in GERMAN'); };
      if (g === 'skip') on(); else { current.kbOn = true; abRight(on); }   // a meaning typed right: its green moment too, then the German word to write
      return;
    }
    // The German word, written in full to go on (no skipping it): right, the green moment and on; else its right letters stay
    if (copyEmpty(input)) return;
    if (!exactCopy(word, input.value)) {
      $('copyMsg').textContent = tx(T('Not identical yet. Compare it with the word above: article, capitals and umlauts.'));
      nope(); abMiss();
      return;
    }
    abRight(next);
  }
  // A new word's meaning guessed right: once the green wave has played, the green letters leave the box one by one, like the
  // cars of a fast train, each on a short curved path (up first, then across, a small overshoot and settle) to its own place
  // in the meaning under the word; a letter of the meaning that was not typed ("the" of "the year") pops in at its place as
  // the train passes, a typed letter with no place there fades where it was. All in green, transform and opacity only, on
  // copies of the letters (knew-car) over the card; the meaning line itself (its plain text) waits unseen under them and takes
  // their place the moment the last one lands, letter for letter where they stand: no jump. The chime is not tied to it (it
  // rang with the press: submitIntro). A Hebrew meaning (eh) runs from the right, its own way. Reduced motion: no flight,
  // the meaning simply stands there in green.
  // knewFrom(): the letters where the guess stands, each with its place on screen (asked before the card changes); their
  // lines fade out as the letters leave them.
  const KNEW_FLY = 620;   // ms: about the whole train, its first letter off to its last one in place
  function knewMotion() { return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  // Each letter (with its marks: niqqud, accents) of what root shows, in reading order: its text and its box on screen
  function knewBits(root) {
    const out = [], rg = document.createRange(), tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let re;
    try { re = new RegExp('\\P{M}\\p{M}*', 'gu'); } catch (e) { re = /[\s\S][\u0300-\u036f\u0591-\u05c7]*/g; }
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const s = n.nodeValue;
      re.lastIndex = 0;
      for (let m = re.exec(s); m; m = re.exec(s)) {
        if (/^\s/.test(m[0])) continue;
        rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
        let r = null;
        Array.from(rg.getClientRects()).forEach(function (x) { if (!r || x.width > r.width) r = x; });
        if (!r || (!r.width && !r.height)) continue;
        out.push({ ch: m[0], l: r.left, t: r.top, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }
    }
    return out;
  }
  // Which typed letter goes to which letter of the meaning: the guess as one run of the meaning if it is one (typed "year",
  // shown "the year"), else the longest common sequence. For each letter of the meaning: its typed letter (an index), or -1
  function knewMatch(a, b) {
    const k = function (c) { return c.normalize('NFD').replace(/[\u0300-\u036f\u0591-\u05c7]/g, '').toLowerCase(); };
    const A = a.map(k), B = b.map(k), map = B.map(function () { return -1; });
    if (!A.length) return map;
    for (let s = 0; s + A.length <= B.length; s++) {
      if (A.every(function (c, i) { return B[s + i] === c; })) { A.forEach(function (c, i) { map[s + i] = i; }); return map; }
    }
    const L = [];
    for (let i = 0; i <= A.length; i++) { L.push(new Array(B.length + 1).fill(0)); }
    for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    for (let i = 0, j = 0; i < A.length && j < B.length;) {
      if (A[i] === B[j]) { map[j] = i; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    return map;
  }
  function knewFrom() {
    const g = abGhosts().filter(function (x) { return !x.fading; }).pop();
    if (!g || !knewMotion()) return null;   // still: the meaning is simply there, in green (the lines go as a box comes: abGhostsMakeRoom)
    const bits = knewBits(g);
    if (!bits.length) return null;
    g.fading = true;   // (no other box waits under it: it is leaving)
    g.classList.add('knew-off');   // its letters: copies of them take off from here at once (knewFly), the lines fade
    g.style.animation = 'none';
    g.style.transition = 'opacity .26s ease-out';
    g.style.opacity = '0';
    setTimeout(function () { g.remove(); }, 300);
    return { bits: bits, size: parseFloat(g.style.fontSize) || 0 };
  }
  // (the owner) a word card's meaning typed right, its German to write next: the meaning stays on the card, in green under
  // the word, as a new word's guess does. Once the green wave has played, the typed letters fly up into it (knewFly).
  function knewStay(word) {
    const cur = current, sub = $('sub');
    setSub(meanings(word));
    sub.className = 'sub gold knew';
    sub.style.opacity = '0';   // (unseen until the letters land in it)
    const wait = Math.max(300, abWaveLeft() + 60);
    setTimeout(function () {
      if (current !== cur) { sub.style.opacity = ''; return; }
      const from = knewFrom();
      sub.style.opacity = '';
      clampTwo(sub);   // (the owner) a long meaning: two lines and the dots (the letters fly into what shows)
      if (from) knewFly(from, cur);
    }, wait);
  }
  function knewFly(from, cur) {
    const sub = $('sub'), card = $('card');
    if (!sub.animate) return;
    const to = knewBits(sub);
    if (!to.length) return;
    const cs = getComputedStyle(sub), fs = parseFloat(cs.fontSize) || 18;
    const c = card.getBoundingClientRect(), ox = c.left + card.clientLeft, oy = c.top + card.clientTop;
    const layer = el('div', 'knew-train');
    layer.setAttribute('aria-hidden', 'true');
    ['fontFamily', 'fontWeight', 'fontStyle', 'fontSize', 'letterSpacing', 'color'].forEach(function (p) { layer.style[p] = cs[p]; });
    const map = knewMatch(from.bits.map(function (b) { return b.ch; }), to.map(function (b) { return b.ch; }));
    const n = to.length, F = n > 24 ? 340 : 400;   // one letter's flight
    const step = Math.max(9, Math.min(42, (KNEW_FLY - F) / Math.max(1, n - 1)));   // between two letters: a fast train
    const s0 = from.size ? Math.max(0.6, Math.min(2, from.size / fs)) : 1;   // the letter's size in the box, as it leaves
    const anims = [], used = {};
    // a car: its place (the line's letter), then three boxes, each its own transform: across (x), up (y), its size; x and y
    // eased apart, so the path curves
    const cars = [];
    const car = function (b) {
      const o = el('span', 'knew-car'), x = el('span'), y = el('span'), t = el('span', '', b.ch);
      o.style.left = (b.l - ox).toFixed(2) + 'px'; o.style.top = (b.t - oy).toFixed(2) + 'px';
      o.style.height = o.style.lineHeight = b.h.toFixed(2) + 'px';
      y.appendChild(t); x.appendChild(y); o.appendChild(x); layer.appendChild(o);
      return { o: o, x: x, y: y, t: t, l: b.l - ox, top: b.t - oy };
    };
    to.forEach(function (b, i) {
      const k = car(b), j = map[i], d = i * step;
      cars.push(k);
      if (j < 0) {   // not typed: it pops in at its place as the train comes by
        anims.push(k.t.animate([
          { opacity: 0, transform: 'scale(.3)', easing: 'cubic-bezier(.2, .8, .3, 1)' },
          { opacity: 1, transform: 'scale(1.14)', offset: 0.6, easing: 'cubic-bezier(.4, 0, .5, 1)' },
          { opacity: 1, transform: 'none' }
        ], { duration: 240, delay: d + F * 0.5, fill: 'backwards' }));
        return;
      }
      used[j] = true;
      const a = from.bits[j], dx = a.x - b.x, dy = a.y - b.y;
      const px = function (v) { return v.toFixed(2) + 'px'; };
      // up (or down) first, a little past its line and back onto it; across later, also just past and back
      anims.push(k.y.animate([{ transform: 'translate3d(0,' + px(dy) + ',0)' }, { transform: 'none' }],
        { duration: F, delay: d, fill: 'backwards', easing: 'cubic-bezier(.3, .75, .32, 1.12)' }));
      anims.push(k.x.animate([{ transform: 'translate3d(' + px(dx) + ',0,0)' }, { transform: 'none' }],
        { duration: F, delay: d, fill: 'backwards', easing: 'cubic-bezier(.55, .05, .3, 1.06)' }));
      anims.push(k.t.animate([
        { transform: 'scale(' + s0.toFixed(3) + ')', easing: 'cubic-bezier(.3, .6, .4, 1)' },
        { transform: 'scale(' + (Math.max(s0, 1) * 1.16).toFixed(3) + ')', offset: 0.42, easing: 'cubic-bezier(.45, 0, .55, 1)' },
        { transform: 'scale(1.04, .95)', offset: 0.82, easing: 'cubic-bezier(.3, .6, .4, 1)' },
        { transform: 'none' }
      ], { duration: F, delay: d, fill: 'backwards' }));
    });
    from.bits.forEach(function (a, j) {   // typed, with no place in the meaning: it fades out where it stood
      if (used[j]) return;
      const k = car(a);
      k.t.style.fontSize = from.size ? from.size + 'px' : '';
      anims.push(k.t.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0, .3em, 0) scale(.5)' }],
        { duration: 260, delay: j * step, fill: 'both', easing: 'cubic-bezier(.4, 0, .7, .4)' }));
    });
    card.appendChild(layer);
    sub.style.opacity = '0';   // (unseen while the letters fly: they take its place, then it takes theirs)
    let done = false;
    const end = function () {
      if (done) return;
      done = true;
      if (knewFly.end === end) knewFly.end = null;
      layer.remove();
      sub.style.opacity = '';
    };
    if (knewFly.end) knewFly.end();   // (one flight at a time)
    knewFly.end = end;
    const total = (n - 1) * step + F + 40;
    Promise.all(anims.map(function (x) { return x.finished; })).then(end, end);
    setTimeout(end, total + 700);   // a page that draws no frames still gets its line
    // the line may still move while they fly (a word's picture that does not come takes its room back, a wrap changes):
    // each letter's place follows it, eased over a moment, so they still land exactly on it
    const follow = function () {
      const now = knewBits(sub);
      if (now.length !== cars.length) return;
      const r = card.getBoundingClientRect(), x0 = r.left + card.clientLeft, y0 = r.top + card.clientTop;
      now.forEach(function (b, i) {
        const k = cars[i], l = b.l - x0, t = b.t - y0, dl = k.l - l, dt = k.top - t;
        if (Math.abs(dl) < 0.5 && Math.abs(dt) < 0.5) return;
        k.l = l; k.top = t;
        k.o.style.transition = 'none';
        k.o.style.left = l.toFixed(2) + 'px'; k.o.style.top = t.toFixed(2) + 'px';
        k.o.style.transform = 'translate3d(' + dl.toFixed(2) + 'px,' + dt.toFixed(2) + 'px,0)';
        void k.o.offsetWidth;
        k.o.style.transition = 'transform .16s cubic-bezier(.3, .7, .4, 1)';
        k.o.style.transform = '';
      });
    };
    const check = setInterval(function () {   // the card moved on meanwhile: the line as it is
      if (done || current !== cur) { clearInterval(check); end(); return; }
      follow();
    }, 40);
    const wrap = $('answer').parentNode;   // the box for the German word fades in once the letters have left it
    clearTimeout(abGhostsMakeRoom.t);
    wrap.classList.add('ab-under');
    abGhostsMakeRoom.t = setTimeout(function () { wrap.classList.remove('ab-under'); }, Math.round(total * 0.55));
  }

  // An empty box where the foreign word must be written: it is asked for (nothing is skipped)
  function copyEmpty(input) {
    if (input.value.split(HOLE).join('').trim() !== '') return false;
    $('copyMsg').textContent = tx(T('Now type it in GERMAN'));
    nope(); shake(input);
    return true;
  }

  // Enter in the copy box: empty skips the step, anything typed must match
  // the word exactly (umlauts included, capitals aside) to pass.
  function submitCopy() {
    const input = $('answer'), word = current.word;
    if (current.gram && current.tin) {   // [rides] Time Traveller's intro card: the form typed once, then on by itself (met)
      if (copyEmpty(input)) return;
      if (gradeGrammar(current.gram, input.value, false)) { ladAnswer('met'); save(); renderStats(); abRight(next); return; }
      nope(); abMiss();
      return;
    }
    if (current.gram) {
      const on = function () { if (current.gram.verb) next(); else grammarRecall(); };   // a form of a verb: copied once, then on (it comes back more often later)
      if (copyEmpty(input)) return;   // the form written in full to go on
      if (gradeGrammar(current.gram, input.value, false)) { abRight(on); return; }
      $('copyMsg').textContent = T('Not identical yet. Compare it with the sentence above.');
      nope(); abMiss();
      return;
    }
    if (current.write) {   // the German word after a right meaning: nothing follows it
      if (copyEmpty(input)) return;   // written in full to go on
      if (exactCopy(word, input.value)) { abRight(next); return; }
      $('copyMsg').textContent = tx(T('Not identical yet. Compare it with the German word above.'));
      nope(); abMiss();
      return;
    }
    if (current.dir !== 'e2d') {   // a meaning: any accepted one will do (it may still be skipped: only the foreign word must be written)
      if ((input.value.trim() === '' || againSame(input))) { next(); return; }
      const g = E.grade(word, 'd2e', input.value, WORDS).grade;
      if (g === 'correct' || g === 'almost') { abRight(next); return; }
      $('copyMsg').textContent = T('Not the meaning yet. Compare it with the green one, or press {k} again to skip.', { k: T(goWord()) });
      nope(); abMiss();
      return;
    }
    if (copyEmpty(input)) return;   // the German word, written in full to go on
    if (exactCopy(word, input.value)) { abRight(next); return; }
    $('copyMsg').textContent = tx(T('Not identical yet. Compare it with the green word: article, capitals and umlauts.'));
    nope(); abMiss();
  }

  // ------------------------------------------------------------ voice mode
  // Every card is spoken and answered by speaking. One tap (or Space) starts
  // the microphone; what was heard is graded and submitted by itself. Cards,
  // confidences and rules are the same as when typing.

  const AUDIO_EN = window.AUDIO_EN || {};
  const player = new Audio();     // one element for all clips: a phone lets it play again once a tap has started it
  player.preload = 'auto';
  const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
  let playFin = null, vTok = 0, unlocked = false, rec = null, recCancel = null, lastVoiceDir = '', practiceTries = 0;
  const vs = { phase: 'off', lang: 'en', first: null, replay: null, onHeard: null, skip: false };

  function voiceOn() { return !!data.voiceMode && !!SR; }

  // Plays one file to its end. Resolves true when done, false when it could
  // not play, and 'stop' when something else took over.
  // startMs: a clip taken by play() but not sounding by then (no error, no end: a phone that keeps it silent) could not play
  function playUrl(url, text, id, startMs) {
    const log = sndLog('clip', text, url, id);
    return new Promise(function (resolve) {
      if (playFin) playFin('stop');
      let done = false, unwatch = null;
      function fin(v) {
        if (done) return;
        done = true;
        clearTimeout(t);
        if (unwatch) unwatch();
        if (log) log.result = v;
        if (playFin === fin) { playFin = null; player.onended = player.onerror = null; }
        resolve(v);
      }
      playFin = fin;
      const t = setTimeout(function () { fin(true); }, 9000);
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
      if (playing) playing.pause();
      try { player.pause(); } catch (e) { /* nothing playing */ }   // the clip before (it ended already, or is cut off): its own end must not count as this one's
      player.onended = function () { fin(true); };
      player.onerror = function () { fin(false); };
      // On a phone a second sound cuts the first one off: the word waits until the answer sound has rung out
      // (looked at again when the wait is over: a sound refused at the press may have started at the lift).
      const asked = Date.now();
      const start = function () {
        if (done) return;
        const wait = fx.until ? fx.until - Date.now() : 0;
        if (wait > 0 && Date.now() - asked < 1500) { setTimeout(start, Math.min(wait, 900) + 20); return; }
        if (log) log.started = Date.now();
        player.kwAt = Date.now();   // when this clip started (a game's host.sayLeft)
        player.src = url;
        const p = player.play();
        if (p && p.catch) p.catch(function (err) { fin(err && err.name === 'AbortError' ? 'stop' : false); });
        if (startMs && !done) unwatch = clipStartWatch(0, function () { if (done) return; try { player.pause(); } catch (e) { /* ignore */ } fin(false); });
      };
      start();
    });
  }
  // The browser's own voice, for a word without a recording.
  // startMs: the voice not started by then (a phone whose voice no touch has woken stays silent, no end, no error): not
  // waited for any longer (false)
  function speakAsync(text, lang, startMs) {
    return new Promise(function (resolve) {
      if (!synth) { resolve(false); return; }
      sndLog('speech', text, '', lang);
      const u = new SpeechSynthesisUtterance(text);
      if (lang === 'de') {
        const v = currentVoice();
        if (!v) { resolve(false); return; }
        u.voice = v; u.lang = v.lang; u.rate = 0.9;
      } else u.lang = MLV;
      let done = false, began = false;
      const fin = function () { if (!done) { done = true; resolve(true); } };
      setTimeout(fin, 7000);
      u.onend = u.onerror = fin;
      u.onstart = function () { began = true; };
      if (synth.speaking || synth.pending) synth.cancel();   // each call can hold up a phone a little: only when there is something to stop
      afterFx(function () {
        synth.speak(u);
        if (startMs) setTimeout(function () { if (!done && !began) { done = true; resolve(false); } }, startMs);
      });
    });
  }
  function spokenEnglish(word) {
    const parts = [];
    word.en.forEach(function (m) {
      const c = m.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      if (c && parts.length < 2 && parts.indexOf(c) < 0) parts.push(c);
    });
    return parts.join(', or ');
  }
  function sayDe(word) {
    const f = AUDIO[word.id], text = voiced(word);
    if (!f) return navigator.onLine === false ? speakAsync(text, 'de') : playUrl(liveUrl(text, FLC), E.display(word), word.id).then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });
    return playUrl(AUDIO_DIR + f + '.mp3', E.display(word), word.id).then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });
  }
  function sayEn(word) {
    const f = AUDIO_EN[word.id], text = spokenEnglish(word);
    if (!f) return navigator.onLine === false ? speakAsync(text, 'en') : playUrl(liveUrl(text, ML), text, 'en:' + word.id).then(function (ok) { return ok === false ? speakAsync(text, 'en') : ok; });
    return playUrl(AUDIO_EN_DIR + f + '.mp3', text, 'en:' + word.id).then(function (ok) { return ok === false ? speakAsync(text, 'en') : ok; });
  }
  const PHRASES = { 'repeat-after-me': 'Repeat after me.', 'now-in-german': 'Now in German.', 'now-in-english': 'Now in English.', 'adventure': 'Adventure!' };
  // The English course for German speakers: the voice talks German too ("Jetzt auf Englisch" for the English side).
  const PHRASES_DE = { 'repeat-after-me': 'Sprich mir nach.', 'now-in-german': 'Jetzt auf Englisch.', 'now-in-english': 'Jetzt auf Deutsch.', 'adventure': 'Abenteuer!' };
  // ... and the one for Hebrew speakers in Hebrew
  const PHRASES_HE = { 'repeat-after-me': 'חזרו אחריי.', 'now-in-german': 'עכשיו באנגלית.', 'now-in-english': 'עכשיו בעברית.', 'adventure': 'הרפתקה!' };
  function phrase(name) {
    if (MHE) { const t = PHRASES_HE[name]; return (navigator.onLine === false ? Promise.resolve(false) : playUrl(liveUrl(t, 'he'), t)).then(function (ok) { return ok === false ? speakAsync(t, 'en') : ok; }); }
    if (ML === 'de') { const t = PHRASES_DE[name]; return (navigator.onLine === false ? Promise.resolve(false) : playUrl(liveUrl(t, 'de'), t)).then(function (ok) { return ok === false ? speakAsync(t, 'de') : ok; }); }
    // "Now in Hebrew." has no recording: an online voice says it, or the browser's.
    if (ONE && name === 'now-in-german') return (navigator.onLine === false ? Promise.resolve(false) : playUrl(liveUrl(tx(PHRASES[name], true), 'en'), tx(PHRASES[name], true))).then(function (ok) { return ok === false ? speakAsync(tx(PHRASES[name], true), 'en') : ok; });
    return playUrl('audio-en/_' + name + '.mp3', PHRASES[name]).then(function (ok) { return ok === false ? speakAsync(PHRASES[name], 'en') : ok; });
  }
  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

  // Runs steps one after another. A newer chain, a tap or a new card stops it;
  // the promise tells whether it ran to its end.
  function chain(steps) {
    const t = ++vTok;
    let p = Promise.resolve();
    steps.forEach(function (s) { p = p.then(function () { return t === vTok ? s() : null; }); });
    return p.then(function () { return t === vTok; });
  }
  function stopListening() { if (recCancel) recCancel(); }
  function stopVoice() {
    vTok++;
    if (playFin) playFin('stop');
    player.pause();
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
    stopListening();
  }

  // A phone only plays sound that a touch has started.
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) window.KW_SND.wake();
    } catch (e) { /* no sound available */ }
    if (COARSE || voiceOn()) {
      try { player.src = SILENCE; const p = player.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignore */ }
    }
  }
  let woke = false;
  document.addEventListener('touchend', function () {
    if (woke || !COARSE || playFin || !player.paused || ordPending()) return;   // (not between two words placed: it would take the player from them)
    woke = true;
    try { player.src = SILENCE; const p = player.play(); if (p && p.catch) p.catch(function () { woke = false; }); } catch (e) { woke = false; }
  }, true);
  // A phone's voice too speaks only once a touch has started it: a silent word at the first lift of a finger, so a sentence
  // whose recording will not play can be said by the voice later (an iPhone keeps an unwoken voice silent, with no end)
  let voiceWoke = false;
  document.addEventListener('touchend', function () {
    if (voiceWoke || !COARSE || !synth || !window.SpeechSynthesisUtterance || synth.speaking || synth.pending) return;
    voiceWoke = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { voiceWoke = false; }
  }, true);
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('keydown', unlock, true);

  function setPhase(p) {
    vs.phase = p;
    const b = $('voiceTap'), key = T(COARSE ? 'Tap' : 'Press Space');
    b.hidden = !voiceOn() || p === 'off';
    b.className = 'voice-tap ' + p;
    b.textContent = p === 'start' ? '▶ ' + T('{k} to start', { k: key }) : p === 'listening' ? T('● Listening…') :
      p === 'busy' ? (vs.skip ? T('{k} for the next card', { k: key }) : '…') : '🎤 ' + T(COARSE ? '{k} to answer' : '{k}, then speak', { k: key });
  }
  function heardLine(text) { $('voiceHeard').textContent = text ? T('Heard: “{t}”', { t: text }) : ''; }

  // Says something, then waits for the tap that starts the microphone.
  function ask(lang, first, replay, onHeard) {
    vs.lang = lang; vs.first = first; vs.replay = replay; vs.onHeard = onHeard; vs.skip = false;
    if (!unlocked) { setPhase('start'); return; }
    setPhase('ready');
    thenListen(chain(first));
  }
  // When the prompt has been said, the microphone opens by itself. A browser
  // that only lets a touch open it leaves the tap as before.
  function thenListen(p) {
    return p.then(function (ok) {
      if (ok && voiceOn() && vs.phase === 'ready' && !anyDialogOpen()) startListening(true);
      return ok;
    });
  }
  function voiceTap() {
    if (!voiceOn() || anyDialogOpen()) return;
    if (vs.phase === 'start') { setPhase('ready'); thenListen(chain(vs.first)); }
    else if (vs.phase === 'ready') startListening();
    else if (vs.phase === 'busy' && vs.skip) { stopVoice(); next(); }
  }

  const MIC_TEXT = {
    'not-allowed': 'The microphone is blocked. Allow it for this page, then try again.',
    'service-not-allowed': 'Speech recognition is switched off on this device. On an iPhone, turn on Siri or Dictation in Settings, then try again.',
    'audio-capture': 'No microphone was found.',
    'network': 'Speech recognition needs an internet connection. Try again.',
    'language-not-supported': 'This browser cannot recognise this language.'
  };
  function startListening(auto) {
    stopVoice();
    const t = vTok, heard = vs.onHeard, r = new SR();
    let alts = [], done = false, quiet = null, error = '';
    setPhase('listening');
    heardLine('');
    r.lang = vs.lang === 'de' ? VLANG : MLV;
    r.maxAlternatives = 5;
    r.interimResults = true;   // some phones never mark a result as final
    r.continuous = false;
    function close() {
      done = true;
      clearTimeout(quiet); clearTimeout(limit);
      r.onresult = r.onerror = r.onend = null;
      try { r.abort(); } catch (e) { /* already stopped */ }
      if (rec === r) { rec = null; recCancel = null; }
    }
    function finish() {
      if (done) return;
      close();
      if (t !== vTok) return;
      if (!alts.length && MIC_TEXT[error]) { setPhase('ready'); if (!(auto && /not-allowed/.test(error))) setSub(MIC_TEXT[error], true); return; }
      heard(alts);
    }
    // Nothing said within the waiting time counts as "I don't know".
    const limit = setTimeout(finish, Math.max(2, data.params.voiceSilence) * 1000);
    r.onresult = function (e) {
      const list = [], top = [];
      let final = false;
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) final = true;
        if (res.length) top.push(res[0].transcript.trim());
        for (let k = 0; k < res.length; k++) list.push(res[k].transcript.trim());
      }
      if (top.length > 1) list.unshift(top.join(' '));
      // Everything heard on the way counts, not only the last reading: the
      // microphone often has the word right for a moment and then "corrects" it.
      const now = list.filter(function (x, i) { return x && list.indexOf(x) === i; });
      alts = now.concat(alts.filter(function (x) { return now.indexOf(x) < 0; })).slice(0, 40);
      if (alts.length) heardLine(alts[0]);
      clearTimeout(limit); clearTimeout(quiet);
      if (final) finish(); else quiet = setTimeout(finish, 1300);
    };
    r.onerror = function (e) { error = (e && e.error) || 'error'; };
    r.onend = finish;
    rec = r; recCancel = close;
    try { r.start(); } catch (e) { error = 'not-allowed'; finish(); }
  }

  // Words the microphone cannot tell apart, and numbers it writes as digits.
  const SOUND_ALIKE = [
    ['there', 'their', "they're"], ['to', 'two', 'too'], ['for', 'four'], ['by', 'buy', 'bye'], ['no', 'know'], ['right', 'write'],
    ['see', 'sea'], ['here', 'hear'], ['one', 'won'], ['son', 'sun'], ['meat', 'meet'], ['week', 'weak'], ['hour', 'our'], ['eight', 'ate'],
    ['new', 'knew'], ['whole', 'hole'], ['mail', 'male'], ['flour', 'flower'], ['pair', 'pear'], ['red', 'read'], ['blue', 'blew'],
    ['wear', 'where'], ['which', 'witch'], ['piece', 'peace'], ['sale', 'sail'], ['road', 'rode'], ['wait', 'weight'], ['plane', 'plain'],
    ['break', 'brake'], ['would', 'wood'], ['hi', 'high'], ['i', 'eye'], ['be', 'bee'], ['your', "you're"], ['its', "it's"], ['not', 'knot'],
    ['night', 'knight'], ['dear', 'deer'], ['sweet', 'suite'], ['aunt', "aren't", 'ant'], ['bored', 'board'], ['whether', 'weather'],
    ['than', 'then'], ['of', 'off'], ['quiet', 'quite'], ['through', 'threw'], ['fair', 'fare'], ['steal', 'steel'], ['tail', 'tale'],
    ['das', 'dass'], ['mehr', 'meer'], ['seit', 'seid'], ['ist', 'isst'], ['man', 'mann'], ['wieder', 'wider'], ['viel', 'fiel'],
    ['war', 'wahr'], ['wird', 'wirt'], ['den', 'denn'], ['in', 'ihn'], ['im', 'ihm'], ['stadt', 'statt']
  ];
  const NUM_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
    'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const NUM_DE = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn',
    'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];
  const TENS_EN = { 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'hundred', 1000: 'thousand' };
  const TENS_DE = { 30: 'dreißig', 40: 'vierzig', 50: 'fünfzig', 60: 'sechzig', 70: 'siebzig', 80: 'achtzig', 90: 'neunzig', 100: 'hundert', 1000: 'tausend' };
  function cap(w) { return w ? w.charAt(0).toUpperCase() + w.slice(1) : w; }
  const NUM_HE = ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע', 'עשר', 'אחת עשרה', 'שתים עשרה', 'שלוש עשרה', 'ארבע עשרה',
    'חמש עשרה', 'שש עשרה', 'שבע עשרה', 'שמונה עשרה', 'תשע עשרה', 'עשרים'];
  const TENS_HE = { 30: 'שלושים', 40: 'ארבעים', 50: 'חמישים', 60: 'שישים', 70: 'שבעים', 80: 'שמונים', 90: 'תשעים', 100: 'מאה', 200: 'מאתיים', 1000: 'אלף' };
  function spoken(text, german) {
    const base = text.trim().replace(/[.!?,;:]+$/, ''), out = [base];
    const ws = base.split(/\s+/);
    if (german && HE) {   // Hebrew as heard: a number written in digits as its word, and the word without a "the" in front
      out.push(ws.map(function (w) { return /^\d+$/.test(w) ? (NUM_HE[+w] || TENS_HE[+w] || w) : w; }).join(' '));
      if (/^ה./.test(base)) out.push(base.slice(1));
      return out.filter(function (x, i) { return x && out.indexOf(x) === i; });
    }
    const nums = german ? NUM_DE : NUM_EN, tens = german ? TENS_DE : TENS_EN;
    out.push(ws.map(function (w) { return /^\d+$/.test(w) ? (nums[+w] || tens[+w] || w) : w; }).join(' '));
    ws.forEach(function (w, i) {
      SOUND_ALIKE.forEach(function (g) {
        if (g.indexOf(w.toLowerCase()) < 0) return;
        g.forEach(function (o) { if (o !== w.toLowerCase()) out.push(ws.slice(0, i).concat([o], ws.slice(i + 1)).join(' ')); });
      });
    });
    if (german) {
      // Spelling and capitals are not what is tested by voice.
      out.slice().forEach(function (o) {
        const l = o.toLowerCase().split(/\s+/);
        out.push(l.join(' '));
        out.push(l.slice(0, -1).concat([cap(l[l.length - 1])]).join(' '));
      });
    }
    return out.filter(function (x, i) { return x && out.indexOf(x) === i; });
  }
  // How many letters have to change to make one text out of the other.
  function lev(x, y) {
    const p = Array.from(x), q = Array.from(y);
    let row = q.map(function (_, i) { return i + 1; });
    row.unshift(0);
    for (let i = 1; i <= p.length; i++) {
      const nx = [i];
      for (let j = 1; j <= q.length; j++) nx[j] = Math.min(row[j] + 1, nx[j - 1] + 1, row[j - 1] + (p[i - 1] === q[j - 1] ? 0 : 1));
      row = nx;
    }
    return row[q.length];
  }
  window.kwVoiceGrade = function (id, dir, alts) { const r = voiceGrade(byId[id], dir, alts); return r.grade + (r.articleWrong ? ' (article wrong)' : r.articleMissing ? ' (article missing)' : ''); };   // for tests
  // The best reading of what was heard: any of the recogniser's guesses counts.
  // Kölner Phonetik: German words that sound alike get the same digits.
  function soundDe(s) {
    const t = String(s).toUpperCase().replace(/Ä/g, 'A').replace(/Ö/g, 'O').replace(/Ü/g, 'U').replace(/ß/g, 'S').replace(/[^A-Z]/g, '');
    let out = '';
    for (let i = 0; i < t.length; i++) {
      const c = t[i], p = t[i - 1] || '', n = t[i + 1] || '';
      let d = '';
      if ('AEIJOUY'.indexOf(c) >= 0) d = '0';
      else if (c === 'H') d = '';
      else if (c === 'B') d = '1';
      else if (c === 'P') d = n === 'H' ? '3' : '1';
      else if (c === 'D' || c === 'T') d = 'CSZ'.indexOf(n) >= 0 && n ? '8' : '2';
      else if ('FVW'.indexOf(c) >= 0) d = '3';
      else if ('GKQ'.indexOf(c) >= 0) d = '4';
      else if (c === 'C') d = i === 0 ? ('AHKLOQRUX'.indexOf(n) >= 0 && n ? '4' : '8') : ('SZ'.indexOf(p) >= 0 && p ? '8' : 'AHKOQUX'.indexOf(n) >= 0 && n ? '4' : '8');
      else if (c === 'X') d = 'CKQ'.indexOf(p) >= 0 && p ? '8' : '48';
      else if (c === 'L') d = '5';
      else if (c === 'M' || c === 'N') d = '6';
      else if (c === 'R') d = '7';
      else if (c === 'S' || c === 'Z') d = '8';
      out += d;
    }
    out = out.replace(/(.)\1+/g, '$1');
    return out.charAt(0) + out.slice(1).replace(/0/g, '');
  }
  // A rough key of how an English word sounds: silent letters go, letters that sound alike become one, vowels after the first go.
  function soundEn(s) {
    let t = String(s).toLowerCase().replace(/[^a-z]/g, '');
    t = t.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/^wh/, 'w').replace(/^ps/, 's').replace(/mb$/, 'm')
      .replace(/ph/g, 'f').replace(/ght/g, 't').replace(/gh/g, '').replace(/tch/g, 'ch').replace(/dge/g, 'j').replace(/ck/g, 'k')
      .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/z/g, 's')
      .replace(/d/g, 't').replace(/b/g, 'p').replace(/v/g, 'f').replace(/g/g, 'k').replace(/m/g, 'n').replace(/y/g, 'i').replace(/h/g, '');
    const first = t.charAt(0);
    t = first + t.slice(1).replace(/[aeiouw]/g, '');
    return t.replace(/(.)\1+/g, '$1').replace(/^[aeiou]/, 'a');
  }
  // What was heard is, as it stands, another word of the game (not the one asked).
  let otherIdx = null, otherIdxFor = null;
  function otherWord(said, word, german) {
    if (otherIdxFor !== WORDS) {
      otherIdx = { de: {}, en: {} }; otherIdxFor = WORDS;
      WORDS.forEach(function (w) {
        (otherIdx.de[String(w.de).toLowerCase()] = otherIdx.de[String(w.de).toLowerCase()] || []).push(w.id);
        (w.en || []).forEach(function (m) { const k = String(m).replace(/\s*\([^)]*\)/g, '').toLowerCase().replace(/^to /, '').trim(); (otherIdx.en[k] = otherIdx.en[k] || []).push(w.id); });
      });
    }
    const ids = (german ? otherIdx.de : otherIdx.en)[said] || [];
    return ids.length > 0 && ids.indexOf(word.id) < 0;
  }
  function voiceGrade(word, dir, alts) {
    const german = dir === 'e2d';
    let best = null, bestScore = -1;
    function consider(target, a, v) {
      const r = E.grade(target, dir, v, WORDS);
      if (r.empty) return;
      let s = r.grade === 'correct' ? 4 : r.grade === 'almost' ? 3 : r.grade === 'retry' ? 1 : 0;
      if (s >= 3 && (r.articleWrong || r.articleMissing)) s = 2;
      if (s > bestScore) { bestScore = s; best = r; best.heard = a; }
    }
    alts.forEach(function (a) { spoken(a, german).forEach(function (v) { consider(word, a, v); }); });
    // A German word that sounds the same as another one (sie and Sie): either meaning.
    if (!german && best && bestScore < 3) {
      const sound = voiced(word).toLowerCase();
      WORDS.forEach(function (w) {
        if (w.id === word.id || voiced(w).toLowerCase() !== sound) return;
        alts.forEach(function (a) { spoken(a, false).forEach(function (v) { consider(w, a, v); }); });
      });
    }
    // The microphone often gets one sound wrong (wissen for wessen). What was
    // heard counts when it is that close to the answer: one letter off in a
    // word of four letters or more, two from six, three from eleven.
    if (bestScore < 3) {
      // apostrophes and hyphens are not sounds (who's for whose)
      const clean = function (s) { return String(s).toLowerCase().replace(/[.!?,;:]+$/, '').replace(/['’`´-]/g, '').replace(/\s+/g, ' ').trim(); };
      const near = function (x, y) { const n = Array.from(y).length; return lev(x, y) <= (n >= 11 ? 3 : n >= 6 ? 2 : n >= 4 ? 1 : 0); };
      alts.forEach(function (a) {
        const h = clean(a);
        if (!h) return;
        if (german && HE) {
          // Hebrew: against every accepted spelling, final letters and marks aside
          const hh = HEB.fold(a);
          if (HEB.spellings(word).some(function (c) { return near(hh, HEB.fold(c)) || near(hh.replace(/^ה/, ''), HEB.fold(c)); })) consider(word, a, word.de);
        } else if (german) {
          const m = word.art ? h.match(ES ? /^(el|la|los|las|un|una)\s+(.+)$/ : EL ? /^(ο|η|το|οι|τα|ένας|μια|μία|ένα)\s+(.+)$/ : /^(der|die|das|dem|den|des)\s+(.+)$/) : null;
          if (word.art && near(m ? m[2] : h, clean(word.de))) consider(word, a, (m ? m[1] + ' ' : '') + word.de);   // the article is judged as it was said
          else if (!word.art && near(h, clean(E.display(word)))) consider(word, a, E.display(word));
        } else {
          word.en.forEach(function (mean) {
            const t = clean(String(mean).replace(/\s*\([^)]*\)/g, ''));
            if (near(h.replace(/^to /, ''), t.replace(/^to /, ''))) consider(word, a, t);
          });
        }
      });
    }
    // Heard as another spelling of the same sounds (Kölner Phonetik for
    // German, a rough sound key for English): it counts, unless what was
    // heard is itself another word of the game.
    if (bestScore < 3 && !(german && HE)) {
      const clean2 = function (s) { return String(s).toLowerCase().replace(/[.!?,;:]+$/, '').replace(/['’`´-]/g, '').replace(/\s+/g, ' ').trim(); };
      // a short word has a short key that fits too much: there the first letter and the length must fit as well
      const same = function (x, y, rx, ry) {
        if (y.length < 2) return false;
        if (y.length < 3 && (rx.charAt(0) !== ry.charAt(0) || Math.abs(rx.length - ry.length) > 1)) return false;
        return x === y || (y.length >= 3 && lev(x, y) <= 1);
      };
      alts.forEach(function (a) {
        const h = clean2(a);
        if (!h || bestScore >= 3) return;
        if (german) {
          const m = h.match(ES ? /^(el|la|los|las|un|una)\s+(.+)$/ : EL ? /^(ο|η|το|οι|τα|ένας|μια|μία|ένα)\s+(.+)$/ : /^(der|die|das|dem|den|des)\s+(.+)$/), said = m ? m[2] : h;
          if (otherWord(said, word, true)) return;
          if (same(soundDe(said), soundDe(clean2(word.de)), said, clean2(word.de))) consider(word, a, (m && word.art ? m[1] + ' ' : '') + (word.art ? word.de : E.display(word)));
        } else {
          const said = h.replace(/^to /, '');
          if (otherWord(said, word, false)) return;
          word.en.forEach(function (mean) {
            const t = clean2(String(mean).replace(/\s*\([^)]*\)/g, '')).replace(/^to /, '');
            if (same(soundEn(said), soundEn(t), said, t)) consider(word, a, clean2(String(mean).replace(/\s*\([^)]*\)/g, '')));
          });
        }
      });
    }
    if (!best) return E.grade(word, dir, '', WORDS);
    best.caseWrong = false;
    if (best.grade === 'retry') best.grade = 'wrong';
    if (best.grade === 'almost' && !best.articleWrong && !best.articleMissing) best.grade = 'correct';
    return best;
  }

  // A question: the prompt is spoken (with the language to answer in, when
  // that changes), then a tap starts the answer.
  function voiceQuestion() {
    const cur = current, word = cur.word, dir = cur.dir, toGerman = dir === 'e2d';
    const prompt = function () { return toGerman ? sayEn(word) : sayDe(word); };
    const first = [];
    if (dir !== lastVoiceDir) first.push(function () { return phrase(toGerman ? 'now-in-german' : 'now-in-english'); }, function () { return wait(150); });
    lastVoiceDir = dir;
    first.push(prompt);
    setSub(cur.practice && !toGerman ? 'From memory: say the English meaning' : cur.practice ? (word.art ? 'From memory: say the German word with its article' : 'From memory: say the German word') :
      toGerman ? (word.art ? 'Say the German word with its article (der, die, das)' : 'Say the German word') : 'Say the English meaning');
    ask(toGerman ? 'de' : 'en', first, prompt, function (alts) {
      if (current !== cur) return;
      const r = voiceGrade(word, dir, alts);
      $('answer').value = r.empty ? '' : r.heard;
      submit(r);
    });
  }
  // First wrong answer: the prompt once more, then the second try.
  function voiceAgain() {
    const cur = current;
    setPhase('ready');
    thenListen(chain([function () { return wait(550); }, function () { return current === cur && vs.replay ? vs.replay() : null; }]));
  }
  // After the answer: the German word, and the English meaning after an
  // English answer. Then the next card, or the practice loop after a miss.
  function voiceFeedback(r, party) {
    const cur = current, word = cur.word, toGerman = cur.dir === 'e2d', right = r.grade === 'correct';
    heardLine('');
    const missed = toGerman ? !right : r.grade === 'wrong';
    vs.skip = !missed;
    setPhase('busy');
    const steps = [function () { return wait(party ? 1700 : 600); }, function () { return sayDe(word); }];
    if (!toGerman) steps.push(function () { return wait(200); }, function () { return sayEn(word); });
    steps.push(function () { return wait(600); });
    chain(steps).then(function (ok) {
      if (!ok || current !== cur) return;
      if (!missed || toGerman === false) { next(); return; }
      voiceRepeat(word, next);   // a German word missed: said after the player once, then on
    });
  }
  // "Repeat after me": the word is said, said back and checked, with one more
  // try after a mismatch. A tap without a word moves on.
  function voiceRepeat(word, then) {
    const cur = current;
    let tries = 0;
    const model = function () { return sayDe(word); };
    function go(ms, also) {
      vs.skip = false;
      setPhase('busy');
      chain([function () { return wait(ms); }].concat(also || [])).then(function (ok) { if (ok && current === cur) then(); });
    }
    function heard(alts) {
      if (current !== cur) return;
      const r = voiceGrade(word, 'e2d', alts);
      if (r.empty) { go(0); return; }
      heardLine(r.heard);
      if (r.grade !== 'wrong') { chime(); go(700); return; }
      buzz();
      shake($('voiceTap'));
      if (++tries >= 2) { go(550, [model, function () { return wait(400); }]); return; }
      setSub('Say it once more.', true);
      ask('de', [function () { return wait(550); }, model], model, heard);
    }
    setSub('Repeat after me: say the German word');
    ask('de', [function () { return phrase('repeat-after-me'); }, function () { return wait(150); }, model], model, heard);
  }
  // A new word: it is said, the meaning is guessed, the meaning is said, and
  // then it is repeated.
  function voiceIntro() {
    const cur = current, word = cur.word;
    const model = function () { return sayDe(word); };
    lastVoiceDir = '';
    setSub('New word. Say what you think it means in English, or stay silent to hear it');
    ask('en', [model], model, function (alts) {
      if (current !== cur) return;
      const r = voiceGrade(word, 'd2e', alts);
      const known = !r.empty && r.grade === 'correct';
      revealIntro(known);
      heardLine(r.empty ? '' : r.heard);
      vs.skip = false;
      setPhase('busy');
      chain([function () { return wait(known ? 700 : 300); }, function () { return sayEn(word); }, function () { return wait(250); }, model,
        function () { return wait(450); }]).then(function (ok) {
        if (!ok || current !== cur) return;
        voiceRepeat(word, function () { next(); });
        $('sub').className = 'sub gold' + (known ? ' knew' : '');
        $('sub').textContent = meanings(word);
        clampTwo($('sub'));   // (the owner) a long meaning: two lines and the dots
      });
    });
  }
  function showVoiceMode() {
    const vb = $('voiceBtn');
    vb.hidden = !SR;
    vb.classList.toggle('on', voiceOn());
    vb.setAttribute('aria-pressed', voiceOn() ? 'true' : 'false');
    const on = voiceOn();
    document.body.classList.toggle('voice', on);
    $('toggleVoice').textContent = T(on ? 'voice: on' : 'voice: off');
    $('toggleVoice').className = on ? 'on' : '';
    $('toggleVoice').title = T(SR ? 'Hear every card and answer by speaking' : 'This browser has no speech recognition');
    $('voiceMode').checked = on;
    $('voiceMode').disabled = !SR;
    $('voiceModeNote').textContent = T(SR ? 'Needs a microphone and an internet connection. On a computer it works in Chrome and Edge.' :
      'This browser has no speech recognition, so voice mode is not available here. Chrome, Edge and Safari have it.');
    if (!on) setPhase('off');
  }
  function setVoiceMode(on) {
    stopVoice();
    data.voiceMode = !!on && !!SR;
    save();
    lastVoiceDir = '';
    showVoiceMode();
    next();
  }
  $('voiceTap').addEventListener('click', voiceTap);
  $('typeInstead').addEventListener('click', function () { setVoiceMode(false); });
  $('voiceInstead').addEventListener('click', function () { setVoiceMode(true); });
  $('voiceInstead').hidden = !SR;
  $('toggleVoice').addEventListener('click', function () { setVoiceMode(!voiceOn()); });
  $('voiceBtn').addEventListener('click', function () { if (!anyDialogOpen()) setVoiceMode(!voiceOn()); });
  $('voiceMode').addEventListener('change', function () { setVoiceMode($('voiceMode').checked); });

  // -------------------------------------------------------------- keyboard

  // Is a recording or the voice still talking?
  function speaking() {
    return !!((playing && !playing.paused && !playing.ended) || playFin || (synth && synth.speaking));
  }
  function hush() {
    if (playing) playing.pause();
    if (playFin) playFin('stop');
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
  }
  // On to the next card without answering this one: nothing is counted.
  // From a card of before it is one step forward. Right arrow, or a swipe
  // to the left on a phone (the opposite of going back).
  function skipCard() {
    if (anyDialogOpen()) return false;
    if (mode === 'history') { historyForward(); return true; }
    if (mode === 'preview') return false;
    // An adventure word, a sentence or a grammar card belongs to a round that
    // only goes on once it is answered: skipping shows its answer (as an
    // empty Enter does), and the next skip moves on.
    if (mode === 'question' && current && (current.adv || current.gram || current.sent)) {
      if (voiceOn()) return false;
      $('answer').value = '';
      submit();
      return true;
    }
    // a word card, typed or spoken: left, as "I don't know" (the ladder brings it back soon)
    if (mode === 'feedback' && current && current.saying) { enterAction(); return true; }   // the answer still being said: on once it ends
    if (mode === 'feedback' || mode === 'copy' || mode === 'question' || mode === 'article' || mode === 'pic' || mode === 'bonus' || mode === 'tpick' || mode === 'tdone') { next(); return true; }
    if (mode === 'intro') { $('answer').value = ''; submitIntro(); return true; }
    if (mode === 'tiles' && current && current.lt) { lettersSkip(); return true; }   // a letter tiles card: its word shown first, as an empty answer does
    if (mode === 'sorted' && current && current.lt) { next(); return true; }
    if (current && current.sus) { next(); return true; }   // [suspect] a lineup case left (no words booked), or done
    if (current && current.story) { next(); return true; }   // [story] a story left (what was booked stays)
    return false;
  }
  function enterAction() {
    if (current && current.abShow) return;   // I don't know is filling the box: it goes on by itself
    if (current && current.abDone && (mode === 'copy' || mode === 'intro')) return;   // a copy right: it moves on by itself
    if (abHoles()) { $('answer').value = $('answer').value.split(HOLE).join(''); paintMarks(); }   // Enter with lines still empty: what is there is checked
    if (mode === 'history') historyClose();
    else if (mode === 'preview') startRound();
    else if (mode === 'story' && current && current.story) storyEnter();   // [story] on through the story
    else if ((mode === 'question' || mode === 'intro') && performance.now() - cardAt < SLIDE_READY) return;   // an Enter meant for the card before (until the new one is mostly in)
    else if (mode === 'question' && current && current.ss) submitSS();
    else if (mode === 'question') submit();
    else if (mode === 'tiles' && current && current.lt) lettersSkip();   // a letter tiles card: skipped, its word shown
    else if (mode === 'tiles') next();   // the sentence's tiles are skipped
    else if (mode === 'pic') next();   // a picture card is skipped, or done
    else if (mode === 'idle') next();   // nothing was there: try again (never a button that does nothing)

    else if (mode === 'copy') submitCopy();
    else if (mode === 'tintro') timeIntroReveal();   // [rides] Time Traveller's intro card: its meaning now
    else if (mode === 'intro') submitIntro();
    else if (mode === 'note') { if (performance.now() - noteAt >= 500) noteGo(); }   // a note card: its main button
    else if (mode === 'bonus') { if (performance.now() - bonusAt >= 500) bonusGo(); }   // Enter: yes, the bonus round (Esc skips it)
    else if (mode === 'sort' && current && current.sus && current.sus.cover) suspectOpen();   // [suspect] the case's cover: open it
    else if (mode === 'sort' && current && current.qa && current.qa.pick) qaPickHint();   // a question's template: the next gap is filled for you (a slip)
    else if (mode === 'sort' && current && current.sort && current.sort.order) orderHint();   // an ordering card: the next word is put in (a slip)
    else if ((mode === 'sort' || mode === 'sorted') && current && current.sort && current.sort.match) { if (data.group) data.group.matched = true; next(); }   // the matching, done or skipped
    else if (mode === 'sorted' && current && current.sort && current.sort.saying) {   // the board's last form still being said: on once it is
      const cur = current;
      if (cur.sort.waitGo) return;
      cur.sort.waitGo = true;
      autoGo(SAID_MOST);
      const on = function () { if (current === cur && mode === 'sorted') next(); };
      afterSpeech(cur.sort.said).then(on, on);
    }
    else if (mode === 'sort' || mode === 'sorted') { next(); }   // a sort skipped: that verb's tenses rest for 15 cards (its warm-up comes back then, not the typing); or done
    else if (mode === 'feedback' && current && current.saying) {   // the answer still being said (a tense form, a sentence): on once it ends
      const cur = current;
      if (cur.waitGo) return;
      cur.waitGo = true;
      autoGo(SAID_MOST);
      const on = function () { if (current === cur && mode === 'feedback') next(); };
      afterSpeech(cur.said).then(on, on);
    }
    else if (mode === 'feedback') next();
  }
  // The label of the Enter key, which a phone shows as a button.
  // The phone's wide button: Skip where a word to copy (or a group card) can be left out; '' (no button) where it would only go on
  function goName() {
    const copying = (mode === 'copy' || (mode === 'intro' && current && current.stage === 'reveal')) && $('answer').lang === FLC && !$('answerArea').hidden;
    if (mode === 'bonus') return current && current.mintro ? 'Got it' : SWIPE_GO;   // the Swipe card: its main button starts the swipes (the matching intro: Got it)
    if (mode === 'sort' && current && current.sus && current.sus.cover) return 'Open the case';   // [suspect] the case's cover
    if (copying) return 'Check';   // the foreign word is written in full: no Skip
    if (mode === 'group' || mode === 'sort' || mode === 'tiles' || (mode === 'pic' && current && current.pic && !current.pic.done)) return 'Skip';   // (shown through T)
    if (mode === 'story' && current && current.story && current.story.phase === 'intro') return 'Open the story';   // a story's cover
    if (mode === 'story' && current && current.story && current.story.ord && !current.story.ord.done) return 'Skip';   // a sentence's meaning to put in order: skipped
    if (guessing()) return 'Check';
    if ((mode === 'copy' || mode === 'intro') && !$('answerArea').hidden) return 'Skip';   // a meaning to copy: it can be left out
    return '';   // (the owner) never a Continue: no button here, the card goes on by itself
  }
  // A card waiting for a guess: Check, and beside it the hint's bulb (word parts: no Check, they check themselves)
  function guessing() { return (mode === 'question' || (mode === 'intro' && current && current.stage === 'guess')) && !$('answerArea').hidden; }
  // The card has a hint to give now (the phone's bulb)
  function hintOn() { return freeTyping() && !!current && (!$('keyHint').hidden || abHintOK()) && !voiceOn(); }
  // Every box typed freely (a card's guess, a story's typed answer): the bulb and I don't know beside it
  function freeTyping() { return guessing() || (mode === 'story' && !!current && !!current.story && current.story.typing && !$('answerArea').hidden); }
  // After a hint: can one more ask give more? (a word's end: one more letter in front of it; with the coloured letters:
  // what was typed right and more; a grammar card: its board opens again)
  function moreHint() {
    if (!current) return false;
    if (current.gram) return true;
    if (abHintOK()) return givenLen() < Array.from(abWants()[0] || '').length - 1;
    if (!current.word || current.adv) return false;
    if (current.hintEnd) return hintHere(1, current.gPost || '', true);   // one more letter where the player is now
    if (!(marksShown() && !current.listen)) return false;
    const had = Math.max(givenLen(), Array.from(prefix + $('answer').value).length);
    return answerTargets().some(function (t) { return Array.from(t).length - 1 > had; });
  }
  // The bulb lights up after BULB_WAIT with no key: counted from the card being ready to type, or from the last key
  // (any key: a letter, a wrong letter the keys refuse, Delete, Check and its miss). Once lit it stays lit on that card.
  var BULB_WAIT = 7000;   // 7 s (the owner: 3 s longer than the 4 s before). var: the box can come before this line has run (the first card)
  var bulb = { cur: null, ready: false, at: 0, since: 0, lit: false, timer: 0 };
  function bulbKey() {
    if (!bulb) return;
    bulb.at = Date.now();
    clearTimeout(bulb.timer);
    bulb.timer = setTimeout(goSync, BULB_WAIT + 10);
  }
  window.kwBulb = function () { const b = $('gkHint'); return { lit: b.classList.contains('lit') || b.classList.contains('on'), cls: b.className, text: $('gkHintText').textContent, idk: !$('gkIdk').hidden, bar: !$('hintBar').hidden, since: bulb.since, at: bulb.at }; };   // for tests
  function goSync() {
    if (!GKGO || !bulb) return;
    kbPicSync();
    document.body.classList.toggle('auto-go', autoGoing() || mode === 'say');   // (the owner) the say-it-out-loud panel too: its own Skip and I said it, then the card goes on by itself   // the card goes on by itself: no Continue / Skip meanwhile (autoGo)
    rankHelped();
    // (the owner, again) never a Continue: where the wide button would read Continue there is no button at all (no word,
    // nothing to tap: its place only, so the card does not move); the card goes on by itself. A tablet's button the same.
    const goN = goName(), noGo = !goN;
    const goText = noGo ? '' : T(goN);
    if (GKGO.textContent !== goText) GKGO.textContent = goText;   // (written only when it changes: this runs every 300 ms)
    GKGO.classList.toggle('kw-nogo', noGo);
    const tGo = TOUCHGO, tText = noGo ? '' : (function (t) { return t.charAt(0).toUpperCase() + t.slice(1); })(T(goEn));
    if (tGo && tGo.textContent !== tText) tGo.textContent = tText;
    if (tGo) tGo.classList.toggle('kw-nogo', noGo);
    noGoStall(noGo);
    const goHide = mode === 'sort' || mode === 'pic' || mode === 'note' || mode === 'tpick' || mode === 'tintro' ||   // (the owner) the case's cover too: it opens by itself; (Time Traveller's choice: the tapping is the task, no Continue)
      (mode === 'story' && !!current && !!current.story && !current.story.typing) ||   // (the owner) a story goes on by itself: the book tapped, the tiles, the answers; no Next, Skip or Continue (Enter still does)
      (mode === 'idle' && !current && !!document.querySelector('.fp')) ||   // [rides] the empty card under a friend's card (the destination's): no Continue to see through it
      (mode === 'story' && !!current && !!current.story && !!current.story.ord && !current.story.ord.done);
    if (GKGO.hidden !== goHide) GKGO.hidden = goHide;   // a story's meaning to put in order: the ordering is the task (no wide Skip under it; Enter still skips)   // no Skip while sorting or on a picture: they end by themselves (a note card has its own buttons)
    GKGO.classList.toggle('empty', guessing() && !$('answer').value.trim());   // nothing typed: nothing to guess with
    if (!guessing()) GKGO.classList.remove('ab-ready');
    const g = freeTyping(), b = $('gkHint');
    if (current !== bulb.cur || g !== bulb.ready) {   // a new card, or the box just came: the wait starts now
      if (current !== bulb.cur || (mode === 'story' && g)) { bulb.lit = false; b.classList.remove('lit', 'on', 'used'); }   // (a story: each typed answer its own wait)
      bulb.cur = current; bulb.ready = g;
      if (g) { bulb.since = Date.now(); bulbKey(); }
    }
    const knowOk = !voiceOn() && mode === 'intro' && !!current && !!current.meet && (current.stage === 'meaning' || current.stage === 'reveal') && !current.knew && !$('answerArea').hidden;   // (the owner) I know it: a new word's intro (Stranger Express)
    if ($('hintBar').hidden !== !(g || knowOk)) $('hintBar').hidden = !(g || knowOk);   // (each written only when it changes: no style pass for nothing)
    if ($('hintBar').dir !== (MHE ? 'rtl' : '')) $('hintBar').dir = MHE ? 'rtl' : '';
    const idk = !(g && !voiceOn() && abWants().length > 0);
    const kn = !knowOk;
    if ($('gkKnow').hidden !== kn) $('gkKnow').hidden = kn;
    if ($('gkIdk').hidden !== idk) $('gkIdk').hidden = idk;   // I don't know: every box typed freely that knows its answer (a new word's guess, a word, a sentence, grammar, a story's answer)
    const on = hintOn();
    b.classList.toggle('gone', !on);
    if (!on) return;
    const used = !!current.askedHint && !moreHint();
    const name = T(current.askedHint && !current.gram ? 'One more letter?' : 'Need a hint?');
    if ($('gkHintText').textContent !== name) $('gkHintText').textContent = name;
    if (b.getAttribute('aria-label') !== name) b.setAttribute('aria-label', name);
    if (!bulb.lit && Date.now() - bulb.at >= BULB_WAIT) { bulb.lit = true; b.classList.add('lit'); }
    if (current.askedHint) { b.classList.remove('lit'); b.classList.toggle('on', !used); }   // after a hint: lit at once (no second glide), or at rest
    b.classList.toggle('used', used);
  }
  // No Continue, and still a way on: a card that waits after its answer with nothing set to move it on (its timer over,
  // or none set) goes on by itself after 4 s, as a tap on the Continue there used to.
  let noGoSince = 0, noGoCur = null;
  function noGoStall(noGo) {
    const waiting = noGo && mode === 'feedback' && !autoGoing() && !anyDialogOpen() && !voiceOn();
    if (!waiting || current !== noGoCur || !noGoSince) { noGoSince = waiting ? Date.now() : 0; noGoCur = current; return; }
    if (Date.now() - noGoSince < 4000) return;
    const cur = current;
    noGoSince = 0;
    setTimeout(function () { if (current === cur && mode === 'feedback' && !autoGoing() && !anyDialogOpen()) enterAction(); }, 0);   // (never inside goSync itself: a card being set up calls it)
  }
  // With no Check to press, an answer is always checked by itself once the typing has stopped for 2.5 s: a box with no
  // lines (anything typed), and lines filled that were not checked yet (a right answer a longer one could still grow
  // from, a check that came too soon after the card)
  setInterval(function () {
    if (document.hidden || !current || anyDialogOpen() || voiceOn() || current.abShow || current.abDone) return;
    const storyQ = mode === 'story' && !!current.story && current.story.typing, copying = mode === 'copy' || (mode === 'intro' && current.stage !== 'guess');
    if (!(guessing() || storyQ || copying) || $('answerArea').hidden || !typing()) return;
    const raw = $('answer').value, v = raw.trim();
    if (abLined() ? !($('abLines').classList.contains('full') && current.abBad !== raw) : !guessing()) return;   // (no lines: a guess only; a copy waits for its word)
    if (current.autoRaw !== raw) { current.autoRaw = raw; current.autoRawAt = Date.now(); return; }   // (the time the box last changed)
    if (!v || current.noLineVal === raw || Date.now() - current.autoRawAt < 2500 || performance.now() - cardAt < SLIDE_READY) return;
    current.noLineVal = raw;
    enterAction();
  }, 300);
  setInterval(function () { if (!document.hidden) goSync(); }, 300);
  setInterval(function () { if (!document.hidden && document.querySelector('#card > .ab-ghost')) abGhostsClear(); }, 100);   // the hint can come and go with the card (it writes only what changed)
  function goLabel(text) {
    goEn = text;
    document.body.classList.remove('kw-blank');   // a card with its own button: not the empty card any more
    if ($('answerArea').hidden) $('goRow').classList.remove('ab-auto');   // no box on this card: its button shows (the lines' auto-check hid it on a typed card before)
    text = T(text);
    $('keyEnter').lastChild.textContent = ' ' + text;
    goSync();   // (it writes the tablet's button too: none where it would read Continue)
  }
  // The answer is shown and only the key is waited for: after five seconds it breathes.
  (function () {
    let since = 0, was = null;
    setInterval(function () {
      const b = GKGO;
      if (!b || document.hidden) return;
      const waiting = mode === 'feedback' && !anyDialogOpen();
      if (!waiting || current !== was || !since) { since = waiting ? Date.now() : 0; was = current; b.classList.remove('kb-breathe'); return; }
      if (Date.now() - since >= 5000) b.classList.add('kb-breathe');
    }, 400);
  })();
  TOUCHGO.addEventListener('click', function () {
    if (anyDialogOpen() || voiceOn()) return;
    if (mode === 'group') { next(); return; }   // under a group card this button reads Skip: it skips (Go! is on the card)
    enterAction();   // the Swipe card: it reads Start swiping (Not now, on the card, skips)
  });
  // The wide Continue button under the box (phone): it acts the moment it is touched, like a key, and keeps the caret in the box.
  GKGO.addEventListener('pointerdown', function (e) {
    e.preventDefault(); e.stopPropagation();
    const b = GKGO;
    b.classList.add('down');
    setTimeout(function () { b.classList.remove('down'); }, 140);
    if (!anyDialogOpen()) kbKey('go');
  });
  ['touchstart', 'touchend', 'click'].forEach(function (t) { GKGO.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  // The bulb: the hint (a tap the moment the box came is a stray one from the card before)
  $('gkHint').addEventListener('pointerdown', function (e) {
    e.preventDefault(); e.stopPropagation();
    const b = $('gkHint');
    if (anyDialogOpen() || !hintOn() || b.classList.contains('used') || Date.now() - bulb.since < 700 || current.abShow) return;
    b.classList.add('down');
    setTimeout(function () { b.classList.remove('down'); }, 140);
    bulb.lit = true;
    hintKey();
  });
  ['touchstart', 'touchend', 'click'].forEach(function (t) { $('gkHint').addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  // I don't know (a new word's guess): whatever was typed goes, and the word is shown as one not known (as Enter on an empty box)
  $('gkIdk').addEventListener('pointerdown', function (e) {
    e.preventDefault(); e.stopPropagation();
    const b = $('gkIdk');
    b.classList.add('down');
    setTimeout(function () { b.classList.remove('down'); }, 140);
    if (anyDialogOpen() || !freeTyping() || current.abShow) return;
    abShowAnswer();
  });
  // I don't know (a new word's guess, a grammar card): the box fills with the answer (its lines, letter by letter, in gold),
  // not written above; a moment later the card goes on as not known (as Enter on an empty box: a new word's meaning and
  // the box for its German word; a grammar card's answer shown, booked as a skip)
  function abShowAnswer() {
    const cur = current, m = mode, input = $('answer'), t = abLined() ? abTarget() : null;
    const done = function () {
      if (current !== cur || mode !== m || (m === 'intro' && cur.stage !== 'guess') || !typing()) return;
      cur.abShow = false;
      $('abLines').classList.remove('shown');
      input.value = '';
      paintMarks();
      kbKey('go');
    };
    if (!t) { done(); return; }
    const a = Array.from(t), np = Array.from(prefix).length, ns = Array.from(suffix).length, rest = a.slice(np, a.length - ns);
    cur.abShow = true;   // the keys and Enter rest while it shows
    cur.abAutoVal = rest.join('');   // (no auto-check of the filled lines)
    $('abLines').classList.add('shown');
    input.value = '';
    let i = 0;
    const step = function () {
      if (current !== cur || !cur.abShow) return;
      while (i < rest.length && rest[i] === ' ') i++;
      i++;
      input.value = rest.slice(0, i).join('');
      cur.abAutoVal = input.value;
      ab.fill = 'var(--gold)';   // each letter jumps onto its line in gold (abPopIn)
      try { paintMarks(); } finally { ab.fill = null; }
      if (i < rest.length) setTimeout(step, 70);
      else setTimeout(done, 1500);   // read it
    };
    step();
  }
  ['touchstart', 'touchend', 'click'].forEach(function (t) { $('gkIdk').addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  // (the owner) I know it (a new word's intro card, Stranger Express): no practice of it now, the next card; its foreign word
  // comes a couple of cards later, written once: right, a friend (ladder.js knowIt)
  $('gkKnow').textContent = T('I know it');
  $('gkKnow').addEventListener('pointerdown', function (e) {
    e.preventDefault(); e.stopPropagation();
    const cur = current;
    if (anyDialogOpen() || mode !== 'intro' || !cur || !cur.meet || cur.knew || (cur.stage !== 'meaning' && cur.stage !== 'reveal')) return;
    cur.knew = true;
    L.knowIt(data.lad, cur.word.id);
    save();
    chime();
    const label = $('label');
    label.textContent = T('New word · ');
    label.appendChild(el('span', 'knew', T('✓ You know it')));
    $('answerArea').hidden = true;
    goSync();
    setTimeout(function () { if (current === cur) next(); }, 650);
  });
  ['touchstart', 'touchend', 'click'].forEach(function (t) { $('gkKnow').addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });

  // ------------------------------------------------------------- the phone
  // One fixed screen that never scrolls, and a keyboard of the game's own in
  // place of the phone's, which would push the page up. The text box stays a
  // real one (caret, hint in front, a hardware keyboard still works); it only
  // never calls the system keyboard.
  const PHONE = /[?&]phone=1/.test(location.search) || (COARSE && Math.min(window.innerWidth, (window.screen && screen.width) || 9999) <= 700);
  let kbShift = false;
  // Where the game's own keyboard left the caret. A phone may report the caret at the start for a moment
  // (when the box gets its focus back after a key): as long as the text is what the keyboard left, its own count holds.
  let kbCaret = -1, kbText = null;
  function kbNote(box) { kbCaret = box.selectionStart === null ? box.value.length : box.selectionStart; kbText = box.value; }
  function caretOf(box) {
    if (kbText !== null && box.value === kbText && kbCaret >= 0 && kbCaret <= box.value.length) return kbCaret;
    return box.selectionStart === null ? box.value.length : box.selectionStart;
  }
  ['pointerdown', 'touchstart', 'mousedown'].forEach(function (t) { document.getElementById('answer').addEventListener(t, function () { kbText = null; kbMovedOn = current; }, { passive: true }); });
  // Where the game's keys type: at the end of the answer, unless the player put the caret elsewhere on this card (a tap in the box).
  // The phone's own count of the caret can lag behind fast typing; trusting it let a wrong letter slip past the check.
  let kbMovedOn = null;
  function kbSpan(box) {
    const n = box.value.length;
    if (kbMovedOn !== current || !current) return { s: n, e: n };
    const known = kbText !== null && box.value === kbText;
    const s = caretOf(box), e = known ? s : box.selectionEnd === null ? s : box.selectionEnd;
    return { s: s, e: e };
  }   // a tap in the box moves the caret: the phone's word counts again
  function kbBox() { return typing() && !$('answerArea').hidden && !anyDialogOpen() && !voiceOn() && !(current && current.abShow) ? $('answer') : null; }   // (not while I don't know fills the box)
  function kbCaps(on) { kbShift = !!on; $('gkb').classList.toggle('caps', kbShift); $('gkb').querySelectorAll('button[data-k="shift"]').forEach(function (k) { k.classList.toggle('on', kbShift); k.classList.toggle('kb-next', !!kbGray.cap && !kbShift); }); if (kbGray.cap) kbGray(); }   // (a capital led to: Shift lit until it is on, then its letter)
  function kbInsert(text) {
    const box = kbBox();
    if (!box) return false;
    if (abHoles()) { abFill(text); return true; }   // lines still to fill after a miss: the letter goes onto the first empty one
    const sp = kbSpan(box), s = sp.s, e = sp.e;   // (the end of the answer, unless the caret was put elsewhere)
    box.value = box.value.slice(0, s) + text + box.value.slice(e);
    box.setSelectionRange(s + text.length, s + text.length);
    kbNote(box);
    box.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }
  function kbBack() {
    const box = kbBox();
    if (!box) return;
    if (abHoles()) { abUnfill(); return; }
    const s = box.selectionStart === null ? box.value.length : box.selectionStart, e = box.selectionEnd === null ? s : box.selectionEnd;
    if (s === e && s === 0) return;
    const from = s === e ? s - 1 : s;
    box.value = box.value.slice(0, from) + box.value.slice(e);
    box.setSelectionRange(from, from);
    kbNote(box);
    box.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
  }
  function kbKey(k) {
    if (anyDialogOpen()) return;
    if (k !== 'hear' && k !== 'shift' && kbBox()) tapTyped();
    abPopDone();   // a key: the letters still jumping in land at once
    if (current && current.abShow && k !== 'hear') return;   // I don't know is filling the box: nothing else meanwhile
    bulbKey();   // a key, any key: the bulb waits 7 s more
    if (k === 'go') { if (!voiceOn()) { if (mode === 'group') next(); else enterAction(); } kbCaps(false); return; }   // under a group card the wide button reads Skip: it skips (Go! is on the card); the Swipe card's starts the swipes
    if (k === 'hint') { if (mode === 'preview') foldPreview(); else if (mode === 'history') historyForward(); else hintKey(); return; }
    if (k === 'back') { historyBack(); return; }
    if (k === 'hear') { $('touchHear').click(); return; }
    if (k === 'shift') { kbCaps(!kbShift); return; }
    if (k === 'del') { backspaced(); kbBack(); return; }
    if (ARTKEYS.indexOf(k) >= 0) {
      // the article starts the answer, and the noun after it starts with a capital
      const box = kbBox();
      if (!box || !current || !(mode === 'intro' || mode === 'copy' || current.dir === 'e2d')) return;
      if (prefix || abHoles()) return;   // the hint already holds the article (or a miss kept it)
      if (abStrict() && !answerTargets(true).some(function (t) { return lo(t).indexOf(lo(k + ' ' + box.value.replace(ART_LEAD, ''))) === 0; })) { abNo(k); return; }   // the wrong article: not put in (abStrict)
      box.value = box.value.replace(ART_LEAD, '');
      box.setSelectionRange(0, 0);
      kbInsert(k + ' ');
      box.setSelectionRange(box.value.length, box.value.length);
      kbText = box.value; kbCaret = box.value.length;   // the caret stands after the whole answer at once (not after the article for a moment)
      if (FL === 'de' && !abCopyFL()) kbCaps(true);   // (a word copied: Shift is led to, not put on)
      paintMarks();
      return;
    }
    if (k === ' ' && abLined()) return;   // the lines put their spaces in themselves (abSpace)
    if (k === ' ') {
      // a space where one already stands (or at the very start) does nothing, and the capital that waits stays
      const b = kbBox(), s = b ? (b.selectionStart === null ? b.value.length : b.selectionStart) : 0;
      if (b && b.selectionEnd === s && (s === 0 ? !prefix || / $/.test(prefix) : b.value.charAt(s - 1) === ' ')) return;   // after a hint ("to look") a first space is fine
    }
    // Only the answer's letters lit: a right letter is typed and its key breathes green; a wrong one is not typed, it breathes red.
    // The same where the box checks each letter as it comes (abStrict): a wrong one is never typed, its key flashes red with the "nope"
    const right = kbJudge(kbShift && k.length === 1 ? k.toUpperCase() : k);   // (as typed: a copied word's capital needs Shift)
    if (right === false) { abNo(k); return; }   // a wrong letter: the red breath and the same soft "nope" as a red shake in the games
    if (right && (kbFade.on || (mode === 'copy' || mode === 'intro' || (current && current.practice)) && abStrict())) kbBreath(k, true);   // (the owner) the practice typing too: a copy, a new word typed out
    const up = kbShift;   // typing the last letter of der/die/das turns the capital on: that one stays
    if (typeof right === 'string') { if (kbInsert(right) && up) kbCaps(false); }   // a right letter is typed as the answer writes it: capital or not, whatever the shift says
    else if (kbInsert(up ? k.toUpperCase() : k) && up) kbCaps(false);
  }
  // While only the answer's letters are lit: is this letter the next one of the answer (judged as the coloured letters judge it)?
  // null where it cannot be told (another key, the caret not at the end, no answer known): the key just types.
  function kbJudge(k) {
    if (!(kbFade.on || abStrict()) || k.length !== 1 || !/\p{L}/u.test(k)) return null;
    const box = kbBox();
    if (!box || !answerTargets(true).length) return null;
    const sp = kbSpan(box), s = sp.s, e = sp.e;
    if (e !== box.value.length) return null;
    const typed = Array.from(lo(prefix + box.value.slice(0, s))), c = lo(k), PAIR = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' };
    const pairs = germanTyping(), lined = abLined();
    let as = null;   // the letter as the answer writes it (capital or not)
    const ok = answerTargets(true).some(function (t) {
      const low = Array.from(lo(t));
      const had = lined && (low[typed.length] === ' ' || (low[typed.length] === '-' && c !== '-')) ? typed.concat(low[typed.length]) : typed, n = had.length;   // on the lines the gap after a word (a dash) comes by itself: the next word's first letter is next
      const same = function (m) { for (let i = 0; i < m; i++) if (had[i] !== low[i]) return false; return true; };
      if (same(n)) {
        if (low[n] === c) {
          const ch = Array.from(t)[n];
          if (ch && ch !== ch.toLowerCase() && k === k.toLowerCase() && abCopyFL()) return false;   // a copied word's capital: typed with Shift (the small letter is a wrong key)
          if (ch && ch.toLowerCase() === k.toLowerCase()) as = ch;
          return true;
        }   // only the capital may differ (never another letter: Hebrew finals, marks)   // the next letter of the answer
        if (MARK_BASE && MARK_BASE[low[n]] === c && !abCopyFL()) return true;   // the plain letter for one with its mark (the mark is optional; a word copied: written as it is)
        const p = pairs && PAIR[low[n]];
        if (!!p && p[0] === c) { const ch = Array.from(t)[n]; as = ch && ch !== lo(ch) ? c.toUpperCase() : c; return true; }   // u where the answer has ü: the first of the pair (ue becomes ü)
        return false;
      }
      const p = pairs && n > 0 && PAIR[low[n - 1]];
      return !!p && same(n - 1) && had[n - 1] === p[0] && p[1] === c;   // … and the second
    });
    if (!ok && dupNext(c)) return null;   // the hint typed again: it is taken out (dupSwallow)
    return ok ? as || true : false;
  }
  // A short soft breath of a key: green for a right letter, red for a wrong one
  function kbBreath(k, ok) {
    const b = Array.from($('gkb').querySelectorAll('button')).filter(function (x) { return x.dataset.k === k && x.offsetParent !== null; })[0];
    if (!b) return;
    b.classList.remove(ok ? 'kb-bad' : 'kb-ok'); replay(b, ok ? 'kb-ok' : 'kb-bad');
    clearTimeout(b.breathT);
    b.breathT = setTimeout(function () { b.classList.remove('kb-ok', 'kb-bad'); }, 380);
  }
  // ---- where a touch lands
  // Every key answers far beyond its own outline: by two thirds of its width to the
  // sides and almost half its height up and down, so the areas of neighbours
  // overlap. The middle of a key (its core) is its own alone. Where areas
  // overlap, the key that continues the right answer wins; if none or several
  // do, the one whose middle is nearest.
  const KB_X = 1.15, KB_Y = 0.5, KB_CORE = 0.36, KB_CORE_X = 0.43;   // wide reach sideways, less up and down   // the core is only the inner quarter or so of a key
  // Hebrew course: the keys of the language the answer is typed in.
  // the keyboard takes the faint colours of the flag of the language being typed, and the space key its name
  const KB_TINT = { de: ['#3a3a3a', '#dd3333', '#ffce3a', 'Deutsch'], en: ['#c8303f', '#e9ecf3', '#3c4a9e', 'English'], he: ['#2f6fe0', '#eef2fb', '#2f6fe0', 'עברית'],
    es: ['#c8102e', '#ffc400', '#c8102e', 'Español'], el: ['#0d5eaf', '#ffffff', '#0d5eaf', 'Ελληνικά'], ru: ['#ffffff', '#0039a6', '#d52b1e', 'Русский'], pl: ['#ffffff', '#dc143c', '#ffffff', 'Polski'] };
  const KB_HUE = { de: '#f04a3a', he: '#45a8ff', es: '#f5ae1c', el: '#1fbfa6', ru: '#8b72ff', pl: '#ec4f8c', en: '#ff8a3d' };   // en: as the language learned (en, eh)
  // the foreign language's own keys (its top row: ä ö ü ß, der die das …) do nothing while the player's own language is typed
  function kbForeignKey(b) { const k = b.dataset.k || ''; return /[^\x00-\x7F]/.test(k) || /^[a-z]{2,4}$/i.test(k) && b.classList.contains('art'); }
  function kbForeignOff(b) { const kb = $('gkb'); return !!(kb && kb.classList.contains('kb-ml') && b && b.classList.contains('kb-for')); }
  // (the owner) the same card goes on in another language (a right guess, then its practice): the keys do not fold. The
  // game's own green wave runs over the old keys, laid over the new ones; each old key melts away as the green reaches it
  // (its green stays and fades, as in the fold) and the new key under it grows in, softly: no fold, no rise (index.html)
  function kbSweep(kb) {
    const old = kb.kbOld;
    kb.kbOld = null; kb.kbSweepWant = false;
    if (!old) return false;
    clearTimeout(kb.kbWaveT); kb.classList.remove('kb-wave', 'kb-rise');
    old.removeAttribute('id');
    old.setAttribute('aria-hidden', 'true');
    old.classList.remove('kb-sink', 'kb-sunk', 'kb-rise', 'kb-wave');
    old.classList.add('kb-old');
    const r = kb.getBoundingClientRect(), o = kb.kbOldR || r, top = r.bottom - o.height;   // (where the old keys stood: the keyboard's foot stays put)
    Object.assign(old.style, { left: r.left + 'px', top: top + 'px', width: o.width + 'px', height: o.height + 'px' });
    // (the owner) every old key pinned to the very place it stood (the copy's own layout drifted a few px: a jump), so the
    // green changes each key where it is: the same key, new letter, not a key that moves
    const kr = kb.kbOldK || [];
    old.querySelectorAll('.r, .sp-sheen').forEach(function (x) { x.style.position = 'static'; x.style.transform = 'none'; });   // (the keys placed against the keyboard itself, not their rows)
    old.querySelectorAll('button').forEach(function (b, i) {
      const q = kr[i];
      if (!q) { b.style.display = 'none'; return; }
      Object.assign(b.style, { position: 'absolute', margin: '0', left: (q.left - r.left) + 'px', top: (q.top - top - (o.bottom - r.bottom)) + 'px', width: q.width + 'px', height: q.height + 'px', flex: 'none' });
    });
    old.style.setProperty('--kbel', '0s');
    old.querySelectorAll('.kb-pic, .kb-wash').forEach(function (n) { n.remove(); });
    old.querySelectorAll('button.down, button.kb-fade, button.kw-tap-key').forEach(function (b) { b.classList.remove('down', 'kb-fade', 'kw-tap-key'); });   // (the key just pressed: no bubble left over it)
    document.body.appendChild(old);
    // the new keys: unseen under the old ones this frame; next frame (laid out, measured) each grows in as the green reaches its place
    clearTimeout(kb.kbNinT); kb.classList.remove('kb-nin'); kb.classList.add('kb-nin0');
    kb.style.setProperty('--kbel', '0s');
    kbWhoosh();
    requestAnimationFrame(function () {
      kbFoldVars(kb);
      kb.classList.remove('kb-nin0'); kb.classList.add('kb-nin');
      kb.kbNinT = setTimeout(function () { kb.classList.remove('kb-nin'); }, 1300);
    });
    setTimeout(function () { old.remove(); }, 1400);
    return true;
  }
  function kbTint(lang) {
    const kb = $('gkb'), t = KB_TINT[lang];
    if (!kb) return;
    kb.classList.toggle('tint', !!t);
    // every key in the foreign language's own tone (the mocks' KeyColors, subtle); the player's own language: only ⇧ ⌫ 🔊
    const own = lang !== FLC, hue = KB_HUE[lang] || '';
    const was = kb.kbLang; kb.kbLang = lang;
    const swept = was !== undefined && was !== lang && kb.kbSweepWant && kb.kbOld && current === kb.kbFoldCur && Date.now() - kb.kbFoldAt < 6000 && kbSweep(kb);   // (the owner) a right guess, then its practice on the same card: no fold, the green brings the new keys
    if (!swept && was !== undefined && was !== lang) {   // a change of language: it rolls across the keys as a wave (from the side the new language is read from)
      const rt = lang === 'he', w = kb.getBoundingClientRect(), wd = w.width || 1;
      kb.classList.toggle('kb-rtl', rt);
      kb.querySelectorAll('button').forEach(function (b) { const r = b.getBoundingClientRect(), x = Math.max(0, Math.min(1, (r.left + r.width / 2 - w.left) / wd)); b.style.setProperty('--kx', (rt ? 1 - x : x).toFixed(3)); });
      kb.classList.add('kb-wave'); clearTimeout(kb.kbWaveT); kb.kbWaveT = setTimeout(function () { kb.classList.remove('kb-wave'); }, 1100);
    }
    kb.classList.toggle('kb-fl', !own && !!hue);
    kb.classList.toggle('kb-ml', own);
    kb.querySelectorAll('.r.fl button').forEach(function (b) { b.classList.toggle('kb-for', kbForeignKey(b)); });   // (its own keys: dim and still while the own language is typed)
    if (hue && !own) kb.style.setProperty('--kh', hue);
    if (!t) return;
    // the new colours go into the hidden set of blobs, which then fades in over the shown one (opacity only)
    const sig = t.slice(0, 3).join();
    if (kb.kbTintSig !== sig) {
      const first = kb.kbTintSig === undefined;
      kb.kbTintSig = sig;
      [kb.querySelector('.kb-wash')].concat(Array.from(kb.querySelectorAll('.sp-sheen'))).forEach(function (box) {
        if (!box) return;
        const sets = box.querySelectorAll(':scope > .kb-set'), on = first ? sets[0] : box.querySelector(':scope > .kb-set:not(.on)') || sets[0];
        for (let i = 0; i < 3; i++) on.style.setProperty('--kc' + i, t[i]);
        sets.forEach(function (s) { s.classList.toggle('on', s === on); s.classList.toggle('kb-in', !first && s === on); s.classList.toggle('kb-out', !first && s !== on); });   // (the new colours sweep in as a wave, the old fade behind it)
      });
    }
    kb.querySelectorAll('.sp-name').forEach(function (n) { if (n.textContent !== t[3]) n.textContent = t[3]; });
  }
  function kbLayout(hebrew) {
    const kb = $('gkb');
    if (!kb) return;
    kb.classList.toggle('he', !!hebrew);
    if (hebrew && kbShift) kbCaps(false);
  }
  function kbZones() {
    return Array.from($('gkb').querySelectorAll('button')).filter(function (b) { return b.offsetParent !== null; }).map(function (b) {
      const r = b.getBoundingClientRect(), mx = Math.min(r.width * KB_X, 58), my = r.height * KB_Y;
      return { b: b, k: b.dataset.k, r: r, cx: r.left + r.width / 2, cy: r.top + r.height / 2,
        out: { l: r.left - mx, r: r.right + mx, t: r.top - my, b: r.bottom + my },
        core: { l: r.left + r.width * KB_CORE_X, r: r.right - r.width * KB_CORE_X, t: r.top + r.height * KB_CORE, b: r.bottom - r.height * KB_CORE } };
    });
  }
  // What the right answer has next, given what stands in the box: letters, a space, or an article key.
  function kbWanted() {
    const box = kbBox(), want = {};
    if (!box) return want;
    const sp = kbSpan(box), s = sp.s, e = sp.e;
    if (e !== box.value.length) return want;
    const plainEs = function (x) { return MARK_BASE ? Array.from(x).map(function (c) { return MARK_BASE[c] || c; }).join('') : x; };
    const had0 = lo(prefix + box.value.slice(0, s));   // text that is selected (a wrong try) is typed over
    answerTargets(true).forEach(function (t) {
      const low = lo(t);
      // Spanish: what was typed without its marks still counts as the beginning of the word
      const had = MARK_BASE && low.indexOf(had0) !== 0 && plainEs(low).indexOf(plainEs(had0)) === 0 ? low.slice(0, had0.length) : had0;
      // u typed where the answer has ü: the e that completes it
      const lastAt = had.length - 1, um = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' }[low.charAt(lastAt)];
      if (um && had.charAt(lastAt) === um[0] && low.indexOf(had.slice(0, lastAt)) === 0 && box.lang === 'de') want[um[1]] = true;
      if (low.indexOf(had) !== 0 || low.length <= had.length) return;
      const at = abLined() && (low.charAt(had.length) === ' ' || low.charAt(had.length) === '-') ? had.length + 1 : had.length;   // on the lines a gap (a dash) comes by itself: the next word's first letter is wanted
      want[HEKB && box.lang === 'he' ? t.charAt(at).toLowerCase() : low.charAt(at)] = true;   // Hebrew: the key as the answer writes it, final letter or not
      if (MARK_BASE) { const plain = MARK_BASE[low.charAt(at)]; if (plain) want[plain] = true; }   // the mark is optional: the plain letter is wanted as much
      if (!had && ART_SP.test(low)) want[low.match(ART_SP)[1]] = true;
    });
    return want;
  }
  // While only the word's letters are lit (kbFade), a letter, space or article key types only when it is the right next one
  function kbNotNext(b) {
    if (!kbFade.on || !(b.classList.contains('ch') || b.classList.contains('sp') || b.classList.contains('art'))) return false;
    const box = kbBox();
    if (!box || kbSpan(box).s !== box.value.length) return false;   // a caret inside the word (put there): as before
    const want = kbWanted(), k = b.dataset.k || '';
    return !(want[k] || want[lo(k)]);
  }
  function kbNo(b) {
    replay(b, 'kb-no');
    setTimeout(function () { b.classList.remove('kb-no'); }, 380);
    shake($('answer'));
  }
  window.kwKeyNo = function (k) { const b = Array.from($('gkb').querySelectorAll('button')).find(function (x) { return x.dataset.k === k && x.offsetParent !== null; }); return b ? b.classList.contains('kb-fade') || kbNotNext(b) : null; };   // for tests
  function kbPick(x, y) {
    if (!(x > 0 || y > 0)) return null;
    const inside = function (q) { return x >= q.l && x <= q.r && y >= q.t && y <= q.b; };
    const enRow = $('gkb').classList.contains('en-typing');   // the language's own keys are gone while English is typed
    const shown = function (z) { return !(enRow && z.b.closest('.r.fl') && z.k !== '-' && z.k !== "'"); };
    if (kbFade.on) {
      // Only the answer's letters lit: a faded key is never pressed. A touch on a lit key (or a function key) is that key;
      // anywhere else, the nearest lit key if it is within half a key of the finger, or nothing at all (false).
      const lit = kbZones().filter(function (z) { return shown(z) && !z.b.classList.contains('kb-fade'); });
      const face = lit.filter(function (z) { return x >= z.r.left && x <= z.r.right && y >= z.r.top && y <= z.r.bottom; })[0];
      if (face) return face.b;
      const near = lit.filter(function (z) { const hx = z.r.width / 2, hy = z.r.height / 2; return x >= z.r.left - hx && x <= z.r.right + hx && y >= z.r.top - hy && y <= z.r.bottom + hy; });
      if (!near.length) return false;
      const gap = function (z) { const dx = Math.max(z.r.left - x, 0, x - z.r.right) / z.r.width, dy = Math.max(z.r.top - y, 0, y - z.r.bottom) / z.r.height; return dx * dx + dy * dy; };
      return near.reduce(function (best, z) { return gap(z) < gap(best) ? z : best; }).b;
    }
    const cands = kbZones().filter(function (z) { return inside(z.out) && shown(z); });
    if (!cands.length) return null;
    // Check, delete, shift and the speaker are never taken over on their own face.
    const on = cands.filter(function (z) { return x >= z.r.left && x <= z.r.right && y >= z.r.top && y <= z.r.bottom; })[0];
    if (on && !(on.k.length === 1 || ARTKEYS.indexOf(on.k) >= 0)) return on.b;
    const own = cands.filter(function (z) { return inside(z.core); })[0];
    const want = kbWanted(), fit = cands.filter(function (z) { return want[z.k]; });
    // The middle of a key is its own against its neighbours to the left and
    // right. A wanted letter in the row above or below reaches further: past
    // the middle of the key under (or over) it.
    if (own && (want[own.k] || !fit.length || fit.every(function (z) { return Math.abs(z.cy - own.cy) < own.r.height / 2; }))) return own.b;
    let pool = fit.length ? fit : cands;
    if (!fit.length) { const bad = wrongHere(), clear = cands.filter(function (z) { return !bad[HEKB ? lo(z.k) : z.k]; }); if (clear.length) pool = clear; }   // a greyed key only on its own middle
    const far = function (z) { const dx = (x - z.cx) / z.r.width, dy = (y - z.cy) / z.r.height; return dx * dx + dy * dy; };
    return pool.reduce(function (best, z) { return far(z) < far(best) ? z : best; }).b;
  }
  // ?kbzones=1 draws the areas over the keyboard: each key's whole area, and its core.
  function kbDraw() {
    document.querySelectorAll('.kb-zones').forEach(function (n) { n.remove(); });
    const lay = el('div', 'kb-zones');
    kbZones().forEach(function (z, i) {
      const hue = (i * 47) % 360, a = el('i', 'z'), c = el('i', 'c');
      a.style.cssText = 'left:' + z.out.l + 'px;top:' + z.out.t + 'px;width:' + (z.out.r - z.out.l) + 'px;height:' + (z.out.b - z.out.t) + 'px;background:hsl(' + hue + ' 85% 50% / .10);border-color:hsl(' + hue + ' 85% 38%)';
      c.style.cssText = 'left:' + z.core.l + 'px;top:' + z.core.t + 'px;width:' + (z.core.r - z.core.l) + 'px;height:' + (z.core.b - z.core.t) + 'px;border-color:hsl(' + hue + ' 80% 30%)';
      lay.appendChild(a);
      lay.appendChild(c);
    });
    document.body.appendChild(lay);
  }
  // (the owner) a new game's first typing, made easy: as soon as the keys are up, a big arrow floats down onto the key of the
  // answer's first letter, saying in which language to type ("Type it in English"); the first time the other language is
  // typed (its practice), again ("Now type it in German"). Gone at the first key of that language; after the two, never
  // again in that game (data.typed; data.tapL: the languages typed so far).
  const TAP_NAME = { en: 'English', de: 'German', he: 'Hebrew', es: 'Spanish', pl: 'Polish', ru: 'Russian', el: 'Greek' };
  let tapEl = null;
  function tapLang() { const kb = $('gkb'); return (kb && kb.kbLang) || ''; }
  function tapTyped() {
    tapOff();
    if (data.typed) return;
    const l = tapLang() || '?';
    if (!data.tapL) data.tapL = {};
    if (data.tapL[l]) return;
    data.tapL[l] = 1;
    if (Object.keys(data.tapL).length >= 2) data.typed = true;
    save();
  }
  function tapOff() { if (tapEl) { tapEl.remove(); tapEl = null; } document.querySelectorAll('.kw-tap-key').forEach(function (x) { x.classList.remove('kw-tap-key'); }); }
  function tapKey() {   // the visible key of the next letter, when the keys can be seen and typed on
    const kb = $('gkb'), box = kbBox();
    if (!box || box.value || !kb || !kb.offsetHeight || kb.classList.contains('kb-sink') || kb.classList.contains('kb-sunk') || kb.classList.contains('kb-rise') || kb.classList.contains('kb-nin') || kb.classList.contains('sy-away') || kbCovered(kb)) return null;
    if (document.body.classList.contains('kwg-on') || document.querySelector('.kr-pop, .kr-ov, .kw-intro-full')) return null;
    const want = Object.keys(kbWanted());
    for (let i = 0; i < want.length; i++) {
      const b = Array.from(kb.querySelectorAll('button')).filter(function (x) { return (x.dataset.k === want[i] || x.dataset.k === want[i].toLowerCase()) && x.offsetParent !== null && !x.classList.contains('kb-fade'); })[0];
      if (b) return b;
    }
    return null;
  }
  function tapWatch() {
    if (data.typed) { tapOff(); return; }
    const l = tapLang(), had = data.tapL || {};
    const b = l && !had[l] ? tapKey() : null;
    if (!b) { tapOff(); return; }
    const name = TAP_NAME[l] ? T(TAP_NAME[l]) : '', text = !name ? '' : Object.keys(had).length ? T('Now type it in {l}', { l: name }) : T('Type it in {l}', { l: name });
    if (!tapEl || tapEl.kwText !== text) {
      tapOff();
      tapEl = el('div', 'kw-tap', '');
      tapEl.setAttribute('aria-hidden', 'true');
      tapEl.kwText = text;
      if (text) { const t = el('span', 'kw-tap-tx', text); t.dir = 'auto'; tapEl.appendChild(t); }
      tapEl.appendChild(el('span', 'kw-tap-ar', ''));
      document.body.appendChild(tapEl);
    }
    const r = b.getBoundingClientRect();
    tapEl.style.left = Math.round(r.left + r.width / 2) + 'px';
    tapEl.style.top = Math.round(r.top) + 'px';
    const tx = tapEl.querySelector('.kw-tap-tx');
    if (tx) {   // the words over the arrow, kept inside the screen
      tx.style.marginLeft = '0px';
      const tr = tx.getBoundingClientRect(), W = window.innerWidth || 390;
      const shift = tr.left < 10 ? 10 - tr.left : tr.right > W - 10 ? W - 10 - tr.right : 0;
      tx.style.marginLeft = Math.round(shift) + 'px';
    }
    if (tapEl.kwFor !== b) { tapEl.kwFor = b; b.classList.remove('kw-tap-key'); void b.offsetWidth; }
    document.querySelectorAll('.kw-tap-key').forEach(function (x) { if (x !== b) x.classList.remove('kw-tap-key'); });
    b.classList.add('kw-tap-key');
  }
  window.kwTap = function () { return tapEl ? tapEl.kwFor.dataset.k + (tapEl.kwText ? ' | ' + tapEl.kwText : '') : ''; };   // for tests
  function kbBuild() {
    const rows = [
      { keys: ES ? ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', 'el', 'la'] : PL ? Array.from('ąćęłńóśźż') : ['ä', 'ö', 'ü', 'ß', '-', "'", 'der', 'die', 'das'], cls: 'fl' },
      { keys: 'q w e r t y u i o p'.split(' ') },
      { keys: 'a s d f g h j k l'.split(' '), cls: 'in' },
      { keys: ['shift'].concat('z x c v b n m'.split(' '), ['del']) },
      { keys: ['hear', ' '] }   // Guess / Continue and Hint / I don't know are the wide buttons under the box
    ];
    const face = { shift: '⇧', del: '⌫', back: '←', hint: '💡', hear: '🔊', ' ': T('space'), go: T('Check') };
    const kb = $('gkb');
    if (HEKB) {
      // The Hebrew keys, in the places of the standard Israeli layout. They show when a
      // Hebrew answer is typed (kbLayout); the Latin rows when an English one is.
      rows[0].keys = ["'", '-'];   // English answers need no umlauts and no articles
      rows.slice(0, 4).forEach(function (row) { row.cls = (row.cls ? row.cls + ' ' : '') + 'lat'; });
      rows.splice(4, 0,
        { keys: ["'", '-', '"'], cls: 'heb top' },
        { keys: Array.from('קראטוןםפ'), cls: 'heb r1' },
        { keys: Array.from('שדגכעיחלךף'), cls: 'heb' },
        { keys: Array.from('זסבהנמצתץ').concat(['del']), cls: 'heb' });
    }
    if (EL || RU) {
      // Greek and Russian keys, in the places of their standard layouts. They show while the
      // course's own word is typed (kbLayout); the Latin rows while an English one is.
      rows[0].keys = ["'", '-'];
      rows.slice(0, 4).forEach(function (row) { row.cls = (row.cls ? row.cls + ' ' : '') + 'lat'; });
      rows.splice(4, 0, EL ? { keys: Array.from('άέήίόύώ'), cls: 'heb top' } : { keys: ['ё', 'ъ', '-'], cls: 'heb top' },
        { keys: Array.from(EL ? 'ςερτυθιοπ' : 'йцукенгшщзх'), cls: 'heb' },
        { keys: Array.from(EL ? 'ασδφγηξκλ' : 'фывапролджэ'), cls: 'heb' },
        { keys: ['shift'].concat(Array.from(EL ? 'ζχψωβνμ' : 'ячсмитьбю'), ['del']), cls: 'heb' });   // (their own Shift: a capital is typed with it, kbGray leads to it)
    }
    rows.forEach(function (row) {
      const r = el('div', 'r' + (row.cls ? ' ' + row.cls : ''));
      row.keys.forEach(function (k) {
        const b = el('button', k.length === 1 && k !== ' ' ? 'ch' : k === 'go' ? 'go' : k === ' ' ? 'sp' : ARTKEYS.indexOf(k) >= 0 ? 'art' : 'fn' + (k === 'hint' ? ' hint' : ''), face[k] || k);
        b.type = 'button';
        b.tabIndex = -1;
        b.dataset.k = k;
        if (k === 'shift' && !$('gkShift')) b.id = 'gkShift';   // (Greek, Russian: a second Shift on their own rows)
        if (k === 'hint') b.id = 'gkHint';
        r.appendChild(b);
      });
      kb.appendChild(r);
    });
    // the language being typed, as a whisper of its flag's colours: a faint wash behind the keys, a little more on the space key, which names it (kbTint)
    // (two sets of blobs each: a new language's colours fade in over the old ones, kbTint)
    const blobs = function (box) { for (let s = 0; s < 2; s++) { const set = el('span', 'kb-set' + (s ? '' : ' on')); for (let i = 0; i < 3; i++) set.appendChild(el('i', 'kb-blob b' + i)); box.appendChild(set); } };
    const wash = el('div', 'kb-wash');
    blobs(wash);
    kb.insertBefore(wash, kb.firstChild);
    kb.querySelectorAll('button.sp').forEach(function (b) {
      b.textContent = '';
      const sh = el('span', 'sp-sheen');
      blobs(sh);
      b.appendChild(sh);
      b.appendChild(el('span', 'sp-name', T('space')));
    });
    // A key acts the moment it is touched, and never takes the caret out of the box.
    let rpt = null, held = null;
    const lift = function () { if (held) held.classList.remove('down'); held = null; clearTimeout(rpt); clearInterval(rpt); rpt = null; };
    kb.addEventListener('pointerdown', function (e) {
      abPopDone();   // a touch on the keys: the letters still jumping in land at once
      const p = kbPick(e.clientX, e.clientY);
      const b = p === false ? null : p || (e.target.closest ? e.target.closest('button') : null);
      e.preventDefault();
      if (!b) return;
      if (b.classList.contains('kb-fade') || kbNotNext(b) || kbForeignOff(b)) { kbNo(b); return; }   // only the word's letters lit: only the right next key types (else a red shake)
      lift();
      held = b;
      b.classList.add('down');
      const k = b.dataset.k;
      if (k === 'hear') return;   // on lifting, below
      kbKey(k);
      if (k === 'del') rpt = setTimeout(function () { rpt = setInterval(kbBack, 70); }, 380);   // held: it keeps deleting
    });
    kb.addEventListener('pointerup', function () { if (held && held.dataset.k === 'hear') kbKey('hear'); });
    ['pointerdown', 'pointerup', 'pointercancel'].forEach(function (t) { kb.addEventListener(t, function () { setTimeout(kbGray, 0); }); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { kb.addEventListener(t, lift); });
    kb.addEventListener('click', function (e) { e.preventDefault(); });
    kb.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
  // The menu of the phone: what the line of keys at the bottom of the page offers on a computer.
  function openMenu() {
    const list = $('menuList');
    list.textContent = '';
    const add = function (text, fn, cls) {
      const b = el('button', cls || '', text);
      b.type = 'button';
      b.addEventListener('click', function () { $('menu').close(); fn(); });
      list.appendChild(b);
    };
    const esc = $('openSettings').textContent.trim();
    if (esc !== T('settings')) add(esc.charAt(0).toUpperCase() + esc.slice(1), escAction, 'main');
    if (!$('keyIgnore').hidden) add(T('I know this word'), function () { $('ignoreWord').click(); });
    const cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    add(T('Settings'), function () { openSettings(); });
    if (CO.open) add(T('Language: {l} · switch', { l: T(CO.name) }), function () { CO.open(); });
    // Start over asks once more, in the menu itself: the first tap only changes the line.
    (function () {
      const b = el('button', '', T('Start over'));
      b.type = 'button';
      b.addEventListener('click', function () {
        if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = T('Tap again to erase all progress'); b.style.color = 'var(--bad, #c92a2a)'; return; }
        $('menu').close();
        startOver();
      });
      list.appendChild(b);
    })();
    add(T('Close'), function () {});
    $('menu').showModal();
  }
  $('menuBtn').addEventListener('click', openMenu);
  if ($('mapBtn')) $('mapBtn').addEventListener('click', function (e) { e.stopPropagation(); openMap(); });
  if ($('openMap')) $('openMap').addEventListener('click', function (e) { e.stopPropagation(); openMap(); });
  $('menu').addEventListener('click', function (e) { if (e.target === $('menu')) $('menu').close(); });
  if (PHONE) {
    document.documentElement.classList.add('phone');
    document.body.classList.add('phone');
    $('answer').setAttribute('inputmode', 'none');   // the phone's own keyboard stays away
    $('gkb').setAttribute('aria-hidden', 'false');
    kbBuild();
    setInterval(tapWatch, 250);
    if (/[?&]kbzones=1/.test(location.search)) { setTimeout(kbDraw, 1500); window.addEventListener('resize', kbDraw); }
    window.kwWant = function () { return Object.keys(kbWanted()).join(','); };   // for tests
    window.kwPick = function (x, y) { const b = kbPick(x, y); return b ? b.dataset.k : ''; };   // for tests
    // The arrows are swipes over the card: right for the card before, left
    // forward again, up for the hint (or to fold a group back), down for the group.
    $('hintOffer').firstChild.textContent = T('Swipe up for a hint');
    // Nothing may stay shifted: not the page, not the card area (a card
    // sliding in could get it scrolled sideways), not a card left mid-way
    // when the app was put aside and brought back.
    const straighten = function (hard) {
      if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
      [document.documentElement, document.body, document.querySelector('main'), $('card'), $('pastBox')].forEach(function (n) { if (n && (n.scrollLeft || (n !== $('card') && n.scrollTop))) { n.scrollLeft = 0; if (n !== $('card')) n.scrollTop = 0; } });
      if (!hard) return;
      sw = null;
      document.querySelectorAll('.card-ghost').forEach(function (g) { g.remove(); });
      [$('card')].concat(Array.from($('pastBox').children)).forEach(function (n) {
        n.style.transform = '';
        if (n.getAnimations) n.getAnimations().forEach(function (an) { if (!an.id || an.id === 'slide') { try { an.finish(); } catch (e) { an.cancel(); } } });
      });
    };
    window.addEventListener('scroll', function () { straighten(false); }, { passive: true });
    document.querySelector('main').addEventListener('scroll', function () { straighten(false); }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { straighten(true); setTimeout(function () { straighten(true); }, 300); } });
    ['pageshow', 'resize', 'orientationchange', 'focus'].forEach(function (t) { window.addEventListener(t, function () { straighten(t !== 'resize' && t !== 'focus'); }); });
    // The page must never be zoomed or panned: two thumbs on the keys at once are a pinch for the phone, and a
    // zoomed page shows the whole game shifted to the side. A pinch is refused; a zoom that happened anyway is undone.
    const meta = document.querySelector('meta[name="viewport"]'), metaWas = meta ? meta.getAttribute('content') : '';
    const unzoom = function () {
      const vv = window.visualViewport;
      if (!vv || !meta || !(Math.abs(vv.scale - 1) > 0.01 || vv.offsetLeft > 1 || vv.pageLeft > 1)) return;
      window.scrollTo(0, 0);
      if (document.scrollingElement) document.scrollingElement.scrollLeft = 0;
      meta.setAttribute('content', 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
      setTimeout(function () { meta.setAttribute('content', metaWas + ', maximum-scale=1, user-scalable=no'); straighten(false); }, 60);
    };
    // ...but a page already zoomed (Safari may let a double tap through) must let the player pinch back out
    const zoomed = function () { const vv = window.visualViewport; return !!vv && vv.scale > 1.01; };
    const zoomMark = function () { document.documentElement.classList.toggle('kw-zoomed', zoomed()); };   // CSS lets the pinch through while zoomed
    if (window.visualViewport) window.visualViewport.addEventListener('resize', zoomMark);
    document.addEventListener('touchstart', zoomMark, { passive: true, capture: true });
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) { document.addEventListener(t, function (e) { if (!zoomed()) e.preventDefault(); }, { passive: false }); });
    document.addEventListener('touchmove', function (e) { if (e.touches.length > 1 && e.cancelable && !zoomed()) e.preventDefault(); }, { passive: false });    if (meta) meta.setAttribute('content', metaWas + ', maximum-scale=1, user-scalable=no');
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', function () { straighten(false); unzoom(); });
      window.visualViewport.addEventListener('scroll', unzoom);
    }
    // a zoom only comes with fingers on the screen: the 600 ms watch looks only in the few seconds after a touch (asking the
    // viewport for its offsets makes the page lay itself out, which an idle card need not pay every 600 ms)
    let touchedAt = Date.now();
    ['touchstart', 'touchend'].forEach(function (t) { document.addEventListener(t, function () { touchedAt = Date.now(); }, { passive: true, capture: true }); });
    if (window.visualViewport) ['resize', 'scroll'].forEach(function (t) { window.visualViewport.addEventListener(t, function () { touchedAt = Date.now(); }); });
    document.addEventListener('touchend', function () { setTimeout(unzoom, 50); }, { passive: true });
    setInterval(function () { if (!document.hidden && Date.now() - touchedAt < 4000) unzoom(); }, 600);
    // The box never asks the phone to bring it into view: a card still travelling in from the side would pull the whole page after it.
    (function () {
      const box = $('answer'), plain = box.focus.bind(box);
      box.focus = function () { try { plain({ preventScroll: true }); } catch (e) { plain(); } };
    })();
    let sw = null;
    const area = document.querySelector('main');
    const shown = function () { return $('pastBox').hidden ? $('card') : ($('pastBox').lastChild || $('card')); };
    const settle = function (node) {   // back to its place, softly
      if (!node) return;
      const from = node.style.transform;
      node.style.transform = '';
      if (from && node.animate) node.animate([{ transform: from }, { transform: 'translate3d(0, 0, 0)' }], { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    };
    area.addEventListener('touchstart', function (e) {
      const t = e.touches[0];
      if (sw) settle(sw.node);
      else { const n = shown(); if (n && n.style.transform) n.style.transform = ''; }   // nothing is left shifted from before
      if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
      const onTile = e.target && e.target.closest && e.target.closest('.vs-tile');   // a tile being dragged is not a swipe of the card
      sw = e.touches.length === 1 && !onTile ? { x: t.clientX, y: t.clientY, at: Date.now(), el: e.target, node: shown(), axis: '' } : null;
    }, { passive: true });
    // While the finger moves sideways, the card goes with it.
    area.addEventListener('touchmove', function (e) {
      if (!sw || anyDialogOpen()) return;
      const t = e.touches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y;
      if (!sw.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 10) sw.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (sw.axis === 'x') sw.node.style.transform = 'translate3d(' + dx + 'px, 0, 0)';
      // up and down the card stays in its place: only the hint or the group unfolds
    }, { passive: true });
    area.addEventListener('touchend', function (e) {
      const s = sw, t = e.changedTouches[0];
      sw = null;
      if (!s || !t) return;
      const dx = t.clientX - s.x, dy = t.clientY - s.y, was = mode, at = pastAt, wide = s.node.offsetWidth || 320;
      if (anyDialogOpen()) { settle(s.node); return; }
      // sideways the next card comes in from the side the finger left
      // The two move as one strip: what is left of the way out for the old card is the way in for the next.
      const side = Math.abs(dx) > Math.abs(dy), travel = Math.max(60, wide + 14 - Math.abs(dx)), dirX = dx < 0 ? -1 : 1;
      swipeFrom = side ? -dirX * travel : 0;
      const hold = s.node.style.transform;
      let ghost = null;
      if (side && s.node.animate) {
        s.node.style.transform = '';
        const r = s.node.getBoundingClientRect();   // its place at rest; the way the finger took it is added below
        ghost = s.node.cloneNode(true);
        ghost.removeAttribute('id');
        ghost.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
        ghost.classList.add('card-ghost');
        ghost.setAttribute('aria-hidden', 'true');
        ghost.inert = true;
        ghost.style.cssText = 'position:fixed;margin:0;box-sizing:border-box;pointer-events:none;z-index:3;flex:none;will-change:transform;transform:translate3d(' + dx + 'px, 0, 0);' +
          'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;';
      }
      s.node.style.transform = '';
      const took = swipe(dx, dy, Date.now() - s.at, s.el);
      swipeFrom = 0;
      if (took === 'skip') return;   // the card's own slide took over from where the finger left it
      if (!took || (mode === was && pastAt === at && shown() === s.node)) { s.node.style.transform = hold; settle(s.node); return; }
      if (ghost) {
        area.appendChild(ghost);
        const out = ghost.animate([{ transform: 'translate3d(' + dx + 'px, 0, 0)' }, { transform: 'translate3d(' + (dx + dirX * travel) + 'px, 0, 0)' }], { duration: 300, easing: 'cubic-bezier(.25, .6, .3, 1)', fill: 'forwards' });
        out.onfinish = out.oncancel = function () { ghost.remove(); };
        setTimeout(function () { ghost.remove(); }, 420);
      }
    }, { passive: true });
    area.addEventListener('touchcancel', function () { if (sw) settle(sw.node); sw = null; }, { passive: true });
  }
  // A list that can still scroll under the finger keeps an up or down stroke for itself.
  function scrolls(from) {
    for (let n = from; n && n !== document.body && n.nodeType === 1; n = n.parentNode) {
      if (n.scrollHeight > n.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return true;
    }
    return false;
  }
  function swipe(dx, dy, ms, from) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (Math.max(ax, ay) < 36 || ms > 1500 || Math.min(ax, ay) > Math.max(ax, ay) * 0.75) return false;
    if (ay > ax) {
      if (scrolls(from)) return false;
      if (dy < 0) { if (mode === 'preview') foldPreview(); else hintKey(); }
      else if (mode === 'history') offerGo();
      else if (offer && mode !== 'preview') openPreview();
    }
    else if (dx > 0) historyBack();                      // to the right: the card before comes in from the left
    else if (mode === 'history') historyForward();      // to the left: forward again
    else { slideFromX = dx; const went = skipCard(); slideFromX = 0; return went ? 'skip' : false; }   // to the left on the live card: skip it
    return true;
  }
  window.kwSwipe = swipe;   // for tests
  if (PHONE) {
  }
  $('touchHear').addEventListener('click', function () {
    if (current && current.sent) { if (mode !== 'idle') sentenceReplay(); return; }
    if (mode === 'history') { const w = past[pastAt] && past[pastAt].word; if (w) sayNow(w); return; }   // the card being looked at
    if (current && mode !== 'idle' && germanVisible()) {
      if (sayWait) { clearInterval(sayWait); sayWait = null; }
      sayNow(current.word);   // asked for by hand: at once, over whatever is still sounding
    } else {
      // the German word is the answer here: nothing to hear before it is given
      const k = document.querySelector('#gkb button[data-k="hear"]');
      if (k) shake(k);
    }
  });

  document.addEventListener('keydown', function (e) {
    // F2 opens the class words, and closes them again.
    if (e.key === 'F2' && !has('classWords')) { e.preventDefault(); return; }   // no class words in this course
    if (e.key === 'F2') {
      e.preventDefault();
      if ($('words').open) $('words').close();
      else if (!anyDialogOpen()) { openWords('class'); $('classText').focus(); }
      return;
    }
    if (kfKey(e)) return;   // a board's tiles: Tab rings one, Enter tries it (before the Enter of the card)
    if (lettersKey(e)) return;   // a letter tiles card: a letter typed picks its tile
    // Left arrow: the hint. While text is being edited the key still moves the caret.
    if (mode === 'article' && !anyDialogOpen() && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const pick = (ES ? { '1': 'el', '2': 'la' } : EL ? { '1': 'ο', '2': 'η', '3': 'το' } : { '1': 'der', '2': 'die', '3': 'das' })[e.key];
      if (pick) { e.preventDefault(); if (!e.repeat) artPick(pick); return; }
      if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) next(); return; }
    }
    if ((mode === 'tpick' || mode === 'tdone') && !anyDialogOpen() && !e.ctrlKey && !e.metaKey && !e.altKey) {   // [rides] Time Traveller's choice: its buttons by number, Enter on
      if (mode === 'tpick' && /^[1-9]$/.test(e.key)) { e.preventDefault(); const b = $('timePick').querySelectorAll('button')[+e.key - 1]; if (b && !e.repeat) timeTap(+b.dataset.k); return; }
      if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) next(); return; }
    }
    if (mode === 'pic' && !anyDialogOpen() && /^[1-9]$/.test(e.key) && current && current.pic) {   // a picture's chips by number
      e.preventDefault();
      const ch = current.pic.chips[+e.key - 1];
      if (ch && !e.repeat) picTap(ch);
      return;
    }
    if (mode === 'sort' && !anyDialogOpen() && /^[1-9]$/.test(e.key) && current && current.sort && !current.sort.order) {
      e.preventDefault();
      const s = current.sort, pl = s.places[+e.key - 1];
      if (!s.pick) { const first = s.items.filter(function (x) { return !x.done; })[0]; if (first) sortPick(first); }   // nothing picked: the first form left
      if (pl && s.pick) sortPlace(s.pick, pl);
      return;
    }
    const editing = typing() && $('answer').value !== '';   // something is typed: the arrows move in the text, they do not change the card
    // Up arrow: in an unfolded group it folds the group back.
    if (e.key === 'ArrowUp' && !anyDialogOpen()) {
      if (mode === 'preview') { e.preventDefault(); if (!e.repeat) foldPreview(); return; }
    }
    // Tab while typing what is on screen (a copy, or a first meeting): the next part of the word goes in, as a tile would
    if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && !anyDialogOpen() && !voiceOn() && copyTabOn()) {
      e.preventDefault();
      if (!e.repeat) copyTab();
      return;
    }
    // Tab: the hint, where there is one (otherwise it replays the word, below).
    if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && !anyDialogOpen() && mode !== 'preview' && mode !== 'history' && current && !$('keyHint').hidden) {
      e.preventDefault();
      if (!e.repeat) hintKey();
      return;
    }
    // Left arrow: the card before. While text is being edited the key still moves the caret.
    if (e.key === 'ArrowLeft' && !anyDialogOpen() && !editing && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      if (historyBack()) { e.preventDefault(); return; }
    }
    // Right arrow: skip to the next card (with text in the box the key still moves the caret).
    if (e.key === 'ArrowRight' && mode !== 'history' && mode !== 'preview' && !anyDialogOpen() && !editing && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      if (skipCard()) { e.preventDefault(); return; }
    }
    if (mode === 'history') {
      if (e.key === 'Escape' || e.key === 'F2') { /* handled below */ }
      else {
        e.preventDefault();
        if (!e.repeat && e.key === 'ArrowDown') offerGo();
        else if (!e.repeat && (e.key === 'ArrowRight' || e.key === 'Enter')) { if (e.key === 'Enter') historyClose(); else historyForward(); }
        return;
      }
    }
    if (anyDialogOpen()) return;
    if (e.key === 'F4') { e.preventDefault(); toggleClassMode(); return; }
    if (e.key === 'F1') { e.preventDefault(); if (!e.repeat) toggleDebug(); return; }
    if (e.key === 'F8') { e.preventDefault(); if (!e.repeat) ignoreWord(); return; }
    // Esc: out of an unfolded group, then out of a group round, then the settings.
    if (e.key === 'Escape') { e.preventDefault(); escAction(); return; }
    if (e.key === 'ArrowDown' && offer && mode !== 'preview') { e.preventDefault(); if (!e.repeat) openPreview(); return; }
    if (mode === 'preview') { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') { e.preventDefault(); if (!e.repeat && e.key === 'Enter') startRound(); } return; }
    if (mode === 'note' && voiceOn() && e.key === 'Enter') { e.preventDefault(); if (!e.repeat) enterAction(); return; }   // a note card: Enter is its button
    // Voice mode: Space or Enter is the tap that starts the answer, Tab says the prompt again.
    if (voiceOn()) {
      if (e.key === 'Tab') { e.preventDefault(); if (vs.phase === 'ready' && vs.replay) chain([vs.replay]); }
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) voiceTap(); }
      return;
    }
    const input = $('answer');
    // Space replays the German word whenever it is on screen and would not
    // be part of an answer being typed; Tab always does.
    if (e.key === 'Tab' || (e.key === ' ' && (!typing() || input.value === ''))) {
      e.preventDefault();
      if (current && current.story) storyReplay();   // [story] the sentence again
      else if (current && current.sent) sentenceReplay();
      else if (current && germanVisible()) say(current.word);
      return;
    }
    if (e.key === 'Enter') {
      if (e.repeat) return;
      e.preventDefault();
      enterAction();
      return;
    }
    // Any other key goes to the answer box, wherever the focus was.
    if (typing() && document.activeElement !== input && !e.ctrlKey && !e.metaKey && !e.altKey) input.focus();
  });

  // The speaker of a listening card plays the word again.
  $('prompt').addEventListener('click', function () {
    if (mode === 'question' && current && current.sent) sentenceReplay();
    else if (mode === 'question' && current && current.listen) say(current.word);
    // a German word on the card: tapping it says it (any time it is shown: asked, answered, introduced)
    else if (current && current.word && !current.sent && !current.gram && (current.dir === 'd2e' || mode === 'intro') && !voiceOn()) say(current.word);
  });
  document.addEventListener('click', focusAnswer);
  window.addEventListener('focus', focusAnswer);

  $('umlauts').addEventListener('click', function (e) {
    const btn = e.target.closest('button[data-char]');
    if (!btn) return;
    const input = $('answer');
    const start = input.selectionStart, end = input.selectionEnd;
    input.value = input.value.slice(0, start) + btn.dataset.char + input.value.slice(end);
    input.focus();
    input.setSelectionRange(start + 1, start + 1);
    input.dispatchEvent(new Event('input', { bubbles: true }));   // colours, spaces and the rest follow as for a typed letter
  });

  // ------------------------------------------------------ automatic umlauts
  // Typing ae, oe or ue turns into ä, ö or ü 0.3 seconds later. Backspace
  // right after a change brings the two letters back and leaves them alone.
  // ss turns into ß only where the word on the card has one, because plenty
  // of words keep a real ss (Wasser, essen).
  const TO_UMLAUT = { ae: 'ä', oe: 'ö', ue: 'ü', ss: 'ß' };

  // Does the wanted word have its ß right where this ss was typed?
  function eszettFits(typedBefore) {
    if (!current || !current.word) return false;
    const w = current.word, typed = typedBefore + 'ß';
    const forms = [E.display(w), w.de].concat(w.deAlt || []);
    return forms.some(function (f) {
      if (f.indexOf('ß') === -1) return false;
      for (let n = Math.max(1, typed.length - 3); n <= Math.min(f.length, typed.length + 3); n++) {
        if (f[n - 1] === 'ß' && E.alignCost(f.slice(0, n), typed, 0) === 0) return true;
      }
      return false;
    });
  }
  let undone = {}, lastSwap = null, measure = null;

  // On a computer, a Greek or Russian answer can be typed with Latin keys: each key stands for a letter
  // (the legend sits under the box). ";" then a vowel puts the Greek stress mark on it.
  const LAT_KEYS = EL ? { a: 'α', b: 'β', g: 'γ', d: 'δ', e: 'ε', z: 'ζ', h: 'η', u: 'θ', i: 'ι', k: 'κ', l: 'λ', m: 'μ', n: 'ν', j: 'ξ', o: 'ο', p: 'π', r: 'ρ', s: 'σ', w: 'ς', t: 'τ', y: 'υ', f: 'φ', x: 'χ', c: 'ψ', v: 'ω' }
    : RU ? { a: 'а', b: 'б', v: 'в', g: 'г', d: 'д', e: 'е', z: 'з', i: 'и', j: 'й', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', r: 'р', s: 'с', t: 'т', u: 'у', f: 'ф', h: 'х', c: 'ц', y: 'ы', x: 'ь', q: 'я', w: 'ш', '[': 'ю', ']': 'щ', ';': 'ж', "'": 'э', '\\': 'ч', '=': 'ъ', '`': 'ё' } : null;
  const GR_TONOS = { 'α': 'ά', 'ε': 'έ', 'η': 'ή', 'ι': 'ί', 'ο': 'ό', 'υ': 'ύ', 'ω': 'ώ' };
  if (LAT_KEYS) $('answer').addEventListener('input', function () {
    const box = $('answer');
    if (box.lang !== FLC || COARSE) return;
    const v = box.value, at = box.selectionStart;
    let out = '', pos = at;
    Array.from(v).forEach(function (ch, i) {
      const low = ch.toLowerCase(), m = LAT_KEYS[low];
      let put = m ? (ch !== low ? m.toUpperCase() : m) : ch;
      if (EL && out.slice(-1) === ';' && GR_TONOS[put.toLowerCase()]) { out = out.slice(0, -1); put = GR_TONOS[put.toLowerCase()]; if (i < at) pos--; }
      out += put;
    });
    if (out === v) return;
    box.value = out;
    box.setSelectionRange(pos, pos);
  });
  function germanTyping() { if (ONE && !HE) return false;   // no pairs to join: accents are optional
    // (a new word's guess, its meaning, a meaning copied: typed in English, where "to guess" is no "gü")
    return ((!HE && mode === 'intro') || mode === 'copy') && $('answer').lang === FLC || (mode === 'question' && current.dir === 'e2d'); }

  // Beginnings of vocabulary words that really are spelled with ae/oe/ue
  // (zuerst), so those are never turned into an umlaut.
  function literalPrefixes() {
    if (literal) return literal;
    literal = {};
    WORDS.forEach(function (w) {
      [w.de].concat(w.deAlt || []).join(' ').toLowerCase().split(' ').forEach(function (tok) {
        const re = /ae|oe|ue/g;
        let m;
        while ((m = re.exec(tok))) literal[tok.slice(0, m.index + 2)] = true;
      });
    });
    return literal;
  }

  // A coloured copy of the new letter drops onto its place in the box.
  function morph(idx, ch) {
    const input = $('answer'), cs = getComputedStyle(input);
    measure = measure || document.createElement('canvas').getContext('2d');
    measure.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    const x = input.offsetLeft + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft) +
      measure.measureText(input.value.slice(0, idx)).width - input.scrollLeft;
    if (!input.parentNode.classList.contains('lined')) {   // on the lines the letter drops onto its own line instead
      const g = el('span', 'morph', ch);
      g.style.left = x + 'px';
      g.style.top = input.offsetTop + 'px';
      g.style.lineHeight = input.offsetHeight + 'px';
      $('answerArea').appendChild(g);
      g.addEventListener('animationend', function () { g.remove(); });
    }
    const btn = document.querySelector('#umlauts button[data-char="' + ch.toLowerCase() + '"]');
    if (btn) { btn.classList.add('pulse'); setTimeout(function () { btn.classList.remove('pulse'); }, 450); }
  }

  // May the pair at position i of the text become its umlaut or ß?
  function convertible(v, i) {
    const low = v.substr(i, 2).toLowerCase();
    if (!TO_UMLAUT[low] || undone[i]) return false;
    // When the answer is known, a pair only turns into the letter the answer
    // has at that very place: never into an umlaut that would be wrong there.
    // Only where the coloured letters show the answer anyway: on a card asked
    // without them (a friend and above, a first guess) a pair that stayed as
    // it is would give the answer away, so there it always turns.
    const goals = marksShown() ? answerTargets() : [];
    if (goals.length) {
      const at = Array.from(prefix).length + Array.from(v.slice(0, i)).length;
      return goals.some(function (t) { return Array.from(t.toLowerCase())[at] === TO_UMLAUT[low]; });
    }
    if (low === 'ss') return eszettFits(v.slice(0, i));
    const whole = prefix + v.slice(0, i + 2), j = Array.from(prefix).length + i;   // the hint written before the box counts too ("beq" + "ue")
    const before = j > 0 ? Array.from(whole)[j - 1].toLowerCase() : '';
    if (low === 'ue' && (before === 'a' || before === 'e' || before === 'q')) return false; // Frauen, teuer, bequem
    return !literalPrefixes()[whole.toLowerCase().split(' ').pop()];
  }

  // Goes over the whole box and changes every pair that qualifies, wherever
  // it is and however fast it was typed. It runs 0.3 seconds after each key.
  function sweep() {
    const input = $('answer');
    if (!germanTyping()) return;
    let v = input.value, caret = input.selectionStart;
    const done = [];
    for (let i = 0; i < v.length - 1; i++) {
      if (!convertible(v, i)) continue;
      const pair = v.substr(i, 2), low = pair.toLowerCase();
      const ch = low !== 'ss' && pair[0] === pair[0].toUpperCase() ? TO_UMLAUT[low].toUpperCase() : TO_UMLAUT[low];
      v = v.slice(0, i) + ch + v.slice(i + 2);
      if (caret >= i + 2) caret--;
      const moved = {};
      Object.keys(undone).forEach(function (k) { moved[+k > i ? +k - 1 : +k] = true; });
      undone = moved;
      done.push({ idx: i, pair: pair, ch: ch });
    }
    if (!done.length) return;
    input.value = v;
    input.setSelectionRange(caret, caret);
    abSpace();   // one letter fewer: the lines' gaps move back to their places
    paintMarks();
    lastSwap = done[done.length - 1];
    done.forEach(function (d) { morph(d.idx, d.ch); });
  }

  $('answer').addEventListener('input', function (e) {
    const input = $('answer');
    lastSwap = null;
    $('copyMsg').textContent = ''; // the "not identical" note is about the previous try
    if (input.value === '') undone = {};
    if (!germanTyping() || (e.inputType || '').indexOf('delete') === 0 || abHoles()) return;   // (lines to fill: no letters joined, they keep their places)
    setTimeout(sweep, 300);
  });

  $('openHint').addEventListener('click', function () { hintKey(); if (typing()) $('answer').focus(); });
  $('hintOffer').addEventListener('click', function (e) { e.stopPropagation(); hintKey(); if (typing()) $('answer').focus(); });
  // Typing: never two spaces in a row, and the article of a noun (der, die,
  // das) is followed by its space by itself.
  $('answer').addEventListener('input', function (e) {
    const box = $('answer');
    if (/^delete/.test((e && e.inputType) || '')) return;
    if (current) current.backRun = false;   // a letter was typed: the next backspace is a new one
    if (dupSwallow(box)) return;
    let v = box.value, at = box.selectionStart === null ? v.length : box.selectionStart;
    const lead = !prefix || / $/.test(prefix);   // a space may start the box when a hint stands before it ("to look" + " at")
    if (/ {2,}/.test(v) || (lead && /^ /.test(v))) {
      const left = v.slice(0, at).replace(/ {2,}/g, ' ').replace(lead ? /^ / : /^$/, '');
      v = (left + v.slice(at)).replace(/ {2,}/g, ' ');
      at = left.length;
      box.value = v;
      box.setSelectionRange(at, at);
    }
    if (!EL && !prefix && !abLined() && at === v.length && ART_ONLY.test(v) && box.lang === FLC && typing() && current && current.word && current.word.art) {
      box.value = v + ' ';
      box.setSelectionRange(box.value.length, box.value.length);
      if (PHONE && FL === 'de') kbCaps(true);   // the noun starts with a capital
    }
  });
  $('answer').addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !e.repeat) backspaced(); });
  ['input', 'keyup', 'scroll', 'focus', 'blur'].forEach(function (t) { $('answer').addEventListener(t, paintMarks); });
  $('answer').addEventListener('input', goSync);   // Guess wakes with the first letter
  $('answer').addEventListener('input', bulbKey);
  document.addEventListener('keydown', function (e) { if (!e.repeat) bulbKey(); }, true);   // a hardware key too
  $('answer').addEventListener('input', function () { if (mode === 'question' && current && (!current.hint || current.freeHint) && !$('keyHint').hidden) nudge(true); });
  // The last letter that makes the answer right: checked at once, in the same key press (the reward sound and the green wave
  // start with that key, never a moment after it; a phone plays a sound started in the touch itself, not one started later).
  // Only an answer that is exactly one the card takes, and that no other answer it takes goes on from (no "right" on a
  // prefix of a longer one). A wrong one, or one still open, is checked as before (the lines filled: abPaint, a moment later).
  $('answer').addEventListener('input', abQuick);   // (the last of the box's input listeners: the lines are painted by now)
  function abQuickRight() {
    const cur = current, input = $('answer'), v = input.value;
    if (!cur || !v || v.indexOf(HOLE) >= 0 || voiceOn() || anyDialogOpen() || cur.abShow || cur.abDone || !typing() || $('answerArea').hidden) return false;
    if (cur.abQuickVal === v) return false;
    const copying = mode === 'copy' || (mode === 'intro' && cur.stage !== 'guess');
    const storyQ = mode === 'story' && !!cur.story && cur.story.typing;
    if (!(guessing() || copying || storyQ)) return false;
    if (cur.qa && cur.qa.gaps) return false;   // a question's gaps check themselves (qaFill)
    const norm = function (x) { return lo(String(x || '')).replace(/\s+/g, ' ').trim(); };
    const had = norm(prefix + v + (suffix && mode === 'question' && cur.word ? suffix : ''));
    let wants = abWants();
    if (!wants.length && cur.word && !cur.gram && (mode === 'question' || copying)) wants = answerTargets(true);   // a box with no lines: the word's own answers
    if (!wants.length) return false;
    const all = wants.map(norm);
    if (all.indexOf(had) < 0) return false;
    // (the owner) a longer answer goes on from it ("to go", "to go out"): it counts after 1.5 s with no key (abQuick).
    // A box with no lines: Enter decides.
    if (all.some(function (w) { return w.length > had.length && w.indexOf(had) === 0; })) return abLined() ? 'wait' : false;
    if (copying && cur.word && !cur.gram && $('answer').lang === FLC && !exactCopy(cur.word, v)) return false;   // a copy: capitals and umlauts as written
    return true;
  }
  const AB_WAIT = 1500;
  function abQuick() {
    const q = abQuickRight();
    clearTimeout(abQuick.t);
    if (!q) return;
    if (q === 'wait') {
      const cur = current, v = $('answer').value;
      abQuick.t = setTimeout(function () { if (current === cur && $('answer').value === v && abQuickRight() === 'wait') abQuickGo(); }, AB_WAIT);
      return;
    }
    abQuickGo();
  }
  function abQuickGo() {
    const cur = current, v = $('answer').value, copying = mode === 'copy' || (mode === 'intro' && cur.stage !== 'guess');
    if (abLined()) {   // a shorter answer than the lines: they shrink to it
      const norm = function (x) { return lo(String(x || '')).replace(/\s+/g, ' ').trim(); }, had = norm(prefix + v + suffix);
      const hit = abWants().filter(function (t) { return norm(t) === had; })[0];
      if (hit && hit !== cur.abT) { cur.abT = hit; paintMarks(); }
    }
    cur.abQuickVal = v;
    cur.abAutoVal = v;   // (the lines' own check, a moment later, has nothing left to do)
    cur.autoAt = v;      // (nor the copy's, kbGray)
    if (copying && !abLined()) chime();   // (on the lines the green moment brings its own: abRight)
    enterAction();
  }
  $('toggleDebug').addEventListener('click', function (e) { e.stopPropagation(); toggleDebug(); });
  $('openPast').addEventListener('click', function (e) { e.stopPropagation(); if (mode === 'history') historyBack(); else historyBack(); });
  $('ignoreWord').addEventListener('click', function (e) { e.stopPropagation(); ignoreWord(); });
  $('groupOffer').addEventListener('click', function (e) { e.stopPropagation(); offerGo(); });

  $('answer').addEventListener('keydown', function (e) {
    const input = $('answer');
    if (e.key !== 'Backspace' || !lastSwap) return;
    const s = lastSwap;
    if (input.selectionStart !== s.idx + 1 || input.selectionEnd !== s.idx + 1 || input.value[s.idx] !== s.ch) return;
    e.preventDefault();
    input.value = input.value.slice(0, s.idx) + s.pair + input.value.slice(s.idx + 1);
    input.setSelectionRange(s.idx + 2, s.idx + 2);
    undone[s.idx] = true;
    lastSwap = null;
    paintMarks();
  });

  // ----------------------------------------------------------- class words

  // ---- matching pasted words
  // A pasted word is looked up in the game's words and in a background
  // dictionary (dict.js, loaded when first needed): as written, without
  // umlauts, and reduced from an inflected form (billigen -> billig,
  // gibt -> geben). A guess is only made where one candidate is left.
  function foldKey(s) {
    return s.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss')
      .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
  }
  let dictIndex = null, formIndex = null, dictPromise = null;
  function loadDict() {
    if (dictPromise) return dictPromise;
    dictPromise = new Promise(function (resolve) {
      const done = function () {
        dictIndex = {}; formIndex = {};
        String(window.DICT || '').split('\n').forEach(function (line) {
          const p = line.split('\t');
          if (p.length < 3 || !p[1] || !p[2]) return;
          const e = { dict: true, art: p[0], de: p[1], en: p[2].split('|') }, k = foldKey(p[1]);
          (dictIndex[k] = dictIndex[k] || []).push(e);
        });
        // countries: names that notes are full of and a dictionary of common words leaves out
        ('|Deutschland|Germany;|Österreich|Austria;die|Schweiz|Switzerland;|Frankreich|France;|Italien|Italy;|Spanien|Spain;|England|England;|Europa|Europe;' +
          '|Israel|Israel;|Amerika|America;die|USA|USA|United States;die|Türkei|Turkey;|Polen|Poland;|Russland|Russia;|China|China;|Japan|Japan;|Indien|India;' +
          '|Griechenland|Greece;die|Niederlande|Netherlands;|Belgien|Belgium;|Dänemark|Denmark;|Schweden|Sweden;die|Ukraine|Ukraine').split(';').forEach(function (x) {
          const p = x.split('|'), k = foldKey(p[1]);
          if (!(dictIndex[k] || []).some(function (e) { return e.de === p[1]; })) (dictIndex[k] = dictIndex[k] || []).push({ dict: true, art: p[0], de: p[1], en: p.slice(2) });
        });
        String(window.FORMS || '').split('\n').forEach(function (line) {
          const p = line.split('\t');
          if (p.length < 2 || !p[1]) return;
          const k = foldKey(p[0]);
          (formIndex[k] = formIndex[k] || []).push(p[1]);
        });
        resolve();
      };
      const s = document.createElement('script');
      s.src = 'dict.js';
      s.onload = done;
      s.onerror = done;   // without the dictionary only the game's own words are matched
      document.head.appendChild(s);
    });
    return dictPromise;
  }
  let gameIndex = null, gameIndexFor = null;
  function entriesFor(key) {
    if (gameIndexFor !== WORDS) {
      gameIndex = {}; gameIndexFor = WORDS;
      WORDS.forEach(function (w) {
        [w.de].concat(w.deAlt || []).forEach(function (form) {
          const k = foldKey(form);
          (gameIndex[k] = gameIndex[k] || []).push({ word: w, de: form === w.de ? w.de : form, art: w.art, en: w.en });
        });
      });
    }
    const out = (gameIndex[key] || []).slice(), have = {};
    out.forEach(function (e) { have[e.de] = true; });
    ((dictIndex && dictIndex[key]) || []).forEach(function (e) { if (!have[e.de]) { have[e.de] = true; out.push(e); } });
    // the same game word reached through two of its spellings counts once
    return out.filter(function (e, i) { return !e.word || out.findIndex(function (x) { return x.word === e.word; }) === i; });
  }
  // An English word (one that the meanings of the game's words are made of), for telling it from an unknown German one.
  let enSet = null, enSetFor = null;
  function englishWord(tok) {
    if (enSetFor !== WORDS) {
      enSet = {}; enSetFor = WORDS;
      WORDS.forEach(function (w) { (w.en || []).forEach(function (m) { String(m).toLowerCase().split(/[^a-z']+/).forEach(function (x) { if (x.length >= 2) enSet[x] = true; }); }); });
      'the and is are was were of for with you he she it we they this that not have has had do does did will would can could my your his her our their there here very more most from by on in at as an or but if so than then when what who how why which years old new'.split(' ').forEach(function (x) { enSet[x] = true; });
    }
    const t = tok.toLowerCase();
    return !/[äöüß]/.test(t) && (!!enSet[t] || (/s$/.test(t) && !!enSet[t.slice(0, -1)]) || (/ed$/.test(t) && !!enSet[t.slice(0, -2)]) || (/ing$/.test(t) && !!enSet[t.slice(0, -3)]));
  }
  function isVerb(e) { return !e.art && /^to /.test(e.en[0] || ''); }
  const SEP = 'ab|an|auf|aus|bei|ein|fest|her|hin|los|mit|nach|vor|weg|zu|zurück|zusammen|weiter|um|vorbei|fern|statt|teil|kennen|spazieren';
  // Base forms an inflected word may come from: [candidate, 'verb' | 'other'].
  function reductions(tok) {
    const t = tok.toLowerCase(), out = [], seen = {};
    function add(c, kind) { if (c.length >= 2 && !seen[c + kind]) { seen[c + kind] = true; out.push([c, kind]); } }
    ((formIndex && formIndex[foldKey(t)]) || []).forEach(function (inf) { add(inf, 'verb'); });
    // an irregular form with a prefix: "verstand" is not listed, but "stand" may be
    let m = new RegExp('^(' + SEP + '|be|ge|er|ver|zer|ent|emp|miss)(.{3,})$').exec(t);
    if (m && formIndex) (formIndex[foldKey(m[2])] || []).forEach(function (inf) { add(m[1] + inf, 'verb'); });
    ['e', 'n', 's', 'en', 'em', 'er', 'es', 'se', 'ern', 'nen', 'in', 'innen', 'ste', 'sten', 'ere', 'eren', 'erem', 'erer', 'eres'].forEach(function (suf) {
      if (!(t.length - suf.length >= 3 && t.slice(-suf.length) === suf)) return;
      const stem = t.slice(0, -suf.length);
      add(stem, 'other');
      // an e that the ending pushed out: dunkle -> dunkel, teuren -> teuer
      if (/[^aeiouäöü][lr]$/.test(stem)) add(stem.slice(0, -1) + 'e' + stem.slice(-1), 'other');
      if (/[ae]ur$/.test(stem)) add(stem.slice(0, -1) + 'er', 'other');
    });
    ['e', 't', 'st', 'et', 'est', 'te', 'ten', 'tet', 'test', 'end', 'ete', 'eten'].forEach(function (suf) {
      if (t.length - suf.length >= 2 && t.slice(-suf.length) === suf) { const stem = t.slice(0, -suf.length); add(stem + 'en', 'verb'); add(stem + 'n', 'verb'); }
    });
    m = /^ge(.{2,}?)e?t$/.exec(t);
    if (m) { add(m[1] + 'en', 'verb'); add(m[1] + 'n', 'verb'); }
    m = new RegExp('^(' + SEP + ')ge(.{2,}?)e?t$').exec(t);
    if (m) { add(m[1] + m[2] + 'en', 'verb'); add(m[1] + m[2] + 'n', 'verb'); }
    m = new RegExp('^(' + SEP + ')zu(.{3,})$').exec(t);          // aufzuräumen
    if (m) add(m[1] + m[2], 'verb');
    return out;
  }
  // What a pasted word is: its candidates, best first, or null. The best ones
  // carry pick: true (to be ticked); up to two other readings follow unticked
  // (schon / schön, verstand: verstehen or der Verstand).
  function matchWord(tok) {
    const lower = tok.toLowerCase(), capital = /^[A-ZÄÖÜ]/.test(tok), key = foldKey(tok);
    const all = [];
    function put(e, score) {
      const at = all.findIndex(function (x) { return e.word ? x.e.word === e.word : !x.e.word && x.e.de === e.de; });
      if (at < 0) all.push({ e: e, score: score }); else if (score < all[at].score) all[at].score = score;
    }
    // the word itself: as written, in other capitals, or with its umlauts restored
    entriesFor(key).forEach(function (e) {
      const fits = capital || !/^[A-ZÄÖÜ]/.test(e.de);   // a lower-case word is less likely a noun
      put(e, e.de === tok ? 0 : e.de.toLowerCase() === lower ? (fits ? 1 : 2.5) : fits ? 4 : 6.5);
    });
    // a form of another word
    reductions(tok).forEach(function (r) {
      const listed = r[1] === 'verb' && formIndex && (formIndex[key] || []).indexOf(r[0]) >= 0;
      entriesFor(foldKey(r[0])).forEach(function (e) {
        const exact = e.de.toLowerCase() === r[0];
        // a listed form of that very verb counts whatever its meaning looks like (kann -> können: "can")
        if (r[1] === 'verb' ? !isVerb(e) && !(listed && exact && !e.art) : isVerb(e)) return;
        put(e, listed ? (exact ? 2 : 5) : exact ? 3 : 6);
      });
    });
    if (!all.length) {
      // A typing slip in a longer word of the game: one letter off, and a
      // capitalised word is only taken for a noun.
      if (lower.length < 4) return null;
      let near = lower.length < 6 ? [] : WORDS.filter(function (w) {
        if (capital && !w.art) return false;
        const most = Math.min(1, E.tolerance(w.de));
        return E.alignCost(w.de, tok, most) <= most;
      });
      // The same with umlauts and capitals aside, also for a short word
      // (Gluk -> Glück): one letter off, the same first letter.
      if (near.length !== 1) near = WORDS.filter(function (w) {
        if (capital ? !w.art : !!w.art) return false;
        const k = foldKey(w.de);
        return !/\s/.test(w.de) && k[0] === key[0] && Math.abs(k.length - key.length) <= 1 && lev(k, key) <= 1;
      });
      // a short lower-case word is a weaker guess: shown, not ticked
      return near.length === 1 ? [{ pick: capital || lower.length >= 6, word: near[0], de: near[0].de, art: near[0].art, en: near[0].en }] : null;
    }
    all.sort(function (x, y) { return x.score - y.score; });
    const best = all[0].score;
    const picks = all.filter(function (x) { return x.score === best; }).slice(0, 1);
    // other readings worth showing: the same word in other capitals or with an umlaut, or the verb behind a form
    const others = all.filter(function (x) {
      return picks.indexOf(x) < 0 && (x.score <= 1 || x.score === 4 || (best > 1 && (x.score === 2 || x.score === 2.5 || x.score === 5)));
    }).slice(0, 2);
    return picks.map(function (x) { return Object.assign({ pick: true }, x.e); })
      .concat(others.map(function (x) { return Object.assign({ pick: false }, x.e); }));
  }

  // Reads pasted text and proposes what to do with it. Nothing is saved here:
  // the proposals are shown for approval first.
  function analyseClassText(text) {
    const items = [], seen = {};
    let already = 0;
    function propose(item, key) {
      if (seen[key]) return;
      seen[key] = true;
      items.push(item);
    }
    function take(found, from) {
      found.forEach(function (e) {
        if (e.word) {
          const w = e.word;
          if (w.mine || w.core || data.classIds[w.id]) { if (e.pick && !seen['w:' + w.id]) { seen['w:' + w.id] = true; already++; } return; }
          propose({ kind: 'mark', word: w, from: from, checked: e.pick }, 'w:' + w.id);
        } else propose({ kind: 'new', de: e.de, art: e.art, en: e.en, from: from, dict: true, checked: e.pick }, 'n:' + e.de.toLowerCase());
      });
    }
    // Every non-empty line is accounted for, so it is plain that none was dropped.
    const count = { lines: 0, listed: 0, already: 0, repeated: 0, ignored: 0 };
    text.split(/\r?\n/).forEach(function (raw) {
      if (!raw.trim()) return;
      count.lines++;
      const had = items.length, was = already;
      readLine(raw);
      if (items.length > had) count.listed++;
      else if (already > was) count.already++;
      else if (!/[a-zäöüß]/i.test(raw) || /^\s*\[.*\]?\s*$/.test(raw)) count.ignored++;
      else count.repeated++;
    });
    function readLine(raw) {
      const line = raw.replace(/^[\s•*·\-–—]+/, '').replace(/[\s\-–—=:.,;!?]+$/, '').trim();
      if (!line || /^\[.*\]?$/.test(line) || !/[a-zäöüß]/i.test(line)) return;
      const parts = line.split(/\s+[-–—=:]\s*|[-–—=:]\s+|\t+/);
      let de = parts[0].trim().replace(/\s+/g, ' '), art = '';
      const en = parts.slice(1).join(' ').split(/\s*[\/|;,]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
      const m = /^(der|die|das)\s+(.+)$/i.exec(de);
      if (m) { art = m[1].toLowerCase(); de = m[2]; }
      if (!de) return;
      const phrase = /\s/.test(de);
      // a phrase is only taken whole when it exists as written ("wie viele", "zum Beispiel")
      const found = phrase ? (entriesFor(foldKey(de)).length ? matchWord(de) : null) : matchWord(de);
      if (found) take(found, de);
      else if (en.length && !(phrase && sentenceLike(de))) propose({ kind: 'new', de: de, art: art, en: en }, 'n:' + de.toLowerCase());
      else if (phrase) {
        // A sentence or free text: each word on its own.
        de.split(/[^A-Za-zÄÖÜäöüß-]+/).forEach(function (tok) {
          tok = tok.replace(/^-+|-+$/g, '');
          if (tok.length < 2) return;
          const hit = matchWord(tok);
          if (hit) take(hit, tok);
          // forms of the articles and of mein, dein, sein...: no words of their own
          else if (/^(de[nms]|eine[mnrs]?|(mein|dein|sein|ihr|unser|eur|euer|kein)(e[mnrs]?)?)$/i.test(tok)) return;
          else if (englishWord(tok)) return;   // English in the notes
          else propose({ kind: 'unknown', de: tok }, 'n:' + tok.toLowerCase());
        });
      } else propose({ kind: 'unknown', de: de, art: art }, 'n:' + de.toLowerCase());
    }
    return { items: items, already: already, count: count };
  }

  // Shows the proposals with a tick box each. A word the game does not know
  // can be added by typing its English meaning next to it.
  let review = null;
  function showReview(result) {
    review = result;
    const box = $('classReview');
    box.textContent = '';
    const c = result.count, plural = function (n, one) { return n + ' ' + (n === 1 ? one : one + 's'); };
    $('classTally').textContent = !c || !c.lines ? '' : plural(c.lines, 'line') + ' read = ' +
      [c.listed ? c.listed + ' listed below' : '', c.already ? c.already + ' already class words' : '',
        c.repeated ? c.repeated + ' repeated' : '', c.ignored ? c.ignored + ' without a word' : ''].filter(Boolean).join(' + ') +
      (result.items.length ? ' · ' + plural(result.items.length, 'word') + ' found in them' : '') + '.';
    $('classResult').textContent = '';
    if (!result.items.length) {
      $('classResult').textContent = result.already ? 'Nothing new: ' + result.already + ' of these words are already prioritised.' : 'No words found in that text.';
      $('reviewActions').hidden = true;
      review = null;
      return;
    }
    const order = { 'new': 0, mark: 1, unknown: 2 };
    result.items.sort(function (x, y) { return order[x.kind] - order[y.kind]; });
    result.items.forEach(function (item) {
      const row = el('label', 'review-row');
      const tick = el('input');
      tick.type = 'checkbox';
      tick.checked = item.kind !== 'unknown' && item.checked !== false;
      item.tick = tick;
      row.appendChild(tick);
      if (item.kind === 'new') {
        row.appendChild(el('span', 'tag new', item.dict ? 'new · dictionary' : 'new word'));
        row.appendChild(el('b', '', (item.art ? item.art + ' ' : '') + item.de));
        row.appendChild(el('span', 'en', item.en.join(' / ') + (item.from && item.from !== item.de ? ' · you wrote “' + item.from + '”' : '') +
          (item.checked === false ? ' · or did you mean this one?' : '')));
      } else if (item.kind === 'mark') {
        row.appendChild(el('span', 'tag', 'in the game'));
        row.appendChild(el('b', '', E.display(item.word)));
        const same = item.from.toLowerCase() === item.word.de.toLowerCase();
        row.appendChild(el('span', 'en', meanings(item.word) + (same ? '' : ' · you wrote “' + item.from + '”') +
          (item.checked === false ? ' · or did you mean this one?' : '')));
      } else {
        row.appendChild(el('span', 'tag unknown', 'not known'));
        row.appendChild(el('b', '', (item.art ? item.art + ' ' : '') + item.de));
        const input = el('input');
        input.type = 'text';
        input.placeholder = 'English meaning, to add it';
        input.addEventListener('input', function () { tick.checked = input.value.trim() !== ''; });
        item.input = input;
        row.appendChild(input);
      }
      box.appendChild(row);
    });
    if (result.already) box.appendChild(el('div', 'empty', result.already + ' more are already prioritised and are not listed.'));
    $('reviewActions').hidden = false;
  }

  function applyReview() {
    if (!review) return;
    let created = 0, marked = 0;
    review.items.forEach(function (item) {
      if (!item.tick.checked) return;
      if (item.kind === 'mark') { data.classIds[item.word.id] = true; marked++; return; }
      const en = item.kind === 'new' ? item.en :
        item.input.value.split(/\s*[\/|;,]\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (!en.length || byId[item.de]) return;
      const w = { id: item.de, de: item.de, art: item.art || '', en: en, lvl: '', deAlt: [], topic: 'From class', custom: true };
      data.custom.push(w);
      data.classIds[w.id] = true;
      byId[w.id] = w;
      created++;
    });
    rebuildWords();
    save();
    clearReview();
    const bits = [];
    if (created) bits.push(created + ' new ' + (created === 1 ? 'word' : 'words') + ' added');
    if (marked) bits.push(marked + ' existing ' + (marked === 1 ? 'word' : 'words') + ' marked as class words');
    $('classResult').textContent = bits.length ? bits.join(' · ') + '.' : 'Nothing was selected.';
    $('classText').value = '';
  }
  function clearReview() {
    review = null;
    $('classReview').textContent = '';
    $('reviewActions').hidden = true;
  }

  function removeClassWord(id) {
    delete data.classIds[id];
    data.custom = data.custom.filter(function (w) { return w.id !== id; });
    rebuildWords();
    if (!byId[id] && data.lad.words[id]) { delete data.lad.words[id]; E.DIRS.forEach(function (d) { delete data.lad.items[id + '|' + d]; }); courseC = null; }   // off the ladder too
    save();
  }

  // ------------------------------------------------------------ word lists

  let tab = 'mastered';
  function wordStatus(w) {
    const S = data.lad, a = S.items[w.id + '|d2e'], b = S.items[w.id + '|e2d'];
    // drifting apart: resting after misses, or missed again lately
    const weak = met(w.id) && ((L.parked(S, w.id) && S.park[w.id] < S.n + KNOWN_REST / 2) || [a, b].some(function (it) { return it && it.miss >= 2; }));
    return { started: !!a, mastered: isMastered(w.id), weak: weak, a: a, b: b };
  }
  function renderWords() {
    const sets = {
      mastered: WORDS.filter(function (w) { return !data.ignored[w.id] && wordStatus(w).mastered; }),
      weak: WORDS.filter(function (w) { return !data.ignored[w.id] && wordStatus(w).weak; }),
      class: WORDS.filter(function (w) { return w.priority; }), // the notes plus pasted words
      play: WORDS.filter(function (w) { return !data.ignored[w.id] && wordStatus(w).started; }),
      ignored: WORDS.filter(function (w) { return data.ignored[w.id]; })
    };
    const names = { mastered: 'Close friends', weak: 'Drifting apart', class: 'Class words', play: 'In play', ignored: 'Ignored' };
    Array.prototype.forEach.call($('tabs').children, function (b) {
      b.textContent = T(names[b.dataset.tab]) + ' (' + sets[b.dataset.tab].length + ')';
      b.className = b.dataset.tab === tab ? 'active' : '';
    });
    $('pasteBox').hidden = tab !== 'class';
    const box = $('wordList');
    box.textContent = '';
    const list = sets[tab].slice().sort(function (x, y) { return x.de.localeCompare(y.de, FLC, { sensitivity: 'base' }); });
    if (!list.length) {
      box.appendChild(el('div', 'empty', tab === 'mastered' ? T('No close friends yet. A word becomes one when you know it well both ways.') :
        T(tab === 'weak' ? 'No one is drifting apart right now.' : tab === 'class' ? 'No class words yet. Paste some above.' : tab === 'ignored' ? 'No ignored words. F8 on a card marks its word as known already: it is not asked again.' : 'No words in play yet.')));
      return;
    }
    list.forEach(function (w) {
      const st = wordStatus(w);
      const row = el('div', 'row');
      const gone = !!data.ignored[w.id];
      const dot = el('i', 'dot' + (gone ? '' : st.mastered ? ' on' : st.weak ? ' weak' : ''));
      dot.title = T(gone ? 'Ignored: not asked' : st.mastered ? 'Close friend' : st.weak ? 'Drifting apart' : 'On the way');
      if (gone) row.style.opacity = tab === 'ignored' ? '' : '.55';
      row.appendChild(dot);
      row.appendChild(el('span', '', E.display(w)));
      row.appendChild(el('span', 'en', meanings(w)));
      row.appendChild(el('span', 'conf', st.started ? T('to English ') + T(RANK[sideRank(w.id, 'd2e')]) + (st.b ? tx(' · to German ') + T(RANK[sideRank(w.id, 'e2d')]) : T(' · function word')) : T('not introduced yet')));
      if (gone) {   // back into the game, as it was
        const x = el('button', '', '↩');
        x.type = 'button';
        x.title = T('Ask this word again');
        x.addEventListener('click', function () {
          delete data.ignored[w.id];
          rebuildWords();
          save();
          renderWords();
          renderStats();
        });
        row.appendChild(x);
      } else if (tab === 'class' && !w.mine && !w.core) { // the built-in notes words cannot be removed
        const x = el('button', '', '×');
        x.type = 'button';
        x.title = T(w.custom ? 'Remove this word' : 'Stop prioritising this word');
        x.addEventListener('click', function () {
          removeClassWord(w.id);
          renderWords();
          renderStats();
          if (current && current.word && !byId[current.word.id]) next();
        });
        row.appendChild(x);
      } else {
        row.appendChild(el('span', '', ''));
      }
      box.appendChild(row);
    });
  }
  function openWords(which) {
    tab = which;
    clearReview();
    $('classResult').textContent = '';
    $('classTally').textContent = '';
    renderWords();
    $('words').showModal();
  }
  $('tabs').addEventListener('click', function (e) {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    tab = b.dataset.tab;
    renderWords();
  });
  $('addClass').addEventListener('click', function () { loadDict().then(function () { showReview(analyseClassText($('classText').value)); }); });
  $('confirmClass').addEventListener('click', function () { applyReview(); renderWords(); renderStats(); });
  $('cancelClass').addEventListener('click', function () { clearReview(); $('classResult').textContent = 'Nothing was added.'; });
  $('openClass').addEventListener('click', function () { openWords('class'); });
  $('closeWords').addEventListener('click', function () { $('words').close(); });
  $('words').addEventListener('close', focusAnswer);

  // -------------------------------------------------------------- settings

  function buildFields() {
    const box = $('fields');
    box.textContent = '';
    FIELDS.forEach(function (f) {
      const row = el('div', 'field');
      const label = el('label', '', tx(f.label));
      if (ONE && (ES || EL ? /^(sentence|grammar|a1Total|functionBoost|earlyShare)/ : /^(sentence|grammar|a1Total|articleFactor|functionBoost|earlyShare)/).test(f.key)) row.hidden = true;   // German-only rules
      label.htmlFor = 'f_' + f.key;
      const wrap = el('div', 'unit');
      const input = el('input');
      input.type = 'number';
      input.id = 'f_' + f.key;
      input.min = f.min; input.max = f.max; input.step = f.step;
      wrap.appendChild(input);
      if (f.pct) wrap.appendChild(el('span', '', '%'));
      row.appendChild(label);
      row.appendChild(wrap);
      if (f.hint) row.appendChild(el('div', 'hint', tx(f.hint)));
      box.appendChild(row);
      input.addEventListener('change', function () {
        let v = parseFloat(input.value);
        if (!isFinite(v)) v = f.pct ? E.DEFAULTS[f.key] * 100 : E.DEFAULTS[f.key];
        v = Math.min(f.max, Math.max(f.min, v));
        data.params[f.key] = f.pct ? v / 100 : v;
        save();
        fillFields();
        renderStats();
      });
    });
  }
  function fillFields() {
    FIELDS.forEach(function (f) {
      const v = data.params[f.key];
      $('f_' + f.key).value = f.pct ? Math.round(v * 1000) / 10 : v;
    });
    $('muted').checked = data.muted;
    $('sound').checked = data.sound;
    $('points').checked = !!data.points;
    $('pointsRow').hidden = !HE;
  }
  function openSettings() {
    fillFields();
    armReset(false);
    $('settings').showModal();
  }
  let resetArmed = false;
  function armReset(on) {
    resetArmed = on;
    $('reset').textContent = T(on ? 'Click again to erase all progress' : 'Reset progress');
  }

  $('openSettings').addEventListener('click', function (e) { e.stopPropagation(); escAction(); });
  $('close').addEventListener('click', function () { $('settings').close(); });
  $('settings').addEventListener('close', focusAnswer);
  $('defaults').addEventListener('click', function () {
    data.params = Object.assign({}, E.DEFAULTS);
    save(); fillFields(); renderStats();
  });
  $('reset').addEventListener('click', function () {
    if (!resetArmed) { armReset(true); return; }
    armReset(false);
    $('settings').close();
    startOver();
  });

  // Back to an empty pool: every confidence is erased and the game begins
  // again with the "words in the first pool" setting. Class words, settings
  // and the voice are kept.
  // Start over = a first visit: every course's saved game, the rides, the rounds, the tips and the language are erased and the page
  // opens again from the very beginning (the language, the overview, the level). Nothing is reset in place, so nothing is left over.
  function startOver() {
    if (!window.KW_TEST) {
      try {
        const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(keyword|kw[._-])/i.test(k)) ks.push(k); }
        ks.forEach(function (k) { localStorage.removeItem(k); });
        sessionStorage.clear();
        sessionStorage.setItem('kw-wipe', '1');
      } catch (e) { /* storage closed: the in-place reset below */ }
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
      wipedAll = true;
      location.replace(location.pathname + location.search);
      return;
    }
    startOverInPlace();
  }
  function startOverInPlace() {
    data.lad = freshLad(1);
    courseC = null;
    ladCard = null;
    data.sent = { queue: [], total: 0, right: 0, recent: data.sent.recent, flagged: data.sent.flagged, summary: '' };
    data.gram = { queue: [], total: 0, right: 0, summary: '' };
    data.groupIds = {}; data.groupDone = {}; data.vsort = {}; data.ss = {}; data.starter = null; data.me = null; data.resetV = RESET_V; data.needStart = false; data.intros = null; data.matchHint = false; data.group = null; data.ignored = {}; data.start = null;
    if (LZ) data.lazy = LZ.clean();
    startWarm();   // (the warm-ups as written, until a new level check)
    rebuildWords();
    save();
    // the first-minute tips and the rounds (intro.js, rounds.js) begin again too
    try { window.dispatchEvent(new Event('kw-start-over')); } catch (e) { /* an old browser: they stay as they were */ }
    next();
    if (CO.openFirst) CO.openFirst();   // and the language is picked again (the same one goes on from here)
  }
  let overTimer = null;
  $('startOver').addEventListener('click', function () {
    const btn = $('startOver');
    clearTimeout(overTimer);
    if (btn.dataset.armed) {
      delete btn.dataset.armed;
      btn.textContent = T('start over');
      startOver();
      return;
    }
    btn.dataset.armed = '1';
    btn.textContent = T('click again to erase all progress');
    overTimer = setTimeout(function () { delete btn.dataset.armed; btn.textContent = T('start over'); }, 4000);
  });
  $('voice').addEventListener('change', function () { data.voiceURI = $('voice').value; save(); });
  $('muted').addEventListener('change', function () {
    data.muted = $('muted').checked;
    if (data.muted && synth) synth.cancel();
    save();
  });
  $('sound').addEventListener('change', function () {
    data.sound = $('sound').checked;
    save();
    if (data.sound) chime();
  });
  // Hebrew: the shown words with or without nikud. The letters stay the same (the everyday spelling), only the points come and go.
  $('points').addEventListener('change', function () {
    const before = current && current.word ? E.display(current.word) : null;
    data.points = $('points').checked;
    if (HEB) HEB.points = !!(HE && data.points);
    save();
    if (before !== null && $('prompt').textContent === before) $('prompt').textContent = E.display(current.word);
  });
  $('testVoice').addEventListener('click', function () { speak(HE ? 'שלום! מה שלומך היום?' : ES ? '¡Buenos días! Hoy hace muy buen tiempo.' : EL ? 'Καλημέρα! Σήμερα ο καιρός είναι πολύ ωραίος.' : RU ? 'Доброе утро! Сегодня очень хорошая погода.' : PL ? 'Dzień dobry! Dzisiaj jest bardzo ładna pogoda.' : 'Guten Tag! Das Wetter ist heute schön.'); });

  // ----------------------------------------------------------------- start

  $('toggleClassMode').addEventListener('click', toggleClassMode);
  $('copyFlagged').addEventListener('click', function () {
    const text = data.sent.flagged.join('\n');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { $('copyFlagged').textContent = T('Copied'); }, function () {});
  });
  showFlagged();
  showClassMode();
  showVoiceMode();
  buildFields();
  renderDebug();
  loadVoices();
  if (synth) synth.addEventListener('voiceschanged', loadVoices);
  tenseMigrate();   // a game from before the ladder: its tense forms onto the ladder, once
  awayCheck();
  // The first card once every file is there (the rides', the games'): a game reopened on a ride's screen (its picker, its
  // destination, a game) shows that screen at once, not a card of the ladder first (said aloud) that a screen then covers.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { next(); }); else next();
  // Days away (ladder.js away): a side whose step holds fewer days than the player was away comes due now; away more than
  // three times its hold, it also steps down one (never below the first step). Checked at the start and when the app comes back.
  function awayCheck() {
    const S = data.lad, now = Date.now(), days = S.t ? (now - S.t) / 864e5 : 0;
    S.t = now;
    L.today(S, new Date(now).toDateString());   // a new day: the day's new words count from 0
    if (days < 1) return;
    const n = L.away(S, days);
    if (n) debugLog('Days away: ' + Math.floor(days), [n + ' cards come due now']);
    save();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) awayCheck(); });
})();
