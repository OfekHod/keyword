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
  const ONE = FL !== 'de';   // a course with one list: no A1 / A2 / class modes, no sentences, grammar or class words
  const E = window.Engine, BASE = window.WORDS;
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
  // A new game's level of new words: Greek and Polish start at the easiest words and moves from there.
  function freshState() { const st = E.newState(); if (EL || PL) st.skill = 0; return st; }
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
  let WORDS = BASE, byId = {}, prio = {}, a1Pool = {}, a2Pool = {}, literal = null;

  // Settings shown in the panel. pct: stored as 0..1, edited as a percentage.
  const FIELDS = [
    { key: 'initialWords', label: 'Words in the first pool', min: 2, max: 50, step: 1,
      hint: 'Only used when waves are off (first wave set to 0). Then a pool starts with this many words at once.' },
    { key: 'wave1', label: 'First wave: words a mode starts with', min: 0, max: 30, step: 1,
      hint: 'The starting words of a mode are chosen together and arrive in three waves. This many are shown at once. 0 switches waves off.' },
    { key: 'wave2', label: 'Second wave: words that join next', min: 0, max: 30, step: 1 },
    { key: 'wave3', label: 'Third wave: words that join last', min: 0, max: 30, step: 1 },
    { key: 'waveThreshold', label: 'Average confidence that opens the next wave', pct: true, min: 1, max: 100, step: 1,
      hint: 'Measured over the newest wave alone, in both directions. Until the last wave is in, no other new words are added.' },
    { key: 'wordsPerExpansion', label: 'New words per expansion', min: 1, max: 30, step: 1 },
    { key: 'initialConfidence', label: 'Confidence of a new word', pct: true, min: 0, max: 50, step: 1 },
    { key: 'knownConfidence', label: 'Confidence of a new word you guessed right', pct: true, min: 0, max: 100, step: 1,
      hint: 'A new word is first shown without its translation. Guess the meaning and both directions start here.' },
    { key: 'expansionThreshold', label: 'Average confidence that adds new words', pct: true, min: 10, max: 100, step: 1,
      hint: 'Measured over the newest words only, in both directions.' },
    { key: 'expansionWindow', label: 'Newest words that average covers', min: 1, max: 100, step: 1 },
    { key: 'maxLearning', label: 'Most unmastered words in play', min: 0, max: 200, step: 1,
      hint: 'No new words are added while this many words in play are not mastered. 0 removes the limit.' },
    { key: 'masteredAt', label: 'Confidence that counts as mastered', pct: true, min: 10, max: 100, step: 1,
      hint: 'A word is mastered when both directions are at or above this.' },
    { key: 'curveExponent', label: 'Curve steepness', min: 0.5, max: 6, step: 0.1,
      hint: 'Chance of a card is (1 − confidence) to this power. 1 is linear; higher favours weak cards more.' },
    { key: 'minWeight', label: 'Lowest chance weight while learning', pct: true, min: 0, max: 100, step: 1,
      hint: 'A card close to mastered never drops below this weight, so it still comes up and can be finished. A new card weighs about 90%.' },
    { key: 'gain', label: 'Gain on a correct answer', pct: true, min: 1, max: 100, step: 1,
      hint: 'Share of the remaining gap to 100% that a correct answer closes.' },
    { key: 'almostFactor', label: 'Share of that gain for an “almost”', pct: true, min: 0, max: 100, step: 1 },
    { key: 'articleFactor', label: 'Confidence kept when the article is wrong or missing', pct: true, min: 0, max: 100, step: 1,
      hint: 'The word itself was right. 100% means no loss.' },
    { key: 'wrongFactor', label: 'Confidence kept after a wrong answer', pct: true, min: 0, max: 100, step: 1,
      hint: '50% halves the confidence.' },
    { key: 'cooldown', label: 'Questions before a word can return', min: 0, max: 20, step: 1 },
    { key: 'directionRun', label: 'Questions in a row in one direction', min: 0, max: 50, step: 1,
      hint: 'German → English for this many questions, then English → German, and so on. 0 mixes them freely.' },
    { key: 'picRound', label: 'Pictures after each round of both directions', min: 0, max: 6, step: 1,
      hint: 'After a run one way and a run the other way, this many single pictures of words in play. 0 switches them off.' },
    { key: 'picGap', label: 'Cards before the same picture comes again', min: 0, max: 200, step: 1,
      hint: 'In those picture rounds: a picture shown lately waits this many cards.' },
    { key: 'reviewShare', label: 'Questions reserved for mastered cards', pct: true, min: 0, max: 100, step: 1,
      hint: 'An upper limit: while few cards are mastered, review takes only their share of the pool.' },
    { key: 'maxGroupSize', label: 'Most new words from one topic in a row', min: 1, max: 50, step: 1,
      hint: 'New words arrive topic by topic. A bigger topic is split into parts that come back later.' },
    { key: 'continuationWeight', label: 'Roll weight of an unfinished topic', min: 0, max: 10, step: 0.5,
      hint: 'Other topics weigh 1. At 2, a topic you have started is twice as likely to be rolled next.' },
    { key: 'priorityIntroBoost', label: 'New-word boost for your notes and class words', min: 1, max: 20, step: 0.5,
      hint: 'A topic holding such words is this many times more likely to be rolled, and they lead their topic.' },
    { key: 'priorityQuestionBoost', label: 'Question boost for your notes and class words', min: 1, max: 10, step: 0.1,
      hint: 'While being learned, these words are asked this many times more often than others.' },
    { key: 'similarTogether', label: 'Lookalike words brought in with a new word', min: 0, max: 5, step: 1,
      hint: 'Words one letter apart, such as Lied and Leid, arrive together. 0 switches this off.' },
    { key: 'weakBelow', label: 'Weak word: confidence below', pct: true, min: 1, max: 100, step: 1,
      hint: 'A weak word gets a pink card and a “weak word” badge when it is asked.' },
    { key: 'weakMisses', label: 'Weak word: misses in a row', min: 1, max: 10, step: 1,
      hint: 'Both conditions must hold, in the direction being asked.' },
    { key: 'weakBoost', label: 'Question boost for a weak word', min: 1, max: 20, step: 0.5,
      hint: 'A weak card is asked this many times more often, on top of what its low confidence already gives.' },
    { key: 'balanceBoost', label: 'Boost for the direction asked less often', min: 1, max: 5, step: 0.1,
      hint: 'For each question one direction of a word is behind the other, it becomes this many times more likely, up to 3 steps. 1 switches it off.' },
    { key: 'fastSeconds', label: 'Seconds that make a right answer to a short word a fast one', min: 0, max: 30, step: 0.5,
      hint: 'Counted from the moment the question appears to Enter, first try only. This is for an answer of up to four letters. A fast answer gets a racing car and a bigger gain. 0 switches it off.' },
    { key: 'fastPerLetter', label: 'Seconds more for each further letter', min: 0, max: 5, step: 0.1,
      hint: 'Added for every letter after the fourth, spaces aside, and once more for an article (der, die, das) that has to be typed.' },
    { key: 'earlyShare', label: 'Share of new words that are function, linking and question words, while any are left', pct: true, min: 0, max: 95, step: 5,
      hint: 'Higher brings them all in sooner. 0 = no preference.' },
    { key: 'functionBoost', label: 'Gain of a function word (mich, am, zum …), against a regular word', min: 1, max: 5, step: 0.5,
      hint: 'Function words are asked German → English only and are learned faster.' },
    { key: 'fastBonus', label: 'Gain of a fast answer, against a regular one', min: 1, max: 3, step: 0.1 },
    { key: 'hintFactor', label: 'Share of the gain when the hint was used', pct: true, min: 0, max: 100, step: 5,
      hint: 'The left arrow shows the first letter of the answer. It multiplies whatever the answer would have earned.' },
    { key: 'momentumWindow', label: 'Answers the momentum looks back over', min: 5, max: 100, step: 1,
      hint: 'Momentum is the share of right first answers among your latest regular cards. Adventures, sentences, grammar and group rounds do not count.' },
    { key: 'momentumNew', label: 'Momentum that new words need', pct: true, min: 0, max: 100, step: 1,
      hint: 'On top of the average confidence. 0 removes the rule.' },
    { key: 'valveRight', label: 'Right answers after which new words come anyway', min: 0, max: 500, step: 5,
      hint: 'Counted while the confidence is there and only the momentum is short. 0 = never.' },
    { key: 'focusBelow', label: 'Momentum under which only your weakest words are asked', pct: true, min: 0, max: 100, step: 1,
      hint: 'The other words wait, and mastered words are not reviewed, until the momentum is back. 0 switches this off.' },
    { key: 'focusFloor', label: 'Momentum at which that set is smallest', pct: true, min: 0, max: 100, step: 1 },
    { key: 'focusMax', label: 'Weakest words asked just under that momentum', min: 1, max: 200, step: 1 },
    { key: 'focusMin', label: 'Weakest words asked at the lowest momentum', min: 1, max: 200, step: 1 },
    { key: 'focusEvery', label: 'Answers between two looks at the momentum', min: 1, max: 50, step: 1 },
    { key: 'quickNext', label: 'Seconds before the next card after a right answer', min: 0, max: 10, step: 0.1,
      hint: 'Only for a plain right answer on a word card. 0 = wait like after any other answer.' },
    { key: 'familiarAt', label: 'Familiar face: confidence from', pct: true, min: 1, max: 100, step: 1,
      hint: 'Every card wears a name for how well you know it: Stranger below this, then Familiar face, then Friend. A mastered word is a Close friend.' },
    { key: 'tilesBelow', label: 'Word part tiles: German card below this confidence', pct: true, min: 0, max: 100, step: 1,
      hint: 'A German card weaker than this is built from its word parts (or letters) instead of typed; up to Familiar face it starts with half the word. 0 = never.' },
    { key: 'friendAt', label: 'Friend: confidence from', pct: true, min: 1, max: 100, step: 1 },
    { key: 'oldFriendDays', label: 'Old friend: days its confidence takes to fade by half', min: 1, max: 365, step: 1,
      hint: 'A close friend becomes an old friend when both directions fade this slowly.' },
    { key: 'rustyBoost', label: 'Gain of a word that was a close friend once, times', min: 1, max: 3, step: 0.1,
      hint: 'A word you lost touch with comes back faster than a new word is learned.' },
    { key: 'groupTarget', label: 'Confidence that finishes a group round', pct: true, min: 10, max: 100, step: 1,
      hint: 'A group round (down arrow on a word of a group) runs until every card of the group is at or above this.' },
    { key: 'lagBoost', label: 'Chance of the direction that is a step behind, times', min: 1, max: 20, step: 0.5,
      hint: 'When one direction of a word is already a step ahead (say at the close-friend confidence) and the other is not, the one behind is asked this many times more often.' },
    { key: 'sentenceMomentum', label: 'Momentum that brings a round of sentences', pct: true, min: 0, max: 100, step: 1,
      hint: 'Short sentences made only of words you have mastered, to translate. Practice only. They come when your momentum is at least this. 0 switches them off.' },
    { key: 'sentenceCoolMin', label: 'Right answers between two rounds of sentences, at least', min: 0, max: 500, step: 1,
      hint: 'After a round, the next one waits for a number of right answers picked at random between this and the next setting.' },
    { key: 'sentenceCoolMax', label: 'Right answers between two rounds of sentences, at most', min: 0, max: 500, step: 1 },
    { key: 'sentenceCap', label: 'Answers without sentences before a round is due anyway', min: 0, max: 1000, step: 10, hint: 'Also when the momentum is low. 0 = never.' },
    { key: 'sentenceCount', label: 'Sentences in one round', min: 1, max: 10, step: 1 },
    { key: 'grammarChance', label: 'Chance of a grammar round after each answer', pct: true, min: 0, max: 100, step: 0.5,
      hint: 'German sentences made only of words you have mastered, each with a gap: type the verb in the right tense, or the noun in the plural. Practice only. 0 switches them off.' },
    { key: 'grammarCap', label: 'Answers without grammar before a round is due', min: 0, max: 1000, step: 10, hint: '0 leaves it to chance alone.' },
    { key: 'grammarCount', label: 'Sentences in one grammar round', min: 1, max: 10, step: 1 },
    { key: 'adventureChance', label: 'Chance of an adventure after each answer', pct: true, min: 0, max: 100, step: 0.5,
      hint: 'An adventure shows random German words from outside your words in play. One you guess right joins the game; the others are left for later. 0 switches adventures off.' },
    { key: 'adventureCap', label: 'Answers without an adventure before one is forced', min: 0, max: 1000, step: 10, hint: '0 leaves it to chance alone.' },
    { key: 'adventureWords', label: 'Words in one adventure', min: 1, max: 50, step: 1 },
    { key: 'voiceWrongFactor', label: 'Confidence kept after a wrong answer in voice mode', pct: true, min: 0, max: 100, step: 5,
      hint: 'Higher than when typing, because the microphone sometimes mishears a right answer.' },
    { key: 'voiceSilence', label: 'Seconds of silence that mean “I don’t know” in voice mode', min: 2, max: 30, step: 1 },
    { key: 'listenShare', label: 'Listening cards among German → English reviews of mastered words', pct: true, min: 0, max: 100, step: 5,
      hint: 'The word is only heard, not shown. How often a mastered word comes this way (100 = always). Below 100, it still comes by ear every time until you got it right once. 0 switches listening off.' },
    { key: 'listenWrongFactor', label: 'Confidence kept after missing a word by ear', pct: true, min: 0, max: 100, step: 1 },
    { key: 'unheardBoost', label: 'Review chance of a mastered word not yet got by ear', min: 1, max: 5, step: 0.1,
      hint: 'Against a word you already got right by ear. 1 means no difference.' },
    { key: 'burstCount', label: 'Right answers in a short time that send a card away', min: 0, max: 20, step: 1,
      hint: 'Counted per direction, practice rounds aside. Wrong answers do not count. 0 removes the rule.' },
    { key: 'burstWindow', label: 'That short time, and how long the card stays away, in minutes', min: 0, max: 120, step: 1 },
    { key: 'quickWindow', label: 'Minutes that count as "asked again right away"', min: 0, max: 60, step: 0.5,
      hint: 'A right answer this soon after the word was last asked, in either direction, earns less. 0 removes the rule.' },
    { key: 'quickFactor', label: 'Share of the gain for such a quick repeat', pct: true, min: 0, max: 100, step: 5 },
    { key: 'masterGap', label: 'Minutes a word must rest before it can be mastered', min: 0, max: 1440, step: 1,
      hint: 'On top of the confidence, mastering needs one right answer given at least this long after the word was last asked. A word waiting for that is asked first once it has rested. 0 removes the rule.' },
    { key: 'halfLifeStart', label: 'Days until an untouched word loses half its confidence', min: 0, max: 60, step: 0.5,
      hint: 'Confidence fades with time since the last answer. This is where a word starts. 0 switches fading off.' },
    { key: 'halfLifeGrowth', label: 'Growth of that time on a right answer after a break', min: 1, max: 5, step: 0.1,
      hint: 'Each right answer after a break multiplies the time by this, so proven words fade slowly. A wrong answer divides it.' },
    { key: 'halfLifeMax', label: 'Longest such time, in days', min: 1, max: 365, step: 1 },
    { key: 'gapShare', label: 'Break that counts, as a share of that time', pct: true, min: 0, max: 300, step: 5,
      hint: 'A right answer after at least this long shows the word was not forgotten: the fading is undone before the gain. A mastered word is also left out of reviews until this long has passed.' },
    { key: 'autoNext', label: 'Seconds before the next card comes by itself', min: 0, max: 60, step: 1,
      hint: 'Counted from the moment the answer is shown. Enter still moves on at once. 0 waits for Enter.' },
    { key: 'a1Total', label: 'Words in the A1 vocabulary', min: 0, max: 3000, step: 10,
      hint: 'The base of the “% to A1” figure. 0 uses every A1 word in the game.' }
  ];

  // ------------------------------------------------------------ saved data
  // Everything is kept in this browser's local storage: confidence of every
  // card, the pool, settings, the chosen voice and the class words.

  let data = load();
  if (HEB) HEB.points = !!(HE && data.points);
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
    const out = { pv: 14, state: freshState(), params: Object.assign({}, E.DEFAULTS), voiceURI: '', muted: false, sound: true, points: false, mode: 'class', voiceMode: false, art: { due: [] }, custom: [], classIds: {},
      adv: { since: 0, pending: false, queue: [], total: 0, won: 0, retry: null, summary: '' },
      sent: { since: 0, pending: false, queue: [], total: 0, right: 0, recent: [], flagged: [], summary: '', conf: {}, qa: qaFresh() },
      gram: { since: 0, pending: false, queue: [], total: 0, right: 0, recent: [], miss: {}, summary: '' },
      mom: { hist: [], valve: 0, focus: null, tick: 0 },
      groupIds: {}, groupDone: {}, verbs: {}, vsort: {}, group: null, ignored: {}, debug: false, resetV: RESET_V, lazy: LZ ? LZ.clean() : {} };
    if (saved && saved.state && saved.state.cards) {
      out.custom = cleanCustom(saved.custom);
      out.classIds = saved.classIds && typeof saved.classIds === 'object' ? saved.classIds : {};
      out.state = E.reconcile(saved.state, BASE.concat(out.custom));
      FIELDS.forEach(function (f) {
        const v = saved.params && saved.params[f.key];
        if (typeof v === 'number' && isFinite(v)) out.params[f.key] = v;
      });
      if (out.params.a1Total === 650) out.params.a1Total = 0; // the earlier fixed default
      if (Math.abs(out.params.groupTarget - 0.70) < 1e-9) out.params.groupTarget = 0.55;
      // more variety: the earlier defaults move to the new ones (a value set by hand stays)
      [['wave1', 4, 8], ['wave2', 3, 4], ['wave3', 3, 4], ['waveThreshold', 0.5, 0.4], ['expansionThreshold', 0.6, 0.45], ['wordsPerExpansion', 3, 4], ['maxLearning', 15, 25], ['cooldown', 3, 5], ['skillQuick', 5, 16], ['skillQuick', 8, 16], ['keyHelpFactor', 0.25, 0.5], ['skillStart', 2, 1]].forEach(function (x) {
        if (Math.abs(out.params[x[0]] - x[1]) < 1e-9) out.params[x[0]] = x[2];
      });   // the earlier default: groups pass in about half the answers now
      E.upgrade(out.state, out.params); // cards from before fading start their clock now
      // Version 2 starts smaller (3 words, then 3 at a time). A game that had
      // barely begun under the old sizes restarts with the new ones.
      if (!(saved.pv >= 2)) {
        out.params.initialWords = E.DEFAULTS.initialWords;
        out.params.wordsPerExpansion = E.DEFAULTS.wordsPerExpansion;
        if ((out.state.q || 0) < 40) out.state = freshState();
      }
      out.art = { due: saved.art && Array.isArray(saved.art.due) ? saved.art.due.filter(function (x) { return x && x.id; }) : [] };   // nouns whose article is to be asked
      out.misses = saved.misses && typeof saved.misses === 'object' ? saved.misses : {};   // last wrong answers per card
      out.voiceURI = saved.voiceURI || '';
      out.muted = !!saved.muted;
      out.sound = saved.sound !== false;
      out.points = saved.points === true;   // Hebrew: show vowel points (nikud) on the words
      if (typeof saved.voiceMode === 'boolean') out.voiceMode = saved.voiceMode;
      if (saved.gram && Array.isArray(saved.gram.recent)) {
        out.gram.since = +saved.gram.since || 0;
        out.gram.recent = saved.gram.recent.map(String);
        out.gram.miss = saved.gram.miss && typeof saved.gram.miss === 'object' ? saved.gram.miss : {};
      }
      if (saved.sent && Array.isArray(saved.sent.recent)) {
        out.sent.since = +saved.sent.since || 0;
        out.sent.cool = +saved.sent.cool || 0;
        out.sent.need = saved.sent.need >= 0 ? +saved.sent.need : -1;
        out.sent.recent = saved.sent.recent.map(String);
        out.sent.flagged = Array.isArray(saved.sent.flagged) ? saved.sent.flagged.map(String) : [];
        // each sentence's own confidence (engine.js, sentConf): it picks the card form, from heard ordering up to writing
        const cf = saved.sent.conf && typeof saved.sent.conf === 'object' && !Array.isArray(saved.sent.conf) ? saved.sent.conf : {};
        Object.keys(cf).forEach(function (k) { const r = E.sentClean(cf[k]); if (r) out.sent.conf[k] = r; });
        // version 13: the earlier ladder (1 ordered right, -1 went wrong) becomes a confidence
        const ord = !(saved.pv >= 13) && saved.sent.ord && typeof saved.sent.ord === 'object' && !Array.isArray(saved.sent.ord) ? E.sentMigrate(saved.sent.ord, Date.now()) : {};
        Object.keys(ord).forEach(function (k) { if (!out.sent.conf[k]) out.sent.conf[k] = ord[k]; });
        out.sent.hist = Array.isArray(saved.sent.hist) ? saved.sent.hist.map(function (x) { return x ? 1 : 0; }).slice(-10) : [];   // the last sentences: clean or not
        out.sent.qa = qaLoad(saved.sent.qa);   // the question and answer cards: each pair's confidence, the last ones shown
      }
      if (saved.adv && Array.isArray(saved.adv.queue)) {
        out.adv = { since: +saved.adv.since || 0, pending: !!saved.adv.pending, queue: saved.adv.queue.map(String), total: +saved.adv.total || 0,
          won: +saved.adv.won || 0, retry: saved.adv.retry && saved.adv.retry.id ? { id: String(saved.adv.retry.id), tries: +saved.adv.retry.tries || 1 } : null, summary: '' };
      }
      const obj = function (x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; };
      if (saved.mom && Array.isArray(saved.mom.hist)) {
        out.mom = { hist: saved.mom.hist.map(function (x) { return x ? 1 : 0; }).slice(-100), valve: +saved.mom.valve || 0,
          focus: Array.isArray(saved.mom.focus) ? saved.mom.focus.map(String) : null, tick: +saved.mom.tick || 0,
          newRun: +saved.mom.newRun || 0, hold: +saved.mom.hold || 0 };
      }
      out.groupIds = obj(saved.groupIds);
      out.groupDone = obj(saved.groupDone);
      out.verbs = obj(saved.verbs);
      out.vsort = obj(saved.vsort);   // the sorting steps before a verb's tenses are written
      out.vmiss = obj(saved.vmiss);
      out.vmix = obj(saved.vmix);
      out.vcoach = obj(saved.vcoach);
      out.vdoneAt = obj(saved.vdoneAt);
      out.gclean = obj(saved.gclean);
      out.games = {};   // the arcade's mini-games: best stars and plays, per game
      Object.keys(obj(saved.games)).forEach(function (k) { const g = saved.games[k]; if (g && typeof g === 'object') out.games[k] = { best: Math.max(0, Math.min(3, +g.best || 0)), plays: +g.plays || 0 }; });
      out.matchHint = !!saved.matchHint;
      if (LZ) out.lazy = LZ.clean(saved.lazy);   // the lazy list, the lazy vocabulary and the bonus card's count
      if (saved.ease) out.ease = E.easeClean(saved.ease);   // the ease break's window: kept over a reload (a break due comes after it)
      if (saved.pics && Array.isArray(saved.pics.recent)) out.pics = { recent: saved.pics.recent.map(String).slice(-10) };   // the pictures shown last, not again soon
      if (saved.picr) out.picr = E.picRoundClean(saved.picr);   // the picture round after each cycle: when the last came, when each picture was shown
      out.resetV = +saved.resetV || 0;
      if (out.resetV < RESET_V || saved.needStart) out.needStart = true;   // a major version: the words stay, the start (level and steps) comes again
      out.ss = obj(saved.ss);
      if (Array.isArray(saved.heard)) { out.heard = saved.heard.filter(function (x) { return typeof x === 'string'; }); out.heardAt = +saved.heardAt || 0; }
      if (saved.me && typeof saved.me === 'object') out.me = { name: typeof saved.me.name === 'string' ? saved.me.name.slice(0, 30) : '' };
      if (saved.starter && typeof saved.starter === 'object') out.starter = { done: !!saved.starter.done, lv: +saved.starter.lv || 0, eased: obj(saved.starter.eased), endAt: +saved.starter.endAt || 0, lagoon: +saved.starter.lagoon || 0 };
      if (saved.struggle && Array.isArray(saved.struggle.hist)) out.struggle = saved.struggle;
      if (saved.gcard && typeof saved.gcard === 'object') out.gcard = { last: +saved.gcard.last || -1e9, seen: obj(saved.gcard.seen) };   // which group cards came when: kept over a reload
      out.ignored = obj(saved.ignored);
      if (saved.sus) out.sus = susClean(saved.sus);   // [suspect] the lineup cards' count and last results
      out.debug = !!saved.debug;
      if (saved.group && (saved.group.kind === 'words' || saved.group.kind === 'verb') && typeof saved.group.id === 'string') out.group = { kind: saved.group.kind, id: saved.group.id, last: null, at: +saved.group.at || 0, matched: !!saved.group.matched, pic: +saved.group.pic || 0, sing: {}, ok: obj(saved.group.ok) };
      if (out.group) Object.keys(obj(saved.group.sing)).forEach(function (id) { if (saved.group.sing[id] === 2) out.group.sing[id] = 2; });   // a word's own picture counts once it was played through (one on screen at a reload comes again)
      if (out.group) {   // the matching in two waves: which wave, and its first words (an older save already matched: all its words are met)
        const wv = saved.group.wave;
        if (wv === 0 || wv === 1 || wv === 2) out.group.wave = wv; else if (out.group.matched) out.group.wave = 0;
        if (Array.isArray(saved.group.w1)) out.group.w1 = saved.group.w1.filter(function (x) { return typeof x === 'string'; });
        if (out.group.wave === 1 && !(out.group.w1 && out.group.w1.length)) out.group.wave = 0;
      }
      out.mode = saved.mode === 'a2' || saved.mode === 'class' ? saved.mode : (saved.classMode ? 'class' : 'a1');
      // Version 3: class mode is the default and a pool starts with 5 words.
      if (!(saved.pv >= 14)) {   // version 14: runs of 3 one way (was 5), then a few pictures
        if (out.params.directionRun === 5) out.params.directionRun = 3;
        const r = out.state.run, len = Math.round(out.params.directionRun);
        if (r && r.left > len) r.left = len;   // a run under way ends at the new length
      }
      if (!(saved.pv >= 12)) {   // version 12: a sentence round after 3 to 10 right answers
        if (out.params.sentenceCoolMin === 12 || out.params.sentenceCoolMin === 20) out.params.sentenceCoolMin = 3;
        if (out.params.sentenceCoolMax === 18 || out.params.sentenceCoolMax === 30) out.params.sentenceCoolMax = 10;
      }
      if (!(saved.pv >= 11)) {   // version 11: sentence rounds come more often
        if (out.params.sentenceMomentum === 0.75) out.params.sentenceMomentum = 0.65;
        if (out.params.sentenceCoolMin === 20) out.params.sentenceCoolMin = 12;
        if (out.params.sentenceCoolMax === 30) out.params.sentenceCoolMax = 18;
      }
      if (!(saved.pv >= 10) && out.params.friendAt === 0.65) out.params.friendAt = 0.5;   // version 10: a friend from 50% (its meaning)
      if (!(saved.pv >= 9) && out.params.sentenceCap === 60) out.params.sentenceCap = 100;   // version 9: sentences follow the momentum; the cap is only a safety net
      if (!(saved.pv >= 8) && out.params.knownConfidence === 0.70) out.params.knownConfidence = 0.80;   // version 8: a word known at first sight starts at 80%
      if (!(saved.pv >= 7) && out.params.friendAt === 0.55) out.params.friendAt = 0.65;   // version 7: a friend from 65%
      if (!(saved.pv >= 6) && out.params.autoNext > 0) out.params.autoNext = Math.min(60, out.params.autoNext * 2);   // version 6: twice the time before the next card
      if (!(saved.pv >= 5)) {   // version 5: new words come sooner
        out.params.maxLearning = E.DEFAULTS.maxLearning;
        out.params.expansionThreshold = E.DEFAULTS.expansionThreshold;
      }
      if (!(saved.pv >= 4)) out.params.listenShare = E.DEFAULTS.listenShare;   // version 4: mastered words always come by ear
      if (!(saved.pv >= 3)) {
        out.mode = 'class';
        if (out.params.initialWords < E.DEFAULTS.initialWords) out.params.initialWords = E.DEFAULTS.initialWords;
      }
    }
    if (ONE) out.mode = 'he';   // one mode: the whole list of the course
    // the sticker book (stickers.js), kept for good; a save from before it is filled from what the player knows, quietly
    out.stickers = window.KW_STICKERS ? window.KW_STICKERS.clean(saved && saved.stickers, !!(saved && saved.state && saved.state.cards)) : null;
    return out;
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }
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
    ((data.state && data.state.introduced) || []).forEach(function (id) { met[id] = true; });
    data.custom = data.custom.filter(function (w) { return !taken[w.id] && (met[w.id] || !sentenceLike(w.de)); });
    WORDS = BASE.concat(data.custom);
    byId = {}; prio = {}; a1Pool = {}; a2Pool = {}; literal = null;
    WORDS.forEach(function (w) {
      byId[w.id] = w;
      const lagoon = !!(data.lazy && data.lazy.from && data.lazy.from[w.id]);   // a word that joined from the Lazy Lagoon: asked in every mode
      w.priority = !!(w.mine || w.core || data.classIds[w.id] || data.groupIds[w.id] || lagoon);   // a practiced group stays in the vocabulary
      // An ignored word ("I know it already") is in no mode: never asked, never brought in.
      const out = !!data.ignored[w.id];
      if (w.priority && !out) prio[w.id] = true;
      // The normal mode leaves out the words that only the A2 list brought in,
      // unless one of them was marked as a class word.
      if ((!w.a2new || w.priority) && !out) a1Pool[w.id] = true;
      if ((w.a2 || lagoon) && !out) a2Pool[w.id] = true;
      // A function word is asked German -> English only: a card the other way, from before, goes.
      if (w.fn && data.state && data.state.cards) delete data.state.cards[w.id + '|e2d'];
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
    if (!speaking()) { sayNow(word); return; }
    const until = Date.now() + 4000;
    sayWait = setInterval(function () {
      if (speaking() && Date.now() < until) return;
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
    const head = new DataView(new ArrayBuffer(44)), put = function (at, s) { for (let i = 0; i < s.length; i++) head.setUint8(at + i, s.charCodeAt(i)); };
    put(0, 'RIFF'); head.setUint32(4, 36 + n * 2, true); put(8, 'WAVEfmt '); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 1, true);
    head.setUint32(24, rate, true); head.setUint32(28, rate * 2, true); head.setUint16(32, 2, true); head.setUint16(34, 16, true); put(36, 'data'); head.setUint32(40, n * 2, true);
    const bytes = new Uint8Array(44 + n * 2);
    bytes.set(new Uint8Array(head.buffer), 0);
    bytes.set(new Uint8Array(pcm.buffer), 44);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return 'data:audio/wav;base64,' + btoa(bin);
  }
  window.kwClip = fxClip;   // for tests
  window.kwClass = function (text) { return loadDict().then(function () { return analyseClassText(text); }); };   // for tests
  // Each answer sound has an audio element of its own with a fixed source,
  // made ready ("primed") by the first touches. A phone only lets a sound
  // start from the lift of a finger, and the keys of the game's keyboard act
  // on the press: so a sound that was refused there is kept for a moment and
  // started by the lift that follows.
  function fxEl(name) {
    if (fx.els[name]) return fx.els[name];
    const uri = name === 'fast' ? fxClip([[1046.5, 0], [1318.5, 0.07], [1568, 0.14], [2093, 0.21], [2637, 0.3]], 'sine', 0.85, 0.22)   // a fast answer: a bright run up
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
    const el = fxEl(name);
    el.real = true;
    el.muted = false;
    const rate = name === 'chime' ? fx.rate || 1 : 1;   // the lagoon's combo: the chime a little higher with each right swipe
    try { el.preservesPitch = el.webkitPreservesPitch = el.mozPreservesPitch = false; el.playbackRate = rate; } catch (e) { /* a plain chime */ }
    try { el.currentTime = 0; } catch (e) { /* not loaded yet */ }
    const p = el.play();
    if (p && p.then) p.then(function () { el.primed = true; }, function () {});
  }
  // A word said next waits for the answer sound to ring out (the sound first, then the word), on every device
  function fxDur(name) { return name === 'chime' ? 150 : name === 'nope' ? 320 : name === 'fast' ? 290 :   // the word follows the right-answer sound quickly (a third of the old pause)
     name === 'tick' ? 150 : name === 'miss' ? 210 : name === 'win' ? 900 : name === 'pop' ? 140 : name === 'joined' ? 2300 : 520; }
  function afterFx(fn) {
    const w = (fx.until || 0) - Date.now();
    if (w > 0) setTimeout(fn, Math.min(w, 2400) + 20); else fn();
  }
  function fxPlay(name) {
    fx.until = Math.max(fx.until || 0, Date.now() + fxDur(name));
    if (!COARSE) return false;
    try {
      if (name !== 'tick' && name !== 'miss' && name !== 'pop' && !fx.keep) { try { if (playFin) playFin('stop'); if (player && !player.paused) player.pause(); if (synth && synth.speaking) synth.cancel(); } catch (e) { /* nothing playing */ } }   // the answer sound wins over a word still being said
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
      if (Ctx) { audio = audio || new Ctx(); if (audio.state === 'suspended') audio.resume(); }
      if (!COARSE) return;
      // the sound of the press that came just before this lift, if the phone did not let it start
      const pend = fx.pending;
      if (pend && Date.now() - pend.at < 900) {
        // refused at the press: now; but not over the answer already being said (a phone would stop the word for it)
        if (fxEl(pend.name).paused && !(playFin && !player.paused)) { fxStart(pend.name); fx.until = Date.now() + 520; }
        else fx.pending = null;   // it is sounding
        return;
      }
      fx.pending = null;
      if (Date.now() < (fx.until || 0)) return;   // one is sounding: leave it
      ['chime', 'buzz', 'nope', 'fast', 'tick', 'miss', 'joined', 'win', 'pop', 'sticker'].forEach(function (name) {   // every answer sound made ready by a touch: a phone refuses an unready one started a moment after the finger left (the lagoon's celebration)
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
  function chime(step) {
    if (!data.sound) return;
    const rate = step > 0 ? Math.pow(2, CHIME_STEPS[Math.min(step, CHIME_STEPS.length - 1)] / 12) : 1;
    fx.rate = rate;
    try { if (fxPlay('chime')) return; } finally { fx.rate = 1; }
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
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
        gain.connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    } catch (e) { /* no sound available */ }
  }

  // The arcade's own sounds: a little fanfare for a game won, a short bright pop for a burst
  const WIN_NOTES = [[523.25, 0], [659.25, 0.1], [783.99, 0.2], [1046.5, 0.32], [1318.5, 0.44]], POP_NOTES = [[1567.98, 0], [2349.3, 0.025]];
  // A word check passed: a rising run (C E G C E G), a full chord held over a low C, and a long sparkle of high notes: about 2.6 s
  const JOIN_NOTES = [[523.25, 0], [659.25, 0.09], [783.99, 0.18], [1046.5, 0.27], [1318.5, 0.36, 0.9], [1567.98, 0.45, 0.9],
    [261.63, 0.6, 0.7], [523.25, 0.6, 0.8], [659.25, 0.6, 0.7], [783.99, 0.6, 0.7], [1046.5, 0.6, 0.8],
    [2093, 0.7, 0.5], [3136, 0.82, 0.4], [2637, 0.95, 0.45], [4186, 1.08, 0.3], [3136, 1.22, 0.35], [2637, 1.38, 0.3], [3520, 1.55, 0.25], [4186, 1.75, 0.2]];
  function tones(name, notes, shape, peak, len) {
    if (!data.sound || fxPlay(name)) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
      const now = audio.currentTime;
      notes.forEach(function (note) {
        const osc = audio.createOscillator(), gain = audio.createGain(), t = now + note[1];
        osc.type = shape;
        osc.frequency.value = note[0];
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(peak * (note[2] || 1), t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc.connect(gain);
        gain.connect(audio.destination);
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
    if (!data.sound) return;
    if (fxPlay('buzz')) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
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
        gain.connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.32);
      });
    } catch (e) { /* no sound available */ }
  }

  // A softer, shorter "not this": a wrong guess at a new word, a copy that is not the word yet.
  function nope() {
    if (!data.sound) return;
    if (fxPlay('nope')) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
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
        gain.connect(audio.destination);
        osc.start(t);
        osc.stop(t + 0.22);
      });
    } catch (e) { /* no sound available */ }
  }

  // A fast answer: a short rising whoosh with a bright ping on top.
  function zoom() {
    if (!data.sound) return;
    if (fxPlay('fast')) return;   // a phone: the clip (tones made live stay silent there)
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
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
      noise.connect(band); band.connect(ng); ng.connect(audio.destination);
      noise.start(now); noise.stop(now + len);
      [[1046.5, 0.16], [1318.5, 0.23], [1568, 0.3], [2093, 0.37], [2637, 0.46]].forEach(function (n) {   // C6 E6 G6 C7 E7: a bright run up
        const osc = audio.createOscillator(), g = audio.createGain(), t = now + n[1];
        osc.type = 'sine'; osc.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
        osc.connect(g); g.connect(audio.destination);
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
    const under = !$('groupBar').hidden ? $('groupBar') : !$('momBar').hidden ? $('momBar') : null;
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
    if (!data.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      if (audio.state === 'suspended') audio.resume();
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
        gain.connect(audio.destination);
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
  let holdTimer = null;
  function endHold() { clearTimeout(holdTimer); holdTimer = null; }
  function autoNext(ms) {
    endHold();
    if (!voiceOn()) return;   // typing: the card waits for Enter, always
    if (mode !== 'feedback' || !(ms > 0)) return;
    holdTimer = setTimeout(function () {
      holdTimer = null;
      if (mode === 'feedback' && !anyDialogOpen()) next();
    }, ms);
  }
  function celebrate() {
    fanfare();
    confetti();
    autoNext(CELEBRATE_MS);
  }

  // ------------------------------------------------------------ game state

  let mode = 'idle';      // 'intro' | 'question' | 'feedback' | 'idle'
  let current = null;     // { word, dir }
  let flash = '';
  let goEn = 'check';   // the go button's word in English (it is shown in the player's language)

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function meanings(word) { return word.en.join(' / '); }
  function anyDialogOpen() { return $('settings').open || $('words').open || $('menu').open || !!(CO.isOpen && CO.isOpen()); }
  function typing() { return mode === 'question' || mode === 'intro' || mode === 'copy'; }
  function verbCard() { return !!(current && current.gram && current.gram.verb); }   // a card of a verb's tenses (its group round)
  function germanVisible() {
    return mode === 'intro' || mode === 'feedback' || mode === 'copy' || (mode === 'question' && current.dir === 'd2e');
  }
  // (never while a game is open: a click in the game would put the keys into the answer box behind it)
  function focusAnswer() { if (typing() && !anyDialogOpen() && !document.body.classList.contains('kwg-on')) { try { $('answer').focus({ preventScroll: true }); } catch (e) { $('answer').focus(); } } }

  let friendsShown = null;   // the friends count last shown (a new friend: a small "+1")
  function renderStats() {
    const s = E.stats(data.state, WORDS, data.params, modeOnly(), data.mode);
    const box = $('stats');
    box.textContent = '';
    // One small tile per count: the number, and under it what it counts.
    const tile = function (num, label, cls, title, click) {
      const d = el(click ? 'button' : 'span', 'stat ' + cls);
      if (click) { d.type = 'button'; d.addEventListener('click', click); }
      d.appendChild(el('b', '', String(num)));
      d.appendChild(el('span', '', label));
      if (title) d.title = title;
      box.appendChild(d);
      return d;
    };
    const fr = E.friends(data.state, data.params);
    const grew = friendsShown !== null && fr > friendsShown;
    friendsShown = fr;
    tile('★ ' + s.mastered, T(s.mastered === 1 ? 'close friend' : 'close friends'), 's-close', T('Words you know in both directions. Open the list'), function () { openWords('mastered'); });
    const ft = tile(fr, T(fr === 1 ? 'friend' : 'friends'), 's-friends', T('Words whose meaning you know at {p} or more, close friends and lost-touch words included: the size of your vocabulary', { p: pct(data.params.friendAt) }));
    if (grew) {   // a new friend: the count gives a little hop and a "+1" floats up from it
      ft.classList.add('grew');
      ft.appendChild(el('i', 'plus1', '+1'));
    }
    if (s.refresh > 0) tile(s.refresh, T('lost touch'), 's-rusty', T('Close friends once, faded with time since.'));
    // How far the vocabulary of the current mode is mastered: only that one.
    // How far the vocabulary of the current mode is known: friends and above, in that mode only.
    const isIn = function (id) { return data.state.introduced.indexOf(id) >= 0 && E.isFriend(data.state, id, data.params); };
    let share, count, what = 'A1 vocabulary';
    if (data.mode === 'a1' && !ONE) {
      const got = WORDS.filter(function (w) { return w.lvl === 'A1' && isIn(w.id); }).length;
      share = s.a1Total > 0 ? Math.min(100, 100 * got / s.a1Total) : 0;
      count = got + '/' + s.a1Total;
    } else {
      const only = modeOnly();
      const ids = Object.keys(only).filter(function (id) { return only[id] && byId[id]; });
      const done = ids.filter(isIn).length;
      share = ids.length ? 100 * done / ids.length : 0;
      count = done + '/' + ids.length;
      what = ONE ? (T.on && T.on() ? 'vocabulary' : LNAME + ' vocabulary') : data.mode === 'a2' ? 'A2 vocabulary' : 'class vocabulary';
    }
    tile((share >= 10 ? Math.round(share) : Math.round(share * 10) / 10) + '%', T('of ' + what) + ' · ' + count, 's-share', T('Friends and close friends out of all words of this mode'));
    $('barFill').style.width = Math.min(100, share) + '%';

    const pool = $('pool');
    pool.textContent = '';
    if (flash) { debugLog('Message', [flash]); flash = ''; }   // messages of the game go to the details pane only
    let line = T(s.pool === 1 ? 'Playing vocabulary of {n} word' : 'Playing vocabulary of {n} words', { n: s.pool });
    if (s.wave) line += T(' · {n} more join with the next wave', { n: s.wave.next });
    else if (!(s.remaining > 0)) line += T(data.mode === 'class' ? ' · every class word is in play' : data.mode === 'a2' ? ' · every A2 word is in play' : ' · every word of the list is in play');
    pool.appendChild(document.createTextNode(line));
    renderMeters(s);
    renderOffer();
    $('openSettings').textContent = T(data.group ? 'leave the round' : 'settings');
    $('keyIgnore').hidden = !ignorable();
    if (data.debug) { const at = $('debug').scrollTop; renderDebug(); $('debug').scrollTop = at; }
  }

  // ------------------------------------------------------------- momentum
  // The share of right first answers among the latest regular cards. New
  // words need it on top of the confidence, and while it is low the game
  // narrows to the weakest words and widens again as it recovers.
  function momentum() {
    const h = data.mom.hist;
    if (h.length < Math.min(10, Math.round(data.params.momentumWindow))) return null;   // too few answers to tell
    return h.reduce(function (x, y) { return x + y; }, 0) / h.length;
  }
  // The two lights that new words need, and what else may hold them back.
  function lights(s) {
    const p = data.params, limit = Math.round(p.maxLearning), m = momentum();
    const blocked = !s.wave && s.remaining > 0 && limit > 0 && s.unfinished >= limit;
    const avg = s.wave ? s.wave.average : s.windowAverage, need = s.wave ? s.wave.threshold : p.expansionThreshold;
    return { m: m, avg: avg, need: need, blocked: blocked,
      conf: !s.wave && s.remaining > 0 && !blocked && avg >= need,
      mom: m === null || !(p.momentumNew > 0) || m >= p.momentumNew };
  }
  function startSize() {
    const p = data.params;
    return Math.round(p.wave1) > 0 ? Math.round(p.wave1) + Math.round(p.wave2) + Math.round(p.wave3) : Math.round(p.initialWords);
  }
  // May the pool grow now? Always while it is still being started, when
  // nothing is left to learn, or when the valve has counted far enough.
  // New words come in short waves: after a few in a row, practice comes first (both sides of them get asked).
  function paceParams() { return E.pace(data.params, data.mom.hist).params; }   // the params, with new words sooner for a player who gets nearly all right
  function newHold() { return (data.mom.hold || 0) > 0; }
  function shownOnly(base) {
    const out = {};
    let any = false;
    data.state.introduced.forEach(function (id) { if (data.state.shown[id] && (!base || base[id])) { out[id] = true; any = true; } });
    return any ? out : null;
  }
  function newWordsAllowed() {
    if (newHold()) return false;
    const s = E.stats(data.state, WORDS, data.params, modeOnly(), data.mode), l = lights(s);
    if (l.mom || s.wave || s.pool < startSize() || s.unfinished === 0) return true;
    return data.params.valveRight > 0 && data.mom.valve >= data.params.valveRight;
  }
  function refocus() {
    const size = E.focusSize(data.params, momentum());
    const ids = size > 0 ? E.weakest(data.state, data.params, modeOnly(), size) : [];
    data.mom.focus = ids.length ? ids : null;
  }
  // The words asked while the momentum is low, or null for all of the mode.
  function focusOnly() {
    const f = data.mom.focus, only = modeOnly();
    if (!f) return null;
    const out = {};
    let n = 0;
    f.forEach(function (id) { if (only[id] && byId[id]) { out[id] = true; n++; } });
    return n ? out : null;
  }
  function recordMomentum(right) {
    const m = data.mom, p = data.params;
    if (m.hold > 0) m.hold--;   // a practice card after a wave of new words
    m.newRun = 0;
    m.hist.push(right ? 1 : 0);
    const keep = Math.max(5, Math.round(p.momentumWindow));
    if (m.hist.length > keep) m.hist = m.hist.slice(-keep);
    const l = lights(E.stats(data.state, WORDS, p, modeOnly(), data.mode));
    if (l.mom) m.valve = 0; else if (l.conf && right) m.valve++;
    m.tick++;
    if (m.tick % Math.max(1, Math.round(p.focusEvery)) === 0 || (m.focus && E.focusSize(p, momentum()) === 0)) refocus();
  }
  function meter(id, name, share, mark, value, cls) {
    const row = $(id);
    row.hidden = false;
    row.className = 'meter' + (cls ? ' ' + cls : '');
    row.children[0].textContent = name;
    row.children[1].firstChild.style.width = Math.round(100 * Math.max(0, Math.min(1, share))) + '%';
    const tick = row.children[1].lastChild;
    tick.hidden = !(mark > 0 && mark < 1);
    tick.style.left = Math.round(100 * mark) + '%';
    row.children[2].textContent = value;
  }
  // The group bar under the card. Every right answer in a group round (a word, a picture's word, a sentence) sends a burst of
  // blue sparks from the card into the end of the bar's fill (rounds.js KW_SPARKS), and the bar grows as they land; a right
  // answer that did not move it (a card already done for the round) still sends a few. No number is shown: the bar is the feedback.
  let gbLast = { id: null, show: 0, real: 0, t: null }, gbHit = false;
  function groupHitMark() { if (data.group) gbHit = true; }   // a right answer: the next drawing of the bar sparks
  function renderMeters(s) {
    const p = data.params, note = $('mNote');
    $('meters').hidden = mode === 'idle';
    const ag = activeGroup(), g = ag && ag.kind !== 'verb' ? ag : null;   // tenses show no bar (their warm-ups included)
    const bar = $('groupBar');
    bar.hidden = !g;
    $('momBar').hidden = !!g || mode === 'idle';
    if (matchOn()) matchFit();   // the bar under the card takes room from a matching board
    const hit = gbHit;
    gbHit = false;
    if (g) {   // a group round: how close it is to its end, in a bar of its own under the card
      $('meters').hidden = true;
      $('gbName').textContent = T(g.title);
      $('gbPct').textContent = '';   // no number: the bar says it
      const run = data.group && data.group.again, real = run ? E.againShare(run) : g.progress, key = g.key + (run ? '|again' : '');
      const same = gbLast.id === key, show = E.barShow(same ? gbLast : null, real), grew = same && show > gbLast.show + 0.001;
      const fill = $('gbFill'), w = (100 * show).toFixed(1) + '%';
      clearTimeout(gbLast.t);
      const land = hit && same && window.KW_SPARKS ? window.KW_SPARKS(fill.parentNode, show, { tone: 'blue', quick: true, small: !grew }) : 0;
      gbLast = { id: key, show: show, real: real, t: null };
      if (land) {   // the bar grows as the sparks land, then glows once
        if (grew) gbLast.t = setTimeout(function () { fill.style.width = w; }, Math.round(land * 0.55));
        setTimeout(function () { bar.classList.remove('gb-land'); void bar.offsetWidth; bar.classList.add('gb-land'); }, land);
      } else fill.style.width = w;
      bar.classList.toggle('full', real >= 1);
      const open = groupOpenCards(g).length;
      $('gbNote').textContent = run ? T('Each card once more') + T(' · Esc leaves, progress is kept') : (open ? T('{a} of {b} cards not familiar enough yet', { a: open, b: g.cards.filter(function (c) { return !c.side; }).length }) : T('Every card is familiar enough now')) + T(' · Esc leaves, progress is kept');
      return;
    }
    const l = lights(s);
    // Momentum: a ball that rolls along a bar under the card, red at the left, green at the right.
    $('mMom').hidden = true;
    const m = l.m, mb = $('momBar'), hue = Math.round(120 * (m === null ? 0.5 : Math.max(0, Math.min(1, (m - 0.25) / 0.5))));
    mb.classList.toggle('unknown', m === null);
    mb.style.setProperty('--mh', hue);
    $('mbBall').style.left = Math.round(100 * (m === null ? 0.5 : m)) + '%';
    $('mbPct').textContent = m === null ? '–' : pct(m);
    $('mbMark').style.left = Math.round(100 * p.momentumNew) + '%';
    mb.title = T('Right first answers among your last {n} regular cards. New words need {p} (the mark).', { n: data.mom.hist.length, p: pct(p.momentumNew) });
    $('mbNote').textContent = m === null ? T('Breaking the ice: {n} of 10 answers', { n: data.mom.hist.length }) : T(m >= p.momentumNew ? 'Life of the party: ready to meet new strangers' : m < p.focusBelow ? 'Awkward silence: more time with the ones you know least, no new strangers for now' : 'Good company: a little more and new strangers join');
    if (!(s.remaining > 0) && !s.wave) meter('mConf', T('New words'), 1, 0, T('all in play'), 'is-good');
    else meter('mConf', T('New words'), l.need > 0 ? l.avg / l.need : 1, 0, T('{a} of {b}', { a: pct(l.avg), b: pct(l.need) }) + (l.avg >= l.need ? ' ✓' : ''), l.avg >= l.need ? 'is-good' : '');
    $('mConf').title = T('Average confidence of your newest words, against what new words need.');
    let text = '';
    if (!(s.remaining > 0) && !s.wave) text = '';
    else if (l.blocked) text = T(s.unfinished === 1 ? 'New words wait · {n} word is not a close friend yet, the limit is {m}' : 'New words wait · {n} words are not close friends yet, the limit is {m}', { n: s.unfinished, m: Math.round(p.maxLearning) });
    else if (l.conf && !l.mom && p.valveRight > 0) {
      const left = Math.max(1, Math.round(p.valveRight - data.mom.valve));
      text = T(left === 1 ? 'Momentum holds new words back · they come anyway after {n} more right answer' : 'Momentum holds new words back · they come anyway after {n} more right answers', { n: left });
    }
    else if (!l.conf) text = T('New words come when your newest words average {a} · now {b}', { a: pct(l.need), b: pct(l.avg) });
    else if (!l.mom) text = T('New words wait for more momentum');
    note.textContent = text;
  }

  // Three modes share one set of cards and confidences and differ only in
  // which words they practice and bring in: A1 (the normal list), A2 (the
  // words of the Goethe A2 list) and class (the notes plus pasted words).
  const MODES = ['a1', 'a2', 'class'], MODE_NAME = { a1: 'A1', a2: 'A2', class: 'class' };
  function modeOnly() { return data.mode === 'class' ? prio : data.mode === 'a2' ? a2Pool : a1Pool; }
  function showClassMode() {
    if (ONE) { const b = document.querySelector('.brand'); if (b) b.setAttribute('data-mode', MHE ? T(LNAME) : LNAME); return; }
    const btn = $('toggleClassMode');
    btn.textContent = T('mode: {m}', { m: T(MODE_NAME[data.mode]) });
    btn.title = T('Switch between A1, A2 and class words');
    btn.className = data.mode !== 'a1' ? 'on' : '';
    const brand = document.querySelector('.brand');
    if (brand) { if (data.mode === 'a1') brand.removeAttribute('data-mode'); else brand.setAttribute('data-mode', MODE_NAME[data.mode] + ' mode'); }
  }
  function toggleClassMode() {
    if (ONE) return;
    data.mode = MODES[(MODES.indexOf(data.mode) + 1) % MODES.length];
    refocus();
    save();
    showClassMode();
    next();
  }

  // A gentle, damped head-shake for a wrong answer: a few swings that die
  // out over half a second.
  function shake(node) {
    if (node && node.id === 'answer') node = node.parentNode;   // with the hint that stands in front of it
    if (!node || !node.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    node.animate([
      { transform: 'translateX(0)' }, { transform: 'translateX(-8px)', offset: 0.14 }, { transform: 'translateX(7px)', offset: 0.32 },
      { transform: 'translateX(-5px)', offset: 0.5 }, { transform: 'translateX(3px)', offset: 0.68 }, { transform: 'translateX(-1.5px)', offset: 0.84 },
      { transform: 'translateX(0)' }
    ], { duration: 520, easing: 'ease-in-out' });
  }

  function days(n) { n = Math.round(n * 10) / 10; return n + (n === 1 ? ' day' : ' days'); }
  // The thin bar at the bottom of a card: full at first, emptying from the
  // left over the seconds in which an answer still counts as fast.
  function fastBar(seconds) {
    const bar = $('fastBar'), fill = bar.firstChild;
    bar.hidden = !(seconds > 0);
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
  function setCard(cls) { $('sub').style.minHeight = ''; $('sub').style.marginTop = ''; fastBar(0); nudge(false); hintSync(cls); if (!cls) rankTab(''); $('card').className = 'card' + (cls ? ' ' + cls : ''); $('wordIcon').hidden = true; $('prompt').classList.remove('heard-right', 'listening', 'sentence'); }
  // The picture of a word, for the moments its answer is on screen. Call it
  // after setCard, which hides it again.
  const ICONS = window.ICONS || {};
  function showIcon(word) {
    const file = ICONS[word.id] || (window.TOPIC_ICONS || {})[word.topic] || window.DEFAULT_ICON, img = $('wordIcon');
    if (!file) return;
    img.onerror = function () { img.hidden = true; $('card').classList.remove('has-icon'); };
    img.classList.remove('lt-pic');   // (the letter tiles card shows a lagoon picture there)
    img.src = 'icons/' + file + '.png';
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
  function rankBadge(rk, word, dir) {
    const badge = el('span', 'badge rank-' + rk);
    if (RANK_MARK[rk]) badge.appendChild(el('i', '', RANK_MARK[rk]));
    badge.appendChild(document.createTextNode(T(RANK[rk])));
    badge.title = T(RANK_TIP[rk]);
    return badge;
  }
  // The name stands in the bottom left corner of the card, set into it like the flag.
  // When the name changes, the old one stays for half a second; then the new
  // one travels in from the left edge of the card and pushes it out of the corner.
  function rankTab(rk, changed) {
    const tab = $('rankTab'), card = $('card');
    card.querySelectorAll('.rank-ghost').forEach(function (g) { g.remove(); });
    rankRun = null;
    tab.style.transform = tab.style.opacity = '';
    if (tab.getAnimations) tab.getAnimations().forEach(function (an) { an.cancel(); });
    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const old = changed && !tab.hidden && tab.animate && !still ? tab.cloneNode(true) : null;
    tab.hidden = !rk;
    if (!rk) return;
    tab.className = 'rank-tab rank-' + rk;
    tab.textContent = (RANK_MARK[rk] ? RANK_MARK[rk] + ' ' : '') + T(RANK[rk]);
    tab.title = T(RANK_TIP[rk]);
    if (!old) return;
    old.removeAttribute('id');
    old.classList.add('rank-ghost');
    card.insertBefore(old, tab);
    // One movement with one easing, drawn frame by frame: the new name
    // glides in from the left edge and, from the moment it touches the old
    // one, pushes it out of the corner. Then it breathes once.
    const wOld = old.offsetWidth, far = Math.max(0, card.clientWidth - tab.offsetWidth), wait = 300, run = 520;
    const ease = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
    const token = rankRun = {};
    let t0 = 0;
    tab.style.transform = 'translate3d(' + (-far) + 'px, 0, 0)';
    tab.style.opacity = '0';
    const frame = function (now) {
      if (rankRun !== token) return;
      if (!t0) t0 = now + wait;
      const p = Math.max(0, Math.min(1, (now - t0) / run));
      const x = -far * (1 - ease(p)), ox = Math.max(0, x + wOld);
      tab.style.transform = 'translate3d(' + x + 'px, 0, 0)';
      tab.style.opacity = String(Math.min(1, p * 5));
      old.style.transform = 'translate3d(' + ox + 'px, 0, 0)';
      old.style.clipPath = 'inset(0 ' + ox + 'px 0 0)';
      if (p < 1) { requestAnimationFrame(frame); return; }
      done();
    };
    const done = function () {
      if (rankRun !== token) return;
      rankRun = null;
      old.remove();
      tab.style.transform = tab.style.opacity = '';
      tab.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.45, 0, .55, 1)' });
    };
    requestAnimationFrame(frame);
    setTimeout(done, wait + run + 250);   // a page that draws no frames (a hidden tab) still ends with the name in place
  }
  let rankRun = null;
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
  function wordWithSound(word, cls) {
    const b = el('b', gCls(word) || cls, E.display(word));
    if (!SCRIPT || !word.tr) return b;
    const f = document.createDocumentFragment();
    if (HE) b.dir = 'rtl';
    f.appendChild(b);
    f.appendChild(el('span', 'tr', ' ' + word.tr));
    return f;
  }
  function setSub(text, retry) {
    if (document.body.classList.contains('phone') && typeof text === 'string') text = text.replace(/press Enter on an empty box to see the answer/g, "press I don't know").replace(/\bpress Enter\b/g, 'press Continue');
    text = tx(text);
    $('sub').textContent = text;
    $('sub').className = 'sub' + (retry ? ' retry' : '');
  }

  // Card change: a copy of the old card slides out to the left while the real
  // card, already holding the new content and the live text box, slides in
  // from the right. Typing is never blocked by it.
  let cardAt = 0;   // when the card on screen came: Enter does nothing for the first half second
  let slideFromX = 0;   // phone: the old card leaves from where a swipe left it
  function slideCard() {
    cardAt = performance.now();
    const card = $('card');
    if (mode === 'idle' || !card.animate || anyDialogOpen() ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    document.querySelectorAll('.card-ghost').forEach(function (g) { g.remove(); });
    const r = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.querySelectorAll('[id]').forEach(function (n) { n.removeAttribute('id'); });
    ghost.classList.add('card-ghost');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.inert = true;
    ghost.style.cssText = 'position:fixed;margin:0;box-sizing:border-box;pointer-events:none;z-index:1;' +
      'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;';
    card.parentNode.insertBefore(ghost, card);   // same layer as the card, and under it
    // The old card is pushed off to the left, turning a little as a card in
    // the hand does, while the new one travels in from the right and settles.
    const far = Math.min(r.width + 80, r.left + r.width + 40);
    ghost.style.willChange = 'transform, opacity';
    if (document.body.classList.contains('phone')) {
      // On a phone: a straight push, nothing turned or scaled, so it stays smooth.
      ghost.style.boxShadow = 'none';
      const o2 = ghost.animate([{ transform: 'translate3d(' + slideFromX + 'px, 0, 0)' }, { transform: 'translate3d(' + (-far) + 'px, 0, 0)' }], { duration: 340, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'forwards' });
      o2.onfinish = o2.oncancel = function () { ghost.remove(); };
      setTimeout(function () { ghost.remove(); }, 460);
      card.getAnimations().forEach(function (an) { if (an.id === 'slide') an.cancel(); });
      card.animate([{ transform: 'translate3d(' + far + 'px, 0, 0)' }, { transform: 'translate3d(0, 0, 0)' }], { duration: 340, easing: 'cubic-bezier(.3, 0, .2, 1)', id: 'slide' });
      return;
    }
    const out = ghost.animate(
      [{ transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)', opacity: 1 },
       { transform: 'translate3d(' + (-far * 0.55) + 'px, 0, 0) rotate(-2deg) scale(.98)', opacity: 0.7, offset: 0.55 },
       { transform: 'translate3d(' + (-far) + 'px, 0, 0) rotate(-3deg) scale(.96)', opacity: 0 }],
      { duration: 620, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'forwards' });
    out.onfinish = out.oncancel = function () { ghost.remove(); };
    setTimeout(function () { ghost.remove(); }, 760); // in case the animation never reports back
    card.getAnimations().forEach(function (an) { if (an.id === 'slide') an.cancel(); });
    card.animate(
      // solid all the way: a see-through new card would let the old one show and seem to lie under it
      [{ transform: 'translate3d(' + far + 'px, 0, 0) rotate(2.5deg) scale(.97)' },
       { transform: 'translate3d(' + far * 0.5 + 'px, 0, 0) rotate(1.4deg) scale(.985)', offset: 0.4 },
       { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)' }],
      { duration: 620, easing: 'cubic-bezier(.4, 0, .2, 1)', id: 'slide' });
  }

  // ------------------------------------------------ der, die or das?
  // A noun whose article was wrong or missing comes back a few cards later
  // on a card of its own: the noun alone, and three buttons to tap. Nothing
  // is scored. A wrong tap brings it back once more.
  function artSchedule(word) {
    if (HE || !word || !ART_ONE.test(word.art || '')) return;
    data.art = data.art || { due: [] };
    if (data.art.due.some(function (x) { return x.id === word.id; })) return;
    data.art.due.push({ id: word.id, at: data.state.q + 5 + Math.floor(Math.random() * 6) });   // 5 to 10 cards from now
    if (data.art.due.length > 40) data.art.due.shift();
  }
  function articleCard() {
    const list = (data.art && data.art.due) || [];
    if (HE || voiceOn() || !list.length) return null;
    for (let i = 0; i < list.length; i++) {
      const w = byId[list[i].id];
      if (!w || !w.art) { list.splice(i--, 1); continue; }
      if (list[i].at <= data.state.q) { list.splice(i, 1); return w; }
    }
    return null;
  }
  function showArticle(word) {
    mode = 'article';
    current = { word: word, artq: true, dir: 'e2d', practice: true };
    flag('de');
    setCard('is-art');
    $('label').textContent = T(ES ? 'el or la?' : EL ? 'ο, η or το?' : 'der, die or das?');
    $('prompt').textContent = word.de;
    setSub(COARSE ? 'Tap its article' : ES ? 'Tap its article, or press 1 or 2' : 'Tap its article, or press 1, 2 or 3');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('artPick');
    box.hidden = false;
    box.querySelectorAll('button').forEach(function (b) { b.disabled = false; b.className = 'ap-' + (b.dataset.c || b.dataset.a); });
    goLabel('next');
  }
  function artPick(a) {
    if (mode !== 'article' || !current || !current.artq) return;
    const word = current.word, ok = a === word.art, cur = current;
    // A wrong tap only takes that article away: the choice goes on between the ones that are left.
    if (!ok) {
      const b = $('artPick').querySelector('button[data-a="' + a + '"]');
      if (!b || b.disabled) return;
      b.disabled = true;
      b.className = 'ap-' + (b.dataset.c || a) + ' wrong';
      if (!current.artMiss) artSchedule(word);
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
    showIcon(word);
    chime();
    say(word);
    save();
  }
  document.getElementById('artPick').addEventListener('click', function (e) {
    const b = e.target.closest ? e.target.closest('button') : null;
    e.stopPropagation();
    if (b && !b.disabled) artPick(b.dataset.a);
  });
  window.kwArt = function () { return JSON.stringify(data.art.due) + ' q' + data.state.q; };
  function next() {
    const was = current;   // the card being left (the picture round and the sentences keep apart)
    if (mode === 'bonus') { if (LZ) LZ.taken(data.lazy, null, lagoonEarly()); mode = 'idle'; }   // the bonus card played or skipped: the next one in 10 to 30 cards (12 to 20 early on)
    else if (was && (was.pic || was.sent || (was.word && was.stage)) && lagoonEarly() && !starterOn() && !data.group) LZ.counted(data.lazy);   // early on a new word, a picture, a sentence or a question counts for the bonus card too
    $('prompt').onclick = null;   // a heard sentence's replay goes with its card
    $('artPick').hidden = true;
    $('groupCard').hidden = true;
    $('verbSort').hidden = true;
    $('picCard').hidden = true;
    document.body.classList.remove('sorting');
    endHold();
    drill = null;   // leaving the card (a skip included) ends a practice both ways
    if (voiceOn()) { stopVoice(); heardLine(''); }
    vs.skip = false;
    if (mode === 'history') historyClose();
    keepCard();
    closePreview();
    if (noteCard()) { renderStats(); return; }   // a note first (a round done, a group done, a step to start): the next card waits
    if (data.group && groupStep()) { renderStats(); return; }
    if (starterStep()) { renderStats(); return; }
    if (heardStep()) { renderStats(); return; }
    const added = newWordsAllowed() ? E.expandIfReady(data.state, WORDS, paceParams(), null, modeOnly(), data.mode) : [];   // nearly all right lately: new words sooner (engine.js pace)
    if (added.length) data.mom.valve = 0;
    flash = added.length && data.state.q > 0 ? T('{n} new words added.', { n: added.length }) : '';
    if (notice) { flash = notice; notice = ''; }
    const quest = adventureCard();
    if (data.adv.summary) { flash = data.adv.summary; data.adv.summary = ''; }
    save();
    if (quest) {
      slideCard();
      setCard('');
      $('feedback').hidden = true;
      showAdventure(quest.word, quest.tries);
      renderStats();
      return;
    }
    if (easeStep()) { renderStats(); return; }   // after a hard stretch: a short break
    if (picRoundStep(was)) { renderStats(); return; }   // a cycle of both directions done: a few pictures
    if (bonusDue()) {
      save();
      slideCard();
      setCard('');
      $('feedback').hidden = true;
      showBonusCard();
      renderStats();
      return;
    }
    const grp = focusOnly() ? null : groupCardDue();
    if (grp) {
      save();
      slideCard();
      setCard('');
      $('feedback').hidden = true;
      showGroupCard(grp);
      renderStats();
      return;
    }
    const form = narrowedTense() ? null : tenseMixCard();
    if (form) {
      save();
      slideCard();
      setCard('');
      $('feedback').hidden = true;
      if (form.sort) showSort(form.sort, form.step); else showGrammar(form);
      renderStats();
      return;
    }
    const noun = articleCard();
    if (noun) {
      save();
      slideCard();
      setCard('');
      $('feedback').hidden = true;
      showArticle(noun);
      renderStats();
      return;
    }
    const narrowed = !!focusOnly();
    if (!narrowed && !(was && was.pic && was.pic.round) && suspectDue()) { renderStats(); return; }   // [suspect] a lineup case, on the questions' count
    const line = narrowed || (was && was.pic && was.pic.round) ? null : sentenceCard();   // right after a picture round: a card first
    if (data.sent.summary) { flash = data.sent.summary; data.sent.summary = ''; }
    if (line) {
      save();
      slideCard();
      setCard('');
      $('feedback').hidden = true;
      showSentence(line);
      renderStats();
      return;
    }
    const gap = narrowed ? null : grammarCard();
    if (data.gram.summary) { flash = data.gram.summary; data.gram.summary = ''; }
    if (gap) {
      save();
      slideCard();
      setCard('');
      $('feedback').hidden = true;
      showGrammar(gap);
      renderStats();
      return;
    }
    const pic = narrowed ? null : (picDue() || singleDue());
    if (pic) { showPic(pic); renderStats(); return; }
    const held = newHold() ? shownOnly(focusOnly() || modeOnly()) : null;   // practice first: only words already met
    const n = (held && E.pick(data.state, data.params, null, prio, held)) || E.pick(data.state, data.params, null, prio, focusOnly() || modeOnly()) || E.pick(data.state, data.params, null, prio, modeOnly());
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    if (!n) {
      mode = 'idle';
      flag('');
      $('label').textContent = '';
      $('prompt').textContent = T('No words to practice');
      setSub('');
      $('answerArea').hidden = true;
      setPhase('off');
      renderStats();
      return;
    }
    const word = byId[n.wordId];
    // A listening card needs sound: not while the voice is muted, and not for a word nothing can say.
    const canHear = !data.muted && (!!AUDIO[word.id] || !!currentVoice() || navigator.onLine !== false);
    if (n.type === 'intro') showIntro(word); else showQuestion(word, n.dir, n.listen && canHear && !voiceOn());
    renderStats();
  }

  function showAnswerBox(german, placeholder) {
    if (voiceOn()) { $('answerArea').hidden = true; $('answer').value = ''; return; }
    $('answerArea').hidden = false;
    const input = $('answer');
    if (HE) {   // a Hebrew answer is written from the right; the phone shows its Hebrew keys
      input.dir = german ? 'rtl' : 'ltr';
      $('typeMarks').dir = input.dir;
      $('hintPrefix').classList.toggle('rtl', german);
      kbLayout(german);
    } else if (SCRIPT) kbLayout(german);   // Greek, Russian: their own keys for their own words
    else if (MHE) {   // English for Hebrew speakers: the Hebrew meaning is written from the right, on the Hebrew keys
      input.dir = german ? 'ltr' : 'rtl';
      $('typeMarks').dir = input.dir;
      $('hintPrefix').classList.toggle('rtl', !german);
      kbLayout(!german);
    }
    setPrefix('');
    $('umlauts').hidden = (ML === 'de' ? german : !german) || HE || MHE || (ONE && COARSE);   // the umlauts: for the German side
    input.value = '';
    $('copyMsg').textContent = '';
    input.placeholder = tx(document.body.classList.contains('phone') ? placeholder.replace(/ · or Enter to [a-z ]+$/, '').replace(/ to practice, or press Enter$/, '').replace(/\bEnter\b/g, 'Continue') : placeholder);   // the phone's button already says Skip or Continue
    input.lang = german ? FLC : ML;
    $('boxFlag').className = 'box-flag ' + (german ? (HE ? 'he rtl' : FLC) : ML + (MHE ? ' rtl' : ''));
    $('gkb').classList.toggle('en-typing', ML !== 'en' ? german : !german);   // the umlaut and article keys fade while English is typed
    try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    paintMarks();
  }

  // First look at a new word, in two steps on the same purple card. First a
  // guess at the meaning with the translation hidden; then the translation,
  // where typing the German word is optional practice and Enter moves on.
  function countNew() {   // a wave of new words (met, or won in an adventure): after a few, practice first
    data.mom.newRun = (data.mom.newRun || 0) + 1;
    if (data.mom.newRun >= Math.max(1, Math.round(data.params.newInARow || 4))) { data.mom.newRun = 0; data.mom.hold = Math.max(0, Math.round(paceParams().practiceAfterNew || 4)); }
  }
  function cardSeen() { data.state.cardsN = (data.state.cardsN || 0) + 1; }   // every card shown: no group or tense offer in the first 10
  function showIntro(word) {
    cardSeen();
    countNew();
    mode = 'intro';
    current = { word: word, dir: null, stage: 'guess' };
    setCard('is-new');
    flag('de');
    $('label').textContent = word.fn ? T('New function word') : T('New word · ') + T(word.topic || 'General');
    $('prompt').textContent = E.display(word);
    translit(word);
    setSub('');   // the box says it: a guess at the meaning
    showAnswerBox(false, 'Type your guess');
    goLabel('check');
    $('keyTab').hidden = false;
    $('keyHint').hidden = voiceOn();   // a hint for the guess too: two letters of the meaning
    if (voiceOn()) voiceIntro(); else say(word);
  }

  // A right guess means the word is probably known from before, so both of
  // its cards start at a higher confidence.
  function revealIntro(known, guess) {
    const word = current.word;
    current.stage = 'reveal';
    $('keyHint').hidden = true; nudge(false);   // the hint was for the guess
    // The word has been met from here on, however this card is left (a skip,
    // a tap, the voice being interrupted): it does not come as new again.
    if (!data.state.shown[word.id]) { E.markShown(data.state, word.id, data.params); save(); }
    if (known) {
      E.knownAtSight(data.state, word.id, data.params, !!current.hinted);   // the meaning is proven (with a hint: one right answer short); the German side is asked once
      save();
      chime();
      setCard('is-new is-known-new');
      const label = $('label');
      label.textContent = T('New word · ');
      label.appendChild(el('span', 'knew', T('✓ New friend')));
    }
    showIcon(word);
    setSub(meanings(word));
    $('sub').className = 'sub gold'; // the translation is always shown in gold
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

  const lately = [];   // the words of the last cards, for the coach line
  let coachAt = 0;
  function showQuestion(word, dir, listen, practice) {
    if (!practice) cardSeen();
    if (lettersDue(word, dir, listen, practice)) { showLetters(word); return; }
    mode = 'question';
    current = { word: word, dir: dir, listen: !!listen, practice: !!practice, since: performance.now() };
    const toGerman = dir === 'e2d';
    flag(toGerman ? 'en' : 'de');
    $('label').textContent = tx(listen ? 'Listening · German → English' : toGerman ? 'English → German' : word.fn ? 'Function word · German → English' : 'German → English');
    // Position inside the current run of one direction, such as "2/5".
    const runLength = Math.round(data.params.directionRun), run = data.state.run;
    if (activeGroup()) $('label').textContent = T('Group · ') + $('label').textContent;
    else if (runLength > 0 && run && run.dir === dir && run.left > 0) {
      $('label').textContent += ' · ' + (runLength - run.left + 1) + '/' + runLength;
    }
    // The name of how well this card is known. A troublemaker gets a pink
    // card, a close or old friend a gold one.
    const rk = E.rank(data.state, word.id, dir, data.params);
    if (rk === 'trouble') setCard('is-weak');
    if (rk === 'close' || rk === 'old') setCard('is-known');
    rankTab(rk);
    $('prompt').textContent = listen ? '🔊' : toGerman ? meanings(word) : E.display(word);
    if (listen) $('prompt').classList.add('listening');
    $('prompt').title = listen ? T('Play it again') : '';
    setSub(listen ? 'Listen and type the English meaning · Space plays it again' : '');   // what to type is in the box
    // a word that keeps coming back: one line says why (at most once every few minutes)
    lately.push(word.id);
    if (lately.length > 15) lately.shift();
    const again = !listen && lately.filter(function (x) { return x === word.id; }).length >= 3;
    if (again && toGerman) current.fadeKeys = true;   // a word seen again and again: only its own letters stay lit
    if (again && !practice && Date.now() - coachAt > 4 * 60000) {
      coachAt = Date.now();
      setSub('Seeing it a few times is what makes it stay.');
      $('sub').className = 'sub coach';
      current.fadeTold = true;
    }
    showAnswerBox(toGerman, toGerman ? (word.art ? T('German, with {a}', { a: ARTS.slice(0, EL ? 3 : ARTS.length).join(' / ') }) : 'In German') : 'In English');
    goLabel('check');
    $('keyTab').hidden = toGerman; // hearing the word would give the answer away
    if (!voiceOn() && !practice) fastBar(E.fastFor(data.params, word, dir));
    $('keyHint').hidden = voiceOn();
    nudge(!voiceOn());
    // A drifting word comes with its hint already written, at no cost.
    if (rk === 'trouble' && !listen && !practice && !voiceOn()) { current.freeHint = true; wordHint(); nudge(true); }
    // A card still a stranger this way (below the familiar line): it starts with half its letters written (rounded up).
    // A right answer counts like a hinted one. The half given takes turns for each card: the start, next time the end
    // (written after the caret: the start is typed then).
    // Not for a friend (its meaning known: the German comes with practice, unhelped), nor the meaning side in a group round.
    else if (!listen && !practice && !voiceOn() && E.conf(E.card(data.state, word.id, dir), data.params) < data.params.familiarAt
      && !E.isFriend(data.state, word.id, data.params) && !(data.group && dir === 'd2e')) {
      current.freeHint = true; current.halfHint = true;
      current.hintEnd = E.hintSide(data.hintSide || (data.hintSide = {}), word.id + '|' + dir) === 'end';
      save();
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
  function lettersDue(word, dir, listen, practice) {
    if (!(LZ && LZ.tilesPlan && dir === 'e2d' && !listen && !practice && !voiceOn() && !activeGroup() && !inStarter() && /[^\s\-]/.test(lettersText(word)))) return false;
    return !!(data.lazy && data.lazy.first && data.lazy.first[word.id]) || weakTiles(word);
  }
  function weakTiles(word) {
    return E.helpStage(E.conf(E.card(data.state, word.id, 'e2d'), data.params), data.params) === 'tiles' && !E.isFriend(data.state, word.id, data.params);
  }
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
    const weak = !(data.lazy && data.lazy.first && data.lazy.first[word.id]);   // a weak regular word, not the lagoon's first card
    current = { word: word, dir: 'e2d', lt: { plan: plan, slips: 0, at: 0, cells: [], tiles: [], done: false, typed: '', rest: '', weak: weak }, since: performance.now() };
    const lt = current.lt, cur = current;
    flag('en');
    $('label').textContent = tx('English → German');
    rankTab(E.rank(data.state, word.id, 'e2d', data.params));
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
    const box = $('verbSort'), line = el('div', 'lt-word'), tiles = el('div', 'vs-tiles lt-tiles');
    line.dir = HE ? 'rtl' : 'ltr';
    tiles.dir = line.dir;
    box.textContent = '';
    box.appendChild(line);
    box.appendChild(tiles);
    let grp = null;
    if (word.art && !HE) {   // a noun: its article written already, in its colour (with the word's first letters, also when the word takes two lines)
      grp = el('span', 'lt-grp');
      line.appendChild(grp);
      grp.appendChild(el('span', ('lt-art ' + gCls(word)).trim(), word.art));
    }
    plan.cells.forEach(function (c) {
      if (c.ch === ' ') { grp = null; return; }   // a space: the next word of it
      if (!grp) { grp = el('span', 'lt-grp'); line.appendChild(grp); }
      const n = el('span', ('lt-cell ' + (c.pre ? 'lt-fix lt-pre' : c.fixed ? 'lt-fix' : 'lt-slot') + (plan.parts && c.ch !== '-' ? ' lt-part' : '') + ' ' + nounCls(word)).trim(), c.fixed ? c.ch : '');
      if (plan.parts) n.style.setProperty('--n', Array.from(c.ch).length);   // a part's cell: as wide as its letters
      if (!c.fixed) lt.cells.push({ ch: c.ch, node: n });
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
    kfHint(box);
    goLabel('skip');
    goSync();
    clip(word);   // its sound made ready for the end
  }
  // The cells as big as the line allows: the whole word on one line when it fits (a word of up to 12 letter cells always
  // does); else a line per word of it (it wraps only at a space), never inside a word
  function lettersFit(line) {
    const W = line.clientWidth, grps = Array.prototype.slice.call(line.querySelectorAll('.lt-grp'));
    if (!W || !grps.length) return;
    const fits = function (size, oneLine) {
      line.style.setProperty('--lt', size + 'px');
      const ws = grps.map(function (g) { return g.getBoundingClientRect().width; });
      if (oneLine) return ws.reduce(function (a, b) { return a + b; }, 0) + (ws.length - 1) * 12 <= W;
      return ws.every(function (w) { return w <= W; });
    };
    let size = 40;
    while (size > 26 && !fits(size, true)) size--;   // one line, the cells at least 26 px
    if (!fits(size, true) && grps.length > 1) { size = 40; while (size > 16 && !fits(size, false)) size--; }   // a line per word
    else while (size > 16 && !fits(size, true)) size--;   // one word: smaller cells still
    line.style.setProperty('--lt', size + 'px');
  }
  function lettersTry(it) {
    const lt = current && current.lt;
    if (!lt || lt.done || mode !== 'tiles' || it.placed) return;
    const cell = lt.cells[lt.at];
    if (!cell) return;
    if (it.ch !== cell.ch) {   // not the next letter (a twin of it would be: the same letter)
      lt.slips++;
      nope();
      shake(it.node);
      const line = cell.node.closest('.lt-word');
      line.classList.remove('no'); void line.offsetWidth; line.classList.add('no');
      setTimeout(function () { line.classList.remove('no'); }, 450);
      return;
    }
    lettersPlace(it, cell);
    if (lt.at >= lt.cells.length) lettersDone(false); else tick();
  }
  function lettersPlace(it, cell) {
    const lt = current.lt, box = $('verbSort');
    const glide = glideFrom(box, it.node);   // it glides into its place
    it.placed = true;
    lt.at++;
    lt.typed = ''; lt.rest = '';
    tileOut(it.node);   // its slot stays among the tiles: the others do not move
    it.node.disabled = true;
    it.node.classList.add('lt-in');
    it.node.classList.remove('kf');
    cell.node.classList.add('lt-got');
    cell.node.appendChild(it.node);
    glide();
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
      } else lt.typed = typed;
      kfSync();
      return true;
    }
    lt.typed = '';
    if (starts.length) { lettersTry(starts[0]); kfSync(); return true; }   // another tile: a slip, it shakes its head
    if (!/[\-'’.]/.test(e.key)) {   // a letter on no tile: a slip, the line shakes its head
      lt.slips++;
      nope();
      const line = document.querySelector('#verbSort .lt-word');
      if (line) { line.classList.remove('no'); void line.offsetWidth; line.classList.add('no'); setTimeout(function () { line.classList.remove('no'); }, 450); }
    }
    return true;
  }
  // Skipped (Enter or Skip): the letters left glide into their places, and it counts as missed
  function lettersSkip() {
    const lt = current && current.lt;
    if (!lt || lt.done) return;
    const box = $('verbSort'), glide = glideFrom(box, null);
    lt.cells.slice(lt.at).forEach(function (cell) {
      const it = lt.tiles.find(function (t) { return !t.placed && t.ch === cell.ch; });
      if (!it) return;
      it.placed = true;
      tileOut(it.node);
      it.node.disabled = true;
      it.node.classList.add('lt-in');
      cell.node.appendChild(it.node);
    });
    lt.at = lt.cells.length;
    glide();
    lettersDone(true);
  }
  function lettersDone(skipped) {
    const lt = current.lt, word = current.word, id = word.id;
    lt.done = true;
    mode = 'sorted';
    kfRing(null);
    const grade = LZ.tilesGrade(lt.slips, skipped);
    adventureTick();
    sentenceTick(grade !== 'wrong');
    qaTick(grade !== 'wrong');
    suspectTick(grade !== 'wrong');   // [suspect]
    grammarTick();
    const rankWas = E.rank(data.state, id, 'e2d', data.params);
    let change;
    if (lt.weak) {   // a weak regular word: a helped answer (E.tilesBooking); it stays tiles while its confidence stays that low
      const b = E.tilesBooking(grade, data.params);
      change = E.answer(data.state, id, 'e2d', b.grade, data.params, false, b.boost, 0);
    } else {
      change = E.answer(data.state, id, 'e2d', grade, data.params, false, 1, 0);   // the card's own bookkeeping (when, how often)
      const set = LZ.first(E, data.state, data.lazy, id, 'e2d', grade, data.params, LZ.FIRST_TILES);   // and its confidence set once
      if (set !== null) change.after = set;
      // a slip or more: its next German card is tiles again (up to 3 tile cards in all), until a clean one
      const tries = data.lazy.tileTries || (data.lazy.tileTries = {});
      tries[id] = (tries[id] || 0) + 1;
      if ((lt.slips > 0 || skipped) && tries[id] < 3) data.lazy.first[id] = true; else delete tries[id];
    }
    if (!starterOn()) LZ.counted(data.lazy);
    recordMomentum(grade === 'correct');
    save();
    const line = document.querySelector('#verbSort .lt-word');
    if (line) line.classList.add(skipped ? 'bad' : 'ok');
    $('card').classList.add(skipped ? 'is-wrong' : 'is-correct');
    setSub(skipped ? '' : lt.slips ? T(lt.slips > 1 ? '✓ Done · {n} slips' : '✓ Done · {n} slip', { n: lt.slips }) : '✓ Right');
    $('sub').className = 'sub ss-verdict lt-said ' + (skipped ? 'bad' : 'ok');
    if (!skipped) chime(); else buzz();
    say(word);   // the word said, after the sound
    const rankNow = E.rank(data.state, id, 'e2d', data.params);
    rankTab(rankNow, rankNow !== rankWas);
    debugLog(E.display(word) + ' · ' + tx('English → German') + ' · letter tiles · ' + (skipped ? 'skipped' : lt.slips + ' slips'),
      ['Confidence ' + pct(change.before) + ' → ' + pct(change.after), 'Name: ' + (rankNow !== rankWas ? RANK[rankWas] + ' → ' : '') + RANK[rankNow]]);
    goLabel('next');
    goSync();
    renderStats();
  }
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
      if (op.kind === 'sub' || op.kind === 'swap' || (op.kind === 'case' && r.caseWrong)) row.appendChild(el('span', 'bad', op.y));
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
    if (toGerman && word.art) row.appendChild(el('span', ((r.articleWrong || r.articleMissing ? 'fix ' : '') + gCls(word)).trim(), word.art + ' '));
    const g = toGerman ? nounCls(word) : '';   // the noun in its article's colour too; the marked letters keep their marks
    if (!showMarks || r.empty) row.appendChild(el('span', g, r.target));
    else r.ops.forEach(function (op) {
      if (op.kind === 'extra') return;
      if (op.kind === 'sub' || op.kind === 'swap' || op.kind === 'miss' || (op.kind === 'case' && r.caseWrong)) row.appendChild(el('span', 'fix', op.t));
      else if (op.kind === 'case' || op.kind === 'plain') row.appendChild(el('span', 'note', op.t));
      else row.appendChild(el('span', g, op.t));
    });
    // A meaning: the word's other meanings follow it on the same line, in the plain text colour.
    if (!toGerman) {
      const others = word.en.filter(function (m) { return lo(m) !== lo(r.target); });
      if (others.length) row.appendChild(el('span', 'more', ' / ' + others.join(' / ')));
    }
  }

  function submit(heard) {
    if (current.adv) { submitAdventure(heard); return; }
    if (current.gram) { submitGrammar(); return; }
    if (current.qa) { submitQA(); return; }
    if (current.sent) { submitSentence(); return; }
    const word = current.word, dir = current.dir, toGerman = dir === 'e2d';
    const voice = voiceOn();
    let r = heard || E.grade(word, dir, typed(), WORDS);
    // By ear, a word that sounds the same counts too (sie and Sie).
    if (current.listen && r.grade === 'wrong' && !r.empty) {
      const sound = voiced(word).toLowerCase();
      WORDS.forEach(function (w) {
        if (w.id === word.id || voiced(w).toLowerCase() !== sound || r.grade !== 'wrong') return;
        const alt = E.grade(w, dir, typed(), WORDS);
        if (alt.grade === 'correct' || alt.grade === 'almost') r = alt;
      });
    }
    // By ear, the German word itself typed instead of its meaning: that is the
    // word, well heard. It is shown, and the meaning is asked for next.
    if (current.listen && r.grade === 'wrong' && !r.empty) {
      const de = E.grade(word, 'e2d', typed(), WORDS);
      if (de.grade === 'correct' || de.grade === 'almost') {
        current.listen = false;
        current.since = 0;          // no fast answer after this
        fastBar(0);
        $('prompt').classList.remove('listening');
        $('prompt').classList.add('heard-right');
        $('prompt').textContent = E.display(word);
        $('prompt').title = '';
        $('label').firstChild.textContent = tx('German → English');
        setSub(de.grade === 'almost' ? 'Yes, that is the German word (check its spelling above). Now type its English meaning' : 'Yes, that is the German word. Now type its English meaning');
        $('answer').value = '';
        paintMarks();
        return;
      }
    }
    if (r.grade === 'retry') {
      setSub(T('“{w}” fits the meaning too, but another word is wanted here. Try again.', { w: dir === 'e2d' || r.synonym.ml !== 'de' ? E.display(r.synonym) : String(r.synonym.en[0] || '').replace(/\s*\([^)]*\)/g, '').trim() }), true);   // the English course, German typed: the other German word
      $('answer').select();
      return;
    }
    if (r.grade === 'wrong' && !r.empty && !voice) rememberMiss(word, dir, typed());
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
      $('answer').select();
      shake($('answer'));
      return;
    }
    const secondTry = !!current.second && r.grade === 'correct';
    // Right at the first try within a couple of seconds: a fast answer.
    // Longer words get more time; the bar at the bottom of the card shows it running out.
    const fast = !voice && data.params.fastSeconds > 0 && !current.second && !current.hint && !current.practice && current.since &&
      performance.now() - current.since < E.fastFor(data.params, word, dir) * 1000;
    fastBar(0);
    // A near miss in the English spelling is not what is being learned here:
    // it counts as correct, with the slip still marked on screen.
    const englishSlip = !toGerman && r.grade === 'almost';
    if (englishSlip) r.grade = 'correct';
    // Only the first answer to a card moves its confidence. Practice rounds
    // after a missed German word do not.
    let backLine = '', conf = 'Practice round · confidence unchanged', justMastered = false, fadeNote = '', wasFast = false;
    // The hint leaves a share of whatever the answer would have earned.
    const keyed = !inStarter() && (!!current.keyHelp || !!current.fadeUsed);   // (the beginner's steps have the keyboard's help built in: no cut)   // the keyboard helped: a lit key, or only the answer's letters lit
    const hinted = ((!!current.hint && !current.freeHint) || keyed || !!current.halfHint) && (r.grade === 'correct' || r.grade === 'almost');
    // keyboard help leaves half the gain (keyHelpFactor), the letter hint a half
    const hf = Math.max(0, keyed ? Math.min(data.params.hintFactor, data.params.keyHelpFactor) : data.params.hintFactor);
    const round = activeGroup();
    let roundDone = false, rankWas = '';
    // one answer right in the round (also after misses, also an "almost") marks the card done for the round (E.groupHit)
    if (round && round.kind !== 'verb' && E.groupHit(r.grade, current.practice)) {
      const gk = round.key;
      ((data.gclean || (data.gclean = {}))[gk] || (data.gclean[gk] = {}))[word.id + '|' + dir] = true;
    }
    if (round && data.group.replay && (r.grade === 'correct' || r.grade === 'almost') && !current.practice) (data.group.got || (data.group.got = {}))[word.id + '|' + dir] = true;
    if (round && (r.grade === 'correct' || r.grade === 'almost') && !current.practice) (data.group.ok || (data.group.ok = {}))[word.id] = 1;   // a word answered right in the round: its sentences may come
    if (round && (r.grade === 'correct' || r.grade === 'almost') && !current.practice) groupHitMark();   // the bar under the card sparks
    if (round && data.group.again && !current.practice) E.againAnswered(data.group.again);   // practised again: each card counts once answered, right or not
    // the starting rounds are soft: a card asked three times is let go (done for the round), whatever the answers
    if (round && inStarter() && !current.second && !current.practice) {
      const gk = round.key, mk = word.id + '|' + dir, asked = data.group.miss || (data.group.miss = {});
      asked[mk] = (asked[mk] || 0) + 1;
      if (asked[mk] >= 3) ((data.gclean || (data.gclean = {}))[gk] || (data.gclean[gk] = {}))[mk] = true;
    }
    if (!current.practice) {
      if (!round) {
        adventureTick();
        sentenceTick(r.grade !== 'wrong');
        qaTick(r.grade !== 'wrong');
        suspectTick(r.grade !== 'wrong');   // [suspect]
        grammarTick();
      } else earlyTick(r.grade !== 'wrong');   // a new game: a group's answers bring its first sentences and questions
      rankWas = E.rank(data.state, word.id, dir, data.params);
      const wasMastered = E.isMastered(data.state, word.id, data.params);
      const wasEver = !!(data.state.ever && data.state.ever[word.id]);
      // Right word but der/die/das wrong or left out: a small loss instead of a gain.
      const articleSlip = r.grade !== 'wrong' && (r.articleWrong || r.articleMissing);
      // Right only on the second try: the gain of an "almost".
      // A wrong answer by voice costs less: the microphone may have misheard.
      let rules = voice ? Object.assign({}, data.params, { wrongFactor: data.params.voiceWrongFactor }) : data.params;
      // In a group round the same few words come close together on purpose.
      if (round) rules = Object.assign({}, rules, { quickWindow: 0, burstCount: 0 });
      const af = data.params.almostFactor;
      // a hinted right first answer is booked as an "almost" that earns the hint's share
      const hintGain = !hinted ? 1 : Math.max(1e-6, r.grade === 'correct' && !secondTry && af > 0 ? hf / af : hf);
      const change = E.answer(data.state, word.id, dir, articleSlip ? 'article' : (secondTry || hinted) && r.grade === 'correct' ? 'almost' : r.grade, rules, current.listen,
        (fast && r.grade === 'correct' && !articleSlip ? data.params.fastBonus : 1) * (word.fn ? Math.max(1, data.params.functionBoost) : 1) * hintGain,
        (current.backs || 0) * Math.max(0, data.params.backspaceCost));
      // a word from the lagoon: its first card each way sets that side once (right 85%, almost 40%, wrong 10%)
      if (LZ && ((dir === 'e2d' && data.lazy.first[word.id]) || (dir === 'd2e' && data.lazy.firstR && data.lazy.firstR[word.id]))) {
        const set = LZ.first(E, data.state, data.lazy, word.id, dir, current.second || r.grade === 'wrong' ? 'wrong' : r.grade === 'correct' && !articleSlip && !hinted ? 'correct' : 'almost', data.params);
        if (set !== null) change.after = set;
      }
      if ((!round || lagoonEarly()) && LZ && !starterOn()) LZ.counted(data.lazy);   // a regular card answered: the bonus card comes after 10 to 30 of them (early on a group's cards count too)
      if (!round && !starterOn() && !voice) easeAnswered(r.grade !== 'wrong' && !current.second);   // the ease break's window: right at the first try (an "almost" too)
      if (!round) recordMomentum(r.grade === 'correct' && !current.second && !current.hint);
      else roundDone = data.group.again ? E.againOver(data.group.again) : !groupOpenCards(round).length;
      const nowMastered = E.isMastered(data.state, word.id, data.params);
      save();
      conf = 'Confidence ' + pct(change.before) + ' → ' + pct(change.after);
      justMastered = nowMastered && !wasMastered && !wasEver; // the party is for the first time only
      if (nowMastered && !wasMastered) conf += wasEver ? ' · mastered again' : ' · mastered';
      wasFast = fast && r.grade === 'correct' && !articleSlip;
      if (wasFast) conf += ' · fast answer, bigger gain';
      if (current.backs && data.params.backspaceCost > 0 && r.grade !== 'wrong' && !articleSlip) backLine = '' + current.backs + ' backspace' + (current.backs > 1 ? 's' : '') + ', gain ' + pct(Math.max(0, data.params.gain - current.backs * data.params.backspaceCost)) + ' instead of ' + pct(data.params.gain);
      if (hinted && !articleSlip) conf += ' · hint used, ' + pct(hf) + ' of the gain';
      if (current.listen && r.grade === 'wrong') conf += ' · missed by ear only, small loss';
      if (change.quick) conf += ' · asked again within ' + (data.params.quickWindow === 1 ? 'a minute' : data.params.quickWindow + ' minutes') + ', smaller gain';
      if (change.refunded) conf += ' · remembered after a break, so the fading is undone';
      if (change.halfLife > 0) fadeNote = 'Untouched, it fades by half in ' + days(change.halfLife) + '.';
      if (wasMastered && !nowMastered) conf += ' · no longer mastered';
    }

    mode = 'feedback';
    setCard('is-' + r.grade);
    showIcon(word);
    if (wasFast && !justMastered) zoom(); else if (r.grade === 'correct' && !justMastered) chime();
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
    if (HE && r.translit && r.grade !== 'wrong') notes.appendChild(el('div', '', T('Typed as it sounds, in Latin letters. In Hebrew letters: ') + word.de));
    if (r.confusedWith) {
      const other = r.confusedWith;
      notes.appendChild(el('div', '', T('“{a}” is a different word: {b}.', { a: toGerman ? E.display(other) : other.en[0], b: toGerman ? meanings(other) : E.display(other) })));
    }
    if (r.articleWrong || r.articleMissing) artSchedule(word);   // its article is asked again in a few cards
    if (r.articleWrong) notes.appendChild(el('div', '', T('The article is {a}.', { a: word.art })));
    if (r.articleMissing) notes.appendChild(el('div', '', T('The article is missing: {a}.', { a: word.art })));
    if (r.caseWrong) notes.appendChild(el('div', '', T('Check the capital letters: nouns start with a capital, other words do not.')));
    // A step on the ladder is told on the card.
    const rankNow = rankWas ? E.rank(data.state, word.id, dir, data.params) : '';
    if (rankNow) rankTab(rankNow, rankNow !== rankWas);
    // The numbers behind the card are not shown on it: they go to the details panel (F1).
    const lines = conf.split(' · ');
    if (backLine) lines.push(backLine);   // the verbose log only
    if (rankNow) lines.push('Name: ' + (rankNow !== rankWas ? RANK[rankWas] + ' → ' : '') + RANK[rankNow]);
    if (fadeNote) lines.push(fadeNote);
    const otherCard = E.card(data.state, word.id, toGerman ? 'd2e' : 'e2d');
    if (otherCard) lines.push(tx(toGerman ? 'German → English' : 'English → German') + ' is at ' + pct(E.conf(otherCard, data.params)) + ' (mastered when both reach ' + pct(data.params.masteredAt) + ')');
    if (round) lines.push('Group ' + round.title + ': ' + pct(groupInfo(round.kind, round.id).progress) + ' done');
    else { const m = momentum(); lines.push('Momentum ' + (m === null ? 'not known yet' : pct(m)) + (focusOnly() ? ', focus on ' + Object.keys(focusOnly()).length + ' words' : '')); }
    debugLog(E.display(word) + ' · ' + tx(toGerman ? 'English → German' : 'German → English') + (current.listen ? ' by ear' : '') + ' · ' + verdictFull, lines);

    $('prompt').textContent = toGerman ? meanings(word) : E.display(word);
    if (!toGerman) translit(word);
    setSub('');
    goLabel('next');
    $('keyTab').hidden = false;
    renderStats();
    if (!voice) {
      const now = Date.now(), at = current.shownAt || now;
      const slow = now - (current.firstKeyAt || now) > 0 && ((current.firstKeyAt || now) - at > 6000 || now - at > 12500);   // 6 s to the first key, or 12.5 s in all
      const rough = (current.redN || 0) >= 3 || (current.backN || 0) >= 4 || slow;   // 3 wrong letters typed, 4 deletes, or slow
      struggleNote(r.grade === 'wrong' || r.empty || !!current.hint || rough || (toGerman && !!current.keyHelp), toGerman);
    }
    // A miss is practiced: to German after anything short of correct, to English after a wrong answer.
    const missed = toGerman ? r.grade !== 'correct' : r.grade === 'wrong';
    // Misses of this word the same way, card after card: two, and it is let go for now (no endless loop).
    const way = word.id + '|' + (toGerman ? 'e2d' : 'd2e');
    if (r.grade === 'wrong' || r.empty) recallMiss = { key: way, n: recallMiss.key === way ? recallMiss.n + 1 : 1 };
    else if (recallMiss.key === way) recallMiss = { key: '', n: 0 };
    // A stranger, a drifting word or a word that lost touch, got wrong: it is
    // practiced both ways in turn (the other side first, then this one, and
    // so on) until two answers in a row are right at the first try.
    const cG = E.card(data.state, word.id, 'e2d');
    if (inStarter() && !current.practice) {
      drill = null;   // the starting rounds are soft: a miss shows the answer, the round goes on
    } else if (!current.practice && !voice && toGerman && r.grade === 'wrong' && cG && (cG.miss || 0) >= 3) {
      // The German word missed three times running, whatever the word's name:
      // it is written three times. Now with the word in sight, then twice from memory.
      drill = { id: word.id, dir: 'e2d', write: true, n: 1 };
      addVerdict('third miss in a row: write it three times');
    } else if (current.practice && drill && drill.id === word.id && drill.write) {
      drill.n++;
      if (drill.n >= 3) { drill = null; addVerdict('written three times: practice done'); }
      else goLabel('write it again');
    } else if (!current.practice) {
      drill = null;
      if (!voice && r.grade === 'wrong' && E.card(data.state, word.id, 'e2d') && E.card(data.state, word.id, 'd2e') &&
          /^(stranger|trouble|rusty|familiar)$/.test(E.rank(data.state, word.id, dir, data.params))) drill = { id: word.id, dir: toGerman ? 'd2e' : 'e2d', streak: 0 };
    } else if (drill && drill.id === word.id) {
      drill.streak = !missed && !current.second ? drill.streak + 1 : 0;
      drill.dir = toGerman ? 'd2e' : 'e2d';
      const way = toGerman ? 'e2d' : 'd2e';
      drill.fails = drill.fails || {};
      if (missed || current.second) drill.fails[way] = (drill.fails[way] || 0) + 1;
      if (drill.streak >= 2) { drill = null; addVerdict('twice in a row: practice done'); }
      else if (drill.fails[way] >= 2) { drill = null; addVerdict('missed twice the same way: on to other words, it comes back later'); }
      else { addVerdict(drill.streak + ' of 2 in a row'); goLabel('practice the other way'); }
    }
    // The German word got right, but not cleanly (a slip, the article, a
    // second try, or a correction while typing): it can be typed once more
    // on the same card, or Enter goes on. Nothing is scored.
    const unsure = toGerman && r.grade !== 'wrong' &&   // on a practice card too
      (r.grade !== 'correct' || r.articleWrong || r.articleMissing || r.caseWrong || !!current.second || !!current.anyBack);
    if (!voice && unsure) { current.write = true; current.again = true; startCopy(); renderOffer(); }
    // A meaning missed: it is on the card now, so it is not typed again; the German word is written instead
    else if (!voice && missed && !toGerman) { current.write = true; current.dir = 'e2d'; startCopy(); renderOffer(); }
    else if (!voice && missed) { startCopy(); renderOffer(); }
    // A right meaning of a word that is not a close friend yet: the German
    // word can be typed too, on the same card. It is there to be copied, so
    // nothing is scored, and an empty box moves on.
    else if (!voice && !toGerman && !/^(close|old)$/.test(E.rank(data.state, word.id, dir, data.params))) {
      current.write = true;
      current.dir = 'e2d';   // from here on the card is a German copy box
      startCopy();
      renderOffer();
    }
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
      autoNext(quick ? data.params.quickNext * 1000 + (rankNow && rankNow !== rankWas ? 1400 : 0) : data.params.autoNext * 1000);
    }
    if (voice) voiceFeedback(r, justMastered);
  }

  // -------------------------------------------------------- sentence rounds
  // Now and then: three short sentences made only of mastered words, to
  // translate. Practice only: a sentence got right refreshes its words, a
  // miss changes nothing. Sentences are spoken by the device's own voice.

  const SENTENCES = window.SENTENCES || [];
  const KIND_NAME = { read: 'read', write: 'write', listen: 'listen', speak: 'speak', order: 'order' };

  function sentenceTick(right) {
    if (ONE && ML !== 'de') return;   // no sentence rounds outside the German course (the English course has ordering cards)
    const s = data.sent, p = data.params;
    s.since++;
    if (right) s.cool = (s.cool || 0) + 1;
    if (s.pending || s.queue.length || !(p.sentenceMomentum > 0) || !SENTENCES.length) return;
    // After a round the next one waits for a number of right answers, picked
    // at random in a range so that it does not come like clockwork. Then it
    // comes as soon as the momentum is high enough; a long time without one brings it anyway.
    if (!(s.need >= 0)) { const lo = Math.max(0, Math.round(p.sentenceCoolMin)), hi = Math.max(lo, Math.round(p.sentenceCoolMax)); s.need = sentEarly() ? EARLY_SENT : lo + Math.floor(Math.random() * (hi - lo + 1)); }
    if (s.cool >= s.need || (p.sentenceCap > 0 && s.since >= p.sentenceCap)) s.pending = true;   // 3 to 10 right answers, whatever the momentum
  }
  // A new game: the first sentence round comes after 2 right answers, the first questions after 5 (then the usual 3 to 10).
  // Until then the answers in a group round count too (the round comes after the group); the warm-up's do not.
  const EARLY_SENT = 2, EARLY_QA = 5;
  function sentEarly() { return !Object.keys(data.sent.conf).length; }   // no sentence answered yet
  function qaEarly() { return !Object.keys(qaData().conf).length; }   // no question answered yet
  function earlyTick(right) {
    if (inStarter()) return;
    if (sentEarly()) sentenceTick(right);
    if (qaEarly()) qaTick(right);
  }
  // Questions come on top of the sentences, on a count of their own (the same 3 to 10 right answers, picked anew each time)
  function qaTick(right) {
    if (!QAX || (ONE && ML !== 'de')) return;
    const q = qaData(), p = data.params;
    if (right) q.cool = (q.cool || 0) + 1;
    if (q.pending || data.sent.queue.length) return;
    if (!(q.need >= 0)) { const lo = Math.max(0, Math.round(p.sentenceCoolMin)), hi = Math.max(lo, Math.round(p.sentenceCoolMax)); q.need = qaEarly() ? EARLY_QA : lo + Math.floor(Math.random() * (hi - lo + 1)); }
    if (q.cool >= q.need) q.pending = true;
  }
  // Sentences whose words are all mastered, the longest unseen first.
  // inPlay: every word met already is enough (the ordering cards).
  function eligibleSentences(inPlay) {
    const known = {}, flagged = {}, at = {};
    data.state.introduced.forEach(function (id) { if (inPlay || E.isMastered(data.state, id, data.params)) known[id] = true; });
    Object.keys(data.ignored).forEach(function (id) { known[id] = true; });   // ignored because known already
    data.sent.flagged.forEach(function (k) { flagged[k] = true; });
    data.sent.recent.forEach(function (k, i) { at[k] = i + 1; });
    const out = [];
    SENTENCES.forEach(function (t, i) {
      if (flagged[t[0]] || !t[2].every(function (id) { return known[id]; })) return;
      out.push({ i: i, seen: at[t[0]] || 0, r: Math.random() });
    });
    out.sort(function (a, b) { return a.seen - b.seen || a.r - b.r; });
    return out;
  }
  const ORDER_MAX = 8;   // a sentence of 9 words or more cannot be ordered: it waits until its words are mastered, then comes typed (read first)
  function sentHear() { return !data.muted && !!currentVoice(); }
  function sentLong(t) { return orderTiles(t[0]).length > ORDER_MAX; }
  // A sentence's confidence now (engine.js: sentConf), a new one at its start
  // How the last sentences went (engine.js sentLevel: 2 the last 4 all clean, 1 three of them): a new sentence starts higher
  function sentLvl() { return E.sentLevel(data.sent.hist); }
  function sentValue(t) { const r = data.sent.conf[t[0]]; return r ? E.sentConf(r, Date.now()) : E.sentNew(sentLong(t), sentLvl()).v; }
  // Every word of a sentence known by meaning (a friend), or put aside as known
  function sentFriends(t) { return t[2].every(function (id) { return !!data.ignored[id] || (data.state.introduced.indexOf(id) >= 0 && E.isFriend(data.state, id, data.params)); }); }
  // The form a sentence comes in now, from its confidence (engine.js: sentForm): easy ones as tiles, known ones typed.
  // typed: its words are all mastered (the English course never types).
  // A player whose last sentences were all clean: its words all friends is enough for the German → English typed forms (read,
  // listen); writing it in German still waits for them all mastered.
  function sentFormOf(t, typed) {
    let v = sentValue(t), ok = typed;
    if (!ok && sentLvl() >= 2 && sentFriends(t)) { ok = true; v = Math.min(v, E.SENT.writeAt - 0.001); }
    return E.sentForm(v, { hear: sentHear(), typed: ok && !ONE, long: sentLong(t), voice: voiceOn() });
  }
  // A round: each sentence in the form its own confidence asks for. A mix of one known sentence (a typed form),
  // one being learned (the lowest and longest unseen first) and one new; any kind short, another fills in.
  // The round goes from the easiest card to the hardest. Sentences of the last two rounds wait.
  function sentenceRound(size) {
    if (ONE && voiceOn()) return [];   // the English course: ordering cards only, and those have tiles
    const s = data.sent, now = Date.now(), DAY = 864e5, mastered = {};
    eligibleSentences(false).forEach(function (x) { mastered[x.i] = true; });
    const pool = (voiceOn() ? eligibleSentences(false) : eligibleSentences(true)).map(function (x) {
      const t = SENTENCES[x.i], rec = s.conf[t[0]], f = sentFormOf(t, !!mastered[x.i]);
      if (!f) return null;
      const v = sentValue(t), late = rec && rec.last ? Math.min(1, (now - rec.last) / DAY / (rec.h || 7)) : 0;
      return { i: x.i, kind: f.kind, ear: f.ear, v: v, fresh: !rec, seen: x.seen, score: v - 0.2 * late + 0.05 * Math.random() };
    }).filter(Boolean);
    const lately = s.recent.length - 2 * size;   // seen in the last rounds
    let use = pool.filter(function (x) { return !x.seen || x.seen <= lately; });
    if (use.length < size) use = pool;
    const byScore = function (a, b) { return a.score - b.score; };
    const fresh = use.filter(function (x) { return x.fresh; });   // in the order of eligibleSentences: the longest unseen first
    const low = use.filter(function (x) { return !x.fresh && x.v < E.SENT.readAt; }).sort(byScore);
    const high = use.filter(function (x) { return !x.fresh && x.v >= E.SENT.readAt; }).sort(byScore);
    const groups = { high: high, low: low, fresh: low.length >= 12 ? [] : fresh };   // many still being learned: no new ones for now
    const plan = ['high', 'low', 'fresh', 'low', 'fresh', 'high'], fill = ['low', 'fresh', 'high'], out = [];
    for (let k = 0; out.length < size && k < size * 3; k++) {
      let g = groups[plan[k % plan.length]];
      if (!g.length) g = groups[fill.find(function (n) { return groups[n].length; }) || 'low'];
      if (!g.length) g = fresh;   // the new ones held back, as the last resort
      const x = g.shift();
      if (!x) break;
      if (out.indexOf(x) < 0) out.push(x);
    }
    out.sort(function (a, b) { return a.v - b.v; });
    return out.map(function (x) { return x.kind === 'order' ? { i: x.i, kind: 'order', ear: !!x.ear } : { i: x.i, kind: x.kind }; });
  }
  // The sentence's confidence in the card's corner, like a word's name: "Sentence · 45%"
  function sentTab(de) {
    rankTab('');
    return;   // the sentence's % is kept inside: no tab on the card
    const tab = $('rankTab'), val = sentValue(sentByDe(de)), S = E.SENT;
    tab.hidden = false;
    tab.className = 'rank-tab rank-sent ' + (val < S.seenAt ? 'rank-stranger' : val < S.readAt ? 'rank-familiar' : val < S.writeAt ? 'rank-friend' : 'rank-close');
    tab.textContent = T('Sentence · {p}%', { p: Math.round(val * 100) });
    tab.title = '';
  }
  let sentIdx = null;
  function sentByDe(de) {
    if (!sentIdx) { sentIdx = {}; SENTENCES.forEach(function (t) { sentIdx[t[0]] = t; }); }
    return sentIdx[de] || [de, '', []];
  }
  // A sentence answered: its confidence moves (how: 'clean' | 'slip' | 'miss'), the corner shows the new value
  function sentScore(de, how, order) {
    const t = sentByDe(de), d = data.sent;
    d.conf[de] = E.sentAnswer(d.conf[de] || E.sentNew(sentLong(t), sentLvl()), how, order, Date.now(), sentLvl());   // all clean lately: a clean one goes up a form
    d.hist = (d.hist || []).concat([how === 'clean' ? 1 : 0]).slice(-10);
  }
  // The sentence card that is due now, if any.
  function sentenceCard() {
    const s = data.sent;
    const q = qaData();
    if (!s.queue.length && (s.pending || q.pending)) {
      const size = Math.max(1, Math.round(data.params.sentenceCount));
      // both due: either may come first (the other comes after it); each has its own count, so questions come on top of sentences
      const kind = s.pending && q.pending ? (Math.random() < 0.5 ? 'qa' : 'sent') : q.pending ? 'qa' : 'sent';
      // Too few fit the words: no round, and its count starts again.
      if (kind === 'sent') { s.pending = false; s.since = 0; s.cool = 0; s.need = -1; }
      else { q.pending = false; q.cool = 0; q.need = -1; }
      const list = kind === 'qa' ? qaRound(size) : sentenceRound(size);
      if (list.length < size) return null;
      q.last = kind;
      s.queue = list;
      s.total = s.queue.length;
      s.right = 0;
    }
    while (s.queue.length && !(s.queue[0].qa ? qaPair(s.queue[0].qa) : SENTENCES[s.queue[0].i])) s.queue.shift();
    return s.queue.length ? s.queue[0] : null;
  }

  // -------------------------------------------------------- question and answer cards
  // A round of three now and then, in turn with the sentence rounds (the same trigger): a German question, heard and
  // shown, and its answer built or written. qa.js: the pairs, which may come (most of the question's words in play, every
  // answer word a friend, longer pairs as friends and good answers grow) and the form each comes in. Each pair keeps its own
  // confidence like a sentence (engine.js: sentAnswer), kept inside: tiles → its template filled from tiles → the
  // template's gap words typed → the whole answer typed.
  const QAX = window.KW_QA || null;
  function qaFresh() { return { conf: {}, recent: [], last: '', cool: 0, need: -1, pending: false }; }
  function qaLoad(x) {
    const out = qaFresh();
    if (!x || typeof x !== 'object') return out;
    const cf = x.conf && typeof x.conf === 'object' && !Array.isArray(x.conf) ? x.conf : {};
    Object.keys(cf).forEach(function (k) { const r = E.sentClean(cf[k]); if (r) out.conf[k] = r; });
    out.recent = Array.isArray(x.recent) ? x.recent.map(String).slice(-200) : [];
    out.last = x.last === 'qa' || x.last === 'sent' ? x.last : '';
    out.cool = +x.cool || 0; out.need = Number.isFinite(+x.need) ? +x.need : -1; out.pending = !!x.pending;
    return out;
  }
  function qaData() { return data.sent.qa || (data.sent.qa = qaFresh()); }
  function qaPair(key) { return (QAX && QAX.byKey[key]) || null; }
  function qaValue(p) { const r = qaData().conf[p.key]; return r ? E.sentConf(r, Date.now()) : E.sentNew(false).v; }
  function qaLong(p) { return orderTiles(p.a).length > ORDER_MAX; }   // too many words to order: its template instead
  function qaMastered(p) { return p.aids.every(function (id) { return !!data.ignored[id] || E.isMastered(data.state, id, data.params); }); }
  // The highest level open now: friends, and pairs answered well (qa.js: level)
  function qaLevel() {
    const d = qaData(), vals = {}, now = Date.now();
    Object.keys(d.conf).forEach(function (k) { vals[k] = E.sentConf(d.conf[k], now); });
    return QAX.level(E.friends(data.state, data.params) + Object.keys(data.ignored).length, QAX.goodByLevel(vals, E.SENT));
  }
  // A round: [{ qa: key, kind }] (qa.js: eligible, round, form); empty outside the German course and by voice
  function qaRound(size) {
    if (!QAX || ONE || voiceOn()) return [];
    const d = qaData(), now = Date.now(), DAY = 864e5, inPlay = {}, at = {}, flagged = {};
    data.state.introduced.forEach(function (id) { inPlay[id] = true; });
    Object.keys(data.ignored).forEach(function (id) { inPlay[id] = true; });   // ignored because known already
    data.sent.flagged.forEach(function (k) { flagged[k] = true; });
    d.recent.forEach(function (k, i) { at[k] = i + 1; });
    const friend = function (id) { return !!data.ignored[id] || (!!inPlay[id] && E.isFriend(data.state, id, data.params)); };
    // early: a new game's first two rounds, the easy level-1 pairs as tiles even before their words are friends (qa.js)
    const early = Object.keys(d.conf).length < 2 * size;
    const pool = QAX.eligible({ inPlay: function (id) { return !!inPlay[id]; }, friend: friend, level: qaLevel(), flagged: flagged, early: early }).map(function (x) {
      const rec = d.conf[x.p.key];
      return { p: x.p, share: x.share, v: qaValue(x.p), fresh: !rec, seen: at[x.p.key] || 0, late: rec && rec.last ? Math.min(1, (now - rec.last) / DAY / (rec.h || 7)) : 0 };
    });
    return QAX.round(pool, size, d.recent.length, E.SENT).map(function (x) {
      return { qa: x.p.key, kind: QAX.form(x.v, { typed: true, mastered: qaMastered(x.p), long: qaLong(x.p) }, E.SENT) };
    });
  }
  // The card's top: the round's count, the German question (tapped: heard again)
  function qaHead(p) {
    const s = data.sent;
    $('label').textContent = T('Questions · {a}/{b}', { a: s.total - s.queue.length + 1, b: s.total });
    flag('de');
    rankTab('');
    $('prompt').textContent = p.q;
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
    if (kind === 'tiles') { const q = el('span', 'qa-qen', p.qen); q.lang = 'en'; sub.appendChild(q); }
    const a = el('span', 'qa-hint', T('Answer: {a}', { a: p.aen }));
    a.lang = 'en';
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
    if (st.n < st.gaps.length) {   // said in turn, as on an ordering card (ordSpeak); a phone has no tick over the word
      if (!data.muted && !window.KW_QUIET && !sentTalking) { if (!COARSE) tick(); ordSpeak(g.w, false); } else tick();
      return;
    }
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
    const note = sc.over ? data.sent.summary : sc.again ? T('It comes again in this round.') : '';
    if (note) ver.appendChild(el('span', 'ss-en', note));
    said.appendChild(ver);
    $('verbSort').appendChild(said);
    chime();
    sayText(p.a, 'de');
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
  function qaFill() {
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
    const q = current.qa, d = data.sent, x = qaData();
    d.queue.shift();
    x.recent = x.recent.filter(function (k) { return k !== q.p.key; });
    x.recent.push(q.p.key);
    if (x.recent.length > 200) x.recent = x.recent.slice(-200);
    if (!q.again) x.conf[q.p.key] = E.sentAnswer(x.conf[q.p.key] || E.sentNew(false), how, order, Date.now());
    again = !!again && !q.again && !right;
    if (right) {
      d.right++;
      E.refresh(data.state, q.p.qids.concat(q.p.aids).filter(function (id) { return byId[id] && E.isMastered(data.state, id, data.params); }));
    } else if (again) { d.queue.push({ qa: q.p.key, kind: 'tiles', again: true }); d.total++; }
    const over = !d.queue.length;
    if (over) d.summary = T('Questions done · {a} of {b} right.', { a: d.right, b: d.total });
    save();
    return { right: right, again: again, over: over };
  }
  // The template with the typed gap words in it (a gap left empty: …)
  function qaTypedAnswer(p, typedText) {
    const words = typedText.trim().split(/\s+/).filter(Boolean);
    let k = 0;
    return QAX.template(p).map(function (t) { return t.gap ? t.pre + (words[k++] || '…') + t.post : t.w; }).join(' ') + (words.length > k ? ' ' + words.slice(k).join(' ') : '');
  }
  function submitQA() {
    const q = current.qa, p = q.p, free = q.kind === 'free', typedText = $('answer').value, empty = !typedText.trim();
    const g = empty ? 'wrong' : gradeGerman(free ? p.a : QAX.gapWords(p).join(' '), typedText);
    const right = g !== 'wrong';
    const sc = qaDone(g === 'correct' ? 'clean' : right ? 'slip' : 'miss', false, right, false);
    mode = 'feedback';
    setCard('is-' + (right ? 'correct' : 'wrong') + ' was-sent is-qa');
    $('verbSort').hidden = true;
    $('prompt').classList.add('sentence');
    $('prompt').textContent = p.q;
    setSub(p.qen);
    $('sub').className = 'sub gold';
    if (right) chime(); else buzz();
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
    const notes = $('notes');
    notes.textContent = '';
    const en = el('div', '', p.aen);
    en.lang = 'en';
    notes.appendChild(en);
    if (sc.over) notes.appendChild(el('div', '', data.sent.summary));
    goLabel('next');
    $('keyTab').hidden = false;
    renderStats();
    if (!right && !empty) shake($('card'));
    sayText(p.a, 'de');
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
    if (!it.verb) return sentDe(it.de);
    return playUrl('audio-verb/' + FL + '-' + sentKey(it.de) + '.mp3', it.de).then(function (ok) { return ok === false ? speakAsync(it.de, 'de') : ok; });
  }
  let sentTalking = 0;   // a sentence being said: a word placed meanwhile does not cut it off
  // Words placed in a sentence are said in turn and join up into it. Placed faster than they are said, the ones waiting are
  // said together as one phrase (one fluent run, the voice catches up), never one by one behind; a word never waits more than
  // a moment for the one before (a clip cut off on a phone does not hold the line up).
  let ordQ = [], ordBusy = false;
  function ordSpeak(text, en) {
    ordQ.push({ t: text, en: en, cur: current });
    if (ordBusy) return;
    ordBusy = true;
    requestAnimationFrame(function () { setTimeout(ordRun, 0); });   // the tile moves first; the voice starts after that frame
  }
  function ordThen(fn) {
    ordQ = [];
    const cur = current, t0 = Date.now();
    (function go() {
      if (current !== cur) return;
      if (ordBusy && Date.now() - t0 < 1800) { setTimeout(go, 60); return; }
      fn();
    })();
  }
  function ordRun() {
    ordQ = ordQ.filter(function (x) { return x.cur === current; });
    if (!ordQ.length || sentTalking || data.muted) { ordQ = []; ordBusy = false; return; }
    ordBusy = true;
    let n = 1;
    while (n < ordQ.length && ordQ[n].en === ordQ[0].en) n++;
    const batch = ordQ.splice(0, n), en = batch[0].en, text = batch.map(function (x) { return x.t; }).join(' ');
    if (batch.length > 1) { if (playFin) playFin('stop'); try { player.pause(); } catch (e) { /* nothing playing */ } }   // a clip still ringing out gives way to the phrase
    const say = batch.length === 1 ? (en ? speakAsync(text, 'en') : tokenSay(text)) : speakAsync(text, en ? 'en' : 'de');
    Promise.race([say, wait(batch.length === 1 ? 1600 : 900 + 450 * batch.length)]).then(ordRun, ordRun);
  }
  function sentDe(text) {
    const mine = ++sentTalking, end = function (ok) { if (sentTalking === mine) sentTalking = 0; return ok; };
    if (FLC === 'en') return ssSay(text).then(end, end);   // the English courses' sentences: their recording, else the online voice
    return playUrl('audio-sent/' + sentKey(text) + '.mp3', text).then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; }).then(end, end);
  }
  function showSentence(item) {
    if (item.qa) { showQA(item); return; }
    if (item.kind === 'order') { showOrder(item); return; }
    const t = SENTENCES[item.i], s = data.sent, kind = item.kind;
    const toGerman = kind === 'write' || kind === 'speak';
    mode = 'question';
    current = { sent: { de: t[0], en: t[1], ids: t[2], kind: kind }, dir: toGerman ? 'e2d' : 'd2e', word: null };
    setCard('is-sent');
    $('label').textContent = 'Sentences · ' + (s.total - s.queue.length + 1) + '/' + s.total + ' · ' + KIND_NAME[kind];
    flag(toGerman ? 'en' : 'de');
    sentTab(t[0]);
    $('prompt').textContent = kind === 'listen' ? '🔊' : toGerman ? t[1] : t[0];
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
    if (mode === 'feedback' || mode === 'sorted' || c.kind === 'read' || c.kind === 'listen' || c.ear) sayText(c.de, 'de');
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
    const out = de.split(/\s+/).map(ordClean).filter(function (x) { return /[0-9A-Za-zÄÖÜäöüß]/.test(x); });
    if (out.length) {
      const f = out[0];
      const keep = capWords()[f] || (f === 'Sie' && en && /\byou\b/i.test(en)) || /^[A-ZÄÖÜ]{2,}$/.test(f);
      if (!keep) out[0] = f.charAt(0).toLowerCase() + f.slice(1);
    }
    return out;
  }
  // A word of a sentence said at once: its recording when the game has one (not a noun: that one has its article), else the device's voice.
  let formWord = null;
  function tokenSay(text) {
    if (data.muted || window.KW_QUIET) return Promise.resolve(false);
    if (!formWord || formWord.src !== WORDS) {
      formWord = { src: WORDS, map: {} };
      WORDS.forEach(function (w) { const k = lo(w.de); if (!w.art && AUDIO[w.id] && !formWord.map[k]) formWord.map[k] = w; });
    }
    const w = formWord.map[lo(text)];
    if (w) return playUrl(AUDIO_DIR + AUDIO[w.id] + '.mp3').then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });
    if (playFin) playFin('stop');
    try { player.pause(); } catch (e) { /* nothing playing */ }
    return speakAsync(text, 'de');
  }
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
  function showOrder(item) {
    const t = item.t || SENTENCES[item.i], s = data.sent, words = orderTiles(t[0], t[1]);   // item.t: a question card's answer [German, English, ids]
    mode = 'sort';
    setCard('is-sort is-order');
    $('label').textContent = T('Sentences · {a}/{b} · {k}', { a: s.total - s.queue.length + 1, b: s.total, k: T(KIND_NAME.order) });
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
    line.dataset.k = 0;   // a dragged tile finds the line by this
    box.textContent = '';
    box.appendChild(tiles);
    box.appendChild(line);
    const items = ordShuffle(words);
    const pl = { key: 'line', name: '', many: true, line: true, node: line };
    // a heard card has a second part: its English, put in order the same way (only where the meanings are English)
    const enWords = item.ear && !CO.ui && !CO.ml && !/[֐-׿]/.test(t[1]) ? E.enTiles(t[1], enCaps()) : [];
    current = { sort: { id: null, kind: 'order', order: true, miss: 0, left: items.length, pick: null, places: [pl], items: items, words: words, orders: orderOrders(t[0], words), placed: [], tiles: tiles, line: line },
      sent: { i: item.i, de: t[0], en: t[1], ids: t[2], kind: 'order', ear: !!item.ear, again: !!item.again, enWords: enWords.length >= 2 ? enWords : null }, word: null, dir: 'e2d' };
    items.forEach(function (it) {
      const b = el('button', ('vs-tile ' + tokCls(it.text)).trim(), it.text);
      b.type = 'button';
      it.node = b;
      sortDrag(b, it);
      b.addEventListener('click', function () {   // the sentence done: a word tapped shows its meaning
        const s = current && current.sort;
        if (mode !== 'sorted' || !s || !s.checked || s.items !== items || !it.placed) return;
        if (COARSE) ordTip(it); else kfRing(b);
      });
      tiles.appendChild(b);
    });
    box.hidden = false;
    document.body.classList.add('sorting');
    lineHold(line, words);
    kfHint(box);
    goLabel('skip');
    goSync();
    if (item.ear) {
      const de = t[0];
      $('prompt').onclick = function (e) { e.stopPropagation(); sayText(de, 'de'); };
      setTimeout(function () { if (current && current.sent && current.sent.de === de && mode === 'sort') sayText(de, 'de'); }, 250);
    }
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
    const line = o.line;
    if (!line.classList.contains('got')) { line.classList.add('got'); setTimeout(function () { line.classList.remove('got'); }, 400); }   // the green flash of a right drop (taps in a row: one flash, no relayout each tap)
    const full = o.placed.length === o.items.length;
    if (full && (en || !current.sent.enWords)) { orderCheck(); glide(); orderDoneKeys(); return; }
    if (full) orderEnglish();   // the German in order: now its English, under it
    glide();
    kfSync();
    // each right word is said in turn after the one before (they join up into the sentence); the sentence still being said goes on.
    // An English word: said in English, by the device's voice
    if (!data.muted && !window.KW_QUIET && !sentTalking) {
      if (!COARSE) tick();   // a phone plays one sound at a time: a tick there would cut off the word being said (the word is the feedback)
      ordSpeak(it.text, !!en);
    } else tick();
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
    kfRing(s.placed[0] && s.placed[0].node);
  }
  // Enter on an ordering card: the next word is put in for you (a slip)
  function orderHint() {
    const s = current && current.sort;
    if (!s || !s.order || s.checked) return;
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
    s.line.classList.add('ok');
    s.line.style.height = '';
    if (s.tiles.parentNode) s.tiles.remove();
    // which is its English? two choices: the sentence's, and another sentence's of about its length
    const line = el('div', 'en-line'), tiles = el('div', 'en-choice');
    box.insertBefore(line, s.line.nextSibling);
    box.insertBefore(tiles, line.nextSibling);
    const n = c.en.split(/\s+/).length, others = [];
    SENTENCES.forEach(function (t) { if (t[1] && t[1] !== c.en && t[0] !== c.de) others.push([Math.abs(t[1].split(/\s+/).length - n) + Math.random() * 1.5, t[1]]); });
    others.sort(function (x, y) { return x[0] - y[0]; });
    const wrong = others.length ? others[Math.floor(Math.random() * Math.min(8, others.length))][1] : '';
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
    const right = !s.miss, again = s.miss >= 2 && !c.again;
    d.queue.shift();
    d.recent = d.recent.filter(function (k) { return k !== c.de; });
    d.recent.push(c.de);
    if (d.recent.length > 600) d.recent = d.recent.slice(-600);
    if (!c.again) sentScore(c.de, E.sentHow(s.miss), true);   // not when it was just shown
    if (right) {
      d.right++;
      E.refresh(data.state, c.ids.filter(function (id) { return E.isMastered(data.state, id, data.params); }));
    } else if (again) { d.queue.push({ i: c.i, kind: 'order', ear: c.ear, again: true }); d.total++; }   // once more, later in the round
    const over = !d.queue.length;
    if (over) d.summary = T('Sentences done · {a} of {b} right.', { a: d.right, b: d.total });
    save();
    return (s.score = { right: right, again: again, over: over });
  }
  function orderCheck() {
    const s = current.sort, c = current.sent, d = data.sent, want = s.words, got = s.placed.map(function (x) { return x.text; });
    const sc = orderScore(), right = sc.right;
    s.checked = true;
    const same = got.join(' ') === want.join(' ');
    mode = 'sorted';
    s.line.classList.add('ok');
    s.line.style.height = '';   // the line fits its words now (they step down a size on a phone)
    if (right) $('card').classList.add('is-correct');
    sentTab(c.de);
    // the words' room goes; under the German line: a heard sentence's English in green (put in order by the player), then the verdict
    if (s.tiles.parentNode) s.tiles.remove();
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
    const note = sc.over ? d.summary : sc.again ? T('It comes again in this round.') : '';
    if (note) ver.appendChild(el('span', 'ss-en', note));
    chime();
    ordThen(function () { sayText(c.de, 'de'); });   // the whole sentence once the word being said ends (the words still waiting give way to it)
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
  function gradeSentence(c, texts) {
    const toGerman = c.kind === 'write' || c.kind === 'speak', rank = { correct: 2, almost: 1, wrong: 0 };
    let best = 'wrong', said = texts[0] || '';
    texts.forEach(function (x) {
      const g = toGerman ? gradeGerman(c.de, x, c.kind === 'speak') : gradeEnglish(c.en, x);
      if (rank[g] > rank[best]) { best = g; said = x; }
    });
    return { grade: best, said: said };
  }

  const WRONG_SENTENCE_MS = 20000;   // a missed sentence stays this long, to read the right one
  function submitSentence(heardTexts) {
    const s = data.sent, c = current.sent, voice = voiceOn();
    const toGerman = c.kind === 'write' || c.kind === 'speak';
    const texts = heardTexts || [$('answer').value];
    const r = gradeSentence(c, texts), empty = !r.said.trim();
    const right = r.grade !== 'wrong';
    s.queue.shift();
    s.recent = s.recent.filter(function (k) { return k !== c.de; });
    s.recent.push(c.de);
    if (s.recent.length > 600) s.recent = s.recent.slice(-600);
    if (right) { s.right++; E.refresh(data.state, c.ids); }
    sentScore(c.de, r.grade === 'correct' ? 'clean' : right ? 'slip' : 'miss', false);
    const over = !s.queue.length;
    if (over) s.summary = T('Sentences done · {a} of {b} right.', { a: s.right, b: s.total });
    save();

    mode = 'feedback';
    setCard('is-' + (right ? 'correct' : 'wrong') + ' was-sent');
    sentTab(c.de);
    $('prompt').classList.add('sentence');
    $('prompt').textContent = c.de;
    setSub(c.en);
    $('sub').className = 'sub gold';
    if (right) chime(); else buzz();
    $('answerArea').hidden = true;
    $('feedback').hidden = false;
    setVerdict(r.grade === 'correct' ? 'Correct' : r.grade === 'almost' ? 'Close enough' : empty ? 'Here it is' : 'Not quite');
    $('typedKey').textContent = voice ? 'You said' : 'You typed';
    $('typedKey').hidden = false;
    const row = $('typedRow');
    row.hidden = false;
    row.textContent = '';
    row.appendChild(el('span', empty ? 'none' : '', empty ? 'no answer' : r.said));
    row.hidden = $('typedKey').hidden = empty;
    $('correctRow').textContent = toGerman ? c.de : c.en;
    $('correctRow').classList.remove('plain', 'one');
    const notes = $('notes');
    notes.textContent = '';
    notes.appendChild(el('div', '', right ? 'Practice only · the words in it are refreshed, so they fade more slowly' : 'Only this sentence goes down · its words do not change'));
    if (over) notes.appendChild(el('div', '', s.summary));
    const flag = el('button', 'flag', 'Report this sentence');
    flag.type = 'button';
    flag.addEventListener('click', function (e) {
      e.stopPropagation();
      if (s.flagged.indexOf(c.de) < 0) s.flagged.push(c.de);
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
      chain([function () { return wait(600); }, function () { return sentDe(c.de); }, function () { return wait(250); },
        function () { return speakAsync(c.en, 'en'); }, function () { return wait(right ? 700 : Math.max(700, WRONG_SENTENCE_MS - (Date.now() - shownAt))); }]).then(function (ok) { if (ok && current === cur) next(); });
    } else {
      if (toGerman) sayText(c.de, 'de');   // a sentence typed in German is heard; one typed in English was heard when the card came
      autoNext(right ? data.params.autoNext * 1000 : data.params.autoNext > 0 ? WRONG_SENTENCE_MS : 0);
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
  const GRAM_ASK = { present: 'present tense', past: 'past tense', future: 'future tense', plural: 'plural' };
  let gramBySent = null;

  // An item cut from the sentence bank carries only its German text: the
  // English and the word ids are looked up there.
  function gramItem(i) {
    const g = GRAMMAR[i];
    if (!g) return null;
    if (g.length >= 6) return { de: g[0], base: g[1], kind: g[2], gaps: g[3], en: g[4], ids: g[5] };
    if (!gramBySent) { gramBySent = {}; SENTENCES.forEach(function (t) { gramBySent[t[0]] = t; }); }
    const t = gramBySent[g[0]];
    return t ? { de: g[0], base: g[1], kind: g[2], gaps: g[3], en: t[1], ids: t[2] } : null;
  }
  function grammarTick() {
    if (ONE) return;   // no grammar rounds outside the German course
    const s = data.gram, p = data.params;
    s.since++;
    if (s.pending || s.queue.length || !(p.grammarChance > 0) || !GRAMMAR.length) return;
    if (Math.random() < p.grammarChance || (p.grammarCap > 0 && s.since >= p.grammarCap)) s.pending = true;
  }
  // Items whose words are all mastered: a form missed last time first, then the longest unseen.
  function eligibleGrammar() {
    const known = {}, flagged = {}, at = {}, s = data.gram;
    data.state.introduced.forEach(function (id) { if (E.isMastered(data.state, id, data.params)) known[id] = true; });
    Object.keys(data.ignored).forEach(function (id) { known[id] = true; });   // ignored because known already
    data.sent.flagged.forEach(function (k) { flagged[k] = true; });
    s.recent.forEach(function (k, i) { at[k] = i + 1; });
    const out = [];
    GRAMMAR.forEach(function (g, i) {
      if (flagged[g[0]]) return;
      const it = gramItem(i);
      if (!it || !it.ids.every(function (id) { return known[id]; })) return;
      out.push({ i: i, de: it.de, base: it.base, kind: it.kind, missed: s.miss[it.base + '|' + it.kind] ? 0 : 1, seen: at[it.de + '|' + it.kind + '|' + it.base] || 0, r: Math.random() });
    });
    out.sort(function (a, b) { return a.missed - b.missed || a.seen - b.seen || a.r - b.r; });
    return out;
  }
  // The grammar card that is due now, if any.
  function grammarCard() {
    const s = data.gram;
    if (!s.queue.length && s.pending) {
      s.pending = false;
      s.since = 0;
      const size = Math.max(1, Math.round(data.params.grammarCount));
      const list = eligibleGrammar();
      // One base word once in a round, and the kinds mixed as far as they go.
      const kinds = GRAM_KINDS.slice().sort(function () { return Math.random() - 0.5; });
      const used = {}, picked = [];
      for (let n = 0; n < size; n++) {
        const want = kinds[n % kinds.length];
        const free = list.filter(function (x) { return !used[x.base] && !used['s:' + x.de]; });
        const x = free.find(function (y) { return y.missed === 0; }) || free.find(function (y) { return y.kind === want; }) || free[0];
        if (!x) break;
        used[x.base] = true;
        used['s:' + x.de] = true;
        picked.push(x);
      }
      if (picked.length < size) return null;   // too few fit the mastered words: no round
      s.queue = picked.map(function (x) { return x.i; });
      s.total = s.queue.length;
      s.right = 0;
    }
    while (s.queue.length && !gramItem(s.queue[0])) s.queue.shift();
    return s.queue.length ? gramItem(s.queue[0]) : null;
  }
  // The sentence with its gap tokens replaced, each at its first place after the one before.
  function gapText(it) {
    let at = 0, out = '';
    it.gaps.forEach(function (tok) {
      const re = new RegExp('(^|[^A-Za-zÄÖÜäöüß])' + tok + '(?![A-Za-zÄÖÜäöüß])');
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
    const b = $('hintBoard');
    b.classList.toggle('open', on);
    b.setAttribute('aria-hidden', on ? 'false' : 'true');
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
  // The hint of a word card: the start of the answer is written into the
  // box, with the article of a noun. A right answer then earns a share only.
  function wordHint() {
    if (!(mode === 'question' || (mode === 'intro' && current && current.stage === 'guess')) || !current || !current.word || current.adv || voiceOn()) return;
    // A drifting word comes with a free first letter; asking then gives one more, as a hint that counts.
    if (current.hintEnd && endHint()) return;
    const coloured = marksShown() && !current.listen;
    if (current.hint && !current.freeHint && !coloured) {   // no colours: the hint stays what it was, and what was typed after it goes
      const box = $('answer');
      if (box.value) { box.value = ''; setPrefix(prefix); paintMarks(); }
      box.focus();
      return;
    }
    const more = !!current.hint && !coloured, again = !!current.hint && !current.freeHint;
    const n = null;   // half the word (rounded up); one more letter when asked again
    const w = current.word, input = $('answer');
    let text;
    const upto = function (a) { const k = n === null ? Math.ceil(a.length / 2) + (current.hint ? 1 : 0) : n; return a.slice(0, Math.max(1, Math.min(k, a.length - 1))).join(''); };   // two letters (three the second time; a stranger: half), never the whole word
    if (current.dir === 'e2d') text = (w.art ? w.art + ' ' : '') + upto(Array.from(w.de));
    else {
      const m = String(w.en[0]).replace(/\s*\([^)]*\)/g, '').trim(), to = /^to /i.test(m);
      text = (to ? 'to ' : '') + upto(Array.from(to ? m.slice(3) : m));
    }
    const had = prefix + input.value;
    let grown = false;
    if (coloured && had) {
      // With the coloured letters: the hint is everything typed right so far
      // and one letter more; what was typed wrong after that goes.
      const f = Array.from(lo(had));
      let best = null, good = 0;
      answerTargets().forEach(function (t) {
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
    if (more || (grown && current.freeHint && Array.from(text).length > 1) || (current.freeHint && current.hint)) current.freeHint = false;
    current.hint = true;
    fastBar(0);
    input.value = '';   // the hint takes the place of what was typed
    setPrefix(text);
    paintMarks();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  }
  // A card that starts with the end of its word: that end stands after the caret, in blue, and the start is typed
  // (a noun's article stays in front, written). Each ask of Hint adds one more letter in front of the end.
  // What was typed stays while it is still a right start.
  function endHint() {
    const h = E.halfHint(current.word, current.dir, 'end', current.hint ? (current.hintExtra || 0) + 1 : 0);
    if (!h.post) { current.hintEnd = false; return false; }   // a word too short to split: its start is given, as before
    if (current.hint) { current.hintExtra = (current.hintExtra || 0) + 1; current.freeHint = false; }
    current.hint = true;
    fastBar(0);
    const input = $('answer');
    setPrefix(h.pre, h.post);
    const had = lo(prefix + input.value);
    if (input.value && !answerTargets().some(function (t) { return lo(t).indexOf(had) === 0; })) input.value = '';
    if (FL === 'de' && current.dir === 'e2d' && h.pre && !input.value && document.body.classList.contains('phone')) setTimeout(function () { kbCaps(true); }, 0);   // after the written article the noun starts with a capital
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
    $('gkIdk').classList.remove('hint-glow');
    if (!on) return;
    const cur = current;
    nudgeTimer = setTimeout(function () {
      nudgeTimer = null;
      if (current !== cur || mode !== 'question' || $('keyHint').hidden || (cur.hint && !cur.freeHint) || anyDialogOpen()) return;
      if (cur.gram && $('hintBoard').classList.contains('open')) return;
      $('hintOffer').classList.add('on');
      $('gkIdk').classList.add('hint-glow');   // on a phone: the Hint button lights up and breathes
    }, 2000);
  }
  // The hint is not part of the text box: it stands in front of what is
  // typed, in blue, and the answer is read as the two together.
  // A card given the end of its word has that end too (suffix): it follows what is typed, also in blue,
  // and the answer is read as the three together.
  let prefix = '', suffix = '', basePad = null;
  // A word's hint written under the word to translate too, as a tense card writes its gaps: the letters given, and a line
  // for each letter still to type (a space stays a space)
  function halfLine() {
    if (!current || !current.word || current.gram || current.sent || current.ss || !(mode === 'question' || mode === 'intro') || (!prefix && !suffix)) return;
    const pre = lo(prefix), post = lo(suffix);
    const t = answerTargets().find(function (x) { const l = lo(x); return l.indexOf(pre) === 0 && l.length >= pre.length + post.length && l.slice(l.length - post.length) === post; });
    if (!t) return;
    const a = Array.from(t), np = Array.from(prefix).length, ns = Array.from(suffix).length, sub = $('sub');
    sub.textContent = '';
    sub.className = 'sub half-line';
    sub.appendChild(el('span', 'hl-given', a.slice(0, np).join('')));
    a.slice(np, a.length - ns).forEach(function (ch) { sub.appendChild(ch === ' ' ? el('span', 'hl-space', ' ') : el('span', 'hl-gap', ' ')); });
    if (ns) sub.appendChild(el('span', 'hl-given', a.slice(a.length - ns).join('')));
  }
  function setPrefix(text, end) {
    const input = $('answer'), tag = $('hintPrefix');
    if (basePad === null) { const cs0 = getComputedStyle(input); basePad = Math.min(parseFloat(cs0.paddingLeft) || 14, parseFloat(cs0.paddingRight) || 14); }   // the side without the flag
    if ((end || '') !== suffix && current) current.fadeText = undefined;   // the letters still to type are counted again
    prefix = text || '';
    suffix = end || '';
    tag.textContent = prefix;
    halfLine();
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
  function answerTargets(forKeys) {
    // a tense card: the form it asks for (the colours, the key that glows after a pause, the guide while copying)
    if (current && current.gram && current.gram.verb && typing()) return [current.gram.gaps.join(' ')];
    if (current && current.ss && typing()) return [current.ss.text.replace(/[¿?¡!;.,]/g, '')];   // a beginner's sentence, typed
    if (!current || !current.word || current.gram || current.sent || !typing()) return [];
    if (current.adv && mode === 'question' && !forKeys) return [];   // nothing shown gives an adventure word away; the keys still lean to its letters
    // Hebrew: the word as it is typed (no nikud, any accepted spelling), or as it sounds in Latin letters
    const w = current.word, de = HE ? HEB.spellings(w).concat(HEB.acceptTransliteration ? HEB.translits(w) : []) : [E.display(w)], en = [];
    w.en.forEach(function (m) {
      const c = String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      [c, c.replace(/^to /, '')].forEach(function (x) { if (x && en.indexOf(x) < 0) en.push(x); });
    });
    if (mode === 'question' && current.listen) return en.concat(de);
    const all = $('answer').lang === FLC ? de : en;
    if (!suffix || mode !== 'question') return all;
    // The end of the word is written after the caret: only the part in front of it is typed (the colours, the lit keys)
    const end = lo(suffix);
    return all.filter(function (t) { return lo(t).length > end.length && lo(t).slice(-end.length) === end; }).map(function (t) { return t.slice(0, t.length - suffix.length); });
  }
  // While typing: each letter on light green when it is the letter of the
  // answer at that place, on light red when it is not.
  function marksShown() {
    if (mode === 'intro' && current && current.stage === 'guess') return false;
    return !(mode === 'question' && current && current.word && !current.adv && !current.gram && !current.sent &&
      /^(friend|close|old)$/.test(E.rank(data.state, current.word.id, current.dir, data.params)));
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
  let caretCtx = null, caretAt = '';
  function fakeCaret() {
    const c = $('fakeCaret'), input = $('answer');
    if (!c || !document.body.classList.contains('phone')) return;
    const area = input.closest('.answer-area');
    if (!input.offsetParent || (area && area.hidden) || voiceOn()) { c.classList.add('off'); return; }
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
    if (key !== caretAt) { caretAt = key; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }   // solid again after each letter
  }
  setInterval(fakeCaret, 250);
  function paintMarks() {
    placeSuffix();
    kbGray();
    fakeCaret();
    const input = $('answer'), box = $('typeMarks');
    if (!box) return;
    const guessing = mode === 'intro' && current && current.stage === 'guess';   // a first guess at a new word gets no colours
    // a friend, close friend or old friend is asked without the colours
    const known = mode === 'question' && current && current.word && !current.adv && !current.gram && !current.sent &&
      /^(friend|close|old)$/.test(E.rank(data.state, current.word.id, current.dir, data.params));
    const v = input.value, targets = v && !guessing && !known ? answerTargets() : [];
    box.textContent = '';
    input.classList.remove('marked');
    if (!targets.length) return;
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
    const chars = Array.from(v);
    let off = false, j = skip;
    for (let i = 0; i < chars.length; i++) {
      const ch = lo(chars[i]), want = best[j], pair = PAIR[want];
      if (!off && ch === want) j++;
      else if (!off && pair && ch === pair[0] && germanTyping() && (i === chars.length - 1 || (chars[i + 1].toLowerCase() === pair[1] && !undone[i]))) {
        if (i < chars.length - 1) { line.appendChild(el('span', 'tm-ok', chars[i])); i++; }   // both letters of the pair
        j++;
      } else off = true;
      line.appendChild(el('span', off ? 'tm-bad' : 'tm-ok', chars[i]));
    }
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
  function rememberMiss(word, dir, text) {
    const t = String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
    if (!t) return;
    data.misses = data.misses || {};
    const key = word.id + '|' + dir, list = (data.misses[key] || []).filter(function (x) { return x !== t; });
    list.push(t);
    data.misses[key] = list.slice(-3);
    save();
    setTimeout(kbGray, 0);
  }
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
    const rk = E.rank(data.state, current.word.id, current.dir, data.params), want = rk === 'trouble' ? 10 : rk === 'stranger' ? 6 : 0;
    if (!want) return out;
    const tries = rk === 'trouble' ? ((data.misses || {})[current.word.id + '|' + current.dir] || []).map(lo) : [];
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
  // Struggling with writing: 2 written answers missed in a row, or 3 of the last 6 needed help (wrong, empty,
  // a hint, a lit key). It ends after 3 right in a row without help. While it lasts the next key lights
  // sooner (5 s, then 2 s after each key typed), and the keys of letters the answer does not have fade.
  function struggleNote(helped, written) {
    const st = data.struggle || (data.struggle = { on: false, hist: [], miss: 0, ok: 0 });
    st.any = helped ? (st.any || 0) + 1 : 0;   // any answer, either way: 3 in a row wrong, a hint or "I don't know"
    if (!st.on && st.any >= 3) { st.on = true; st.told = false; st.ok = 0; return; }
    if (!written) return;
    st.hist.push(helped ? 1 : 0);
    if (st.hist.length > 6) st.hist.shift();
    st.miss = helped ? st.miss + 1 : 0;
    st.ok = helped ? 0 : st.ok + 1;
    const sum = st.hist.reduce(function (a, b) { return a + b; }, 0);
    if (!st.on && (st.miss >= 2 || sum >= 3)) { st.on = true; st.told = false; }
    else if (st.on && st.ok >= 3) { st.on = false; st.hist = []; }
  }
  function struggling() { return !!(data.struggle && data.struggle.on); }
  function kbFade(on) {
    const kb = $('gkb');
    if (!kb) return;
    let keep = null;
    kbFade.on = !!on;
    if (on && current) {   // only the letters of the answer (its main spelling or meaning, fixed for the card) …
      if (current.fadeText === undefined) current.fadeText = lo(answerTargets()[0] || '');
      keep = {};
      Array.from(current.fadeText).forEach(function (c) { keep[c] = (keep[c] || 0) + 1; });
      Array.from(lo(prefix + $('answer').value)).forEach(function (c) { if (keep[c]) keep[c]--; });   // … and a letter used up fades too: a finished word leaves none lit
    }
    kb.querySelectorAll('button.ch').forEach(function (b) {
      const k = b.dataset.k || '';
      b.classList.toggle('kb-fade', !!keep && k.length === 1 && /\p{L}/u.test(k) && !keep[lo(k)] && !keep[k]);
    });
  }
  function keyHelpNext() {
    const box = $('answer'), cur = lo(prefix + box.value);
    const ts = answerTargets().map(lo);
    for (let i = 0; i < ts.length; i++) {
      if (HE && /[a-z]/i.test(ts[i])) continue;
      if (ts[i].indexOf(cur) === 0) { const ch = Array.from(ts[i])[Array.from(cur).length]; return ch === undefined ? 'go' : ch; }
    }
    return cur ? 'del' : '';
  }
  setInterval(function () {
    const kb = $('gkb');
    if (!kb || !document.body.classList.contains('phone')) return;
    const on = mode === 'question' && current && (current.word || verbCard() || current.ss) && !current.adv && (!current.gram || verbCard()) && (!current.sent || verbCard()) && !voiceOn() && !anyDialogOpen() && !$('answerArea').hidden;
    const val = $('answer').value, now = Date.now(), hard = on && (struggling() || inStarter()) && !current.gram && !current.noFade;   // the beginner's steps guide like struggle mode
    if (on && current.shownAt && now - current.shownAt > 15000) current.fadeKeys = current.longFade = true;   // 15 s without an answer: any card, either way
    const fade = on && (current.longFade || current.halfHint || !!current.hint || (!current.gram && !current.noFade && (inStarter() || current.dir === 'e2d') && (hard || current.fadeKeys || (current.redN || 0) >= 2)));   // struggling, 2 wrong letters, a word seen again and again
    const fadeWas = !!kbFade.on;
    kbFade(fade);
    if (fadeWas !== !!kbFade.on) paintMarks();   // the grey of wrong letters, and the colours of the letters typed, go (or come back) at once
    if (fade && (current.longFade || hard || (current.redN || 0) >= 2)) current.fadeUsed = true;   // a word that keeps coming back fades for free
    if (fade && !current.fadeTold && !inStarter() && !current.halfHint && !current.hint) { current.fadeTold = true; setSub('Only the letters of this word are lit now'); }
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
    all.forEach(function (x) { x.classList.remove('key-help'); });   // a short flash, again every half second until the key is typed
    void b.offsetWidth; b.classList.add('key-help');
    setTimeout(function () { b.classList.remove('key-help'); }, 480);
  }, 250);

  function kbGray() {
    const kb = $('gkb');
    if (!kb || !document.body.classList.contains('phone')) return;
    if (kbFade.on) kbFade(true);   // a letter typed: the used-up ones fade at once
    const guide = kbGuide(), after = guide && guide !== 'go' && guide !== 'del' ? kbGuide.after : '';
    kb.querySelectorAll('button').forEach(function (b) {
      b.classList.remove('was-wrong');   // no grey for letters once wrong here: the keyboard only ever fades to the answer's letters
      b.classList.toggle('kb-next', guide === b.dataset.k);
      b.classList.toggle('kb-after', !!after && after !== guide && after === b.dataset.k);
    });
    if ($('gkGo')) {
      $('gkGo').classList.toggle('kb-next', guide === 'go');
      goSync();
    }
    // A word that is copied from the card: the moment its last letter is typed, the reward sounds and the game goes on by itself.
    const box = $('answer');
    if (guide === 'go' && current && current.word && !current.gram && current.autoAt !== box.value && exactCopy(current.word, box.value)) {
      const cur = current, val = box.value, m = mode;
      cur.autoAt = val;
      setTimeout(function () {
        if (current !== cur || mode !== m || box.value !== val || anyDialogOpen()) return;
        chime();
        enterAction();
      }, 260);
    } else if (current && guide !== 'go') current.autoAt = null;
  }
  // While a word that is in sight is being copied (the German or Hebrew word
  // of a new-word card, the copy box after an answer), the key to press next
  // is lit: the keys of a new alphabet are hard to find. The delete key is
  // lit when what was typed has gone off the word.
  function kbGuide() {
    const box = kbBox();
    if (!box || box.lang !== FLC || !current || !(current.word || verbCard())) return '';
    if (!(mode === 'copy' || (mode === 'intro' && current.stage === 'reveal'))) return '';
    const had = lo(prefix + box.value), ts = answerTargets();
    for (let i = 0; i < ts.length; i++) {
      const t = ts[i], low = lo(t);
      if (HE && /[a-z]/i.test(t)) continue;   // not the Latin spelling of a Hebrew word
      if (low.indexOf(had) !== 0) continue;
      if (low.length === had.length) { kbGuide.after = ''; return 'go'; }
      const ch = t.charAt(had.length);
      let ch2 = t.charAt(had.length + 1);
      if (ch2 === ' ' && ART_ONLY.test(t.slice(0, had.length + 1)) && current.word && current.word.art) ch2 = t.charAt(had.length + 2);   // the space after an article comes by itself
      kbGuide.after = low.length === had.length + 1 ? 'go' : HE ? ch2 : ch2.toLowerCase();   // the key after it, shown much softer
      return HE ? ch : ch.toLowerCase();
    }
    kbGuide.after = '';
    return had ? 'del' : '';
  }
  window.kwVerbTexts = function () { const out = []; Object.keys(VERBS).forEach(function (id) { const f = verbForms(id); if (f) f.forEach(function (x, i) { if (x) out.push(verbItem(id, i).de); }); }); return out; };   // for the recordings
  window.kwCurObj = function () { return current; };   // for tests
  window.kwCur = function () { return { mode: mode, stage: current && current.stage, id: current && current.word && current.word.id, dir: current && current.dir, de: current && current.word && E.display(current.word), en: current && current.word && current.word.en[0], hold: data.mom.hold, adv: !!(current && current.adv) }; };   // for tests
  window.kwSort = function () { return current && current.sort ? { id: current.sort.id, kind: current.sort.kind, miss: current.sort.miss, items: current.sort.items, places: current.sort.places } : null; };   // for tests
  window.kwVerb = function () { return { group: data.group, verbs: data.verbs, vsort: data.vsort, mode: mode, gram: current && current.gram ? current.gram.gaps.join(' ') : '' }; };   // for tests
  window.kwRoundGo = function (kind, id) { preview = groupInfo(kind, id); if (!preview) return false; preview.back = { mode: mode, go: '', tab: true, hint: true }; startRound(); return true; };   // for tests
  window.kwTenseGo = function (v, i) { v = v || Object.keys(VERBS).filter(function (k) { return byId[k]; })[0]; if (!VERBS[v] || !verbForms(v)) return false; verbConf(v); slideCard(); setCard(''); $('feedback').hidden = true; showGrammar(verbItem(v, i || 0)); return true; };   // for tests: a tense card of a verb
  window.kwWordGo = function (id, dir) { const w = byId[id]; if (!w) return false; E.adopt(data.state, id, data.params.initialConfidence, !!w.fn); data.state.shown[id] = true; data.group = null; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); slideCard(); setCard(''); $('feedback').hidden = true; showQuestion(w, dir || 'e2d'); return true; };   // for tests: a word card now
  window.kwSentGo = function (kind, i, ear) { const s = data.sent; if (!SENTENCES[i || 0]) return false; s.queue = [{ i: i || 0, kind: kind, ear: !!ear }]; s.total = 1; s.right = 0; slideCard(); setCard(''); $('feedback').hidden = true; $('groupCard').hidden = true; showSentence(s.queue[0]); return true; };   // for tests: a sentence card
  window.kwGray = function () { return Object.keys(wrongHere()).sort().join(','); };   // for tests
  window.kwTenseCard = function (v, p) {   // for tests: the tense chooser of a verb's part (the first verb with tenses if none is named)
    v = v || Object.keys(VERBS).filter(function (id) { return byId[id] && verbForms(id); })[0];
    const info = groupInfo('verb', v + '#' + (p || 0));
    if (!info) return null;
    $('verbSort').hidden = true; $('artPick').hidden = true; document.body.classList.remove('sorting');
    slideCard(); setCard(''); $('feedback').hidden = true;
    showGroupCard(info);
    return info.id;
  };
  window.kwSortGo = function (key, kind) { showSort(key, kind); };   // for tests
  window.kwSentList = function (list) { data.group = null; if (list) { data.sent.queue = list; data.sent.total = list.length; data.sent.right = 0; } const c = sentenceCard(); if (!c) return false; setCard(''); $('feedback').hidden = true; showSentence(c); return true; };   // for tests: a round of these sentence cards, or its next card
  window.kwSentRound = function (size) { return sentenceRound(size); };   // for tests
  window.kwSentData = function () { return data.sent; };   // for tests
  window.kwGrow = function () {   // for tests: what new words wait for (the pool, words not mastered, the newest words' average, momentum, the hold)
    const s = E.stats(data.state, WORDS, data.params, modeOnly(), data.mode), l = lights(s);
    return { pool: s.pool, unfinished: s.unfinished, avg: Math.round((l.avg || 0) * 100), need: Math.round(l.need * 100), mom: l.m === null ? null : Math.round(l.m * 100), blocked: l.blocked, hold: data.mom.hold || 0, valve: data.mom.valve, wave: !!s.wave, fast: E.pace(data.params, data.mom.hist).fast };
  };
  window.kwQaGo = function (kind, key) { const p = qaPair(key || (QAX && QAX.PAIRS[0].key)); if (!p) return false; const s = data.sent; data.group = null; s.queue = [{ qa: p.key, kind: kind || 'tiles' }]; s.total = 1; s.right = 0; ['artPick', 'groupCard', 'verbSort', 'picCard'].forEach(function (k) { $(k).hidden = true; }); document.body.classList.remove('sorting'); $('prompt').onclick = null; slideCard(); setCard(''); $('feedback').hidden = true; showSentence(s.queue[0]); return true; };   // for tests: a question card in this form
  window.kwQaRound = function (n) { return qaRound(n || 3); };   // for tests: the round that would come now
  window.kwSentForm = function (i) { const t = SENTENCES[i]; return t ? { v: sentValue(t), form: sentFormOf(t, eligibleSentences(false).some(function (x) { return x.i === i; })) } : null; };   // for tests: a sentence's value and form now
  window.kwAdopt = function (ids, conf, proof) { ids.forEach(function (w) { if (byId[w]) { E.adopt(data.state, w, conf, !!byId[w].fn); E.DIRS.forEach(function (d) { const c = E.card(data.state, w, d); if (c) c.c = conf; }); } if (proof) (data.state.proof || (data.state.proof = {}))[w] = true; }); return data.state.introduced.length; };   // for tests
  window.kwGroupInfo = function (kind, id) { return groupInfo(kind, id); };   // for tests
  window.kwGroupGo = function (id) { groupById[id].words.forEach(function (w) { E.adopt(data.state, w, data.params.initialConfidence, !!byId[w].fn); data.groupIds[w] = true; }); data.group = { kind: 'words', id: id, last: null, at: Date.now() }; if (data.gclean) delete data.gclean['words:' + id]; next(); return groupInfo('words', id) && groupInfo('words', id).words; };   // for tests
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
    if (!current || $('keyHint').hidden) return;
    nudge(false);
    if (current.gram) toggleHint(); else wordHint();
    current.askedHint = true;   // the phone's Hint button turns into I don't know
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
  WORDS.forEach(function (w) { if (groupOf[w.id]) w.grp = groupOf[w.id].id; });   // new words of a group come in together
  WORDS.forEach(function (w) { if (VERBS[w.id]) w.vb = true; });   // a verb with tenses: the first wave holds one
  // The forms of a verb's tenses, per course: [who is typed with it, who is shown, the tense].
  // Hebrew: the present (he, she, they m., they f.), the past and the future of I, you, he, we (12 forms).
  // German and Spanish: the present for every person, the past and the future of I, you, he, we (14 forms).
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
  const VTENSES = ['present', 'past', 'future'], VNAMES = { present: 'Present', past: 'Past', future: 'Future' };
  // A form in English, the person with the verb: "wir braten" → "we fry / roast", "er hat gebraten" → "he / she / it fried"
  // (lazygram.js enSay). '' when it cannot be built surely (the meaning is shown instead).
  // short: one meaning only, and the first person of "he / she / it" ("he seeks"), for a small box
  function vEnglish(id, i, short) {
    const w = byId[id], sl = VSLOTS[i], LGX = window.KW_LAZYGRAM;
    if (!w || !sl || !LGX || !LGX.enSay || MHE) return '';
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
  const VPLURAL = { 'הם': 1, 'הן': 1, 'אנחנו': 1, nosotros: 1, vosotros: 1, ellos: 1, wir: 1, ihr: 1, sie: 1, 'εμείς': 1, 'εσείς': 1, 'αυτοί': 1, 'мы': 1, 'вы': 1, 'они': 1, my: 1, wy: 1, oni: 1 };
  function vhalf(i) {
    const t = VSLOTS[i][2], same = [];
    VSLOTS.forEach(function (sl, j) { if (sl[2] === t) same.push(j); });
    const pl = same.filter(function (j) { return VPLURAL[VSLOTS[j][0]]; });
    if (pl.length >= 2 && same.length - pl.length >= 2) return VPLURAL[VSLOTS[i][0]] ? 1 : 0;
    return same.indexOf(i) < Math.ceil(same.length / 2) ? 0 : 1;
  }
  function vstepDone(st, k) { return !!(st.done[k] || st.done[k.split('.')[0]]); }   // a step done whole before the rounds also counts
  function vpartDone(vid, p) {
    const info = groupInfo('verb', vid + '#' + p);
    return !!info && (info.progress >= 1 || (data.groupDone[info.key] && info.progress >= 0.6));
  }
  let notice = '', preview = null, offer = null, offerKey = '';
  // ---- the group card: now and then, a card that shows a group of the words just met, to practice it or skip it
  let groupNext = null;
  const GROUP_EVERY = 15, GROUP_AGAIN = 80;   // answers between two group cards; between two offers of the same group
  function groupCardDue() {
    const g = groupNext;
    if (!g || data.group) return null;
    const gc = data.gcard || (data.gcard = { last: -1e9, seen: {} });
    const q = (data.state.q || 0) + (data.state.advN || 0);   // every card: practice, new words and adventures
    if (q < 10 || (data.state.cardsN === undefined ? q : data.state.cardsN) < 10 || q - gc.last < GROUP_EVERY || q - (gc.seen[g.key] === undefined ? -1e9 : gc.seen[g.key]) < GROUP_AGAIN) return null;
    groupNext = null;
    const now = groupInfo(g.kind, g.id);   // as it stands now
    if (!now || now.progress >= 1) return null;
    gc.last = q;
    gc.seen[g.key] = q;
    return now;
  }
  let groupCardAt = 0;   // when the group card came: an Enter meant for the card before does not start it
  function showGroupCard(info) {
    mode = 'group';
    groupCardAt = performance.now();
    current = { group: info };
    flag('');
    setCard('is-group');
    $('label').textContent = T(info.kind === 'verb' ? 'Verb tenses' : 'Word group');
    $('prompt').textContent = T(info.title);
    setSub(T(info.size));
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('groupCard');
    box.textContent = '';
    const list = el('div', 'gc-words');
    if (info.kind === 'verb') {   // the three parts, the one offered now lit
      const vp = vsplit(info.id);
      VTENSES.forEach(function (t, k) {
        const done = vpartDone(vp.v, k);
        list.appendChild(el('span', 'gc-chip' + (done ? ' gc-done' : k === vp.p ? ' gc-now' : ''), (done ? '✓ ' : '') + (k + 1) + ' · ' + T(VNAMES[t])));
      });
    }
    else info.words.slice(0, 12).forEach(function (id) {
      const w = byId[id], c = el('span', 'gc-chip');
      const ic = iconOf(id);
      if (ic) { const img = el('img'); img.src = ic; img.alt = ''; c.appendChild(img); }
      c.appendChild(el('b', gCls(w), E.display(w)));
      list.appendChild(c);
    });
    if (info.kind !== 'verb' && info.words.length > 12) list.appendChild(el('span', 'gc-chip gc-more', '+' + (info.words.length - 12)));
    box.appendChild(list);
    const go = el('button', 'gc-go', info.kind === 'verb' ? T('Practice ' + VNAMES[VTENSES[vsplit(info.id).p]].toLowerCase()) : T('Practice this group'));
    go.type = 'button';
    go.addEventListener('click', function (e) { e.stopPropagation(); groupCardGo(); });
    box.appendChild(go);
    box.hidden = false;
    goLabel('skip');
  }
  // ---- the bonus card: now and then (10 to 30 regular cards), the Lazy Lagoon with the lazy list. Never in the beginner's steps,
  // in a round or by voice: then it waits for the next card that may have it. Skipping it costs nothing.
  // The first one comes right after the warm-up (or the beginner's last step): the first card after its end card.
  function lagoonEarly() { return !!LZ && data.state.introduced.length < LZ.EARLY_POOL; }   // a player's first sessions: the bonus card more often
  function afterStart() { return !!(data.starter && data.starter.done && data.starter.lagoon === 1); }
  function bonusDue() {
    if (!LZ || !(lagoonToday || afterStart() || LZ.due(data.lazy)) ||!(window.KW_GAMES && window.KW_GAMES.lazy) || starterOn() || data.group || preview || voiceOn()) return false;
    if (data.adv.queue.length || data.adv.retry || data.sent.queue.length || data.gram.queue.length) return false;   // a short round of its own is on
    return lazyList().length >= 2;
  }
  let lagoonToday = false;   // the day's first lagoon offer: it comes as the next card, the bonus card
  let bonusAt = 0;   // when the bonus card came: an Enter meant for the card before does not start it
  function showBonusCard() {
    mode = 'bonus';
    bonusAt = performance.now();
    current = { bonus: true };
    flag('');
    setCard('is-group is-bonus');
    $('label').textContent = T('Lazy Lagoon');
    $('prompt').textContent = '🏝️ ' + T(lagoonToday ? '1-minute lagoon to start?' : 'Bonus round!');
    setSub(T('1 minute of quick swipes · new words'));
    lagoonToday = false;
    if (afterStart()) {   // the one after the warm-up: given (it stands for today's lagoon too)
      data.starter.lagoon = 2;
      try { localStorage.setItem(LAGOON_DAY, today()); } catch (e) { /* storage unavailable */ }
      save();
    }
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('groupCard');
    box.textContent = '';
    const go = el('button', 'gc-go', T('Go!'));
    go.type = 'button';
    go.addEventListener('click', function (e) { e.stopPropagation(); bonusGo(); });
    box.appendChild(go);
    box.hidden = false;
    goLabel('skip');
  }
  // ---- a note card: the end of a round (rounds.js), a group done, a step to start. It comes in the place of the next card
  // (next() asks first), so nothing is said or shown under it. o: label, title, sub, ids (the words, said when tapped),
  // button + onGo (Enter), quiet + onQuiet (Esc; it may give a note to show in its place), wait (takes over going on), chime.
  let noteAt = 0;
  function noteCard() {
    const o = window.KW_NOTE_NEXT ? window.KW_NOTE_NEXT(!!data.group) : null;   // in a group round: no round-end card (it comes after the group)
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
    setCard('is-group is-note' + (o.chime ? ' note-cheer' : ''));
    $('label').textContent = o.label || '';
    $('prompt').textContent = o.title || '';
    setSub(o.sub || '');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('groupCard');
    box.textContent = '';
    const ws = (o.ids || []).map(function (id) { return byId[id]; }).filter(Boolean);
    if (ws.length) {
      const list = el('ul', 'nc-list');
      ws.forEach(function (w) {
        const li = el('li');
        li.appendChild(el('b', nounCls(w), E.display(w)));
        li.appendChild(el('span', '', (w.en || []).slice(0, 2).join(', ')));
        li.addEventListener('click', function (e) { e.stopPropagation(); say(w); });   // a tap says the word
        list.appendChild(li);
      });
      box.appendChild(list);
    }
    const row = el('div', 'nc-row' + (o.again ? ' nc-two' : '')), go = el('button', 'gc-go', o.button || T(o.again ? 'Continue' : 'Play on'));
    go.type = 'button';
    go.addEventListener('click', function (e) { e.stopPropagation(); noteGo(); });
    if (o.again) {   // a group's end: Practice again on the left, Play on (the main one, Enter) on the right
      const a = el('button', 'nc-again', o.again);
      a.type = 'button';
      a.addEventListener('click', function (e) { e.stopPropagation(); noteAgain(); });
      row.appendChild(a);
    }
    row.appendChild(go);
    if (o.quiet) {   // with Practice again: a quiet link on a line of its own under the two
      const q = el('button', 'nc-quiet' + (o.again ? ' nc-link' : ''), o.quiet);
      q.type = 'button';
      q.addEventListener('click', function (e) { e.stopPropagation(); noteQuiet(); });
      row.appendChild(q);
    }
    box.appendChild(row);
    box.hidden = false;
    goLabel('continue');
    if (o.chime) { o.chime = false; if (o.party) { joinedFx(); fireworks(); } else chime(); }   // the celebration rings when the card comes, once (a round: the long one, with fireworks)
  }
  // Fireworks over the card: bursts of coloured sparks, one after another (a round of new friends)
  function fireworks() {
    if (!document.body.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const r = $('card').getBoundingClientRect(), colors = [['#ffd43b', '#fab005'], ['#69db7c', '#2f9e44'], ['#74c0fc', '#4c6ef5'], ['#f783ac', '#e64980']];
    const phone = document.body.classList.contains('phone'), N = phone ? 16 : 22;
    for (let b = 0; b < 6; b++) {
      const cx = r.left + r.width * (0.18 + 0.64 * Math.random()), cy = r.top + r.height * (0.12 + 0.4 * Math.random()), c = colors[b % colors.length];
      for (let i = 0; i < N; i++) {
        const p = document.createElement('i'), size = 5 + Math.random() * 5, a = (i / N) * Math.PI * 2 + Math.random() * 0.3, d = 50 + Math.random() * 70;
        p.className = 'kw-fw';
        p.style.cssText = 'position:fixed;left:0;top:0;width:' + size + 'px;height:' + size + 'px;border-radius:50%;pointer-events:none;z-index:60;background:' + c[i % 2] + ';box-shadow:0 0 10px 2px ' + c[0];
        document.body.appendChild(p);
        const dx = Math.cos(a) * d, dy = Math.sin(a) * d;
        const anim = p.animate([
          { transform: 'translate(' + cx + 'px,' + cy + 'px) scale(.3)', opacity: 1 },
          { transform: 'translate(' + (cx + dx) + 'px,' + (cy + dy) + 'px) scale(1)', opacity: 1, offset: 0.55 },
          { transform: 'translate(' + (cx + dx * 1.15) + 'px,' + (cy + dy * 1.15 + 40) + 'px) scale(.4)', opacity: 0 }
        ], { duration: 1300 + Math.random() * 300, delay: b * 380, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
        anim.onfinish = function () { p.remove(); };
      }
    }
  }
  function noteGo() {   // the main button, Enter
    const o = mode === 'note' && current && current.note;
    if (!o || o.gone) return;
    o.gone = true;
    if (o.wait) { o.wait(function () { if (current && current.note === o) next(); }); return; }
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
  function bonusGo() {
    if (mode !== 'bonus' || $('groupCard').hidden) return;
    LZ.taken(data.lazy, null, lagoonEarly());
    save();
    openGame('lazy', { bonus: true });
  }
  // ---- the ease break (engine.js easeDue): fewer than 2 of 4 regular cards right, and the next card is a short rest,
  // the lagoon offered (like the bonus card) or 3 single pictures in a row; the two take turns. Never in a round, the
  // beginner's steps or by voice (then it is let go), and none at all when neither can come.
  let easePics = [];   // the break's pictures still to come (in memory: a reload ends the break)
  function easeAnswered(right) {
    if (E.easeRecord(data.ease || (data.ease = E.easeClean(null)), right)) debugLog('Ease break next', ['fewer than 2 of the last 4 right']);
  }
  function easeSingles(k) {   // k single pictures of words in play, the ones not seen lately first
    if (!SINGLES.length || !window.KW_PIC_MEANS) return [];
    const live = picLive(), map = singleTags(), out = [], used = {};
    const ids = Object.keys(live).filter(function (id) { return map[id] && !picFailed['s/' + map[id].f]; })
      .map(function (id) { return [(singleRecent.indexOf(map[id].f) >= 0 ? 1 : 0) + Math.random() * 0.5, id]; })
      .sort(function (a, b) { return a[0] - b[0]; });
    for (let i = 0; i < ids.length && out.length < k; i++) {
      const id = ids[i][1];
      if (used[map[id].f]) continue;
      const set = singleFor(id, null);
      if (set) { used[map[id].f] = true; out.push(set); }
    }
    return out;
  }
  function easeStep() {
    if (easePics.length) {
      const set = easePics.shift();
      $('artPick').hidden = true; $('groupCard').hidden = true; $('verbSort').hidden = true;
      showPic(set);
      $('sub').textContent = T('A quick breather') + ' · ' + (3 - easePics.length) + '/3';
      return true;
    }
    const ez = data.ease;
    if (!ez || !ez.due || gameOn) return false;
    if (starterOn() || data.group || preview || voiceOn()) { E.easeTaken(ez, ''); save(); return false; }   // a round, the steps or by voice: let go
    const lagoon = !!(LZ && window.KW_GAMES && window.KW_GAMES.lazy) && lazyList().length >= 2;
    const pics = easeSingles(3);
    const kind = E.easePick(ez.last, lagoon, pics.length === 3);
    E.easeTaken(ez, kind);   // the window starts again (with or without a break)
    if (kind) E.picRoundReset(picr(), data.state.runsDone);   // a break now: no picture round right after it
    save();
    if (kind === 'pics') { easePics = pics; return easeStep(); }
    if (kind !== 'lagoon') return false;
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    showBonusCard();   // the bonus card, Enter = yes, Skip = no; told as a breather
    $('label').textContent = T('A quick breather');
    $('prompt').textContent = '🏝️ ' + T('Lazy Lagoon');
    return true;
  }
  window.kwEase = function () { return JSON.stringify(data.ease || null) + ' pics ' + easePics.length; };   // for tests
  // ---- the picture round (engine.js picRoundDue): after each cycle, a run one way and a run the other, a few single
  // pictures of words in play ("Picture · which word is it? · 1/3"). Never in a group round, the beginner's steps, by
  // voice or right after an ease break (then it is let go); after a sentence round it waits a card. A picture shown in
  // the last picGap cards does not come in it; fewer than 2 fresh: no round this cycle.
  let picRound = [], picRoundN = 0;   // the round's pictures still to come (in memory: a reload ends the round)
  function picr() { return data.picr || (data.picr = E.picRoundClean(null)); }
  function picrSeen(f) {
    const s = picr().seen, now = data.state.cardsN || 0, gap = Math.max(0, Math.round(data.params.picGap || 0));
    Object.keys(s).forEach(function (k) { if (now - s[k] >= gap) delete s[k]; });   // long ago: fresh again, not kept
    s[f] = now;
  }
  function picRoundSingles(k) {   // up to k single pictures of words in play, none seen lately
    if (!SINGLES.length || !window.KW_PIC_MEANS) return [];
    const live = picLive(), map = singleTags(), out = [];
    const cands = Object.keys(live).filter(function (id) { return map[id] && !picFailed['s/' + map[id].f]; })
      .map(function (id) { return [Math.random(), { id: id, f: map[id].f }]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    E.picRoundPick(cands, picr().seen, data.state.cardsN || 0, Math.max(0, Math.round(data.params.picGap || 0))).forEach(function (c) {
      if (out.length >= k) return;
      const set = singleFor(c.id, null);
      if (set) out.push(set);
    });
    return out;
  }
  function picRoundStep(was) {
    if (picRound.length) {
      const set = picRound.shift();
      $('artPick').hidden = true; $('groupCard').hidden = true; $('verbSort').hidden = true;
      showPic(set);
      current.pic.round = true;
      $('label').textContent += ' · ' + (picRoundN - picRound.length) + '/' + picRoundN;
      return true;
    }
    const k = Math.max(0, Math.round(data.params.picRound || 0)), pr = picr(), done = data.state.runsDone || 0;
    const when = E.picRoundWhen(pr, done, { on: k > 0 && Math.round(data.params.directionRun) > 0,
      sentences: !!(data.sent.queue.length || (was && was.sent)), busy: !!(gameOn || preview), blocked: !!(starterOn() || data.group || voiceOn() || focusOnly()) });
    if (when !== 'go') {
      if (when === 'skip') { E.picRoundReset(pr, done); save(); }   // let go: the next one after the next cycle
      return false;   // not due, or a card first
    }
    const scene = k >= 2 ? picChoose(null, 3) || picChoose(null, 2) : null;   // one picture with several words to find, among the singles
    const pics = picRoundSingles(scene ? k - 1 : k);
    if (scene) pics.splice(Math.min(1, pics.length), 0, scene);
    E.picRoundReset(pr, done);   // the count starts again, with or without pictures
    save();
    if (pics.length < Math.min(2, k)) return false;   // a round of one is not a round: wait for the next cycle
    picRound = pics; picRoundN = pics.length;
    debugLog('Picture round', [pics.length + ' pictures after a cycle of both directions']);
    return picRoundStep(was);
  }
  window.kwPicRound = function () { return JSON.stringify({ runs: data.state.runsDone || 0, at: picr().at, left: picRound.length }); };   // for tests
  // ---- the daily lagoon: the first time the game opens each day (per course, local date), "1-minute lagoon to start?".
  // Yes opens the Lazy Lagoon like the bonus card does; Not now leaves it for the day. Never over the beginner's steps,
  // the first-minute tips or the level question, and only when the lagoon has words to play.
  const LAGOON_DAY = 'keyword.lagoonDay.' + CO.id;
  function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function dailyLagoonDue() {
    let seen = null;
    try { seen = localStorage.getItem(LAGOON_DAY); } catch (e) { return false; }
    if (seen === today()) return false;
    if (!LZ || !(window.KW_GAMES && window.KW_GAMES.lazy) || starterOn() || data.needStart || gameOn || preview || anyDialogOpen()) return false;
    if (window.KW_QUIET || mode === 'note' || document.querySelector('.kw-intro, .kw-intro-full, .kw-level, .round-end, .kwg')) return false;   // the tips, the level question, a note, a summary screen or a game is up
    if (!(data.state.q > 1)) return false;   // a new game: the level question comes first
    return lazyList().length >= 2;
  }
  function dailyLagoon() {
    if (!dailyLagoonDue()) return false;
    try { localStorage.setItem(LAGOON_DAY, today()); } catch (e) { /* storage unavailable */ }
    lagoonToday = true;   // no popup: the bonus card comes as the next card (Go! or Skip)
    return true;
  }
  window.kwDailyLagoon = dailyLagoon;   // for tests
  // The lagoon, up to date (lazyvocab.js): its words to play now, all with a lagoon picture (lazyPicFor); new words come in at
  // the level: A1 or A2 (German), else the skill; the player's own words whose meaning is a stranger come in too
  function lazyList() {
    return LZ.build(data.state, data.lazy, {
      E: E, params: data.params, words: WORDS,
      picOf: function (id) { const p = lazyPicFor(id); return !p ? '' : p.kind === 'single' ? p.f : 'scene:' + id; },   // two words of one single picture: one of them; a scene has room for many
      ok: function (w) { return !w.fn && !w.custom && !data.ignored[w.id]; },
      level: data.starter && data.starter.lv >= 2 || data.mode === 'a2' ? 1 : 0,
      skill: E.skillOf(data.state, data.params)
    });
  }
  window.kwLazy = function () { return data.lazy; };   // for tests
  window.kwLazyList = function () { return lazyList().slice(); };   // for tests
  window.kwLazyConf = function (id) { return LZ.confOf(E, data.state, data.lazy, id, data.params); };   // for tests: a word's lagoon confidence
  window.kwLazyCard = function (id, dir) { const c = E.card(data.state, id, dir || 'e2d'); return c ? c.c : null; };   // for tests
  function groupCardGo() {
    if (mode !== 'group' || !current || !current.group) return;
    preview = current.group;
    startRound();
  }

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
  function glideFrom(box, moved, from) {
    if (!box || !document.body.animate || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return function () {};
    const nodes = Array.prototype.slice.call(box.querySelectorAll('.vs-tile'));
    const quick = performance.now() - glideAt < 320;   // tapped again while the last one is still moving: everything moves faster
    glideAt = performance.now();
    if (quick) nodes.forEach(function (n) { if (n.getAnimations) n.getAnimations().forEach(function (a) { if (a.effect && a.effect.getKeyframes && /translate/.test(JSON.stringify(a.effect.getKeyframes()))) a.finish(); }); });
    const first = nodes.map(function (n) { return n === moved && from ? from : n.getBoundingClientRect(); });
    return function () {
      nodes.forEach(function (n, k) {
        const a = first[k], b = n.isConnected && n.getBoundingClientRect();
        if (!b || !b.width || !b.height || !a.width) return;
        const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
        const sx = Math.max(0.3, Math.min(3, a.width / b.width)), sy = Math.max(0.3, Math.min(3, a.height / b.height));   // it starts the size it was
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.03 && Math.abs(sy - 1) < 0.03) return;
        const main = n === moved, bin = n.closest('.vs-bin');
        if (window.kwGlideLog) window.kwGlideLog.push(n.textContent + ' ' + Math.round(dx) + ',' + Math.round(dy) + ' x' + sx.toFixed(2) + '/' + sy.toFixed(2));   // for tests
        if (main) { n.style.position = 'relative'; n.style.zIndex = '5'; }   // over the tiles it passes
        if (bin) bin.style.overflow = 'visible';   // not cut off by its box on the way in
        const an = n.animate([{ transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + sx + ', ' + sy + ')' }, { transform: 'none' }],
          { duration: quick ? 150 : main ? 300 : 260, easing: 'cubic-bezier(.25, .8, .3, 1)' });
        an.onfinish = an.oncancel = function () { if (main) { n.style.position = ''; n.style.zIndex = ''; } if (bin) bin.style.overflow = ''; };
      });
    };
  }
  // Keys on a board (a computer): Tab rings the next tile, Shift+Tab the one before (round and round); Enter tries the
  // ringed tile as a tap would. No tile ringed: Enter does what it always did. A finished ordering card: Tab goes through
  // the sentence's words, each with its meaning, and Enter goes on.
  let kfTile = null;
  function kfTiles() {
    const box = $('verbSort'), s = current && current.sort;
    if (box.hidden) return [];
    if (mode === 'sorted' && s && s.order && s.checked) return s.placed.map(function (x) { return x.node; });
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
    const id = E.tokenWord(it.text, cands, ordAll.map, lo), w = id && byId[id];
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
  function tileBack(t, tiles) {   // back to its own slot
    const slot = t.kwSlot;
    t.kwSlot = null;
    if (slot && slot.parentNode === tiles) tiles.replaceChild(t, slot); else tiles.appendChild(t);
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
  function showSort(key, kind) {
    const vp = vsplit(key), id = vp.v, forms = verbForms(id), w = byId[id];
    const round = kind.indexOf('.') >= 0 ? +kind.split('.')[1] : -1, whole = kind;
    kind = kind.split('.')[0];
    const inRound = function (i) { return round < 0 || vhalf(i) === round; };
    mode = 'sort';
    setCard('is-sort');
    $('groupCard').hidden = true;   // one stage at a time: the tense chooser that opened this board goes (its round may start right here)
    $('artPick').hidden = true;
    flag('de');
    $('label').textContent = T(VNAMES[VTENSES[vp.p]]) + ' · ' + T(kind === 'people' ? 'who says it?' : 'which tense?') + (round >= 0 ? ' · ' + T('{a} of {b}', { a: round + 1, b: 2 }) : '');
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
      const tenses = VTENSES.slice(0, kind === 'tense3' ? 3 : 2), seen = {}, twins = E.tenseTwins(FL, id, forms);
      forms.forEach(function (f, i) {
        if (!inRound(i)) return;
        [VSLOTS[i][2], twins[i]].forEach(function (t) {
          if (!t || tenses.indexOf(VSLOTS[i][2]) < 0 || tenses.indexOf(t) < 0) return;
          if (!seen[f]) { items.push(seen[f] = { text: f, ok: [t], i: i }); return; }
          if (seen[f].ok.indexOf(t) < 0) seen[f].ok.push(t);
        });
      });
      places = tenses.map(function (t) { return { key: t, name: T(VNAMES[t]), many: true }; });
    } else {
      vslots(vp.p).forEach(function (i) { if (!inRound(i)) return; items.push({ text: forms[i], ok: [], i: i }); places.push({ key: forms[i], name: VSLOTS[i][1], en: T(VSLOTS[i][3] || PRON_EN[VSLOTS[i][0]] || ''), many: false, i: i }); });
    }
    items = items.map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    current = { sort: { id: key, kind: whole, miss: 0, left: items.length, pick: null }, word: w || null };
    places.forEach(function (pl, k) {
      const b = el('div', 'vs-bin');
      b.appendChild(el('span', 'vs-name', (COARSE ? '' : (k + 1) + ' · ') + pl.name));
      if (pl.en) b.appendChild(el('span', 'vs-en', pl.en));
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
    if (!data.sound || fxPlay('tick')) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audio = audio || new Ctx();
      const t = audio.currentTime, osc = audio.createOscillator(), g = audio.createGain();
      osc.type = 'sine'; osc.frequency.value = 1318.5;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      osc.connect(g); g.connect(audio.destination); osc.start(t); osc.stop(t + 0.13);
    } catch (e) { /* no sound */ }
  }
  // A word dropped in its box: the word itself (a group's matching), or the person with the form (ich gehe, היא משלמת)
  function dropSay(it, s) {
    if (it.w) return wordSay(it.w);
    if (s.id && it.i >= 0) return formSay(verbItem(vsplit(s.id).v, it.i));
    return null;
  }
  function ringAfter(said) {   // the chime, unless it rang already with the last drop (the sound first, then the word)
    if (current && current.sort && current.sort.rung) return;
    if (!said) { chime(); return; }
    const cur = current;
    Promise.race([said, wait(1800)]).then(function () { if (current === cur) chime(); });
  }
  function sortDone() {
    if (current.sort.match) {   // a group's matching: done, on to its cards
      if (data.group) data.group.matched = true;
      save();
      ringAfter(current.sort.said);
      mode = 'sorted';
      setSub('All matched ✓');
      $('sub').className = 'sub gold done';   // done: in green
      $('card').classList.add('is-correct');
      goLabel('next');
      return;
    }
    const s = current.sort, st = vsortOf(s.id), allowed = /^tense3/.test(s.kind) && !/\./.test(s.kind) ? 2 : 1, tag = s.id + '|' + s.kind;
    const pass = s.miss <= allowed;
    let line;
    if (pass) { st.done[s.kind] = true; line = s.miss ? 'Done, with one slip.' : 'All in place!'; }
    else if (!sortRepeated[tag]) { sortRepeated[tag] = true; line = T('{n} slips · again soon.', { n: s.miss }); }
    else { sortSkipped[tag] = true; line = T('{n} slips · back next time.', { n: s.miss }); }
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
    const tiles = /^tense/.test(s.kind) && $('verbSort').querySelector('.vs-tiles'), rows = [];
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
    ringAfter(s.said);
    mode = 'sorted';
    setSub(line);
    $('sub').className = 'sub gold' + (pass ? ' done' : '');   // in place: in green
    $('card').classList.add('is-correct');
    goLabel('next');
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

  // A tense part asks less: two right answers bring a form there (a word group keeps the full target).
  function groupTarget(kind) { return Math.max(0.05, Math.min(1, kind === 'verb' ? Math.min(data.params.groupTarget, data.params.verbTarget || 0.55) : data.params.groupTarget)); }
  // The confidence of each form of a verb. A list from before the parts (8 forms) moves to the new places.
  const VOLD = HE ? [0, 1, 2, 3, 4, 6, 8, 10] : [0, 1, 2, 3, 4, 5, 8, 12];
  function verbList(id) {
    const list = data.verbs[id];
    if (Array.isArray(list) && list.length === VSLOTS.length) return list;
    const out = VSLOTS.map(function () { return 0; });
    const V12 = [0, 1, 2, 3, 4, 5, 7, 9, 10, 11, 13, 15];   // Hebrew before את and היא came into the past and future
    if (Array.isArray(list) && list.length === 8) list.forEach(function (v, k) { out[HE ? V12[VOLD[k]] : VOLD[k]] = +v || 0; });
    if (HE && Array.isArray(list) && list.length === 12) list.forEach(function (v, k) { out[V12[k]] = +v || 0; });
    return out;
  }
  function verbConf(id) { return (data.verbs[id] = verbList(id)); }
  function verbItem(id, i) {
    const form = verbForms(id)[i], sl = VSLOTS[i];
    return { de: sl[0] + ' ' + form, show: sl[1] + ' ' + form, base: id, kind: sl[2],
      gaps: form.split(' '), en: byId[id] ? meanings(byId[id]) : '', ids: [], verb: { id: id, i: i } };
  }
  // A beginner's sentence, one of its two parts: right answers, and whether it was missed (then two are needed)
  function ssPart(gid, i, part) { const all = data.ss || (data.ss = {}), g = all[gid] || (all[gid] = {}), k = i + part; return g[k] || (g[k] = { r: 0, m: 0, at: -99 }); }
  function ssDone(gid, i, part) { const p = ssPart(gid, i, part); return p.r >= (p.m ? 2 : 1); }
  // One group as the game handles it: its cards with what each is worth.
  function groupInfo(kind, id) {
    const t = groupTarget(kind), starter = kind !== 'verb' && /^starter/.test(id);   // the beginner's steps: both ways count
    let cards = [], title = '', size = '', words = [id];
    if (kind === 'verb') {
      const vp = vsplit(id);
      if (!VERBS[vp.v] || !byId[vp.v] || vp.p > 2) return null;
      const list = verbList(vp.v);
      cards = vslots(vp.p).map(function (i) { return { i: i, v: +list[i] || 0 }; });
      title = 'Tenses of ' + vp.v;
      size = T('Part {a} of 3 · {t} · {n} forms', { a: vp.p + 1, t: T(VNAMES[VTENSES[vp.p]]), n: cards.length });
    } else {
      const g = groupById[id];
      if (!g) return null;
      words = g.words.filter(function (w) { return byId[w] && !data.ignored[w]; });
      if (words.length < 2) return null;
      words.forEach(function (w) {
        (byId[w].fn ? ['d2e'] : E.DIRS).forEach(function (d) {
          const c = E.card(data.state, w, d), clean = !!(data.gclean && data.gclean[kind + ':' + id] && data.gclean[kind + ':' + id][w + '|' + d]);
          const again = data.group && data.group.replay && data.group.id === id;   // a step played again: each card counts once answered right in this round
          const card = { id: w, dir: d, v: again ? (data.group.got && data.group.got[w + '|' + d] ? t : 0) : Math.max(c ? E.conf(c, data.params) : 0, clean ? t : 0) };   // right once in the round (an "almost" too): done for the round
          if (!E.groupCounts(card, starter)) card.side = true;   // English → German: may come, never holds the group up (E.groupCounts)
          cards.push(card);
        });
      });
      if (g.sents) g.sents.forEach(function (sent, i) {   // a beginner's sentences: built from tiles, then (from step 4) understood by ear; never typed in a group
        ['tile'].concat(g.listen ? ['listen'] : []).forEach(function (part) { cards.push({ id: 'ss' + i, ss: String(i), part: part, dir: 'e2d', v: ssDone(id, i, part) ? t : ssPart(id, i, part).r ? t / 2 : 0 }); });
      });
      if (g.qa) g.qa.forEach(function (qa, j) {   // a question heard, answered from tiles
        cards.push({ id: 'qa' + j, ss: 'q' + j, part: 'reply', dir: 'e2d', v: ssDone(id, 'q' + j, 'reply') ? t : ssPart(id, 'q' + j, 'reply').r ? t / 2 : 0 });
      });
      title = g.name;
      size = T('{n} words', { n: words.length }) + (g.sents ? T(' · {n} sentences', { n: g.sents.length }) : '');
    }
    const progress = E.groupProgress(cards, t, starter);   // side cards (marked above) left out
    return { kind: kind, id: id, key: kind + ':' + id, title: title, size: size, cards: cards, progress: progress, words: words };
  }
  function groupOpenCards(info) {
    const t = groupTarget(info.kind), fresh = groupInfo(info.kind, info.id);
    return fresh ? fresh.cards.filter(function (c) { return c.v < t && !c.side; }) : [];   // a side card (English → German) never holds a group up
  }
  // ---- a group's opening: its words sorted into boxes named by their meanings (the tense board: drag, or tap then tap); no score
  function showMatch(info, ids, part) {   // ids: the words of this board (a wave), part: ' · match 1/2'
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
    const places = shuffle(ws.map(function (w) { return { key: E.display(w), name: en(w) }; }));
    current = { sort: { id: null, kind: 'match', match: true, miss: 0, left: items.length, pick: null, places: places, items: items }, word: null };
    places.forEach(function (pl, k) {
      const b = el('div', 'vs-bin');
      b.dataset.k = k;   // a dragged word finds its box by this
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
    bins.classList.toggle('low', h < 60);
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
    (data.state.introduced || []).forEach(function (id) { if (byId[id] && !data.ignored[id] && (data.state.shown[id] || (extra && extra[id]))) live[id] = true; });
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
  // A picture for now: not one of the last ones, with at least `need` of its words in play (of the group's words, in a round)
  function picChoose(prefer, need, skip) {   // skip: words not met yet (a group's second wave), never on the card
    if (!PICS.length) return null;
    const live = picLive(prefer), recent = (data.pics && data.pics.recent) || [];
    (skip || []).forEach(function (id) { delete live[id]; });
    const fits = [];
    PICS.forEach(function (p) {
      if (picFailed[p.f]) return;
      const right = picRight(p, live, prefer), mine = right.filter(function (r) { return r.mine; }).length;
      if ((prefer ? mine : right.length) < need) return;
      fits.push({ p: p, right: right, mine: mine, old: recent.indexOf(p.f) >= 0 });
    });
    let pool = fits.filter(function (x) { return !x.old; });
    if (!pool.length) pool = prefer ? fits : [];   // a round may show a picture again; free play waits for a new one
    if (!pool.length) return null;
    if (prefer) { const best = Math.max.apply(null, pool.map(function (x) { return x.mine; })); pool = pool.filter(function (x) { return x.mine >= Math.min(best, 3); }); }
    const f = pool[Math.floor(Math.random() * pool.length)];
    return picSet(f.p, f.right, live);
  }
  // 3 or 4 words of the picture (2 when a group has only 2 in it), the group's first; then wrong ones to make 5 or 6 chips
  function picSet(p, found, live) {
    const right = found.slice().sort(function (a, b) { return (b.mine - a.mine) || (Math.random() - 0.5); }).slice(0, 4);
    const wrong = picWrong(p, right, live, right.length >= 3 ? 2 : 3);
    if (right.length < 2 || wrong.length < 2) return null;
    return { p: p, right: right.map(function (r) { return r.id; }), wrong: wrong };
  }
  // Free play: about one card in eight, once some pictures have three words in play
  function picDue() {
    if (!PICS.length || voiceOn() || (data.state.cardsN || 0) < 10 || (current && current.pic)) return null;
    if (Math.random() >= 1 / 8) return null;
    return picChoose(null, 3);
  }
  function picMeaning(w) { return String(w.en[0] || '').replace(/\s*\([^)]*\)/g, '').trim(); }
  function showPic(set) {
    slideCard();
    cardSeen();
    data.state.q++;
    if (set.single) {
      singleRecent = singleRecent.filter(function (f) { return f !== set.p.f; }).concat([set.p.f]).slice(-6);
      picrSeen(set.p.f);   // the picture round waits a while before this one again
    } else (data.pics || (data.pics = { recent: [] })).recent = data.pics.recent.filter(function (f) { return f !== set.p.f; }).concat([set.p.f]).slice(-10);
    save();
    setCard('is-pic');
    $('feedback').hidden = true;
    $('groupCard').hidden = true; $('artPick').hidden = true; $('verbSort').hidden = true;
    mode = 'pic';
    flag('de');
    $('label').textContent = T(set.single ? 'Picture · which word is it?' : 'Picture · tap what you see');
    $('prompt').textContent = '';
    $('prompt').classList.remove('listening', 'sentence');
    setSub('');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const chips = set.right.map(function (id) { return { w: byId[id], ok: true }; }).concat(set.wrong.map(function (id) { return { w: byId[id], ok: false }; }))
      .map(function (x) { return [Math.random(), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
    const key = (set.single ? 's/' : '') + set.p.f;
    const cur = current = { pic: { f: set.p.f, single: !!set.single, chips: chips, left: set.right.length, done: false }, word: null };
    const box = $('picCard'), frame = el('div', 'pic-frame'), img = document.createElement('img'), row = el('div', 'pic-chips');
    box.textContent = '';
    box.classList.toggle('pic-single', !!set.single);
    img.className = 'pic-img';
    img.alt = '';
    img.decoding = 'async';
    img.onerror = function () { picFailed[key] = true; if (current === cur) next(); };   // no picture (offline, not stored yet): on to another card
    img.src = 'pics/' + key + '.webp';
    frame.appendChild(img);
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
  }
  // A word found in the picture: a light review of its meaning (half an "almost"), as one card, with no rest or burst rules
  function picCredit(w) {
    if (!E.card(data.state, w.id, 'd2e')) return;
    const q = data.state.q, run = data.state.run;
    data.state.q = q - 1; data.state.run = null;   // the card was counted once, when it came
    E.answer(data.state, w.id, 'd2e', 'almost', Object.assign({}, data.params, { burstCount: 0, freezeCards: 0 }), false, 0.5);
    data.state.q = q; data.state.run = run;
  }
  function picTap(ch) {
    const s = current && current.pic;
    if (mode !== 'pic' || !s || s.done) return;
    const b = ch.node, voice = !data.muted && !window.KW_QUIET;
    b.classList.add('shown');   // its meaning under it, from now on
    if (!ch.ok) {   // not in the picture: a soft no, the chip breathes red and can be tapped again
      ch.tried = true;
      b.classList.add('tried');
      b.classList.remove('pic-bad'); void b.offsetWidth; b.classList.add('pic-bad');
      clearTimeout(b.breathT);
      b.breathT = setTimeout(function () { b.classList.remove('pic-bad'); }, 380);
      nope();   // the same soft "nope" as every red shake
      if (voice) sayNow(ch.w);
      return;
    }
    if (ch.found) { if (voice) sayNow(ch.w); return; }
    ch.found = true;
    b.classList.add('ok');
    picCredit(ch.w);
    save();
    if (data.group) { groupHitMark(); renderStats(); }   // a word found in a group's picture: the bar sparks too
    if (--s.left > 0) { if (voice) { tick(); wordSay(ch.w); } else chime(); return; }
    // all found: the last word to its end, the chime, a moment to look, the next card
    s.done = true;
    const cur = current;
    goLabel('next');
    chime();   // the sound first, then the word
    // on as soon as the word is said (never longer than a moment); a single picture goes on at once, a scene keeps a short look
    // the chime, then the word said to its end (a moment for the chime first; never longer than ~3 s)
    Promise.race([voice ? wait(300).then(function () { return wordSay(ch.w); }) : wait(450), wait(voice ? 3200 : s.single ? 1300 : 1700)]).then(function () {
      if (current !== cur) return;
      setTimeout(function () { if (current === cur && mode === 'pic') next(); }, s.single ? 80 : 300);
    });
  }
  window.kwPicGo = function (name) {   // for tests: this picture now (its words are brought into play first)
    const p = PICS.filter(function (x) { return x.f === name || x.f.indexOf(name) === 0; })[0];
    if (!p) return null;
    const map = picTags(), mine = {};
    p.tags.forEach(function (t) { (map[t] || []).slice(0, 1).forEach(function (id) { if (byId[id]) { E.adopt(data.state, id, data.params.initialConfidence, !!byId[id].fn); data.state.shown[id] = true; mine[id] = true; } }); });
    let extra = 0;   // and a few words from pictures with nothing of this one, for its wrong chips
    PICS.forEach(function (o) {
      if (extra >= 6 || o.tags.some(function (t) { return p.tags.indexOf(t) >= 0; })) return;
      o.tags.forEach(function (t) { const id = (map[t] || [])[0]; if (extra < 6 && id && byId[id] && !data.state.shown[id]) { E.adopt(data.state, id, data.params.initialConfidence, !!byId[id].fn); data.state.shown[id] = true; extra++; } });
    });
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
  // Free play: about one card in ten, for a word in play that has a picture (not one of the last ones)
  function singleDue() {
    if (!SINGLES.length || voiceOn() || (current && current.pic) || Math.random() >= 1 / 10) return null;
    const live = picLive(), map = singleTags();
    let ids = Object.keys(live).filter(function (id) { return map[id] && !picFailed['s/' + map[id].f]; });
    const now = data.state.cardsN || 0, gap = Math.max(0, Math.round(data.params.picGap || 0)), seen = picr().seen;
    const fresh = ids.filter(function (id) { return singleRecent.indexOf(map[id].f) < 0 && E.picFresh(seen, map[id].f, now, gap); });   // not one seen lately (the picture rounds' gap too)
    if (!fresh.length) return null;
    return singleFor(fresh[Math.floor(Math.random() * fresh.length)], null);
  }
  window.kwSingleGo = function (name) {   // for tests: this single picture now (its word and the other pictures' words are brought into play first)
    const map = singleTags(), ids = Object.keys(map).filter(function (id) { return map[id].f === name; });
    if (!ids.length) return null;
    Object.keys(map).forEach(function (id) { if (byId[id]) { E.adopt(data.state, id, data.params.initialConfidence, !!byId[id].fn); data.state.shown[id] = true; } });
    const set = singleFor(ids[0], null);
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
    if (FLC === 'en') return playUrl(url, text).then(function (ok) { return ok === false && navigator.onLine !== false ? playUrl(liveUrl(text, FLC), text) : ok; }).then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });   // the English course: the step sentences are recorded, the others go to the online voice
    return playUrl(url, text).then(function (ok) { return ok === false ? speakAsync(text, 'de') : ok; });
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
    const p = ssPart(gid, i, part);
    p.w = (p.w || 0) + 1;   // times asked
    if (right) { p.r++; groupHitMark(); } else { p.m = 1; p.r = 0; }
    p.at = data.group ? data.group.n || 0 : 0;   // when it was last asked: a missed one waits a few cards before it comes again
    if (p.w >= 3) p.r = 2;   // asked three times: let go, done for the round
    mode = 'sorted';
    if (right || (current && current.ssSlips)) chime(); else nope();
    setSub('');   // the result on the card itself: the sentence, green
    $('sub').className = 'sub ss-verdict ' + (right ? 'ok' : 'bad');
    $('sub').appendChild(el('span', 'ss-v', T(right ? '✓ Right' : '✗ Not quite · it is')));
    $('sub').appendChild(el('span', 'ss-right', text));
    if (extra) $('sub').appendChild(el('span', 'ss-en', extra));
    goLabel('next');
    goSync();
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
    const words = ssTokens(answer), pool = [];
    groupById[gid].sents.forEach(function (x) { ssTokens(x[0]).forEach(function (w) { if (words.indexOf(w) < 0 && pool.indexOf(w) < 0) pool.push(w); }); });
    const extra = pool.sort(function () { return Math.random() - 0.5; }).slice(0, 2);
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
    all.forEach(function (w) {
      const b = el('button', ('vs-tile ' + tokCls(w)).trim(), w);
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
        const glide = glideFrom(box, b);   // it glides into its place
        picked.push(b);
        tileOut(b);
        line.appendChild(b);
        glide();
        kfSync();
        line.classList.remove('got'); void line.offsetWidth; line.classList.add('got');
        setTimeout(function () { line.classList.remove('got'); }, 400);
        if (picked.length < words.length) { tokenSay(w); return; }   // each word as it is placed; the whole sentence when the line is full
        line.classList.add('ok');
        cur.ssSlips = slips;   // a full line is a right one: its sound, also after slips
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
        ssSay(answer);
      });
      tiles.appendChild(b);
    });
    box.hidden = false;
    document.body.classList.add('sorting');
    lineHold(line, words);
    kfHint(box);
    goLabel('skip');
    goSync();
  }
  function showTiles(gid, i) {
    const t = ssText(gid, i);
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
    $('answer').blur();
    ssResult(c.gid, c.i, c.part, right, c.heard, c.text);   // typed in English: nothing is said after it
  }

  // A sentence of the steps, heard again in the free game: one every HEARD_EVERY cards, the one heard longest ago
  const HEARD_EVERY = 15;
  function heardStep() {
    if (!data.heard || !data.heard.length || data.group || voiceOn() || data.muted) return false;
    const n = data.state.cardsN || 0;
    if (n - (data.heardAt || 0) < HEARD_EVERY) return false;
    const key = data.heard.shift(), gid = key.split(':')[0], i = key.split(':')[1];
    if (!groupById[gid] || !groupById[gid].sents || !groupById[gid].sents[+i]) return false;
    data.heard.push(key);
    data.heardAt = n;
    data.state.cardsN = n + 1;
    slideCard(); setCard(''); $('feedback').hidden = true;
    showListen(gid, i, true);
    save();
    return true;
  }

  // ======== [suspect] "Who took the key?" (suspect.js): the hooks for the card scheduler ========
  // suspectCase(tier, fresh): is a case possible now? → the case, or null.  suspectStart(cs): shows it on the card.
  // suspectResults(cs, res): each clue's words booked as listening answers. Until the ladder (feat/ladder) offers it in the
  // sentences/questions slot, it comes on the same count as the questions (suspectTick → suspectDue in next()), once right
  // after beginner step 1 or a warm-up (suspectFirst, in starterStep), and a new game marks its level's known words (suspectKnown).
  const SUS = window.KW_SUSPECT || null;
  function susData() { return data.sus || (data.sus = { hist: [], cool: 0, need: -1, pending: false, first: {} }); }
  function susClean(x) {
    const o = x && typeof x === 'object' ? x : {};
    return { hist: Array.isArray(o.hist) ? o.hist.map(function (v) { return v ? 1 : 0; }).slice(-10) : [], cool: +o.cool || 0, need: Number.isFinite(+o.need) ? +o.need : -1,
      pending: !!o.pending, first: o.first && typeof o.first === 'object' ? o.first : {} };
  }
  // A word a clue may use: known (set aside as known), a friend, or a word of a beginner step or warm-up just finished
  function susStepWord(id) { return STARTER_ALL.concat(STARTER_ALL.warm || []).some(function (g) { return !!data.groupDone['words:' + g.id] && g.words.indexOf(id) >= 0; }); }
  function susUsable(id) { return !!byId[id] && (!!data.ignored[id] || (data.state.introduced.indexOf(id) >= 0 && E.isFriend(data.state, id, data.params)) || susStepWord(id)); }
  // Words due first, then words still being learned; mastered and known words less often. fresh: the step just done, first.
  function susWeight(fresh) {
    return function (id) {
      if (fresh && fresh.indexOf(id) >= 0) return 6;
      if (data.ignored[id]) return 0.4;
      if (E.isDue(data.state, id, data.params)) return 4;
      return E.isMastered(data.state, id, data.params) ? 1 : 2.5;
    };
  }
  // How hard (suspect.js TIERS): 0 struggling (the struggle mode, under 60% right lately, or the last two cases missed),
  // 2 strong (85% right lately and the last case clean), else 1. The ladder will hand its own tier in later.
  function suspectTier() {
    const h = data.mom.hist.slice(-20), m = h.length >= 8 ? h.reduce(function (a, b) { return a + b; }, 0) / h.length : null, sh = susData().hist;
    if ((data.struggle && data.struggle.on) || (m !== null && m < 0.6) || (sh.length >= 2 && !sh[sh.length - 1] && !sh[sh.length - 2])) return 0;
    if (m !== null && m >= 0.85 && (!sh.length || sh[sh.length - 1])) return 2;
    return 1;
  }
  function suspectCase(tier, fresh) {
    if (!SUS) return null;
    return SUS.make(FL, { usable: susUsable, weight: susWeight(fresh), tier: typeof tier === 'number' ? tier : suspectTier() });
  }
  function suspectStart(cs) {
    mode = 'sort';
    setCard('is-sort is-sus');
    flag('de');
    $('label').textContent = T('Lineup');
    $('prompt').textContent = T('Who took the key?');
    $('prompt').classList.add('sentence');
    $('answerArea').hidden = true;
    $('keyHint').hidden = true;
    $('keyTab').hidden = true;
    const box = $('verbSort');
    box.textContent = '';
    box.hidden = false;
    document.body.classList.add('sorting');   // the phone's keys fade, as on a board
    current = { sus: { cs: cs }, word: null, dir: 'd2e' };
    const cur = current, sub = $('sub');
    SUS.play(box, cs, {
      T: T,
      say: function (text) { return current === cur ? ssSay(text) : Promise.resolve('stop'); },   // its recording (audio-sent/), else a voice
      hush: hush,
      alive: function () { return current === cur; },
      quiet: function () { return data.muted && !voiceOn(); },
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
        mode = 'sorted';
        $('card').classList.add('is-correct');
        goLabel('next');
        goSync();
        renderStats();
      }
    });
    goLabel('skip');
    goSync();
  }
  function suspectResults(cs, res) {
    const d = susData();
    (res.words || []).forEach(function (x) {   // a listening answer for each clue word in play (a word set aside as known is left alone)
      if (!byId[x.id] || data.ignored[x.id] || !E.card(data.state, x.id, 'd2e')) return;
      E.answer(data.state, x.id, 'd2e', x.ok ? 'correct' : 'wrong', data.params, true);
    });
    d.hist = d.hist.concat([res.wrong && res.wrong.length ? 0 : 1]).slice(-10);
    save();
  }
  // The trigger until the ladder: the questions' count of right answers (3 to 10), in every course
  function suspectTick(right) {
    if (!SUS || inStarter()) return;
    const d = susData(), p = data.params;
    if (right) d.cool++;
    if (d.pending) return;
    if (!(d.need >= 0)) { const lo = Math.max(0, Math.round(p.sentenceCoolMin)), hi = Math.max(lo, Math.round(p.sentenceCoolMax)); d.need = lo + Math.floor(Math.random() * (hi - lo + 1)); }
    if (d.cool >= d.need) d.pending = true;
  }
  function suspectGo(cs) { slideCard(); setCard(''); $('feedback').hidden = true; suspectStart(cs); save(); return true; }
  function suspectDue() {
    const d = susData();
    if (!d.pending || voiceOn() || data.sent.queue.length) return false;
    d.pending = false; d.cool = 0; d.need = -1;
    const cs = suspectCase();
    return cs ? suspectGo(cs) : false;
  }
  // Right after beginner step 1 or a warm-up: the first case, easy, its words those of the step
  function suspectFirst() {
    if (!SUS || voiceOn()) return false;
    const d = susData(), g = STARTER_ALL.concat(STARTER_ALL.warm || []).find(function (x) { return /^starter(1|A1|A2)$/.test(x.id) && !!data.groupDone['words:' + x.id] && !d.first[x.id]; });
    if (!g) return false;
    d.first[g.id] = true;
    const cs = suspectCase(0, g.words);
    return cs ? suspectGo(cs) : false;
  }
  // A new game at A1 or A2: the words its level assumes (starter.js known) are set aside as known, never asked
  function suspectKnown(lv) {
    const k = (STARTER_ALL.known || [])[lv] || [];
    k.forEach(function (id) { if (byId[id]) data.ignored[id] = true; });
    if (k.length) rebuildWords();
  }
  window.kwSuspectGo = function (tier) { const cs = suspectCase(tier); return cs ? suspectGo(cs) && { ans: cs.ans, n: cs.people.length, clues: cs.clues.map(function (c) { return c.text; }) } : null; };   // for tests: a case now
  window.kwSuspect = function () { return current && current.sus ? current.sus.cs : null; };   // for tests: the case on the card
  // ======== [/suspect] ========

  // ---- the beginner's steps: three group rounds in order, before anything else
  function starterSteps() { const lv = data.starter && data.starter.lv; return lv === 1 ? WARM.filter(function (g) { return g.id === 'starterA1'; }) : lv === 2 ? WARM.filter(function (g) { return g.id === 'starterA2'; }) : STARTER; }
  function starterOn() { return !!(data.starter && !data.starter.done && starterSteps().length); }
  function inStarter() { return starterOn() && !!data.group && /^starter/.test(data.group.id); }
  // A step is over: each of its cards is set by how it went (no miss 80%, one 65%, more: what it earned, at least 45%).
  // After the beginner's third step the level follows their misses (none: level 1); a warm-up leaves the level as chosen.
  const STARTER_GAP = 30;   // from the fourth step on, a step comes after this many cards of the free game
  function starterEase(g) {
    let misses = 0;
    const st = data.state;
    st.eased = st.eased || {};
    g.words.forEach(function (id) {
      st.eased[id] = true;
      E.DIRS.forEach(function (d) {
        const c = E.card(st, id, d);
        if (!c) return;
        const w = c.wrong || 0, now = E.conf(c, data.params);
        misses += w;
        c.c = Math.max(now, w === 0 ? 0.80 : w === 1 ? 0.65 : 0.45);
        c.t = Date.now();
      });
    });
    return misses;
  }
  function starterStep() {
    if (!starterOn() || data.group) return false;
    const steps = starterSteps(), done = data.starter.eased || (data.starter.eased = {});
    steps.forEach(function (x, k) {   // steps just finished: their words join the game
      if (!data.groupDone['words:' + x.id] || done[x.id]) return;
      done[x.id] = starterEase(x) + 1;
      if (x.listen && x.sents) x.sents.forEach(function (t, i) { (data.heard || (data.heard = [])).push(x.id + ':' + i); });   // its sentences come back by ear in the free game
      data.starter.endAt = data.state.cardsN || 0;
      if (!data.starter.lv && k === 2) {
        const misses = steps.slice(0, 3).reduce(function (n, y) { return n + (done[y.id] || 1) - 1; }, 0);
        data.state.skill = Math.max(E.skillOf(data.state, data.params), Math.min(1, Math.max(0, 1 - 0.1 * misses)));
        if (steps.length > 3) notice = 'The game opens up now · the next step comes in a while';
      }
    });
    if (suspectFirst()) return true;   // [suspect] right after step 1 or a warm-up: the first lineup case
    const k = steps.findIndex(function (x) { return !data.groupDone['words:' + x.id]; }), g = steps[k];
    if (!g) { data.starter.done = true; data.starter.lagoon = 1; notice ='Starter steps done · new words come by themselves from here'; save(); return false; }
    if (k >= 3 && (data.state.cardsN || 0) - (data.starter.endAt || 0) < (typeof window.KW_STARTER_GAP === 'number' ? window.KW_STARTER_GAP : STARTER_GAP)) { save(); return false; }   // free play between the later steps
    g.words.forEach(function (id) {
      E.adopt(data.state, id, data.params.initialConfidence, !!byId[id].fn);
      data.state.shown[id] = true;
      data.groupIds[id] = true;
    });
    rebuildWords();
    data.group = { kind: 'words', id: g.id, last: null, at: Date.now(), seen: {} };
    save();
    // the round opens with its own card: what it is, its words, how it goes; its first card comes after it
    if (window.KW_NOTE) {
      window.KW_NOTE({ label: T('Coming up'), title: T(g.name), sub: T(g.about || '') + (steps.length > 1 ? ' (' + T('{a} of {b}', { a: k + 1, b: steps.length }) + ')' : ''),
        ids: g.words, button: T(k > 0 ? 'Next step' : 'Start'), wait: g.id === 'starter7' && !data.me ? askName : null });
      if (noteCard()) return true;
    }
    return groupStep();
  }
  // Step 7 ("About me"): the player's own name in "My name is …", if they like (kept on this device only)
  function askName(then) {   // then: the game goes on (the step's first card) once the name is given or skipped
    if (document.querySelector('.kw-level')) { if (then) then(); return; }
    const over = document.createElement('div'), box = document.createElement('div'), h = document.createElement('h2'), sub = document.createElement('p'), inp = document.createElement('input');
    over.className = 'round-end kw-level';
    box.className = 're-box';
    h.textContent = T('What is your name?');
    sub.className = 're-sub';
    sub.textContent = T('You will say "My name is …" with your own name.') + (HE || EL || RU ? T(' Write it in {l} letters.', { l: LNAME }) : '') + T(' It stays on this device.');
    inp.type = 'text';
    inp.className = 'kw-name';
    inp.maxLength = 30;
    inp.dir = HE ? 'rtl' : 'auto';
    inp.lang = FLC;
    inp.setAttribute('autocomplete', 'off');
    const row = el('div', 're-row'), ok = el('button', '', T('Use my name')), skip = el('button', 'quiet', T('Skip'));
    ok.type = skip.type = 'button';
    const close = function (name) {
      data.me = { name: String(name || '').trim().replace(/\s+/g, ' ').slice(0, 30) };
      save();
      over.remove();
      if (then) then(); else focusAnswer();
    };
    ok.addEventListener('click', function (e) { e.stopPropagation(); close(inp.value); });
    skip.addEventListener('click', function (e) { e.stopPropagation(); close(''); });
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') close(inp.value); });
    row.appendChild(ok); row.appendChild(skip);
    box.appendChild(h); box.appendChild(sub); box.appendChild(inp); box.appendChild(row);
    over.appendChild(box);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { over.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(over);
    setTimeout(function () { try { inp.focus(); } catch (e) { /* no focus: fine */ } }, 100);
  }
  // ---- the level asked at the start of a new game: Beginner (level 0 and the steps), A1 (1) or A2 (2)
  window.KW_LEVEL_ASK = function (done) {
    done = done || function () {};
    const fresh = !(data.state.q > 1) && !Object.keys(data.state.cards || {}).some(function (k) { const c = data.state.cards[k]; return c && (c.right || c.wrong); });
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
    const mine = Math.round(E.skillOf(data.state, data.params) * 10) / 10;
    (again ? [['Keep my level · ' + mine, 'As found from your play so far', -1]] : []).concat([['Beginner', 'New to it: short first steps, one by one', 0], ['A1', 'I know the basics: a warm-up of five words for how people look', 1], ['A2', 'I can manage simple talks: a warm-up of five words', 2]]).forEach(function (o) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'kw-lv';
      b.innerHTML = '<b></b><span></span>';
      b.firstChild.textContent = T(o[0]);
      b.lastChild.textContent = T(o[1]);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        data.needStart = false;
        data.resetV = RESET_V;
        if (again) {   // the words stay; the level (unless kept) and the steps start again
          if (o[2] >= 0) data.state.skill = o[2];
          const lv = o[2] >= 0 ? o[2] : mine < 0.75 ? 0 : mine < 1.5 ? 1 : 2;
          Object.keys(data.groupDone).forEach(function (k) { if (/^words:starter/.test(k)) delete data.groupDone[k]; });
          if (data.group && /^starter/.test(data.group.id)) data.group = null;
          data.ss = {}; data.heard = []; data.heardAt = 0;
          data.starter = { done: false, lv: lv };
          suspectKnown(lv);   // [suspect] the words this level assumes known
          save();
          over.remove();
          current = null;
          next();
          done();
          return;
        }
        data.state = freshState();
        data.state.skill = o[2];
        data.groupDone = {}; data.groupIds = {}; data.group = null; data.gclean = {}; data.ss = {};
        if (LZ) data.lazy = LZ.clean();   // a new game: a new lagoon bank too
        data.starter = { done: false, lv: o[2] };   // every level starts with its own round: three steps, or a warm-up
        suspectKnown(o[2]);   // [suspect] the words this level assumes known
        save();
        over.remove();
        current = null;
        next();
        done();
      });
      box.appendChild(b);
    });
    over.appendChild(box);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { over.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(over);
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
      const ws = by[t].slice().sort(function (a, b) { return E.difficulty(a) - E.difficulty(b); });   // the list's order within a level
      const n = Math.ceil(ws.length / TOPIC_MAX), out = [];
      for (let k = 0, at = 0; k < n; k++) {
        const size = Math.ceil((ws.length - at) / (n - k));   // groups of even size: 23 words are 8, 8 and 7
        out.push({ id: 'topic:' + t + ':' + (k + 1), name: t + ' · group ' + (k + 1), topic: t, n: k + 1, words: ws.slice(at, at + size).map(function (w) { return w.id; }) });
        at += size;
      }
      topicGroups[t] = out;
      out.forEach(function (g) { groupById[g.id] = g; });
    });
  })();
  window.kwTopicGroups = function () { const o = {}; Object.keys(topicGroups).forEach(function (t) { topicGroups[t].forEach(function (g) { o[g.id] = g.words.slice(); }); }); return o; };   // for tests
  // A word counts on the map when it is a friend (or more), when you said you know it, or when its group was finished.
  function mapWord(id) {
    if (data.ignored[id]) return 'friend';
    if (E.isMastered(data.state, id, data.params)) return 'close';
    if (E.isFriend(data.state, id, data.params)) return 'friend';
    return data.state.introduced.indexOf(id) >= 0 ? 'met' : 'new';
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
    g.words.forEach(function (id) {
      E.adopt(data.state, id, data.params.initialConfidence, !!byId[id].fn);
      data.groupIds[id] = true;
    });
    rebuildWords();
    data.group = { kind: 'words', id: g.id, last: null, at: Date.now() };
    if (data.gclean) delete data.gclean['words:' + g.id];   // a new round starts clean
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
    if (!st.done && starterOn() && starterSteps().indexOf(g) >= 0 && starterSteps().findIndex(function (x) { return !data.groupDone['words:' + x.id]; }) === starterSteps().indexOf(g)) {
      data.starter.endAt = -1e9;
      next();
      return true;
    }
    g.words.forEach(function (w) { E.adopt(data.state, w, data.params.initialConfidence, !!byId[w].fn); data.state.shown[w] = true; data.groupIds[w] = true; });
    rebuildWords();
    data.group = { kind: 'words', id: g.id, last: null, at: Date.now(), seen: {} };
    if (st.done) { data.group.replay = true; if (data.ss) delete data.ss[g.id]; }   // played again: every card once more, the sentences too
    if (data.gclean) delete data.gclean['words:' + g.id];
    save();
    if (window.KW_NOTE) { window.KW_NOTE({ label: T('Coming up'), title: T(g.name) + (st.done ? T(' · again') : ''), sub: T(g.about || ''), ids: g.words, button: T('Start') }); next(); }   // its card first, then its first card
    else if (!groupStep()) next();
    return true;
  }
  // ---- Grammar on the map: a country per tense. A tense is done for a verb when its part of the tense rounds is.
  const TENSE_NAMES = { de: ['Präsens', 'Perfekt', 'Futur'], he: ['הווה', 'עבר', 'עתיד'], es: ['Presente', 'Pretérito', 'Futuro'], el: ['Ενεστώτας', 'Αόριστος', 'Μέλλοντας'], ru: ['Настоящее', 'Прошедшее', 'Будущее'], pl: ['Teraźniejszy', 'Przeszły', 'Przyszły'] }[FL] || [];
  const GRAMMAR_OPENS = 10;   // verbs in play that open the bridge to Grammar
  function mapVerbs() { return data.state.introduced.filter(function (id) { return !!VERBS[id] && !!byId[id] && !data.ignored[id] && !!verbForms(id); }); }
  function mapTense(p) {
    const vs = mapVerbs(), playing = data.group && data.group.kind === 'verb' ? vsplit(data.group.id) : null;
    const verbs = vs.map(function (v) {
      const w = byId[v], mixing = !!(data.vmix && data.vmix[v + '#' + p]);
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
      const st = starterOn() ? mapSteps().find(function (x) { return x.next; }) : null;
      return st ? st.id : '';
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
    const back = !!data.stickers.back, got = SK.sweep(data.stickers, stickerWords(), stickerKnown, data.lazy && data.lazy.checked, SK.day());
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
    lazy: { name: 'Lazy Lagoon', icon: '🏝️', about: 'One word at a time: swipe it to its picture.' }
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
    const right = picMeaning(w), mine = (w.en || []).map(function (m) { return E.normEn(m); }).concat([E.normEn(right)]);
    const fine = function (x, taken) {
      const m = x && picMeaning(x);
      if (!m || x.id === id || (x.en || []).some(function (e) { return mine.indexOf(E.normEn(e)) >= 0; })) return false;   // no synonym of the answer
      return !taken.some(function (t) { return E.normEn(picMeaning(t)) === E.normEn(m); });
    };
    const out = LZ.several(decoyCands(id), 3, fine);
    if (out.length < 3) LZ.several({ topic: data.lazy.list.map(function (x) { return byId[x]; }) }, 3 - out.length, function (x, t) { return out.indexOf(x) < 0 && fine(x, out.concat(t)); }).forEach(function (x) { out.push(x); });
    if (!out.length) return null;
    const wrongs = out.map(picMeaning);
    return { right: right, wrong: wrongs[0], wrongs: wrongs };
  }
  // The other pictures of a 4-way card (combo 8): up to 3 words of the same decoys (look-alikes, then its topic), each with a
  // lagoon picture of its own that does not show the word
  function fourOf(me) {
    const got = [];
    if (!me || !me.pic) return got;
    const stem = function (w) { return String(w && w.de || '').toLowerCase().replace(/^(der|die|das|to) /, ''); }, mine = stem(byId[me.id]);
    LZ.several(decoyCands(me.id), 3, function (x) {
      const st = stem(x);   // a word made from the same word (Kleid / Kleidung): its picture may show this one too
      if (mine.length >= 4 && st.length >= 4 && (st.indexOf(mine) >= 0 || mine.indexOf(st) >= 0)) return false;
      const it = gameItem(x.id, true, true);
      if (!it || !it.pic || it.pic === me.pic || got.some(function (g) { return g.pic === it.pic; })) return false;
      if ((it.shows || []).some(function (t) { return (me.means || []).indexOf(t) >= 0; })) return false;
      got.push(it);
      return true;
    });
    return got;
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
        if (out.length >= n || !w || w.fn || data.ignored[id] || (opts.pic && !p)) return;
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
    const live = picLive(), mine = (data.state.introduced || []).filter(function (id) { return live[id]; }).reverse(), near = Math.max(12, n * 2);
    add(picFirst(mix(mine.slice(0, near))));   // the recent ones, a little shuffled
    add(picFirst(mix(mine.slice(near))));
    const easy = function (w) { return !/^[BC]/.test(w.lvl || '') && (w.diff === undefined ? E.difficulty(w) : w.diff) <= 2; };
    add(mix(Object.keys(map).filter(function (id) { return byId[id] && easy(byId[id]); })));
    add(mix(Object.keys(map)));   // still short: any word of the course with a picture
    return out;
  }
  const GAME_CSS =
    'body.kwg-on > :not(.kwg) { visibility: hidden; }' +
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
    '@media (prefers-reduced-motion: reduce) { .kwg-panel, .kwg-best, .kwg-end { animation: none; } .kwg-bit { display: none; } }';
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
    const v = LZ.confOf(E, data.state, data.lazy, id, data.params);
    const c = LZ.isMain(data.state, id) ? E.card(data.state, id, 'd2e') : null, m = c ? E.conf(c, data.params) : null;
    if (v === null) return m;
    return m === null ? v : Math.min(v, m);
  }
  function gramPic(id) { const p = lazyPicFor(id); return p && p.kind === 'single' ? p : null; }   // the doors and the pile: a picture of the thing itself
  // Every grammar item the player may get now
  function gramKeys() {
    if (!LG || !LZ || !data.lazy || !data.lazy.gram) return [];
    const tb = gramTables(), seen = {}, out = [];
    data.lazy.list.concat(data.state.introduced).forEach(function (id) {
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
  window.kwGramConf = function (key) { return LG ? LG.confOf(E, data.lazy.gram, key, LZ.lagoonParams(data.params)) : null; };   // for tests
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
    item.conf = LG.confOf(E, data.lazy.gram, key, LZ.lagoonParams(data.params));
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

  // The host of one game: everything a game may use of the app
  window.KW_GAME_HOST = function (key) {
    if (!document.getElementById('kwgCss')) { const st = el('style'); st.id = 'kwgCss'; st.textContent = GAME_CSS; document.head.appendChild(st); }
    const box = el('div', 'kwg'), x = el('button', 'kwg-x', '✕'), root = el('div', 'kwg-root'), credited = {};
    root.style.cssText = 'position:absolute;inset:0;';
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
            const p = data.muted || window.KW_QUIET ? Promise.resolve(false) : verb ? playUrl('audio-verb/' + FL + '-' + sentKey(text) + '.mp3', text).then(function (ok) { return ok === false ? freeSay(text) : ok; }) : freeSay(text);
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
          const r = LZ.swipe(E, data.state, data.lazy, round, id, !!ok, data.params);
          if (r && r.passed) stickerFromCheck(round, id, r);   // a new sticker for the book (r.sticker)
          if (r && r.joined) rebuildWords();   // in the main vocabulary now: its mode pools take it in
          save();
          return r;
        }
        if (!ok || host.closed || credited[id] || !byId[id]) return;
        credited[id] = true;
        picCredit(byId[id]);
        save();
      },
      end: function (res) {
        if (done || host.closed) return;
        done = true;
        res = res || {};
        const stars = Math.max(0, Math.min(3, Math.round(+res.stars || 0))), score = Math.round(+res.score || 0);
        data.games = data.games || {};
        const g = data.games[key] || { best: 0, plays: 0 }, was = g.best || 0;
        g.plays = (g.plays || 0) + 1;
        g.best = Math.max(was, stars);
        data.games[key] = g;
        let lazy = null;
        if (round) {   // what the round did: the words that passed their word check (with their pictures) and how many went up
          const sm = LZ.summary(E, data.state, data.lazy, round, data.params);
          data.lazy.rounds++;
          lazy = { friends: sm.friends.map(function (id) { return gameItem(id, true); }).filter(Boolean), rising: sm.rising.length, stickers: round.stickers || [] };
        }
        save();
        gameEnd(host, box, { stars: stars, score: score, best: g.best, newBest: stars > was && g.plays > 0 && stars > 0, lazy: lazy });
      }
    };
    // the Lazy Lagoon plays the lazy list: one minute of swipes, its words one by one (lazyvocab.js)
    if (key === 'lazy' && LZ) {
      round = LZ.newRound();
      stickerSweep();   // words known well in the cards are in the book already: a word check of one of them brings no new sticker
      lazyList();
      window.kwLazyOrder = function () { return round.seq.map(function (id, i) { return round.seq.indexOf(id) === i ? 'N' : 'R'; }).join(''); };   // for tests: N a word's first swipe of the round, R again
      let gramLast = false;
      const gramRecent = [];
      host.lazy = {
        // A grammar answer: its own item's confidence (the word's never moves). Returns { before, after }.
        gram: function (key, ok) {
          if (host.closed || !LG) return null;
          const r = LG.answer(E, data.lazy.gram, key, !!ok, LZ.lagoonParams(data.params));
          save();
          return r;
        },
        next: function (o) {   // o.known: a two-word card comes, a word the player knows (with another real word to pair) if there is one;
          // o.four: a 4-way card may come (combo 8): a word the player knows, with the 3 other pictures (item.four)
          // Now and then a grammar card (one in four when one fits, never two in a row), weighted toward the weak items
          const share = typeof window.kwGramShare === 'number' ? window.kwGramShare : LG ? LG.SHARE : 0;
          if (LG && !gramLast && Math.random() < share) {
            const keys = gramKeys();
            for (let t = 0; t < 3 && keys.length; t++) {
              const gk = LG.pick(E, data.lazy.gram, keys, LZ.lagoonParams(data.params), gramRecent);
              const gi = gk && lagoonGramItem(gk);
              if (gi) { gramLast = true; gramRecent.push(gk); if (gramRecent.length > 8) gramRecent.shift(); return gi; }
              keys.splice(keys.indexOf(gk), 1);
            }
          }
          gramLast = false;
          const prefer = o && o.four ? { known: true } : o && o.known ? { known: true, ok: function (id) { return !!byId[id] && hasDecoy(id); } } : null;
          lazyList();   // new words come in as the lagoon's weak words climb
          const id = LZ.next(E, data.state, data.lazy, round, data.params, null, prefer);
          const item = id ? gameItem(id, true) : null;
          if (item && LZ.isCheck(round, id)) {   // 85%: a word check, two English meanings (no other meaning found: a picture card)
            item.check = checkPair(id);
            if (!item.check) delete round.checks[id];
          }
          if (item && o && o.four && !item.check) item.four = fourOf(item);
          if (item) item.conf = LZ.confOf(E, data.state, data.lazy, id, data.params);   // its lagoon confidence (well known: some cards only heard)
          return item;
        },
        pool: function () {   // the pictures a wrong one is taken from: the list's, a few more when it is short
          const out = data.lazy.list.map(function (id) { return gameItem(id, true); }).filter(function (x) { return x && x.pic; });
          if (out.length < 6) gameWords(8, { pic: true }).forEach(function (x) { if (!out.some(function (y) { return y.id === x.id || y.pic === x.pic; })) out.push(gameItem(x.id, true) || x); });
          return out;
        }
      };
    }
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
    const st = gameState(host.key), end = el('div', 'kwg-end'), panel = el('div', 'kwg-panel');
    panel.appendChild(el('h2', '', T(['Good try!', 'Nice!', 'Great!', 'Perfect!'][r.stars])));
    panel.appendChild(el('p', 'kwg-game', st.icon + ' ' + st.name));
    const row = el('div', 'kwg-stars'), stars = [];
    for (let i = 0; i < 3; i++) { const s = el('span', '', '★'); row.appendChild(s); stars.push(s); }
    panel.appendChild(row);
    panel.appendChild(el('div', 'kwg-score', T('Score {n}', { n: r.score })));
    if (r.newBest) panel.appendChild(el('div', 'kwg-best', T('New best!')));
    else if (r.best && !r.lazy) panel.appendChild(el('div', 'kwg-old', 'Best: ' + '★★★'.slice(0, r.best) + '☆☆☆'.slice(r.best)));
    if (r.lazy) {   // the lagoon's new friends, each with its picture, word and meaning; then how many are rising
      panel.classList.add('kwg-lz');
      const sm = el('div', 'kwg-lzs');
      sm.appendChild(el('div', 'kwg-lzh', T('New friends: {n}', { n: r.lazy.friends.length })));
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
      sm.appendChild(el('div', 'kwg-lzh kwg-lzup', '↗ ' + T('Rising: {n}', { n: r.lazy.rising })));
      panel.appendChild(sm);
    }
    const btns = el('div', 'kwg-row'), again = el('button', 'kwg-again', T(host.bonus ? 'Continue' : 'Play again')), back = el('button', 'kwg-back', T('Back to the map'));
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
        if (i < r.stars) { s.className = 'on'; host.sfx('pop'); burst(end, i); } else s.className = 'off';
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
    try { g.start(host); } catch (e) {
      host.root.appendChild(el('div', 'kwg-msg', T('This game could not start.')));
      if (window.console) console.error(e);
    }
    host.trapTab();
    return true;
  }
  window.KW_GAME_OPEN = openGame;   // for tests too
  // The group to offer under the card of this word, if any: one not finished
  // yet, or finished once and faded well below its target since.
  function offerFor(word) {
    if (!word) return null;
    const g = groupOf[word.id], seen = (data.gcard && data.gcard.seen) || {};
    const open = function (info) { return !!info && info.progress < 1 && !(data.groupDone[info.key] && info.progress >= 0.6); };
    let grp = g ? groupInfo('words', g.id) : null, verb = null;
    const mixing = Object.keys(data.vmix || {}).some(function (k) { return vsplit(k).v === word.id; }) ||
      (data.vdoneAt && data.vdoneAt[word.id] !== undefined && (data.state.cardsN || 0) - data.vdoneAt[word.id] < 10);   // a part just ended: its next one waits 10 cards
    if (VERBS[word.id] && !mixing) for (let k = 0; k < 3 && !verb; k++) if (!vpartDone(word.id, k)) verb = groupInfo('verb', word.id + '#' + k);   // the first part not done
    if (!open(grp)) grp = null;
    if (!open(verb)) verb = null;
    if (!grp || !verb) return grp || verb;
    // a verb that is in a word group too: the one offered longer ago (the tenses first)
    const at = function (info) { return seen[info.key] === undefined ? -1e9 : seen[info.key]; };
    return at(verb) <= at(grp) ? verb : grp;
  }
  function chip(text) { return el('span', 'go-chip', T(text)); }
  function iconOf(id) { const f = ICONS[id]; return f ? 'icons/' + f + '.png' : ''; }
  // Under the live card, or (forWord) under a card from before that is being looked at.
  function renderOffer(forWord) {
    const box = $('groupOffer');
    const word = forWord || (current && current.word && !current.gram && !current.sent && (mode === 'feedback' || mode === 'copy') && (!current.adv || mode === 'feedback') ? current.word : null);   // only once the card is answered (also while its answer is typed again)
    const can = !data.group && !preview && !!word;
    // No invite under the card any more: the group waits for a card of its own (groupCardDue)
    const cand = can && !forWord ? offerFor(word) : null;
    const firstTense = !Object.keys((data.gcard || {}).seen || {}).some(function (k) { return k.indexOf('verb:') === 0; });
    if (cand && !(firstTense && groupNext && groupNext.kind === 'verb' && cand.kind !== 'verb')) groupNext = cand;
    offer = null;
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
    if (offer.kind === 'verb') ['present', 'past', 'future'].forEach(function (k) { meta.appendChild(chip(k)); });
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
      info.words.forEach(function (id) {
        E.adopt(data.state, id, data.params.initialConfidence, !!byId[id].fn);
        data.groupIds[id] = true;
      });
      rebuildWords();
    } else {
      verbConf(vsplit(info.id).v);
      (data.vmix || (data.vmix = {}))[info.id] = true;   // its cards come in between the regular ones from now on
      (data.vcoach || (data.vcoach = {}))[info.id] = groupInfo('verb', info.id).cards.length;
      const step = mixStep(info.id);
      save();
      if (step) {   // the first warm-up right away; the rest by chance, in their order
        keepCard(); closePreview();
        slideCard(); setCard(''); $('feedback').hidden = true;
        showSort(info.id, step);
        renderStats();
        return;
      }
      next();
      return;
    }
    data.group = { kind: info.kind, id: info.id, last: null, at: Date.now() };
    if (data.gclean) delete data.gclean[info.key];   // a new round starts clean
    save();
    next();
  }
  // ---- details (F1)
  // What a card did to the numbers: one entry per answer, the newest on top,
  // in a panel that can be scrolled back. Not part of the regular screen.
  const dbg = [];
  function debugLog(title, lines) {
    dbg.unshift({ title: title, lines: lines.filter(function (x) { return !!x; }), n: (data.state.q || 0) });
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
    const m = momentum(), f = focusOnly(), now = el('div', 'dbg-now');
    now.appendChild(el('div', '', 'Momentum ' + (m === null ? 'not known yet (' + data.mom.hist.length + ' answers)' : pct(m) + ' over ' + data.mom.hist.length + ' answers')));
    now.appendChild(el('div', '', f ? 'Focus: your ' + Object.keys(f).length + ' weakest words, until the momentum is back at ' + pct(data.params.focusBelow) + ' · no sentences meanwhile' : 'Focus: off, the whole vocabulary is asked'));
    if (data.mom.valve > 0) now.appendChild(el('div', '', 'Right answers counted towards new words anyway: ' + data.mom.valve + ' of ' + Math.round(data.params.valveRight)));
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
    copy.adv = current && current.adv && current.word ? current.word : null;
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
    past[at].querySelectorAll('.big-go').forEach(function (b, k) {
      if (k > 0 || b.closest('[hidden]')) { b.style.display = 'none'; return; }
      b.disabled = false; b.tabIndex = 0;
      b.classList.remove('idk', 'asleep', 'wake', 'hint-glow', 'kb-breathe');
      b.textContent = T(at === past.length - 1 ? 'Back to your card' : 'Newer');
      if (!b.kwBack) { b.kwBack = true; b.addEventListener('click', function (e) { e.stopPropagation(); historyForward(); }); }
    });
    box.appendChild(past[at]);
    pastAdd(past[at]);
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
  function pastAdd(node) {
    node.querySelectorAll('.past-add').forEach(function (n) { n.remove(); });
    const word = node.adv;
    if (!word || !byId[word.id]) return;
    const btn = el('button', 'flag past-add', '');
    btn.type = 'button';
    const inGame = !!E.card(data.state, word.id, 'd2e');
    btn.textContent = T(inGame ? 'In your words' : 'Add to my words · A');
    btn.disabled = inGame;
    btn.addEventListener('click', function () { pastTake(node); });
    (node.querySelector('.notes') || node).appendChild(btn);
  }
  function pastTake(node) {
    const word = node && node.adv, a = data.adv;
    if (!word || mode !== 'history' || E.card(data.state, word.id, 'd2e')) return;
    // the same word waiting as a practice card: that card's own way of adding it
    if (current && current.adv && current.word && current.word.id === word.id && pastBack && pastBack.mode === 'question' && current.tries) { historyClose(); takeAdventureWord(); return; }
    if (!E.adopt(data.state, word.id, data.params.initialConfidence, !!word.fn)) return;
    if (a.retry && a.retry.id === word.id) a.retry = null;
    a.won++;
    save();
    renderStats();
    pastAdd(node);
    const b = node.querySelector('.past-add');
    if (b) b.textContent = T('Added');
    // the live card still asks for this word as an adventure: the game moves on from it
    if (current && current.adv && current.word && current.word.id === word.id) {
      notice = T('{w} added to your words', { w: E.display(word) });
      historyClose();
      next();
    }
  }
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
  let mixLast = '';
  function narrowedTense() { return !!focusOnly(); }
  function mixStep(id) {   // the next warm-up of a part (which tense? who says it?), if any is left
    const st = vsortOf(id);
    return vsteps(vsplit(id).p).filter(function (k) { return !vstepDone(st, k) && !sortSkipped[id + '|' + k]; })[0] || '';
  }
  const mixHold = {};   // this sitting: a verb part whose warm-up was skipped rests until this card count
  function mixOpen() {
    const out = [];
    Object.keys(data.vmix || {}).forEach(function (id) {
      if (mixHold[id] > (data.state.cardsN || 0)) return;
      const info = groupInfo('verb', id);
      if (!info) { delete data.vmix[id]; return; }
      const step = mixStep(id);
      if (step) { out.push({ id: id, step: step }); return; }   // its warm-ups first, one card each
      const t = groupTarget('verb');
      info.cards.forEach(function (c) { if (c.v < t) out.push({ id: id, i: c.i, v: c.v, t: t }); });
      if (!info.cards.some(function (c) { return c.v < t; })) { delete data.vmix[id]; data.groupDone[info.key] = true; partDoneAt(id); }
    });
    return out;
  }
  function partDoneAt(id) { (data.vdoneAt || (data.vdoneAt = {}))[vsplit(id).v] = data.state.cardsN || 0; }
  function tenseMixCard() {
    const open = mixOpen();
    if (!open.length) return null;
    if (current && ((current.gram && current.gram.verb) || current.sort)) return null;   // never two in a row
    if (Math.random() >= 0.2) return null;   // about one card in five
    const warm = open.filter(function (c) { return c.step; });
    if (warm.length && Math.random() < warm.length / open.length + 0.3) { const w = warm[Math.floor(Math.random() * warm.length)]; return { sort: w.id, step: w.step }; }
    open.splice(0, open.length, ...open.filter(function (c) { return !c.step; }));
    if (!open.length) return null;
    let pool = open.filter(function (c) { return c.id + '|' + c.i !== mixLast; });
    if (!pool.length) pool = open;
    const ws = pool.map(function (c) { return Math.pow(1 - c.v / c.t, 2) + 0.1; });
    let r = Math.random() * ws.reduce(function (x, y) { return x + y; }, 0), c = pool[pool.length - 1];
    for (let k = 0; k < pool.length; k++) { r -= ws[k]; if (r < 0) { c = pool[k]; break; } }
    mixLast = c.id + '|' + c.i;
    const it = verbItem(vsplit(c.id).v, c.i);
    it.part = c.id;
    return it;
  }
  // The two waves of a group's matching: the words of the current board (wave 1: the first ones, wave 2: the rest, else all)
  function waveWords(info) {
    const g = data.group, w1 = (g && g.w1) || [];
    if (!g || !g.wave) return info.words;
    return info.words.filter(function (id) { return (w1.indexOf(id) >= 0) === (g.wave === 1); });
  }
  function waveLater(info) { const w1 = data.group.w1 || []; return info.words.filter(function (id) { return w1.indexOf(id) < 0; }); }
  // the second board is due: the group's word cards ~30% done, or nothing left of the first wave
  function waveTwo(info, t) {
    const w1 = data.group.w1 || [], wc = info.cards.filter(function (c) { return c.ss === undefined && !c.side; });
    const done = wc.reduce(function (s, c) { return s + Math.min(c.v, t) / t; }, 0) / Math.max(1, wc.length);
    return done >= 0.3 || !wc.some(function (c) { return c.v < t && w1.indexOf(c.id) >= 0; });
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
    showQuestion(byId[c.id], c.dir, false);
    return true;
  }
  window.kwGroupAgain = function () { return data.group && data.group.again ? { left: data.group.again.q.length, n: data.group.again.n, done: data.group.again.done } : null; };   // for tests
  function groupStep() {
    const info = activeGroup();
    if (!info) return false;
    if (info.kind === 'verb') { (data.vmix || (data.vmix = {}))[info.id] = true; data.group = null; save(); return false; }   // tenses are never a round of their own now
    if (data.group.again && againStep(info)) return true;   // a finished group practised again: its own simple run (its end: below)
    const t = groupTarget(info.kind);
    let open = data.group.again ? [] : info.cards.filter(function (c) { return c.v < t && !c.side; });
    if (!open.length) {
      data.groupDone[info.key] = true;
      const at = data.group && data.group.at;
      data.mapLast = mapKey(data.group);   // the map opens on it next time
      data.group = null;
      if (info.kind === 'verb') {   // a part done: the next one is offered later, like any tense offer
        const vp = vsplit(info.id);
        notice = T('{t} of {v} done ✓', { t: T(VNAMES[VTENSES[vp.p]]), v: vp.v });
        if (data.vmix) delete data.vmix[info.id];
      } else {
        notice = T('Group finished: {t}.', { t: T(info.title) });
        const ids = info.words.slice();
        if (window.KW_NOTE) {   // the end card of the rounds: the group's words with their meanings (the next card comes after it)
          notice = '';
          const sub = T('{n} words', { n: ids.length }) + (at && Date.now() - at < 3600000 && window.KW_ROUND_MINUTES ? T(' · done in {t}', { t: window.KW_ROUND_MINUTES(Date.now() - at) }) : '') + T(' · they stay in your game');
          // the last beginner step and the warm-ups: the map is offered too (the rest of the world to explore)
          const end = (STARTER.length && info.id === STARTER[STARTER.length - 1].id) || /^starterA[12]$/.test(info.id);
          window.KW_NOTE({ kind: 'group', label: T('Well done'), title: T('{t} done!', { t: T(info.title) }), sub: sub, ids: ids, chime: true,   // kind: its friends are not named again at the round's end (rounds.js)
            again: T('Practice again'), onAgain: function () { groupAgain(info.id); },   // the same words once more (left), Play on (right, Enter)
            quiet: end && window.KW_MAP_OPEN ? T('Explore the map') : '', onQuiet: function () { openMap(); return true; } });   // the map opens over the card; Play on goes on after
          save();
          return noteCard();
        }
      }
      save();
      return false;
    }
    // A part of a verb starts with light steps (which tense? who says it?); typing comes after.
    if (info.kind === 'verb') {
      const st = vsortOf(info.id), step = vsteps(vsplit(info.id).p).filter(function (k) { return !vstepDone(st, k) && !sortSkipped[info.id + '|' + k]; })[0];
      if (step) {
        slideCard();
        setCard('');
        $('feedback').hidden = true;
        showSort(info.id, step);
        return true;
      }
    }
    if (info.kind === 'verb') {   // the warm-ups are done: its forms are written in between the regular cards from now on
      (data.vmix || (data.vmix = {}))[info.id] = true;
      data.group = null;
      (data.vcoach || (data.vcoach = {}))[info.id] = open.length;   // said on its first form
      save();
      return false;
    }
    // A group opens with its words matched to their meanings. 7 words or more: in two waves, the easier half first (at most 5);
    // its cards only use those words until the group is ~30% done, then the second board, then all the words mixed.
    if (info.kind === 'words') {
      const g = data.group;
      if (!g.matched && g.wave === undefined) {
        const n = info.words.length, k = Math.min(5, Math.ceil(n / 2));
        g.wave = n >= 7 ? 1 : 0;
        if (g.wave) g.w1 = info.words.map(function (id, i) { return { id: id, d: E.difficulty(byId[id]) * 100 + i }; }).sort(function (a, b) { return a.d - b.d; }).slice(0, k).map(function (x) { return x.id; });
      }
      if (g.wave === 1 && g.matched && waveTwo(info, t)) { g.wave = 2; g.matched = false; g.pic = 0; g.pn = 0; save(); }
      if (!g.matched) { showMatch(info, g.wave ? waveWords(info) : null, g.wave ? ' · match ' + g.wave + '/2' : ''); return true; }
    }
    if (data.group.wave === 1) {   // the first wave: only its words, no sentence yet (they use the others)
      const w1 = waveWords(info), o1 = open.filter(function (c) { return c.ss === undefined && w1.indexOf(c.id) >= 0; });
      if (o1.length) open = o1;
    }
    if (info.kind === 'words') {   // a sentence waits for its words (only sentences left: they come anyway)
      const o2 = open.filter(function (c) { return ssWordsOk(info.id, c); });
      if (o2.length) open = o2;
      if (data.group.picFor) { (data.group.sing || (data.group.sing = {}))[data.group.picFor] = 2; data.group.picFor = null; }   // its own picture played through
    }
    // one picture card per board, two cards after the matching, if a picture shows two of the board's words (in place of a regular card)
    if (info.kind === 'words' && !data.group.pic && (data.group.pn = (data.group.pn || 0) + 1) > 2) {
      data.group.pic = 1;
      const mine = {};
      waveWords(info).forEach(function (id) { mine[id] = true; });
      // after the first board (4 or 5 words) one of them in the picture is enough; the other right chips are words met before
      const set = voiceOn() ? null : data.group.wave === 1 ? picChoose(mine, 1, waveLater(info)) : picChoose(mine, 2);
      save();
      if (set) { showPic(set); return true; }
    }
    const last = data.group.last, same = function (c) { return (info.kind === 'verb' ? c.i : c.id) === last; };
    if (open.some(function (c) { return !same(c); })) open = open.filter(function (c) { return !same(c); });
    // now and then (one card in five) the other way round: English → German of a word already done German → English. It does not count.
    const side = info.cards.filter(function (c) { return c.side && c.v < t && !same(c) && info.cards.some(function (d) { return d.id === c.id && !d.side && d.v >= t; }); });
    if (side.length && Math.random() < 0.2) open = side;
    if (inStarter()) {   // a beginner meets each word from English first: with the letters lit, it can be worked out
      const seen = data.group.seen || (data.group.seen = {}), first = open.filter(function (c) { return c.dir === 'e2d' || seen[c.id]; });
      if (first.length) open = first;
      data.group.n = data.group.n || 0;
      // a sentence is heard only once its tiles are done, and not right after them: two other cards come between
      const ready = open.filter(function (c) { return ssReady(info.id, c) === 1; });
      const done1 = open.filter(function (c) { return ssReady(info.id, c) > 0; });
      open = ready.length ? ready : done1.length ? done1 : open;   // nothing else left: the gap gives way
    }
    const ws = open.map(function (c) { return Math.pow(1 - c.v / t, 2) + 0.1; });
    let r = Math.random() * ws.reduce(function (x, y) { return x + y; }, 0), c = open[open.length - 1];
    for (let k = 0; k < open.length; k++) { r -= ws[k]; if (r < 0) { c = open[k]; break; } }
    // a word met for the first time in the round, with a picture of its own: its first card is that picture, with four words to choose from
    if (info.kind === 'words' && c.ss === undefined && byId[c.id]) {
      const sg = data.group.sing || (data.group.sing = {});
      if (!sg[c.id]) {
        sg[c.id] = 1;
        const one = voiceOn() ? null : singleFor(c.id, data.group.wave === 1 ? waveWords(info) : info.words);
        if (one) { data.group.last = c.id; data.group.picFor = c.id; save(); showPic(one); return true; }
      }
    }
    data.group.last = info.kind === 'verb' ? c.i : c.id;
    if (data.group.seen) data.group.seen[c.id] = true;
    if (inStarter()) data.group.n = (data.group.n || 0) + 1;
    save();
    if (c.ss !== undefined) { slideCard(); setCard(''); $('feedback').hidden = true; $('prompt').onclick = null; if (c.part === 'tile') showTiles(info.id, c.ss); else if (c.part === 'listen') showListen(info.id, c.ss); else if (c.part === 'reply') showReply(info.id, +c.ss.slice(1)); else showTiles(info.id, c.ss); return true; }
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    if (info.kind === 'verb') showGrammar(verbItem(vsplit(info.id).v, c.i));
    else showQuestion(byId[c.id], c.dir, false);
    return true;
  }

  function showGrammar(it, practice) {
    const s = data.gram;
    if (!(current && current.gram === it)) hintOpen(false);
    mode = 'question';
    current = { gram: it, sent: { de: it.de, en: it.en, ids: it.ids, kind: 'gram' }, dir: 'e2d', word: null, practice: !!practice };
    setCard('is-sent');
    flag('de');
    $('label').textContent = it.verb ? 'Tenses · ' + it.base + (practice ? ' · practice' : '') + ' · ' + it.kind :
      'Grammar · ' + (practice ? 'practice' : (s.total - s.queue.length + 1) + '/' + s.total) + ' · ' + it.kind;
    $('prompt').textContent = it.show ? gapText({ de: it.show, gaps: it.gaps }) : gapText(it);
    const whoEn = it.verb ? VSLOTS[it.verb.i][3] || PRON_EN[VSLOTS[it.verb.i][0]] || '' : '';
    const gapped = $('prompt').textContent, who = VSLOTS[it.verb ? it.verb.i : 0][1];
    if (whoEn && gapped.indexOf(who) === 0 && who.indexOf('(') < 0) {   // ("sie (they)" says it already)   // the person in English, small, right under it (ruby: no room taken on the line): er / sie / es over "he / she / it"
      $('prompt').textContent = '';
      const r = el('ruby', 'vwho', who), g = el('rt', '', T(whoEn));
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
    const what = '(' + it.base + ') · ' + GRAM_ASK[it.kind];
    if (it.verb && !voiceOn()) {   // a tense form: what to type, plainly; its first form also says how the part is done
      const who = VSLOTS[it.verb.i][1];
      setSub(T('Type the {t} form for {p}', { t: T(GRAM_ASK[it.kind]), p: who }) + (practice ? T(' · from memory') : ''));
      $('sub').className = 'sub';
      if (it.part && data.vcoach && data.vcoach[it.part] && !practice) {
        $('sub').appendChild(el('span', 'vcoach', T('{n} forms · get each one right once and the {t} of {v} is done.', { n: data.vcoach[it.part], t: T(GRAM_ASK[it.kind]), v: it.base })));
        delete data.vcoach[it.part];
      }
      nudge(true);
      showAnswerBox(true, '');
      return;
    }
    if (voiceOn()) { voiceGrammar(what); return; }
    setSub(what + ' · type the missing ' + (it.gaps.length > 1 ? 'words' : 'word') + (practice ? ' from memory' : ''));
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
    showAnswerBox(true, 'Type the missing ' + (current.gram.gaps.length > 1 ? 'words' : 'word') + ' to practice, or press Enter');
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
    const tok = ONE ? looseTokens : function (x) { return plainTokens(x, true); };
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
      $('answer').select();
      shake($('answer'));
      return;
    }
    const practice = !!current.practice, secondTry = !!current.second && right;
    let over = false, verbNote = '', roundDone = false, partDone = '';
    if (!practice && it.verb) {   // a form of a verb group: its own confidence moves
      const list = verbConf(it.verb.id), p = data.params, was = list[it.verb.i];
      const vm = data.vmiss || (data.vmiss = {}), missed = vm[it.verb.id] || (vm[it.verb.id] = {});
      if (!right || secondTry || current.hint) missed[it.verb.i] = 1;   // (kept: which forms were missed)
      // right once, also after misses, on the second try or with the hint (like a word group's card, E.groupHit): this form is done
      list[it.verb.i] = right ? Math.max(was, groupTarget('verb'), was + p.gain * (secondTry ? p.almostFactor : 1) * (1 - was)) : was * p.wrongFactor;
      verbNote = 'This form ' + pct(was) + ' → ' + pct(list[it.verb.i]);
      const round = activeGroup();
      roundDone = !!round && !groupOpenCards(round).length;
      if (it.part && data.vmix && data.vmix[it.part]) {   // a form practiced in between: its part may be done now
        const info = groupInfo('verb', it.part);
        if (info && !groupOpenCards(info).length) {
          delete data.vmix[it.part];
          data.groupDone[info.key] = true;
          partDoneAt(it.part);
          const vp = vsplit(it.part);
          partDone = VNAMES[VTENSES[vp.p]] + ' of ' + vp.v + ' done ✓';
        }
      }
      save();
    } else if (!practice) {   // only the first round with a card is recorded
      s.queue.shift();
      s.recent = s.recent.filter(function (k) { return k !== seenKey; });
      s.recent.push(seenKey);
      if (s.recent.length > 800) s.recent = s.recent.slice(-800);
      if (right) { s.right++; E.refresh(data.state, it.ids); }
      // right at the first try clears the form; anything else brings it back next round
      if (right && !secondTry) delete s.miss[key]; else s.miss[key] = 1;
      over = !s.queue.length;
      if (over) s.summary = 'Grammar done · ' + s.right + ' of ' + s.total + ' right.';
      save();
    }

    mode = 'feedback';
    setCard('is-' + (right ? 'correct' : 'wrong') + ' was-sent');
    hintOpen(false);   // the answer takes the room of the rule board
    $('prompt').classList.add('sentence');
    $('prompt').textContent = it.show ? gapText({ de: it.show, gaps: it.gaps }) : gapText(it);   // the answer is on its line below, once
    const vEn = it.verb ? vEnglish(it.verb.id, it.verb.i) : '';
    if (it.verb) {   // a tense form: the answer in its place ("wir braten", in green; a wrong one struck through before it), its English under it
      $('prompt').textContent = VSLOTS[it.verb.i][1] + ' ';
      if (!right && !empty) $('prompt').appendChild(el('span', 'vform was', said.trim()));
      $('prompt').appendChild(el('span', 'vform', it.gaps.join(' ')));
    }
    setSub(vEn || it.en);
    $('sub').className = 'sub gold';
    if (right) chime(); else buzz();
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
    $('correctRow').textContent = it.gaps.join(it.verb ? ' ' : ' … ');
    $('correctRow').classList.remove('plain');
    $('correctRow').classList.add('one');
    if (!right && !empty) $('correctRow').insertBefore(el('span', 'was', said), $('correctRow').firstChild);
    if (it.verb) $('correctRow').textContent = '';   // a tense form: the answer stands in the sentence above
    const notes = $('notes');
    notes.textContent = '';
    notes.appendChild(el('div', '', '(' + it.base + ') · ' + GRAM_ASK[it.kind]));
    if (it.verb && !practice) debugLog(it.show + ' · ' + it.kind + ' · ' + verdictFull, [verbNote, 'Tenses of ' + it.base + ': ' + pct((activeGroup() || { progress: 0 }).progress) + ' of this part done']);
    else notes.appendChild(el('div', '', practice ? 'Practice round · nothing changes' :
      right && !secondTry ? 'Practice only · the words in it are refreshed, so they fade more slowly' : 'Practice only · this form comes back in the next grammar round'));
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
        else if (it.verb) next();   // a form of a verb: it comes back more often later, not now
        else if (!practice) { practiceTries = 0; grammarRecall(); }
        else if (++practiceTries < 3) grammarRecall();
        else next();
      });
    } else {
      if (data.muted && !voiceOn()) { /* quiet */ } else formSay(it);
      if (!right && it.verb) grammarCopy();   // only a tense of a verb group is practiced; a sentence just goes on with Enter
      else if (!right) { /* the answer stays until Enter */ }
      else if (roundDone) celebrate();
      else autoNext(data.params.autoNext * (it.verb ? 1000 : 2000));   // time to read the whole sentence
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

  function adventureTick() {
    const a = data.adv, p = data.params;
    a.since++;
    if (a.pending || a.queue.length || a.retry || !(p.adventureChance > 0)) return;
    if (Math.random() < p.adventureChance || (p.adventureCap > 0 && a.since >= p.adventureCap)) a.pending = true;
  }
  // The adventure card that is due now, if any.
  function adventureCard() {
    const a = data.adv, inPlay = {};
    if (a.retry) {
      const again = byId[a.retry.id];
      if (again) return { word: again, tries: a.retry.tries };
      a.retry = null;
    }
    if (!a.queue.length && a.pending && !newHold()) {   // after a wave of new words, practice first
      a.pending = false;
      a.since = 0;
      a.queue = E.adventureWords(data.state, WORDS, modeOnly(), Math.max(1, (COARSE || document.body.classList.contains('phone')) ? Math.min(3, Math.round(data.params.adventureWords)) : Math.round(data.params.adventureWords)));   // a phone: a short one
      a.total = a.queue.length;
      a.won = 0;
      a.right = 0;   // guessed right at first sight
    }
    data.state.introduced.forEach(function (id) { inPlay[id] = true; });
    while (a.queue.length && (!byId[a.queue[0]] || inPlay[a.queue[0]])) a.queue.shift();
    return a.queue.length ? { word: byId[a.queue[0]], tries: 0 } : null;
  }
  function adventureLabel(tries) {
    const a = data.adv, at = Math.min(a.total, a.total - a.queue.length + (tries ? 0 : 1));
    return T('Adventure · ') + at + '/' + a.total + (tries ? T(' · practice ') + tries + '/2' : '');
  }
  function showAdventure(word, tries) {
    if (!tries) cardSeen();
    mode = 'question';
    current = { word: word, dir: 'd2e', adv: true, tries: tries || 0 };
    setCard('is-adv');
    flag('de');
    $('label').textContent = adventureLabel(tries);
    $('prompt').textContent = E.display(word);
    $('prompt').title = '';
    const first = !tries && data.adv.queue.length === data.adv.total;
    setSub(tries ? 'Once more from memory: type the English meaning' : 'A word from outside your list. Guess the English meaning: right, and it joins your words');
    showAnswerBox(false, tries ? '' : 'Type your guess');
    if (tries) {   // on its practice card the word can be taken into the game without another guess
      const add = el('button', 'flag adv-take', T(COARSE ? 'Add to my words' : 'Add to my words · F9'));
      add.type = 'button';
      add.id = 'advTake';
      add.tabIndex = -1;
      add.addEventListener('click', takeAdventureWord);
      $('sub').appendChild(add);
    }
    goLabel('check');
    $('keyTab').hidden = false;
    if (voiceOn()) voiceAdventure(first); else say(word);
  }
  function submitAdventure(heard) {
    const a = data.adv, word = current.word, tries = current.tries, voice = voiceOn();
    const r = heard || E.grade(word, 'd2e', $('answer').value, WORDS);
    if (r.grade === 'almost') r.grade = 'correct';   // an English spelling slip
    if (r.grade !== 'correct') r.grade = 'wrong';
    const right = r.grade === 'correct';
    const label = adventureLabel(tries);
    a.retry = null;
    if (!tries) {
      a.queue.shift();
      E.skillMove(data.state, data.params, right, E.difficulty(word));   // an adventure word is a first meeting too
      E.relevel(data.state, WORDS, data.params, null, modeOnly());
      data.state.advN = (data.state.advN || 0) + 1;   // counts as a card for when group cards may come
      if (right && E.adopt(data.state, word.id, data.params.knownConfidence, !!word.fn)) { E.knownAtSight(data.state, word.id, data.params); a.won++; a.right = (a.right || 0) + 1; countNew(); }
    }
    if (!right && !r.empty && tries < 2) a.retry = { id: word.id, tries: tries + 1 };   // "I don't know": nothing to practice, the adventure goes on
    const over = !a.retry && !a.queue.length;
    if (over) a.summary = T(a.won === 1 ? 'Adventure over · {a} of {b} word joined.' : 'Adventure over · {a} of {b} words joined.', { a: a.won, b: a.total }) + advChain();
    save();

    mode = 'feedback';
    setCard('is-' + r.grade + ' was-adv');
    $('label').textContent = label;
    showIcon(word);
    if (right) chime(); else buzz();   // its meaning was typed in English: the word is not said again (it was when the card came)
    $('answerArea').hidden = true;
    $('feedback').hidden = false;
    setVerdict(right ? 'Correct' : (r.empty ? 'Here it is' : 'Not quite'));
    $('typedKey').textContent = T(voice ? 'You said' : 'You typed');
    const showMarks = !r.empty && (right || r.cost <= Math.ceil(Array.from(r.target).length / 2));
    typedRow(r, showMarks);
    const identical = right && r.ops.every(function (op) { return op.kind === 'ok'; });
    $('typedKey').hidden = identical || r.empty;
    $('typedRow').hidden = identical || r.empty;
    correctRow(r, word, false, showMarks);
    oneLine(r, showMarks);
    const notes = $('notes');
    notes.textContent = '';
    const pair = el('div');
    pair.appendChild(wordWithSound(word, ''));
    pair.appendChild(document.createTextNode(' — '));
    pair.appendChild(el('span', 'gold', meanings(word)));
    notes.appendChild(el('div', '', !tries && right ? T('Added to your words in play.') :
      T(a.retry ? 'Not added. It comes once more for practice.' : 'Not added to your words. It may come back another time.'))).id = 'advNote';
    if (over) notes.appendChild(el('div', '', a.summary)).id = 'advSum';
    if (!E.card(data.state, word.id, 'd2e')) {
      // A word that did not join (a wrong guess, or right only in the practice after one) can still be taken into the game, as a brand-new word.
      const add = el('button', 'flag', T(right ? 'Add to my words' : 'Add to my words anyway') + (COARSE ? '' : ' · A'));
      add.type = 'button';
      add.id = 'advAdd';
      add.addEventListener('click', addAdventureWord);
      notes.appendChild(add);
    }
    $('prompt').textContent = E.display(word);
    setSub('');
    goLabel('next');
    $('keyTab').hidden = false;
    renderStats();
    renderOffer();   // the word's group or tenses, as after any word
    if (!right && !r.empty) shake($('card'));
    if (voice) {
      const cur = current;
      heardLine('');
      vs.skip = true;
      setPhase('busy');
      lastVoiceDir = '';
      chain([function () { return wait(600); }, function () { return sayDe(word); }, function () { return wait(200); }, function () { return sayEn(word); },
        function () { return wait(600); }]).then(function (ok) { if (ok && current === cur) next(); });
    } else {
      autoNext(data.params.autoNext * 1000);
    }
  }
  // The button (or the A key) under a wrong adventure guess: the word joins
  // the game anyway, at the confidence of a new word, and its practice ends.
  // More than half of an adventure guessed right at first sight: this player
  // knows more than the words in play, so another adventure follows at once.
  function advChain() {
    const a = data.adv;
    if (!((a.right || 0) > a.total / 2) || a.pending || newHold()) return '';   // practice of the new words comes first
    a.pending = true;
    return T(' You knew {n} of them: another adventure follows.', { n: a.right });
  }
  function addAdventureWord() {
    const a = data.adv, btn = $('advAdd');
    if (mode !== 'feedback' || !current || !current.adv || !btn || btn.disabled) return;
    const word = current.word;
    if (!E.adopt(data.state, word.id, data.params.initialConfidence, !!word.fn)) return;
    a.won++;
    a.retry = null;
    btn.disabled = true;
    btn.textContent = T('Added');
    if (!a.queue.length) {
      a.summary = T(a.won === 1 ? 'Adventure over · {a} of {b} word joined.' : 'Adventure over · {a} of {b} words joined.', { a: a.won, b: a.total }) + advChain();
      const sum = $('advSum') || $('notes').insertBefore(el('div'), btn);
      sum.id = 'advSum';
      sum.textContent = a.summary;
    }
    if ($('advNote')) $('advNote').textContent = T('Added to your words in play.');
    save();
    renderStats();
  }
  // The same on the practice card of an adventure word, before it is answered
  // again (button or F9): the word joins as a new word and the game goes on.
  function takeAdventureWord() {
    const a = data.adv;
    if (mode !== 'question' || !current || !current.adv || !current.tries) return;
    const word = current.word;
    if (!E.adopt(data.state, word.id, data.params.initialConfidence, !!word.fn)) return;
    a.won++;
    a.retry = null;
    notice = (a.queue.length ? '' : T(a.won === 1 ? 'Adventure over · {a} of {b} word joined.' : 'Adventure over · {a} of {b} words joined.', { a: a.won, b: a.total }) + ' ') + T('{w} added to your words', { w: E.display(word) });
    save();
    next();
  }
  function voiceAdventure(first) {
    const cur = current, word = cur.word;
    const model = function () { return sayDe(word); };
    setSub(cur.tries ? 'Once more from memory: say the English meaning' : 'Adventure word. Say the English meaning');
    ask('en', first ? [function () { return phrase('adventure'); }, function () { return wait(150); }, model] : [model], model, function (alts) {
      if (current !== cur) return;
      const r = voiceGrade(word, 'd2e', alts);
      $('answer').value = r.empty ? '' : r.heard;
      submitAdventure(r);
    });
  }

  // After a German answer that was not fully correct: a box opens under the
  // feedback to type the word while seeing it. This step is optional.
  function startCopy() {
    mode = 'copy';
    $('card').classList.add('copying');
    requestAnimationFrame(fitCopy);
    const toGerman = current.dir === 'e2d';
    showAnswerBox(toGerman, current.write ? (current.again ? 'Type it once more in GERMAN · or Enter to go on' : 'Now type it in GERMAN · or Enter to go on') : toGerman ? 'Type the green word to practice, or press Enter' : 'Type the meaning to practice, or press Enter');
    goLabel(!current.write ? 'try the card again' : drill && current.word && drill.id === current.word.id ? (drill.write ? 'write it again' : 'practice the other way') : 'next');
  }

  // In the copy box the answer must be in sight. A long question (a word with
  // many meanings) would push it out of a phone's card: the question gets
  // smaller, then shorter, until the green word fits.
  function fitCopy() {
    const card = $('card'), fb = $('feedback'), row = $('correctRow');
    card.classList.remove('fit1', 'fit2', 'fit3');
    if (mode !== 'copy' || current.gram || (current.write && !current.again) || fb.hidden || row.hidden || !row.textContent) return;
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
  function goWord() { return document.body.classList.contains('phone') ? 'Continue' : 'Enter'; }
  function againSame(input) {
    const v = input.value;
    if (current.tried === v) return true;
    current.tried = v;
    return false;
  }
  function submitIntro() {
    const input = $('answer'), word = current.word;
    if (current.stage === 'guess') {
      const said = (prefix + input.value).trim(), hinted = !!current.hint;
      const g = said === '' || said === prefix.trim() ? null : E.grade(word, 'd2e', said, WORDS).grade;
      if (g && g !== 'correct' && g !== 'almost') nope();   // a wrong guess: a soft no (an empty box is no guess)
      if (!(hinted && (g === 'correct' || g === 'almost'))) E.skillMove(data.state, data.params, g === 'correct' || g === 'almost', E.difficulty(word));   // the next new words follow how this one went (never shown); a hinted right guess says nothing
      setPrefix('');
      current.hinted = hinted;
      revealIntro(g === 'correct' || g === 'almost', g && g !== 'correct' && g !== 'almost' ? said : '');
      E.relevel(data.state, WORDS, data.params, null, modeOnly());   // the next new words at the level just found
      save();
      return;
    }
    if (current.stage === 'meaning') {
      const g = (input.value.trim() === '' || againSame(input)) ? 'skip' : E.grade(word, 'd2e', input.value, WORDS).grade;
      if (g !== 'skip' && g !== 'correct' && g !== 'almost') {
        $('copyMsg').textContent = T('Not the meaning yet. It is written above in gold. Or press {k} again to skip.', { k: T(goWord()) });
        nope(); input.select();
        return;
      }
      current.stage = 'reveal';
      showAnswerBox(true, 'Now type it in GERMAN · or Enter to skip');
      return;
    }
    if (input.value.trim() !== '' && !exactCopy(word, input.value) && !againSame(input)) {
      $('copyMsg').textContent = tx(T('Not identical yet. Compare it with the word above: article, capitals and umlauts, or press {k} again to skip.', { k: T(goWord()) }));
      nope(); input.select();
      return;
    }
    if (!data.state.shown[word.id]) E.markShown(data.state, word.id, data.params);
    next();
  }

  // Enter in the copy box: empty skips the step, anything typed must match
  // the word exactly (umlauts included, capitals aside) to pass.
  function submitCopy() {
    const input = $('answer'), word = current.word;
    if (current.gram) {
      if ((input.value.trim() === '' || againSame(input)) || gradeGrammar(current.gram, input.value, false)) { if (current.gram.verb) next(); else grammarRecall(); return; }   // a form of a verb: copied once, then on (it comes back more often later)
      $('copyMsg').textContent = T('Not identical yet. Compare it with the sentence above, or press {k} again to skip.', { k: T(goWord()) });
      nope(); input.select();
      return;
    }
    if (current.write) {   // the German word after a right meaning: nothing follows it
      if ((input.value.trim() === '' || againSame(input)) || exactCopy(word, input.value)) { if (drill && drill.id === word.id) startRecall(); else next(); return; }   // a practice in turns goes on
      $('copyMsg').textContent = tx(T('Not identical yet. Compare it with the German word above, or press {k} again to go on.', { k: T(goWord()) }));
      nope(); input.select();
      return;
    }
    if ((input.value.trim() === '' || againSame(input))) { startRecall(); return; }
    if (current.dir !== 'e2d') {   // a meaning: any accepted one will do
      const g = E.grade(word, 'd2e', input.value, WORDS).grade;
      if (g === 'correct' || g === 'almost') { startRecall(); return; }
      $('copyMsg').textContent = T('Not the meaning yet. Compare it with the green one, or press {k} again to skip.', { k: T(goWord()) });
      nope(); input.select();
      return;
    }
    if (exactCopy(word, input.value)) { startRecall(); return; }
    $('copyMsg').textContent = tx(T('Not identical yet. Compare it with the green word: article, capitals and umlauts, or press {k} again to skip.', { k: T(goWord()) }));
    nope(); input.select();
  }

  // The same card again as a fresh question, answer hidden. It repeats until
  // it is answered correctly once.
  let drill = null;   // practice of a missed word both ways in turn: { id, dir of the next card, right answers in a row }
  let recallMiss = { key: '', n: 0 };
  function startRecall() {
    const word = current.word, toGerman = (drill && drill.id === word.id ? drill.dir : current.dir) === 'e2d';
    if (recallMiss.n >= 2 && recallMiss.key.indexOf(word.id + '|') === 0) {   // missed twice: on to other words, it comes back later
      recallMiss = { key: '', n: 0 };
      if (drill && drill.id === word.id) drill = null;
      next();
      return;
    }
    slideCard();
    setCard('');
    $('feedback').hidden = true;
    showQuestion(word, toGerman ? 'e2d' : 'd2e', false, true);
    $('label').firstChild.textContent = (activeGroup() ? T('Group · ') : '') + tx(toGerman ? 'English → German' : 'German → English') + T(' · practice') + (drill && drill.id === word.id ? (drill.write ? T(' · write it {a} of 3', { a: drill.n + 1 }) : '') : '');
    renderOffer();   // the invite belonged to the answer before
    if (!voiceOn()) { setSub(''); $('answer').placeholder = tx(toGerman ? 'From memory, in German' : 'From memory, in English'); }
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
  function playUrl(url, text, id) {
    const log = sndLog('clip', text, url, id);
    return new Promise(function (resolve) {
      if (playFin) playFin('stop');
      let done = false;
      function fin(v) {
        if (done) return;
        done = true;
        clearTimeout(t);
        if (log) log.result = v;
        if (playFin === fin) { playFin = null; player.onended = player.onerror = null; }
        resolve(v);
      }
      playFin = fin;
      const t = setTimeout(function () { fin(true); }, 9000);
      if (synth && (synth.speaking || synth.pending)) synth.cancel();
      if (playing) playing.pause();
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
      };
      start();
    });
  }
  // The browser's own voice, for a word without a recording.
  function speakAsync(text, lang) {
    return new Promise(function (resolve) {
      if (!synth) { resolve(false); return; }
      sndLog('speech', text, '', lang);
      const u = new SpeechSynthesisUtterance(text);
      if (lang === 'de') {
        const v = currentVoice();
        if (!v) { resolve(false); return; }
        u.voice = v; u.lang = v.lang; u.rate = 0.9;
      } else u.lang = MLV;
      let done = false;
      const fin = function () { if (!done) { done = true; resolve(true); } };
      setTimeout(fin, 7000);
      u.onend = u.onerror = fin;
      synth.cancel();
      afterFx(function () { synth.speak(u); });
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
      if (Ctx) { audio = audio || new Ctx(); if (audio.state === 'suspended') audio.resume(); }
    } catch (e) { /* no sound available */ }
    if (COARSE || voiceOn()) {
      try { player.src = SILENCE; const p = player.play(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignore */ }
    }
  }
  let woke = false;
  document.addEventListener('touchend', function () {
    if (woke || !COARSE || playFin || !player.paused) return;
    woke = true;
    try { player.src = SILENCE; const p = player.play(); if (p && p.catch) p.catch(function () { woke = false; }); } catch (e) { woke = false; }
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
      if (!missed) { next(); return; }
      if (!cur.practice && !toGerman) { practiceTries = 0; startRecall(); }
      else if (!cur.practice) { practiceTries = 0; voiceRepeat(word, startRecall); }
      else if (++practiceTries < 3) startRecall();
      else next();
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
        voiceRepeat(word, function () { if (!data.state.shown[word.id]) E.markShown(data.state, word.id, data.params); next(); });
        $('sub').className = 'sub gold';
        $('sub').textContent = meanings(word);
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
    // a word card, typed or spoken: left as it is, nothing counted
    if (mode === 'feedback' || mode === 'copy' || mode === 'question' || mode === 'article' || mode === 'pic' || mode === 'bonus') { next(); return true; }
    if (mode === 'intro') { $('answer').value = ''; submitIntro(); return true; }
    if (mode === 'tiles' && current && current.lt) { lettersSkip(); return true; }   // a letter tiles card: its word shown first, as an empty answer does
    if (mode === 'sorted' && current && current.lt) { next(); return true; }
    if (current && current.sus) { next(); return true; }   // [suspect] a lineup case left (no words booked), or done
    return false;
  }
  function enterAction() {
    if (mode === 'history') historyClose();
    else if (mode === 'preview') startRound();
    else if ((mode === 'question' || mode === 'intro') && performance.now() - cardAt < 500) return;   // an Enter meant for the card before
    else if (mode === 'question' && current && current.ss) submitSS();
    else if (mode === 'question') submit();
    else if (mode === 'tiles' && current && current.lt) lettersSkip();   // a letter tiles card: skipped, its word shown
    else if (mode === 'tiles') next();   // the sentence's tiles are skipped
    else if (mode === 'pic') next();   // a picture card is skipped, or done

    else if (mode === 'copy') submitCopy();
    else if (mode === 'intro') submitIntro();
    else if (mode === 'note') { if (performance.now() - noteAt >= 500) noteGo(); }   // a note card: its main button
    else if (mode === 'bonus') { if (performance.now() - bonusAt >= 500) bonusGo(); }   // Enter: yes, the bonus round (Esc skips it)
    else if (mode === 'group') { if (performance.now() - groupCardAt >= 500) groupCardGo(); }   // Enter: yes, practice it (Esc skips)
    else if (mode === 'sort' && current && current.qa && current.qa.pick) qaPickHint();   // a question's template: the next gap is filled for you (a slip)
    else if (mode === 'sort' && current && current.sort && current.sort.order) orderHint();   // an ordering card: the next word is put in (a slip)
    else if ((mode === 'sort' || mode === 'sorted') && current && current.sort && current.sort.match) { if (data.group) data.group.matched = true; next(); }   // the matching, done or skipped
    else if (mode === 'sorted' && current && current.sort && current.sort.saying) {   // the board's last form still being said: on once it is
      const cur = current;
      if (cur.sort.waitGo) return;
      cur.sort.waitGo = true;
      Promise.race([cur.sort.said, wait(2500)]).then(function () { if (current === cur && mode === 'sorted') next(); });
    }
    else if (mode === 'sort' || mode === 'sorted') { if (mode === 'sort' && current && current.sort) mixHold[current.sort.id] = (data.state.cardsN || 0) + 15; next(); }   // a sort skipped: that verb's tenses rest for 15 cards (its warm-up comes back then, not the typing); or done
    else if (mode === 'feedback') { if (drill && current && current.word && drill.id === current.word.id && !current.adv) startRecall(); else next(); }
  }
  // The label of the Enter key, which a phone shows as a button.
  // The phone's wide button: Skip where a German word to copy (or a group card) can be left out, Continue everywhere else
  function goName() {
    const copying = (mode === 'copy' || (mode === 'intro' && current && current.stage === 'reveal')) && $('answer').lang === FLC && !$('answerArea').hidden;
    if (copying || mode === 'group' || mode === 'bonus' || mode === 'sort' || mode === 'tiles' || (mode === 'pic' && current && current.pic && !current.pic.done)) return 'Skip';   // (shown through T)
    return guessing() ? 'Guess' : 'Continue';
  }
  // A card waiting for a guess: Guess on the left, I don't know on the right
  function guessing() { return (mode === 'question' || (mode === 'intro' && current && current.stage === 'guess')) && !$('answerArea').hidden; }
  // The right button: a hint first, where the card has one; once a hint was given, I don't know
  function hintReady() { return guessing() && !!current && !$('keyHint').hidden && !current.askedHint && !voiceOn(); }
  function goSync() {
    if (!$('gkGo')) return;
    $('gkGo').textContent = T(goName());
    const b = $('gkIdk'), name = T(hintReady() ? '💡 Hint' : "I don't know");
    b.hidden = !guessing();
    $('gkGo').hidden = mode === 'sort' || mode === 'pic' || mode === 'note';   // no Skip while sorting or on a picture: they end by themselves (a note card has its own buttons)
    $('gkGo').classList.toggle('empty', guessing() && !$('answer').value.trim());   // nothing typed: nothing to guess with
    if (b.textContent !== name) b.textContent = name;
    if (!hintReady()) b.classList.remove('hint-glow');
    // The hint sleeps for the first 5 seconds of a card (faded, not pressable), then wakes with a soft breath
    if (current !== hintClock.cur) hintClock = { cur: current, at: Date.now() };
    const asleep = hintReady() && Date.now() - hintClock.at < 5000;
    if (b.classList.contains('asleep') && !asleep && hintReady()) { b.classList.remove('wake'); void b.offsetWidth; b.classList.add('wake'); }
    b.classList.toggle('asleep', asleep);
    if (!hintReady()) b.classList.remove('wake');
  }
  let hintClock = { cur: null, at: 0 };
  setInterval(goSync, 300);   // the hint can come and go with the card
  function goLabel(text) {
    goEn = text;
    text = T(text);
    $('keyEnter').lastChild.textContent = ' ' + text;
    $('touchGo').textContent = text.charAt(0).toUpperCase() + text.slice(1);
    goSync();
  }
  // The answer is shown and only the key is waited for: after five seconds it breathes.
  (function () {
    let since = 0, was = null;
    setInterval(function () {
      const b = $('gkGo');
      if (!b) return;
      const waiting = mode === 'feedback' && !anyDialogOpen();
      if (!waiting || current !== was || !since) { since = waiting ? Date.now() : 0; was = current; b.classList.remove('kb-breathe'); return; }
      if (Date.now() - since >= 5000) b.classList.add('kb-breathe');
    }, 400);
  })();
  $('touchGo').addEventListener('click', function () {
    if (anyDialogOpen() || voiceOn()) return;
    if (mode === 'bonus' || mode === 'group') { next(); return; }   // under a bonus or group card this button reads Skip: it skips (Go! is on the card)
    enterAction();
  });
  // The wide Continue button under the box (phone): it acts the moment it is touched, like a key, and keeps the caret in the box.
  $('gkGo').addEventListener('pointerdown', function (e) {
    e.preventDefault(); e.stopPropagation();
    const b = $('gkGo');
    b.classList.add('down');
    setTimeout(function () { b.classList.remove('down'); }, 140);
    if (!anyDialogOpen()) kbKey('go');
  });
  ['touchstart', 'touchend', 'click'].forEach(function (t) { $('gkGo').addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
  // I don't know: whatever was typed goes, and the answer is shown (as Enter on an empty box)
  $('gkIdk').addEventListener('pointerdown', function (e) {
    e.preventDefault(); e.stopPropagation();
    const b = $('gkIdk');
    b.classList.add('down');
    setTimeout(function () { b.classList.remove('down'); }, 140);
    if (anyDialogOpen() || !guessing()) return;
    if (hintReady()) { if (!b.classList.contains('asleep')) hintKey(); return; }
    $('answer').value = '';
    paintMarks();
    kbKey('go');
  });
  ['touchstart', 'touchend', 'click'].forEach(function (t) { $('gkIdk').addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });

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
  ['pointerdown', 'touchstart', 'mousedown'].forEach(function (t) { document.getElementById('answer').addEventListener(t, function () { kbText = null; }, { passive: true }); });   // a tap in the box moves the caret: the phone's word counts again
  function kbBox() { return typing() && !$('answerArea').hidden && !anyDialogOpen() && !voiceOn() ? $('answer') : null; }
  function kbCaps(on) { kbShift = !!on; $('gkb').classList.toggle('caps', kbShift); const k = $('gkShift'); if (k) k.classList.toggle('on', kbShift); }
  function kbInsert(text) {
    const box = kbBox();
    if (!box) return false;
    const known = kbText !== null && box.value === kbText && box.selectionStart === box.selectionEnd;   // nothing selected: the keyboard's own count of the caret
    const s = known ? caretOf(box) : box.selectionStart === null ? box.value.length : box.selectionStart, e = known ? s : box.selectionEnd === null ? s : box.selectionEnd;
    box.value = box.value.slice(0, s) + text + box.value.slice(e);
    box.setSelectionRange(s + text.length, s + text.length);
    kbNote(box);
    box.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  }
  function kbBack() {
    const box = kbBox();
    if (!box) return;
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
    if (k === 'go') { if (!voiceOn()) { if (mode === 'bonus' || mode === 'group') next(); else enterAction(); } kbCaps(false); return; }   // under a bonus or group card the wide button reads Skip: it skips (Go! is on the card)
    if (k === 'hint') { if (mode === 'preview') foldPreview(); else if (mode === 'history') historyForward(); else hintKey(); return; }
    if (k === 'back') { historyBack(); return; }
    if (k === 'hear') { $('touchHear').click(); return; }
    if (k === 'shift') { kbCaps(!kbShift); return; }
    if (k === 'del') { backspaced(); kbBack(); return; }
    if (ARTKEYS.indexOf(k) >= 0) {
      // the article starts the answer, and the noun after it starts with a capital
      const box = kbBox();
      if (!box || !current || !(mode === 'intro' || mode === 'copy' || current.dir === 'e2d')) return;
      if (prefix) return;   // the hint already holds the article
      box.value = box.value.replace(ART_LEAD, '');
      box.setSelectionRange(0, 0);
      kbInsert(k + ' ');
      box.setSelectionRange(box.value.length, box.value.length);
      kbText = box.value; kbCaret = box.value.length;   // the caret stands after the whole answer at once (not after the article for a moment)
      if (FL === 'de') kbCaps(true);
      paintMarks();
      return;
    }
    if (k === ' ') {
      // a space where one already stands (or at the very start) does nothing, and the capital that waits stays
      const b = kbBox(), s = b ? (b.selectionStart === null ? b.value.length : b.selectionStart) : 0;
      if (b && b.selectionEnd === s && (s === 0 ? !prefix || / $/.test(prefix) : b.value.charAt(s - 1) === ' ')) return;   // after a hint ("to look") a first space is fine
    }
    // Only the answer's letters lit: a right letter is typed and its key breathes green; a wrong one is not typed, it breathes red
    const right = kbJudge(k);
    if (right === false) { kbBreath(k, false); nope(); return; }   // a wrong letter: the red breath and the same soft "nope" as a red shake in the games
    if (right) kbBreath(k, true);
    const up = kbShift;   // typing the last letter of der/die/das turns the capital on: that one stays
    if (kbInsert(up ? k.toUpperCase() : k) && up) kbCaps(false);
  }
  // While only the answer's letters are lit: is this letter the next one of the answer (judged as the coloured letters judge it)?
  // null where it cannot be told (another key, the caret not at the end, no answer known): the key just types.
  function kbJudge(k) {
    if (!kbFade.on || k.length !== 1 || !/\p{L}/u.test(k)) return null;
    const box = kbBox();
    if (!box || !answerTargets(true).length) return null;
    const known = kbText !== null && box.value === kbText;
    const s = caretOf(box), e = known ? s : box.selectionEnd === null ? s : box.selectionEnd;
    if (e !== box.value.length) return null;
    const had = Array.from(lo(prefix + box.value.slice(0, s))), c = lo(k), n = had.length, PAIR = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' };
    const pairs = germanTyping();
    return answerTargets(true).some(function (t) {
      const low = Array.from(lo(t)), same = function (m) { for (let i = 0; i < m; i++) if (had[i] !== low[i]) return false; return true; };
      if (same(n)) {
        if (low[n] === c) return true;   // the next letter of the answer
        const p = pairs && PAIR[low[n]];
        return !!p && p[0] === c;   // u where the answer has ü: the first of the pair (ue becomes ü)
      }
      const p = pairs && n > 0 && PAIR[low[n - 1]];
      return !!p && same(n - 1) && had[n - 1] === p[0] && p[1] === c;   // … and the second
    });
  }
  // A short soft breath of a key: green for a right letter, red for a wrong one
  function kbBreath(k, ok) {
    const b = Array.from($('gkb').querySelectorAll('button')).filter(function (x) { return x.dataset.k === k && x.offsetParent !== null; })[0];
    if (!b) return;
    b.classList.remove('kb-ok', 'kb-bad'); void b.offsetWidth; b.classList.add(ok ? 'kb-ok' : 'kb-bad');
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
    const known = kbText !== null && box.value === kbText;
    const s = caretOf(box), e = known ? s : box.selectionEnd === null ? s : box.selectionEnd;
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
      want[HEKB && box.lang === 'he' ? t.charAt(had.length).toLowerCase() : low.charAt(had.length)] = true;   // Hebrew: the key as the answer writes it, final letter or not
      if (MARK_BASE) { const plain = MARK_BASE[low.charAt(had.length)]; if (plain) want[plain] = true; }   // the mark is optional: the plain letter is wanted as much
      if (!had && ART_SP.test(low)) want[low.match(ART_SP)[1]] = true;
    });
    return want;
  }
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
        { keys: Array.from(EL ? 'ζχψωβνμ' : 'ячсмитьбю').concat(['del']), cls: 'heb' });
    }
    rows.forEach(function (row) {
      const r = el('div', 'r' + (row.cls ? ' ' + row.cls : ''));
      row.keys.forEach(function (k) {
        const b = el('button', k.length === 1 && k !== ' ' ? 'ch' : k === 'go' ? 'go' : k === ' ' ? 'sp' : ARTKEYS.indexOf(k) >= 0 ? 'art' : 'fn' + (k === 'hint' ? ' hint' : ''), face[k] || k);
        b.type = 'button';
        b.tabIndex = -1;
        b.dataset.k = k;
        if (k === 'shift') b.id = 'gkShift';
        if (k === 'hint') b.id = 'gkHint';
        r.appendChild(b);
      });
      kb.appendChild(r);
    });
    // A key acts the moment it is touched, and never takes the caret out of the box.
    let rpt = null, held = null;
    const lift = function () { if (held) held.classList.remove('down'); held = null; clearTimeout(rpt); clearInterval(rpt); rpt = null; };
    kb.addEventListener('pointerdown', function (e) {
      const p = kbPick(e.clientX, e.clientY);
      const b = p === false ? null : p || (e.target.closest ? e.target.closest('button') : null);
      e.preventDefault();
      if (!b || b.classList.contains('kb-fade')) return;   // a faded key is never pressed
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
    if (window.KW_MAP_OPEN) add(T('Map'), openMap);
    const cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    if (!ONE) add(cap($('toggleClassMode').textContent), function () { $('toggleClassMode').click(); });
    add(cap($('toggleVoice').textContent), function () { $('toggleVoice').click(); });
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
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (t) { document.addEventListener(t, function (e) { e.preventDefault(); }, { passive: false }); });
    document.addEventListener('touchmove', function (e) { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
    if (meta) meta.setAttribute('content', metaWas + ', maximum-scale=1, user-scalable=no');
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', function () { straighten(false); unzoom(); });
      window.visualViewport.addEventListener('scroll', unzoom);
    }
    document.addEventListener('touchend', function () { setTimeout(unzoom, 50); }, { passive: true });
    setInterval(unzoom, 600);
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
    if (e.key === 'F2' && ONE) { e.preventDefault(); return; }   // no class words in the Hebrew course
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
        if (!e.repeat && (e.key === 'a' || e.key === 'A') && past[pastAt] && past[pastAt].adv) pastTake(past[pastAt]);
        else if (!e.repeat && e.key === 'ArrowDown') offerGo();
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
    if (e.key === 'F9' && $('advTake')) { e.preventDefault(); if (!e.repeat) takeAdventureWord(); return; }
    if ((e.key === 'a' || e.key === 'A') && mode === 'feedback' && $('advAdd') && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      addAdventureWord();
      return;
    }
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
      if (current && current.sent) sentenceReplay();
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
        if (f[n - 1] === 'ß' && E.align(f.slice(0, n), typed).cost === 0) return true;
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
    return !HE && mode === 'intro' || mode === 'copy' || (mode === 'question' && current.dir === 'e2d'); }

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
    const g = el('span', 'morph', ch);
    g.style.left = x + 'px';
    g.style.top = input.offsetTop + 'px';
    g.style.lineHeight = input.offsetHeight + 'px';
    $('answerArea').appendChild(g);
    g.addEventListener('animationend', function () { g.remove(); });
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
    paintMarks();
    lastSwap = done[done.length - 1];
    done.forEach(function (d) { morph(d.idx, d.ch); });
  }

  $('answer').addEventListener('input', function (e) {
    const input = $('answer');
    lastSwap = null;
    $('copyMsg').textContent = ''; // the "not identical" note is about the previous try
    if (input.value === '') undone = {};
    if (!germanTyping() || (e.inputType || '').indexOf('delete') === 0) return;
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
    if (!EL && !prefix && at === v.length && ART_ONLY.test(v) && box.lang === FLC && typing() && current && current.word && current.word.art) {
      box.value = v + ' ';
      box.setSelectionRange(box.value.length, box.value.length);
      if (PHONE && FL === 'de') kbCaps(true);   // the noun starts with a capital
    }
  });
  $('answer').addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !e.repeat) backspaced(); });
  ['input', 'keyup', 'scroll', 'focus', 'blur'].forEach(function (t) { $('answer').addEventListener(t, paintMarks); });
  $('answer').addEventListener('input', goSync);   // Guess wakes with the first letter
  $('answer').addEventListener('input', function () { if (mode === 'question' && current && (!current.hint || current.freeHint) && !$('keyHint').hidden) nudge(true); });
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
        return E.align(w.de, tok).cost <= Math.min(1, E.tolerance(w.de));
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
    E.reconcile(data.state, WORDS);
    save();
  }

  // ------------------------------------------------------------ word lists

  let tab = 'mastered';
  function wordStatus(w) {
    const a = E.card(data.state, w.id, 'd2e'), b = E.card(data.state, w.id, 'e2d');
    const weak = E.isWeak(data.state, w.id, 'd2e', data.params) || E.isWeak(data.state, w.id, 'e2d', data.params);
    return { started: !!(a && (b || w.fn)), mastered: E.isMastered(data.state, w.id, data.params), weak: weak, a: a, b: b };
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
      box.appendChild(el('div', 'empty', tab === 'mastered' ? T('No close friends yet. A word becomes one when both directions reach {p}.', { p: pct(data.params.masteredAt) }) :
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
      row.appendChild(el('span', 'conf', st.started ? T('to English ') + pct(E.conf(st.a, data.params)) + (st.b ? tx(' · to German ') + pct(E.conf(st.b, data.params)) : T(' · function word')) : T('not introduced yet')));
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
  function startOver() {
    data.state = freshState();
    data.adv = { since: 0, pending: false, queue: [], total: 0, won: 0, retry: null, summary: '' };
    data.sent = { since: 0, pending: false, queue: [], total: 0, right: 0, recent: data.sent.recent, flagged: data.sent.flagged, summary: '', conf: {}, qa: qaFresh() };
    data.gram = { since: 0, pending: false, queue: [], total: 0, right: 0, recent: data.gram.recent, miss: {}, summary: '' };
    data.mom = { hist: [], valve: 0, focus: null, tick: 0 };
    data.groupIds = {}; data.groupDone = {}; data.verbs = {}; data.vsort = {}; data.vmiss = {}; data.vmix = {}; data.vcoach = {}; data.vdoneAt = {}; data.gclean = {}; data.ss = {}; data.starter = null; data.me = null; data.heard = []; data.heardAt = 0; data.resetV = RESET_V; data.needStart = false; data.struggle = null; data.gcard = { last: -1e9, seen: {} }; data.group = null; data.ignored = {};
    data.art = { due: [] };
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
  next();
  // the daily lagoon: once the page (and its games) are loaded, and when the app comes back on a new day
  window.addEventListener('load', function () { setTimeout(dailyLagoon, 700); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(dailyLagoon, 700); });
})();
