// KeyWord engine: answer grading and the confidence-based scheduler.
// Pure logic with no DOM access, so it runs in the browser and in Node tests.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULTS = {
    initialWords: 5,           // words in the first pool (only used when waves are off: wave1 = 0)
    wave1: 8,                  // a mode starts in waves: words shown at once (0 = no waves, initialWords is used)
    wave2: 4,                  // words of the second wave
    wave3: 4,                  // words of the third wave
    waveThreshold: 0.40,       // average confidence of the newest wave alone that opens the next one
    wordsPerExpansion: 4,      // words added each time the pool grows
    initialConfidence: 0.05,   // confidence of a brand-new card
    expansionThreshold: 0.45,  // average confidence of the newest words that triggers growth
    expansionWindow: 10,       // how many of the newest words that average covers
    maxLearning: 25,           // no new words while this many words in play are not mastered (0 = no limit)
    masteredAt: 0.85,          // confidence at which a card counts as known
    curveExponent: 2,          // weight = (1 - confidence) ^ exponent
    minWeight: 0.15,           // lowest weight of a card still being learned, so none is starved
    byDifficulty: 1,           // new words come by difficulty, at random and spread over the topics (0 = topic by topic)
    skillStart: 1,             // the level new words start at (0 first words, 1 easy … 3 hard); it then follows the player
    skillStick: 0.05,          // a word mastered with at most 1 miss: this much harder; with 4 or more: this much easier
    skillQuickMax: 0.5,        // … the step of the first meetings grows with each right answer in a row (skillQuickGrow) up to this
    skillQuickGrow: 0.05,
    skillQuickDown: 0.35,      // … and a miss among them goes this much down (more when misses come in a row: skillStreak)
    skillUp: 0.30,             // a new word known at first sight, or an adventure word got right: this much harder
    skillDown: 0.25,           // a new word not known, or an adventure word missed: this much easier
    startVariety: 8,           // among the first this many words of a game, at most two of one word group
    skillQuick: 16,            // the first meetings move further (skillQuickStep), to find the player's level fast
    skillQuickStep: 0.3,       // the first step of those first meetings up (a miss: 0.35 down)
    skillStreak: 1.4,          // a miss right after a miss moves this much further
    skillBelow: 0.2,           // this share of new words still comes from one level easier, so the basics are not skipped
    backspaceCost: 0.05,       // each backspace while answering takes this much off the gain
    gain: 0.35,                // share of the remaining gap closed by a correct answer
    almostFactor: 0.5,         // share of the regular gain given for an "almost"
    wrongFactor: 0.5,          // confidence is multiplied by this on a wrong answer
    lagBoost: 4,               // a card whose other direction is a step ahead on the ladder comes up this many times more (1 = no such thing)
    knownConfidence: 0.80,     // start of a new word whose meaning was guessed right on first sight
    hintedSight: 0.78,         // a new word's meaning guessed with the hint: starts here (one right answer reaches masteredAt)
    sightOtherSide: 0.45,      // its other side (typing the word itself) starts here: not a friend until that is shown too
    newInARow: 4,              // new words in a row; then practice comes first
    practiceAfterNew: 4,       // practice cards before the next new words
    fastSeconds: 2,            // a right first answer to a short word within this many seconds is a fast one (0 = no such thing)
    fastPerLetter: 0.5,        // seconds more for each letter after the fourth, and for an article
    earlyShare: 0.7,           // share of new-word rolls that go to function, linking and question words while any are left (0 = no preference)
    functionBoost: 2,          // gain of a right answer to a function word, against a regular word
    fastBonus: 1.5,            // and its gain is multiplied by this
    hintFactor: 0.5,           // share of the gain left when the hint (first letter) was used
    keyHelpFactor: 0.5,        // share left when the keyboard helped: the next key lit, or the keys faded to the answer's letters
    momentumWindow: 20,        // regular answers the momentum looks back over
    momentumNew: 0.65,         // momentum that new words need
    focusBelow: 0.50,          // under this momentum only the weakest words are asked
    focusFloor: 0.35,          // momentum at which that set is smallest
    focusMax: 30,              // its size just under focusBelow
    focusMin: 10,              // and at focusFloor or less
    focusEvery: 5,             // answers between two looks at the momentum
    valveRight: 40,            // right answers after which new words come although the momentum is short (0 = never)
    quickNext: 0.5,            // seconds a plain right answer stays before the next card comes by itself
    familiarAt: 0.25,          // ladder of a card: a "stranger" below this confidence, then a "familiar face"
    tilesBelow: 0.12,          // a German card weaker still: the word part tiles card instead of typing (0 = never)
    friendAt: 0.5,             // a "friend" from here on (its meaning), until the word is mastered (a "close friend")
    oldFriendDays: 7,
    rustyBoost: 1.7,           // a word that was mastered once comes back faster: its gain times this          // a mastered word whose half-life has grown to this many days is an "old friend"
    groupTarget: 0.55,         // confidence every card of a group must reach to finish its round (two right answers from new)
    verbTarget: 0.55,          // the same for a part of a verb's tenses: two right answers per form
    sentenceMomentum: 0.65,    // momentum from which a round of sentences comes (0 = never)
    sentenceCoolMin: 3,       // right answers between two rounds: a number picked at random from this
    sentenceCoolMax: 10,       // to this
    sentenceCap: 100,          // answers without such a round after which one is due anyway (0 = no cap)
    sentenceCount: 3,          // sentences in one round
    grammarChance: 0.03,       // chance after each answer that a grammar round starts (0 = never)
    grammarCap: 80,            // answers without such a round after which one is due (0 = no cap)
    grammarCount: 3,           // gap sentences in one round
    adventureChance: 0.02,     // chance after each answer that an adventure starts (0 = never)
    adventureCap: 100,         // answers without an adventure after which one is forced (0 = no cap)
    adventureWords: 10,        // words in one adventure
    voiceWrongFactor: 0.75,    // confidence kept after a wrong answer given by voice
    voiceSilence: 6,           // seconds of silence after the tap that mean "I don't know"
    listenShare: 1,            // share of German -> English reviews of mastered words that are heard, not shown (0 = never)
    listenWrongFactor: 0.9,    // confidence kept after missing a word by ear
    unheardBoost: 1.5,         // review chance of a mastered word not yet understood by ear, against one that was
    burstCount: 3,             // this many right answers to one card within the window below...
    burstWindow: 5,            // ...minutes, and the card stays away for as long (0 right answers = no such rule)
    quickWindow: 1,            // minutes: a right answer this soon after the word was last asked earns less
    quickFactor: 0.5,          // share of the regular gain it earns
    masterGap: 5,              // minutes a word must rest before a right answer can master it (0 = no such rule)
    halfLifeStart: 1,          // days until an untouched card loses half its confidence (0 = no fading)
    halfLifeGrowth: 2,         // a right answer after a break multiplies that time, a wrong one divides it
    halfLifeMax: 60,           // longest half-life, in days
    gapShare: 0.5,             // share of the half-life that counts as "after a break"
    autoNext: 10,              // seconds after a guess before the next card comes by itself (0 = wait for Enter)
    articleFactor: 0.9,        // and by this when only the article was wrong or missing
    cooldown: 5,               // questions before the same word may come back
    freezeSame: 2,             // a word asked this many times one way …
    freezeTotal: 3,            // … or this many times in all, rests whole for freezeCards questions (right or wrong)
    freezeCards: 12,           // when (almost) every word in play rests, new words come in (up to maxLearning), however the average stands
    freezeFree: 8,             // … "almost": fewer than this many words left to ask
    directionRun: 3,           // questions in a row in one direction before switching (0 = mixed)
    picRound: 3,               // single pictures after each cycle (a run one way, then one the other); 0 = none
    picGap: 30,                // cards before the same picture may come again in such a round
    reviewShare: 0.20,         // share of questions reserved for known cards
    maxGroupSize: 10,          // most words taken from one topic before another topic is rolled
    continuationWeight: 2,     // roll weight of a topic that was started but not finished
    priorityIntroBoost: 3,     // roll weight multiplier of a topic that holds priority words
    priorityQuestionBoost: 1.5,// question weight multiplier of a priority word still being learned
    similarTogether: 2,        // lookalike words pulled in with each new word (0 switches it off)
    weakBelow: 0.30,           // a card is weak when its confidence is below this ...
    weakMisses: 2,             // ... and it was missed at least this many times in a row
    weakBoost: 3,              // question weight multiplier of a weak card
    balanceBoost: 1.5,         // multiplier per question a card is behind its word's other direction (up to 3)
    a1Total: 0                 // base of the A1 percentage; 0 means every A1 word in the game
  };

  const DIRS = ['d2e', 'e2d']; // d2e: German shown, English typed. e2d: the reverse.
  const UMLAUT_BASE = { 'ä': 'a', 'ö': 'o', 'ü': 'u', 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ñ': 'n',   // typed without its mark: the letter still counts
    'ά': 'α', 'έ': 'ε', 'ή': 'η', 'ί': 'ι', 'ό': 'ο', 'ύ': 'υ', 'ώ': 'ω', 'ϊ': 'ι', 'ϋ': 'υ', 'ΐ': 'ι', 'ΰ': 'υ', 'ς': 'σ',   // Greek: the stress mark, and σ for the final ς
    'ё': 'е',   // Russian: е for ё, as most Russians write it
    'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ś': 's', 'ź': 'z', 'ż': 'z' };   // Polish (ó is above)
  const DIGRAPH = { 'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss' };

  // ---------------------------------------------------------------- grading

  // Aligns what was typed against the target and returns the number of real
  // letter mistakes plus the edit steps, used to mark the mistakes on screen.
  // Free of charge: capitalization, ae/oe/ue/ss, and a plain vowel for an umlaut.
  function align(target, typed) {
    const T = Array.from(target), Y = Array.from(typed);
    const tl = T.map(function (c) { return c.toLowerCase(); });
    const yl = Y.map(function (c) { return c.toLowerCase(); });
    const n = T.length, m = Y.length;
    const cost = [], back = [];
    for (let i = 0; i <= n; i++) {
      cost.push(new Array(m + 1).fill(Infinity));
      back.push(new Array(m + 1).fill(null));
    }
    cost[0][0] = 0;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= m; j++) {
        if (i === 0 && j === 0) continue;
        let best = Infinity, code = null;
        const consider = function (c, k) { if (c < best) { best = c; code = k; } };
        if (i > 0 && j > 0) {
          const same = tl[i - 1] === yl[j - 1];
          const plain = UMLAUT_BASE[tl[i - 1]] === yl[j - 1];
          const kind = same ? (T[i - 1] === Y[j - 1] ? 'ok' : 'case') : (plain ? 'plain' : 'sub');
          consider(cost[i - 1][j - 1] + (same || plain ? 0 : 1), kind);
        }
        if (i > 0 && j > 1 && DIGRAPH[tl[i - 1]] === yl[j - 2] + yl[j - 1]) {
          consider(cost[i - 1][j - 2], 'digraph');
        }
        if (i > 1 && j > 0 && yl[j - 1] === 'ß' && tl[i - 2] === 's' && tl[i - 1] === 's') {
          consider(cost[i - 2][j - 1], 'eszett');
        }
        if (i > 1 && j > 1 && tl[i - 1] === yl[j - 2] && tl[i - 2] === yl[j - 1] && tl[i - 1] !== tl[i - 2]) {
          consider(cost[i - 2][j - 2] + 1, 'swap');
        }
        if (i > 0) consider(cost[i - 1][j] + 1, 'miss');
        if (j > 0) consider(cost[i][j - 1] + 1, 'extra');
        cost[i][j] = best;
        back[i][j] = code;
      }
    }
    const ops = [];
    let i = n, j = m;
    while (i > 0 || j > 0) {
      const k = back[i][j];
      let di = 1, dj = 1;
      if (k === 'digraph') dj = 2;
      else if (k === 'eszett' || k === 'miss') { di = k === 'miss' ? 1 : 2; dj = k === 'miss' ? 0 : 1; }
      else if (k === 'swap') { di = 2; dj = 2; }
      else if (k === 'extra') di = 0;
      ops.push({ kind: k, t: T.slice(i - di, i).join(''), y: Y.slice(j - dj, j).join('') });
      i -= di; j -= dj;
    }
    ops.reverse();
    return { cost: cost[n][m], ops: ops };
  }

  // Letter mistakes allowed for an "almost". Umlauts count as two letters, so
  // "süß" is measured like "suess".
  function tolerance(target) {
    let len = 0;
    Array.from(target.toLowerCase()).forEach(function (c) {
      if (c === ' ') return;
      len += DIGRAPH[c] ? 2 : 1;
    });
    if (len <= 3) return 0;
    if (len <= 7) return 1;
    return 2;
  }

  function tidy(s) { return String(s).trim().replace(/\s+/g, ' '); }

  // English answers: hints in parentheses, a leading "to"/"the"/"a" and
  // punctuation do not matter.
  function normEn(s) {
    let out = String(s).toLowerCase().replace(/\([^)]*\)/g, ' ');
    out = out.replace(/[^a-z' -]/g, ' ').replace(/-/g, ' ');
    out = tidy(out).replace(/^(to|the|an|a) (?=\S)/, '');
    return out;
  }

  // German meanings (the English course for German speakers, word.ml 'de'): capitals, hints in
  // parentheses and a leading article (der, die, das, ein, eine) do not matter.
  function normDe(s) {
    let out = String(s).toLowerCase().replace(/\([^)]*\)/g, ' ');
    out = out.replace(/[^a-zäöüß' -]/g, ' ').replace(/-/g, ' ');
    out = tidy(out).replace(/^(der|die|das|den|dem|ein|eine|einen) (?=\S)/, '');
    return out;
  }

  // Hebrew meanings (the English course for Hebrew speakers, word.ml 'he'): no nikud, no punctuation,
  // and a final letter counts as its regular one (and the other way round): finals are put where they belong.
  const HE_FINAL = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }, HE_TO_FINAL = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  function normHe(s) {
    let out = String(s).replace(/\([^)]*\)/g, ' ').replace(/\u05BE/g, ' ').replace(/[\u0591-\u05C7]/g, '');
    out = out.replace(/[׳״'"`´’‘“”.,!?;:]/g, '').replace(/-/g, ' ');
    out = tidy(out).replace(/[ךםןףץ]/g, function (c) { return HE_FINAL[c]; });
    return out.replace(/[כמנפצ](?=\s|$)/g, function (c) { return HE_TO_FINAL[c]; }).toLowerCase();
  }

  // The answers for the word itself. An English word to learn (word.ml 'de' or 'he') is compared like an
  // English meaning: "to", "the", "a" and capitals do not matter.
  function plainWord(word) { return word.ml === 'de' || word.ml === 'he'; }
  function germanAnswers(word) {
    const all = [word.de].concat(word.deAlt || []);
    return plainWord(word) ? all.map(normEn).filter(Boolean) : all;
  }
  function englishAnswers(word) { return (word.enAlt ? word.en.concat(word.enAlt) : word.en).map(word.ml === 'de' ? normDe : word.ml === 'he' ? normHe : normEn).filter(Boolean); }   // enAlt: other spellings of a meaning (eh-words.js)

  function display(word) { return (word.art ? word.art + ' ' : '') + word.de; }

  // The half of an answer a card starts with (a stranger's card), or a hint.
  // side 'start': the first half (rounded up) stands in front of the box: pre.
  // side 'end': the last half (rounded up) stands after the caret: post; the start is typed.
  // A noun's article (and the "to" of an English verb) is never part of a half: it always stands in front, written.
  // extra: letters more than half (each ask of Hint adds one). Never the whole word: one letter at least is typed.
  function halfHint(word, dir, side, extra) {
    let lead = '', body;
    if (dir === 'e2d') { lead = word.art ? word.art + ' ' : ''; body = String(word.de); }
    else {
      const m = String(word.en[0]).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(), to = /^to /i.test(m);
      lead = to ? m.slice(0, 3) : ''; body = to ? m.slice(3) : m;
    }
    const a = Array.from(body), k = Math.min(Math.ceil(a.length / 2) + (extra || 0), a.length - 1);
    if (side === 'end') return { pre: lead, post: k >= 1 ? a.slice(a.length - k).join('') : '' };
    return { pre: lead + a.slice(0, Math.max(1, k)).join(''), post: '' };
  }
  // Which half a card starts with this time: the other one than last time (the first time: the start).
  // store keeps the last side of each card (key: word id | direction).
  function hintSide(store, key) {
    const side = store[key] === 'start' ? 'end' : 'start';
    store[key] = side;
    return side;
  }
  // The help a weak card gets, by its confidence v: 'tiles' (below tilesBelow: the word built from its parts or letters,
  // German cards only), 'half' (below familiarAt: half the word written) or '' (typed unhelped).
  // tiles: false when the tiles card cannot come (the meaning side, a group round ...): the half word instead.
  function helpStage(v, params, tiles) {
    if (tiles !== false && params.tilesBelow > 0 && v < Math.min(params.tilesBelow, params.familiarAt)) return 'tiles';
    return v < params.familiarAt ? 'half' : '';
  }
  // How the tiles card of a weak word is booked (answer's grade and boost): it is a helped answer, like the half word.
  // Built clean: a hinted right answer (an "almost" that earns hintFactor of the gain); one or two slips: a hinted
  // "almost" (hintFactor of an almost); three slips or skipped: wrong.
  function tilesBooking(tilesGrade, params) {
    const hf = Math.max(0, params.hintFactor), af = params.almostFactor;
    if (tilesGrade === 'correct') return { grade: 'almost', boost: Math.max(1e-6, af > 0 ? hf / af : hf) };
    if (tilesGrade === 'almost') return { grade: 'almost', boost: Math.max(1e-6, hf) };
    return { grade: 'wrong', boost: 1 };
  }

  // Grades one typed answer. dir is the direction of the question.
  // Returns { grade: 'correct' | 'almost' | 'wrong', ops, target, ... }.
  function grade(word, dir, typedRaw, allWords) {
    const german = dir === 'e2d';
    let typed = tidy(typedRaw);
    const result = {
      grade: 'wrong', ops: [], cost: Infinity, target: german ? word.de : englishAnswers(word)[0],
      typed: typed, empty: typed === '', typedArticle: '', articleWrong: false, confusedWith: null
    };
    if (result.empty) return result;

    let candidates;
    const plainTarget = german && plainWord(word);   // an English word to learn: no article, no capitals
    if (plainTarget) {
      typed = normEn(typed);
      if (typed === '') return result;
      candidates = germanAnswers(word);
    } else if (german) {
      if (word.art) {
        const m = (/^(el|la|los|las)$/.test(word.art) ? /^(el|la|los|las)\s+(.+)$/i : /^(ο|η|το|οι|τα)$/.test(word.art) ? /^(ο|η|το|οι|τα|ό|ή|τό)\s+(.+)$/i : /^(der|die|das)\s+(.+)$/i).exec(typed);
        if (m) { result.typedArticle = m[1]; typed = m[2]; }
      }
      candidates = germanAnswers(word);
    } else {
      typed = word.ml === 'de' ? normDe(typed) : word.ml === 'he' ? normHe(typed) : normEn(typed);
      if (typed === '') return result;
      candidates = englishAnswers(word);
    }
    result.typed = typed;

    let best = null;
    candidates.forEach(function (c) {
      const a = align(c, typed);
      if (!best || a.cost < best.cost) best = { cost: a.cost, ops: a.ops, target: c };
    });
    result.cost = best.cost;
    result.ops = best.ops;
    result.target = best.target;

    if (best.cost === 0) result.grade = 'correct';
    else if (best.cost <= tolerance(best.target)) result.grade = 'almost';

    // A slip that lands exactly on another word of the vocabulary is a
    // confusion between two words, not a typo.
    if (result.grade === 'almost' && allWords) {
      for (let k = 0; k < allWords.length; k++) {
        const other = allWords[k];
        if (other.id === word.id) continue;
        const theirs = german ? germanAnswers(other) : englishAnswers(other);
        const hit = theirs.some(function (c) {
          return Math.abs(c.length - typed.length) <= 2 && align(c, typed).cost === 0;
        });
        if (hit) { result.grade = 'wrong'; result.confusedWith = other; break; }
      }
    }

    // Another German word with the same English meaning is not a mistake:
    // the player is asked to try again for the word that is wanted.
    if (german && result.grade !== 'correct' && allWords) {
      const mine = englishAnswers(word);
      for (let k = 0; k < allWords.length; k++) {
        const other = allWords[k];
        if (other.id === word.id || align(plainTarget ? germanAnswers(other)[0] || '' : other.de, typed).cost !== 0) continue;
        if (englishAnswers(other).some(function (e) { return mine.indexOf(e) !== -1; })) {
          result.grade = 'retry'; result.synonym = other; result.confusedWith = null;
          return result;
        }
      }
    }
    // The same for the English course of German speakers the other way: "number" asked, die Nummer
    // typed where die Zahl is wanted. Both are "number": try again.
    if (!german && plainWord(word) && result.grade !== 'correct' && allWords) {   // (and the same for Hebrew speakers)
      const mine = germanAnswers(word);
      for (let k = 0; k < allWords.length; k++) {
        const other = allWords[k];
        if (other.id === word.id || other.ml !== word.ml || !englishAnswers(other).some(function (e) { return align(e, typed).cost === 0; })) continue;
        if (germanAnswers(other).some(function (e) { return mine.indexOf(e) !== -1; })) {
          result.grade = 'retry'; result.synonym = other; result.confusedWith = null;
          return result;
        }
      }
    }

    if (german && result.typedArticle && result.typedArticle.toLowerCase() !== word.art) {
      result.articleWrong = true;
      if (result.grade === 'correct') result.grade = 'almost';
    }
    // A German answer with the right letters but wrong capitals, or a noun
    // without its article, is an "almost". Capitals give half the regular gain;
    // an article slip costs a little confidence (see answer, grade 'article').
    if (german && result.grade === 'correct') {
      if (result.ops.some(function (op) { return op.kind === 'case'; })) result.caseWrong = true;
      if (word.art && !result.typedArticle) result.articleMissing = true;
      if (result.caseWrong || result.articleMissing) result.grade = 'almost';
    }
    return result;
  }

  // -------------------------------------------------------------- scheduler

  function newState() {
    return { v: 1, q: 0, introduced: [], shown: {}, cards: {}, recent: [], group: null, lastTopic: '', proof: {}, ever: {} };
  }

  function cardKey(wordId, dir) { return wordId + '|' + dir; }

  function card(state, wordId, dir) { return state.cards[cardKey(wordId, dir)]; }

  // ---- fading with time
  // A card stores its confidence as it was at its last answer (c), the time
  // of that answer (t) and its half-life in days (h). What it is worth now
  // is worked out when it is read, so nothing has to run in the background.
  const DAY = 864e5;
  let clock = function () { return Date.now(); };
  function setClock(fn) { clock = fn || function () { return Date.now(); }; }
  function halfLife(c, params) { return Math.max(0.01, c.h || params.halfLifeStart); }
  function daysSince(c) { return c.t ? Math.max(0, (clock() - c.t) / DAY) : 0; }
  // A card that was brought to the mastered confidence keeps that proof while
  // it fades. Until a good part of its half-life has passed (the same break
  // after which a right answer makes the half-life grow) it rests: it is not
  // asked and does not count as a word still being learned.
  function proven(c, params) { return !!c && params.halfLifeStart > 0 && !!c.t && c.c >= params.masteredAt; }
  function atRest(c, params) {
    return proven(c, params) && daysSince(c) < Math.max(0, params.gapShare) * halfLife(c, params);
  }
  function conf(c, params) {
    if (!c) return 0;
    if (!(params.halfLifeStart > 0) || !c.t) return c.c;
    return c.c * Math.pow(0.5, daysSince(c) / halfLife(c, params));
  }

  // Brings a saved game up to date: answered cards without a time start
  // their clock now, and mastered words are noted as mastered once.
  function upgrade(state, params) {
    state.ever = state.ever || {};
    // A game from before the rest rule keeps what it had mastered.
    if (!state.proof) {
      state.proof = {};
      state.introduced.forEach(function (id) { if (state.ever[id] || thresholdMet(state, id, params)) state.proof[id] = true; });
    }
    Object.keys(state.cards).forEach(function (k) {
      const c = state.cards[k];
      if (!c.t && (c.right || c.wrong)) c.t = clock();
    });
    state.introduced.forEach(function (id) { if (isMastered(state, id, params)) state.ever[id] = true; });
    return state;
  }

  // Drops anything in a saved state that no longer exists in the word list.
  function reconcile(state, words) {
    const ids = {};
    words.forEach(function (w) { ids[w.id] = true; });
    state.introduced = state.introduced.filter(function (id) { return ids[id]; });
    state.recent = (state.recent || []).filter(function (id) { return ids[id]; });
    if (state.waves && typeof state.waves === 'object') {
      const keep = function (list) { return (Array.isArray(list) ? list : []).filter(function (id) { return ids[id]; }); };
      Object.keys(state.waves).forEach(function (k) {
        const rec = state.waves[k];
        if (!rec || typeof rec !== 'object') { delete state.waves[k]; return; }
        rec.cur = keep(rec.cur);
        rec.pending = (Array.isArray(rec.pending) ? rec.pending : []).map(keep).filter(function (w) { return w.length; });
      });
    } else delete state.waves;
    return state;
  }

  function topicOf(word) { return word.topic || 'General'; }

  // Rolls the topic that new words come from next. Every topic that still has
  // words has one ticket; a topic that was started but not finished has more,
  // and the topic just used sits the roll out when there is another choice.
  function rollGroup(state, remaining, started, params, rng) {
    let topics = Object.keys(remaining);
    if (!topics.length) return null;
    if (topics.length > 1) topics = topics.filter(function (t) { return t !== state.lastTopic; });
    const weights = topics.map(function (t) {
      const base = started[t] ? Math.max(0, params.continuationWeight) : 1;
      const boosted = remaining[t].some(function (w) { return w.priority; });
      return base * (boosted ? Math.max(0, params.priorityIntroBoost) : 1);
    });
    // Function, linking and question words are needed for sentences, so their
    // topics take a fixed share of the rolls until they run out: they arrive
    // spread evenly through the first stretch of new words.
    const share = Math.min(0.95, Math.max(0, params.earlyShare || 0));
    if (share > 0) {
      const early = topics.map(function (t) { return remaining[t].some(function (w) { return w.early; }); });
      let we = 0, wo = 0;
      weights.forEach(function (w, k) { if (early[k]) we += w; else wo += w; });
      if (we > 0 && wo > 0) {
        const f = (share / (1 - share)) * wo / we;
        weights.forEach(function (w, k) { if (early[k]) weights[k] = w * f; });
      }
    }
    let total = weights.reduce(function (a, b) { return a + b; }, 0);
    if (total <= 0) { weights.fill(1); total = weights.length; }
    let r = rng() * total, topic = topics[topics.length - 1];
    for (let k = 0; k < topics.length; k++) {
      r -= weights[k];
      if (r < 0) { topic = topics[k]; break; }
    }
    // A big topic is cut into even parts no larger than the maximum (12 -> 6 + 6).
    const max = Math.max(1, Math.round(params.maxGroupSize));
    const left = remaining[topic].length;
    return { topic: topic, left: Math.ceil(left / Math.ceil(left / max)) };
  }

  // Two German words that are easy to mix up: one letter apart (two for long
  // words), such as Lied/Leid, nach/noch or schon/schön.
  function lookalike(a, b) {
    if (a.fn || b.fn) return false; // function words are short and all alike; they come one by one
    const short = Math.min(a.de.length, b.de.length);
    if (short < 3 || Math.abs(a.de.length - b.de.length) > 1) return false;
    // Very short words differ by a letter all the time (in/an, er/es), so
    // three-letter words must also start alike (von/vor).
    if (short === 3 && a.de[0].toLowerCase() !== b.de[0].toLowerCase()) return false;
    return align(a.de, b.de).cost <= (short >= 9 ? 2 : 1);
  }

  // The directions a word in play is asked in. A function word (mich, am,
  // zum ...) has a German -> English card only, so that is all it needs.
  function dirsOf(state, wordId) { return state.cards[cardKey(wordId, 'e2d')] ? DIRS : ['d2e']; }

  // Puts one word into play with brand-new cards: two, or one for a one-way word.
  function bring(state, wordId, params, oneWay) {
    state.introduced.push(wordId);
    (oneWay ? ['d2e'] : DIRS).forEach(function (d) {
      state.cards[cardKey(wordId, d)] = { c: params.initialConfidence, last: 0, right: 0, wrong: 0 };
    });
  }

  // ---- how hard a word is to learn: 1 easy, 2 medium, 3 hard
  // Short words and words that look like their English meaning are easy;
  // long words, phrases, umlauts and A2 words are harder.
  // A form that is also another tense, through a person the tense table leaves out: Hebrew "she" in the
  // present can be "she" in the past (גרה: she lives / she lived). forms: the 12 Hebrew forms in slot order
  // (present הוא היא הם הן · past אני אתה הוא אנחנו · future …). Returns { slot index: the other tense }.
  // (Spanish nosotros of the present and the past are both in the table, so they need nothing here.)
  const FINAL = { 'ם': 'מ', 'ן': 'נ', 'ץ': 'צ', 'ף': 'פ', 'ך': 'כ' };
  function tenseTwins(course, inf, forms) {
    const out = {};
    if (course !== 'he' || !forms || forms.length !== 12 || /ות$/.test(inf)) return out;   // לחיות: she lived is חיתה
    const past = String(forms[6]), last = past.slice(-1), she = past.slice(0, -1) + (FINAL[last] || last) + 'ה';
    if (forms[1] === she) out[1] = 'past';
    return out;
  }

  function difficultyScore(word) {
    const de = String(word.de || '').toLowerCase(), n = de.replace(/[^a-zäöüß]/g, '').length;
    let s = n <= 4 ? 0 : n <= 7 ? 1 : n <= 10 ? 2 : 3;
    let near = 1;
    (word.en || []).forEach(function (m) {
      const en = normEn(m).replace(/^to /, '');
      if (!en) return;
      near = Math.min(near, align(de, en).cost / Math.max(de.length, en.length));
    });
    if (near <= 0.34) s -= 2; else if (near <= 0.5) s -= 1;
    if (/[äöüß]/.test(de)) s += 0.5;
    if (/\s/.test(de.trim())) s += 1;
    if (word.lvl === 'A2' || word.lvl === 'B1' || word.a2) s += 1;
    return s;
  }
  function difficulty(word) {
    if (typeof word.diff === 'number' && word.diff >= 0 && word.diff <= 3) return Math.round(word.diff);   // 0: the first words of a language
    const s = difficultyScore(word);
    return s <= 0.5 ? 1 : s <= 1.5 ? 2 : 3;
  }

  // New words by difficulty: from the easiest level that still has words,
  // drawn at random, and spread over the topics (two words of one batch do
  // not come from the same topic while another topic is there to pick from).
  // Lookalikes of a new word still join it.
  function introduceByLevel(state, words, count, params, rng) {
    const have = {};
    state.introduced.forEach(function (id) { have[id] = true; });
    // A group of words that belong together (word.grp) comes in whole. Its
    // level is the one half or more of its words have reached; a harder word
    // of the group comes along at that level.
    const byGrp = {}, lvl = {}, started = {};
    words.forEach(function (w) { if (w.grp) (byGrp[w.grp] = byGrp[w.grp] || []).push(w); });
    const early = state.introduced.length < Math.max(0, Math.round(params.startVariety || 0));   // a game's first words: each at its own level
    words.forEach(function (w) {
      let l = difficulty(w);
      if (w.grp && byGrp[w.grp].length > 1 && !early) {
        const ls = byGrp[w.grp].map(difficulty).sort();
        l = Math.max(l - 1, Math.min(l, ls[Math.ceil(ls.length / 2) - 1]));   // a group brings its harder words along, but at most one level early
      }
      lvl[w.id] = l;
      if (w.grp && have[w.id]) started[w.grp] = true;
    });
    let left = words.filter(function (w) { return !have[w.id]; });
    const added = [], used = {};
    if (state.lastTopic) used[state.lastTopic] = true;
    function add(w) {
      left.splice(left.indexOf(w), 1);
      bring(state, w.id, params, !!w.fn);
      added.push(w.id);
      used[topicOf(w)] = true;
      if (w.grp) started[w.grp] = true;
      state.lastTopic = topicOf(w);
    }
    // The first words of a game come from many themes: at most two of one group among them
    // (the group fills in later). Lookalikes still come along with their pair.
    const firstN = Math.max(0, Math.round(params.startVariety || 0)), grpOf = {};
    words.forEach(function (w) { if (w.grp) grpOf[w.id] = w.grp; });
    const capped = function (w) {
      if (!w.grp || state.introduced.length >= firstN) return false;
      return state.introduced.filter(function (id) { return grpOf[id] === w.grp; }).length >= 2;
    };
    while (added.length < count && left.length) {
      const level = pickLevel(state, left.filter(function (w) { return !capped(w); }).length ? left.filter(function (w) { return !capped(w); }) : left, lvl, params, rng);
      let cands = left.filter(function (w) { return lvl[w.id] === level && !capped(w); });
      if (!cands.length) cands = left.filter(function (w) { return lvl[w.id] === level; });
      // a group that has begun is finished first; otherwise another topic than the ones just used
      const going = cands.filter(function (w) { return w.grp && started[w.grp]; });
      const fresh = cands.filter(function (w) { return !used[topicOf(w)]; });
      if (going.length) cands = going; else if (fresh.length) cands = fresh;
      const weights = cands.map(function (w) { return (w.priority ? Math.max(1, params.priorityIntroBoost) : 1) * (w.early ? 2 : 1); });
      let r = rng() * weights.reduce(function (a, b) { return a + b; }, 0), w = cands[cands.length - 1];
      for (let k = 0; k < cands.length; k++) { r -= weights[k]; if (r < 0) { w = cands[k]; break; } }
      add(w);
      const limit = Math.max(0, Math.round(params.similarTogether)), twins = [];
      left.forEach(function (x) { if (twins.length < limit && lookalike(w, x) && lvl[x.id] <= level) twins.push(x); });
      twins.forEach(add);
    }
    return added;
  }

  // The level of the next new word, around the player's own level (state.skill, 1 easy … 3 hard):
  // 2.4 gives level 2 six times in ten and level 3 four times; a share comes one level easier;
  // a level with no words left gives way to the nearest one that has some (the easier one on a tie).
  function pickLevel(state, left, lvl, params, rng) {
    const has = {};
    left.forEach(function (w) { has[lvl[w.id]] = true; });
    const t = skillOf(state, params), base = Math.floor(t);
    let want = Math.min(3, Math.max(0, rng() < t - base ? base + 1 : base));
    if (want > 0 && rng() < (params.skillBelow || 0)) want--;
    for (let d = 0; d <= 3; d++) {
      if (has[want - d]) return want - d;
      if (has[want + d]) return want + d;
    }
    return 3;
  }
  function skillOf(state, params) {
    const v = typeof state.skill === 'number' && isFinite(state.skill) ? state.skill : (typeof params.skillStart === 'number' ? params.skillStart : 1);
    return Math.min(3, Math.max(0, v));
  }
  // A first meeting with a word moves the level: known at sight goes up, not known goes down.
  // Practice answers do not count: they are about memory, this is about where the player stands.
  // 2.0 → one miss 1.65 → two in a row 1.16 → three in a row 1.0 (all easy words).
  function skillMove(state, params, known, wordLevel) {
    const n = state.skillN = (state.skillN || 0) + 1, quick = n <= (params.skillQuick || 0), was = skillOf(state, params);
    const streak = !known && state.skillMiss ? Math.max(1, params.skillStreak || 1) : 1;
    state.skillMiss = known ? 0 : (state.skillMiss || 0) + 1;
    state.skillRun = known ? (state.skillRun || 0) + 1 : 0;   // right in a row
    let step = known ? params.skillUp : params.skillDown;
    // the first meetings find the level fast: rights in a row climb faster and faster (0.30, 0.35, 0.40 … up to 0.50)
    if (quick) step = known ? Math.min(params.skillQuickMax || 0.5, (params.skillQuickStep || 0.3) + (params.skillQuickGrow || 0.05) * (state.skillRun - 1)) : (params.skillQuickDown || 0.35);
    // what the word's own level says: an easy word known, or a hard word missed, tells half as much
    if (typeof wordLevel === 'number') {
      if (known && wordLevel < was - 1) step *= 0.5;
      if (!known && wordLevel > was + 1) step *= 0.5;
    }
    state.skill = Math.min(3, Math.max(0, was + (known ? step : -step * streak)));
    return state.skill;
  }
  // New words in play but not met yet, and the waves still waiting, are chosen again at the level the
  // player is at now: so a change of level shows on the very next new word. A verb gives way to a verb.
  function relevel(state, words, params, rng, only) {
    const source = only ? words.filter(function (w) { return only[w.id]; }) : words;
    const byId = {};
    source.forEach(function (w) { byId[w.id] = w; });
    const shown = state.shown || {};
    const untouched = function (id) { return DIRS.every(function (d) { const c = card(state, id, d); return !c || (c.right + c.wrong === 0); }); };
    // a group goes only as a whole, and only while none of its words was met
    const grpMet = {};
    source.forEach(function (w) { if (w.grp && (shown[w.id] || !untouched(w.id))) grpMet[w.grp] = true; });
    const free = function (id) { const w = byId[id]; return !!w && (!w.grp || !grpMet[w.grp]); };
    const out = state.introduced.filter(function (id) { return !shown[id] && free(id) && untouched(id); });
    const waits = [];
    Object.keys(state.waves || {}).forEach(function (k) {
      const rec = state.waves[k];
      if (rec && Array.isArray(rec.pending)) rec.pending.forEach(function (part) { part.forEach(function (id, i) { if (free(id) && state.introduced.indexOf(id) === -1) waits.push([part, i]); }); });
    });
    const count = out.length + waits.length;
    if (!count) return 0;
    const oneWay = {};
    source.forEach(function (w) { if (w.fn) oneWay[w.id] = true; });
    // out of play for the choice: the words leaving, and the waiting words that stay
    const keepWait = [];
    Object.keys(state.waves || {}).forEach(function (k) { const rec = state.waves[k]; if (rec && Array.isArray(rec.pending)) rec.pending.forEach(function (part) { part.forEach(function (id) { if (!free(id)) keepWait.push(id); }); }); });
    out.forEach(function (id) { state.introduced.splice(state.introduced.indexOf(id), 1); DIRS.forEach(function (d) { delete state.cards[cardKey(id, d)]; }); });
    const before = state.introduced.length;
    keepWait.forEach(function (id) { if (state.introduced.indexOf(id) === -1) state.introduced.push(id); });
    const isV = function (id) { return !!byId[id].vb; };
    const nV = out.filter(isV).length + waits.filter(function (pi) { return isV(pi[0][pi[1]]); }).length;
    const freshV = nV ? choose(state, source.filter(function (w) { return w.vb; }), nV, params, rng) : [];
    freshV.forEach(function (id) { state.introduced.push(id); });
    const fresh = choose(state, source.filter(function (w) { return !w.vb; }), count - nV, params, rng);
    state.introduced.length = before;
    let k = 0, kv = 0;
    const take = function (old) { if (isV(old)) return kv < freshV.length ? freshV[kv++] : old; return k < fresh.length ? fresh[k++] : old; };
    out.forEach(function (id) {
      const nu = take(id);
      bring(state, nu, params, !!oneWay[nu]);
      Object.keys(state.waves || {}).forEach(function (key) { const rec = state.waves[key]; if (rec && Array.isArray(rec.cur)) { const at = rec.cur.indexOf(id); if (at >= 0) rec.cur[at] = nu; } });
    });
    waits.forEach(function (pi) { pi[0][pi[1]] = take(pi[0][pi[1]]); });
    return count;
  }

  // Adds new words topic by topic: the current group is finished first, then
  // another group is rolled, so small groups can share one batch. Priority
  // words lead their topic, and lookalikes of a new word join it from any topic.
  function introduce(state, words, count, params, rng) {
    rng = rng || Math.random;
    if (params.byDifficulty > 0) return introduceByLevel(state, words, count, params, rng);
    const have = {};
    state.introduced.forEach(function (id) { have[id] = true; });
    const remaining = {}, started = {};
    words.forEach(function (w) {
      const t = topicOf(w);
      if (have[w.id]) { started[t] = true; return; }
      (remaining[t] = remaining[t] || []).push(w);
    });
    Object.keys(remaining).forEach(function (t) {
      const first = remaining[t].filter(function (w) { return w.priority; });
      const rest = remaining[t].filter(function (w) { return !w.priority; });
      remaining[t] = first.concat(rest);
    });
    const added = [];
    function add(w) {
      const t = topicOf(w);
      remaining[t].splice(remaining[t].indexOf(w), 1);
      if (!remaining[t].length) delete remaining[t];
      started[t] = true;
      bring(state, w.id, params, !!w.fn);
      added.push(w.id);
    }
    while (added.length < count) {
      if (!state.group || state.group.left <= 0 || !remaining[state.group.topic]) {
        state.group = rollGroup(state, remaining, started, params, rng);
        if (!state.group) break;
        state.lastTopic = state.group.topic;
      }
      const w = remaining[state.group.topic][0];
      add(w);
      state.group.left--;
      const twins = [];
      const limit = Math.max(0, Math.round(params.similarTogether));
      Object.keys(remaining).forEach(function (t) {
        remaining[t].forEach(function (x) { if (twins.length < limit && lookalike(w, x)) twins.push(x); });
      });
      twins.forEach(add);
    }
    return added;
  }

  // Average confidence of the newest words, both directions.
  // The words in play, or only those named in `only` (class-words mode).
  function inPlay(state, only) {
    return only ? state.introduced.filter(function (id) { return only[id]; }) : state.introduced;
  }
  function isFrozen(state, id) { return !!(state.frozen && state.frozen[id] > state.q); }
  // Almost every word in play resting (frozen, or just asked): fewer than freezeFree words are left to ask
  function allResting(state, only, params) {
    const ids = inPlay(state, only);
    if (!ids.length || !(params && params.freezeCards > 0)) return false;
    const recent = {};
    (state.recent || []).forEach(function (id) { recent[id] = true; });
    if (!ids.some(function (id) { return isFrozen(state, id); })) return false;
    return ids.filter(function (id) { return !isFrozen(state, id) && !(recent[id] && state.shown[id]); }).length < Math.max(1, params.freezeFree || 1);
  }

  function windowAverage(state, params, only) {
    const ids = inPlay(state, only).slice(-Math.max(1, Math.round(params.expansionWindow)));
    if (!ids.length) return 0;
    let sum = 0, count = 0;
    ids.forEach(function (id) {
      dirsOf(state, id).forEach(function (d) { sum += conf(card(state, id, d), params); count++; });
    });
    return sum / count;
  }

  // ---- starting waves
  // A mode starts with a set of words chosen together and shown in waves
  // (4, then 3, then 3). state.waves[key] is the record of one mode's set:
  //   pending  the waves not shown yet, in order (not in state.introduced)
  //   cur      the words of the newest wave that was shown
  // The record is dropped as soon as its last wave is shown.
  const WAVE_KEY = 'all';
  function waveSizes(params) {
    if (!(Math.round(params.wave1) > 0)) return null; // waves are off
    return [params.wave1, params.wave2, params.wave3].map(function (n) { return Math.max(0, Math.round(n) || 0); });
  }
  function waveRecord(state, key) {
    const rec = state.waves && state.waves[key || WAVE_KEY];
    return rec && Array.isArray(rec.pending) && Array.isArray(rec.cur) ? rec : null;
  }
  // Average confidence of the given words alone, both directions, after
  // fading. Words that are not in play are left out; null when none is left.
  function waveAverage(state, ids, params) {
    let sum = 0, count = 0;
    ids.forEach(function (id) {
      if (state.introduced.indexOf(id) === -1) return;
      dirsOf(state, id).forEach(function (d) {
        const c = card(state, id, d);
        if ((c.wrong || 0) >= 2) return;   // missed twice that way: it does not hold the next wave back
        sum += conf(c, params); count++;
      });
    });
    return count ? sum / count : null;
  }
  // An empty wave has nothing left to wait for.
  function waveReached(state, ids, params) {
    const avg = waveAverage(state, ids, params);
    return avg === null || avg >= params.waveThreshold;
  }
  // Chooses `count` new words the usual topic-aware way without putting them
  // into play. Only the topic bookkeeping of the real state moves on.
  function choose(state, words, count, params, rng) {
    const scratch = {
      introduced: state.introduced.slice(), cards: {}, skill: state.skill,
      group: state.group ? { topic: state.group.topic, left: state.group.left } : null, lastTopic: state.lastTopic
    };
    // Lookalikes can push the batch past the count; those extras are left for later.
    const chosen = introduce(scratch, words, count, params, rng).slice(0, count);
    state.group = scratch.group;
    state.lastTopic = scratch.lastTopic;
    return chosen;
  }
  // The first wave holds a verb with tenses (w.vb, set by the app), so the tense practice comes early.
  // An easy one, not part of a word group, takes the place of the last word of the wave that is not in a group.
  function withVerb(state, words, chosen, first, rng) {
    if (!(first > 0) || !chosen.length) return;
    const byId = {};
    words.forEach(function (w) { byId[w.id] = w; });
    const wave = chosen.slice(0, first);
    if (wave.some(function (id) { return byId[id] && byId[id].vb; })) return;
    if (state.introduced.some(function (id) { return byId[id] && byId[id].vb; })) return;   // one is already in play
    const verbs = words.filter(function (w) { return w.vb && !w.grp && state.introduced.indexOf(w.id) === -1 && chosen.indexOf(w.id) === -1; });
    if (!verbs.length) return;
    const low = Math.min.apply(null, verbs.map(difficulty));
    const easy = verbs.filter(function (w) { return difficulty(w) === low; });
    const v = easy[Math.floor((rng || Math.random)() * easy.length)];
    let at = -1;
    for (let i = Math.min(first, chosen.length) - 1; i >= 0; i--) if (!(byId[chosen[i]] && byId[chosen[i]].grp)) { at = i; break; }
    if (at >= 0) chosen[at] = v.id;
    else chosen.splice(Math.min(first, chosen.length), 0, v.id);
  }
  // What the pool line shows while waves are pending: null, or the average of
  // the newest wave, the size of the next one and the threshold.
  function waveInfo(state, params, key) {
    const rec = waveSizes(params) && waveRecord(state, key);
    if (!rec || !rec.pending.length) return null;
    const fresh = function (w) { return w.filter(function (id) { return state.introduced.indexOf(id) === -1; }).length; };
    return {
      average: waveAverage(state, rec.cur, params) || 0,
      next: fresh(rec.pending[0]),
      waiting: rec.pending.reduce(function (n, w) { return n + fresh(w); }, 0),
      threshold: params.waveThreshold
    };
  }

  // A player who gets nearly everything right gets new words sooner. hist: the last regular answers (1: right at the first
  // try, 0: not), newest last. At 85% or more of the last 16 (16 at least): the newest words need a lower average, more
  // words come each time, more words may be learned at once, and fewer practice cards come between new ones. Below it:
  // the params as they are (the pace drops back by itself as soon as the answers do). Returns { params, fast }.
  const PACE = { look: 16, at: 0.85, threshold: -0.1, wave: -0.08, more: 2, learning: 10, practice: 2 };
  function pace(params, hist) {
    const h = (hist || []).slice(-PACE.look);
    const fast = h.length >= PACE.look && h.reduce(function (a, b) { return a + b; }, 0) / h.length >= PACE.at;
    if (!fast) return { params: params, fast: false };
    return { fast: true, params: Object.assign({}, params, {
      expansionThreshold: Math.max(0.2, params.expansionThreshold + PACE.threshold),
      waveThreshold: Math.max(0.2, params.waveThreshold + PACE.wave),
      wordsPerExpansion: Math.round(params.wordsPerExpansion) + PACE.more,
      maxLearning: params.maxLearning > 0 ? Math.round(params.maxLearning) + PACE.learning : params.maxLearning,
      practiceAfterNew: Math.min(Math.round(params.practiceAfterNew || 4), PACE.practice)
    }) };
  }

  // Starts the pool, or grows it when the newest words are known well enough.
  // Returns the ids of the words that were added.
  // With `only`, both the measuring and the new words are limited to that set.
  // `key` names the mode, so each mode keeps its own starting waves.
  function expandIfReady(state, words, params, rng, only, key) {
    const source = only ? words.filter(function (w) { return only[w.id]; }) : words;
    const sizes = waveSizes(params);
    key = key || WAVE_KEY;
    if (!sizes) {
      if (state.waves) delete state.waves[key]; // waves were switched off: nothing is held back
      // A pool below the starting size is filled up to it: a fresh game, or a
      // mode that has only a few of its words in play yet.
      const short = Math.round(params.initialWords) - inPlay(state, only).length;
      if (short > 0) return introduce(state, source, short, params, rng);
    } else {
      if (!state.waves || typeof state.waves !== 'object') state.waves = {};
      let rec = waveRecord(state, key);
      if (!rec) {
        delete state.waves[key];
        // A pool below the starting size: the whole shortfall is chosen at
        // once, so the words belong together, and cut into waves.
        const short = sizes.reduce(function (a, b) { return a + b; }, 0) - inPlay(state, only).length;
        const chosen = short > 0 ? choose(state, source, short, params, rng) : [];
        withVerb(state, source, chosen, sizes[0], rng);
        if (chosen.length) {
          rec = { pending: [], cur: [] };
          let at = 0;
          sizes.forEach(function (n) {
            const part = chosen.slice(at, at + n);
            at += n;
            if (part.length) rec.pending.push(part);
          });
          state.waves[key] = rec;
        }
      }
      if (rec) {
        // The next wave opens when the newest one alone is known well enough.
        // A word that came into play some other way meanwhile is skipped.
        const exists = {};
        const oneWay = {};
        source.forEach(function (w) { exists[w.id] = true; if (w.fn) oneWay[w.id] = true; });
        while (rec.pending.length && waveReached(state, rec.cur, params)) {
          rec.cur = rec.pending.shift().filter(function (id) { return exists[id] && state.introduced.indexOf(id) === -1; });
          rec.cur.forEach(function (id) { bring(state, id, params, oneWay[id]); });
          if (!rec.pending.length) delete state.waves[key]; // the last wave is in: the regular rule takes over
          if (rec.cur.length) return rec.cur.slice();
        }
        if (rec.pending.length && allResting(state, only, params)) {   // (almost) every word rests: the next wave comes now
          rec.cur = rec.pending.shift().filter(function (id) { return exists[id] && state.introduced.indexOf(id) === -1; });
          rec.cur.forEach(function (id) { bring(state, id, params, oneWay[id]); });
          if (!rec.pending.length) delete state.waves[key];
          if (rec.cur.length) return rec.cur.slice();
        }
        if (rec.pending.length) return []; // the regular rule waits for the waves
        delete state.waves[key];
      }
    }
    if (params.maxLearning > 0 && unfinished(state, params, only) >= params.maxLearning) return [];
    if (windowAverage(state, params, only) >= params.expansionThreshold || allResting(state, only, params)) {
      return introduce(state, source, Math.round(params.wordsPerExpansion), params, rng);
    }
    return [];
  }

  function remember(state, wordId, params) {
    state.recent.push(wordId);
    const keep = Math.max(0, Math.round(params.cooldown));
    if (state.recent.length > keep) state.recent = state.recent.slice(state.recent.length - keep);
  }

  // Chooses what to show next: a first look at a new word, or a question.
  function pick(state, params, rng, priority, only) {
    rng = rng || Math.random;
    priority = priority || {};
    const pool = inPlay(state, only);
    if (!pool.length) return null;
    // A small pool cannot honour the full cooldown: with 3 words only the
    // last one is held back, so there is still a choice.
    const blocked = {};
    const hold = Math.min(state.recent.length, Math.max(0, pool.length - 2));
    state.recent.slice(state.recent.length - hold).forEach(function (id) { blocked[id] = true; });
    let ids = pool.filter(function (id) { return !blocked[id] && !isFrozen(state, id); });
    if (!ids.length) ids = pool.filter(function (id) { return !blocked[id]; });   // all resting: the freeze gives way
    if (!ids.length) ids = pool.slice();

    // Questions come in runs of one direction: German to English first, then
    // English to German, and so on. A direction with nothing left to learn is
    // usually skipped while the other one still has work.
    const run = Math.max(0, Math.round(params.directionRun));
    let only1 = null;
    if (run > 0) {
      if (!state.run || state.run.left <= 0 || DIRS.indexOf(state.run.dir) === -1) {
        const toLearn = function (d) {
          return pool.some(function (id) { const c = card(state, id, d); return !!c && conf(c, params) < params.masteredAt; });
        };
        let dir = state.run && state.run.dir === 'd2e' ? 'e2d' : 'd2e';
        const other = dir === 'd2e' ? 'e2d' : 'd2e';
        if (!toLearn(dir) && toLearn(other) && rng() >= params.reviewShare) dir = other;
        state.run = { dir: dir, left: run, done: [] };
      }
      only1 = state.run.dir;
    }

    // A card answered correctly does not come back in the same run, unless
    // that would leave nothing to ask (a very small pool).
    const done = {};
    if (only1 && state.run.done) state.run.done.forEach(function (id) { done[id] = true; });

    // A word that has the confidence and only lacks its right answer after a
    // rest: once it has rested it is asked first, and until then it is left
    // alone, because asking it early would start the rest over.
    const due = ids.filter(function (id) { return !done[id] && isDue(state, id, params); });
    if (due.length) {
      const id = due[Math.floor(rng() * due.length)];
      return { type: state.shown[id] ? 'question' : 'intro', wordId: id, dir: card(state, id, 'e2d') ? only1 || DIRS[Math.floor(rng() * 2)] : 'd2e' };
    }
    const resting = {};
    ids.forEach(function (id) { if (isPending(state, id, params)) resting[id] = true; });
    let learning = [], known = [];
    function collect(skipDone, wake) {
      learning = []; known = [];
      ids.forEach(function (id) {
        if (skipDone && (done[id] || resting[id])) return;
        // Mastered once and faded since (rusty, catching up): its cards do not rest, so it can be won back soon.
        const rusty = !!(state.ever && state.ever[id]) && !isMastered(state, id, params);
        DIRS.forEach(function (d) {
          if (only1 && d !== only1) return;
          const c = card(state, id, d), v = conf(c, params);
          if (!c) return; // a one-way word has no card in the other direction
          if (skipDone && c.block > clock()) return; // answered right several times just now
          if (skipDone && !wake && !rusty && atRest(c, params)) return;  // proven and not yet due for a review
          // After its rest a proven card comes back as a review, unless it was
          // left so long that it has to be learned again.
          const review = v >= params.masteredAt || (proven(c, params) && v >= params.weakBelow);
          (review ? known : learning).push({ wordId: id, dir: d, card: c, v: v, review: review });
        });
      });
    }
    collect(true);
    // Nothing is free in the direction of this run, but the other direction
    // has cards waiting (the German of words known at first sight): the run
    // ends rather than waking cards that rest.
    if (!learning.length && !known.length && only1 && state.first && Object.keys(state.first).length) {
      const was = only1;
      only1 = null;
      collect(true);
      if (learning.length || known.length) runEnd(state); else only1 = was;
    }
    // Nothing but resting cards is free: one of them is asked early.
    if (!learning.length && !known.length) collect(true, true);
    if (!learning.length && !known.length) collect(false);
    // Nothing at all in this direction (only one-way words are free): the run ends here.
    if (!learning.length && !known.length && only1) { only1 = null; runEnd(state); collect(false); }

    let chosen;
    // Review never takes a bigger share of questions than the mastered cards'
    // share of the pool, so two mastered cards are not asked over and over.
    const share = Math.min(params.reviewShare, known.length / (known.length + learning.length));
    if (known.length && (!learning.length || rng() < share)) {
      // Review: the known card that has gone unseen for longest.
      let oldest = Infinity;
      known.forEach(function (k) { if (k.card.last < oldest) oldest = k.card.last; });
      const stale = known.filter(function (k) { return k.card.last === oldest; });
      chosen = stale[Math.floor(rng() * stale.length)];
      // A word never yet understood by ear gets a somewhat better chance: the
      // few longest-unseen cards are drawn from, with its card weighing more.
      if (params.unheardBoost > 1 && params.listenShare > 0) {
        const few = known.slice().sort(function (a, b) { return a.card.last - b.card.last; }).slice(0, 4);
        const ws = few.map(function (k, i) {
          const fresh = k.dir === 'd2e' && !(state.heard && state.heard[k.wordId]);
          return (i === 0 ? 1 : 0.5) * (fresh ? params.unheardBoost : 1);
        });
        let r = rng() * ws.reduce(function (a, b) { return a + b; }, 0);
        chosen = few[few.length - 1];
        for (let k = 0; k < few.length; k++) { r -= ws[k]; if (r < 0) { chosen = few[k]; break; } }
      }
    } else {
      const weights = learning.map(function (k) {
        const boost = priority[k.wordId] ? Math.max(0, params.priorityQuestionBoost) : 1;
        let w = Math.max(Math.pow(1 - k.v, params.curveExponent), Math.max(0, params.minWeight));
        // Weak cards come up more, on top of what their low confidence gives.
        if (isWeak(state, k.wordId, k.dir, params)) w *= Math.max(1, params.weakBoost);
        // So does the direction of a word that has been asked less often than
        // the other one, whatever its confidence, to keep the two in step.
        const twin = card(state, k.wordId, k.dir === 'd2e' ? 'e2d' : 'd2e');
        const behind = twin ? (twin.right + twin.wrong) - (k.card.right + k.card.wrong) : 0;
        if (twin && behind > 0) w *= Math.pow(Math.max(1, params.balanceBoost), Math.min(behind, 3));
        // And the direction that is a step behind on the ladder (a friend
        // whose other side is already at the mastered confidence, a stranger
        // whose other side is a familiar face...): it is what holds the word back.
        if (twin && params.lagBoost > 1 && tier(conf(twin, params), params) > tier(k.v, params)) w *= params.lagBoost;
        return Math.max(w * boost, 1e-6);
      });
      const total = weights.reduce(function (a, b) { return a + b; }, 0);
      let r = rng() * total;
      chosen = learning[learning.length - 1];
      for (let k = 0; k < learning.length; k++) {
        r -= weights[k];
        if (r < 0) { chosen = learning[k]; break; }
      }
    }

    if (!state.shown[chosen.wordId]) return { type: 'intro', wordId: chosen.wordId };
    // A mastered word asked German -> English may come as a listening card:
    // always until it was understood by ear once, then for a share of the time.
    let listen = false;
    if (chosen.dir === 'd2e' && params.listenShare > 0 && (isMastered(state, chosen.wordId, params) || (chosen.review && state.ever && state.ever[chosen.wordId]))) {
      listen = !(state.heard && state.heard[chosen.wordId]) || rng() < params.listenShare;
    } else if (chosen.dir === 'd2e' && params.listenShare > 0 && isFriend(state, chosen.wordId, params) && conf(chosen.card, params) >= params.friendAt) {
      listen = rng() < 0.5;   // a friend's meaning: every other time by ear
    }
    return { type: 'question', wordId: chosen.wordId, dir: chosen.dir, listen: listen };
  }

  // Records that a new word was shown with its translation.
  // Seconds within which a right answer counts as fast: the base for a word
  // of up to four letters, more for each further letter (spaces aside), and
  // as much as one letter for an article that has to be typed too.
  function fastLimit(params, answer, article) {
    if (!(params.fastSeconds > 0)) return 0;
    const letters = Array.from(String(answer || '').replace(/\s+/g, '')).length;
    const per = Math.max(0, params.fastPerLetter || 0);
    return params.fastSeconds + per * Math.max(0, letters - 4) + (article ? per : 0);
  }

  // The limit of one card, known before the answer: the German word with its
  // article, or the longest of the accepted English meanings.
  function fastFor(params, word, dir) {
    if (dir === 'e2d') return fastLimit(params, word.de, !!word.art);
    return Math.max.apply(null, [0].concat(englishAnswers(word).map(function (a) { return fastLimit(params, a, false); })));
  }

  // ---- momentum
  // The share of right first answers among the latest regular cards. While
  // it is low the game narrows to the weakest words: how many, for a given
  // momentum (0 = no narrowing).
  function focusSize(params, momentum) {
    const top = params.focusBelow, low = Math.min(params.focusFloor, top);
    if (momentum === null || !(momentum < top)) return 0;
    const min = Math.max(1, Math.round(params.focusMin)), max = Math.max(min, Math.round(params.focusMax));
    const share = top > low ? Math.max(0, Math.min(1, (momentum - low) / (top - low))) : 0;
    return Math.round(min + (max - min) * share);
  }
  // The weakest unmastered words in play: lowest average confidence first.
  function weakest(state, params, only, count) {
    const list = [];
    inPlay(state, only).forEach(function (id) {
      if (isMastered(state, id, params)) return;
      let sum = 0, n = 0;
      dirsOf(state, id).forEach(function (d) { sum += conf(card(state, id, d), params); n++; });
      if (n) list.push({ id: id, v: sum / n });
    });
    list.sort(function (a, b) { return a.v - b.v; });
    return list.slice(0, Math.max(0, count)).map(function (x) { return x.id; });
  }

  // ---- adventures
  // Random German words from outside the words in play. A word guessed right
  // joins the game at once; any other one is left as if it was never seen.
  function adventureWords(state, words, only, count, rng) {
    rng = rng || Math.random;
    const have = {};
    state.introduced.forEach(function (id) { have[id] = true; });
    const pool = words.filter(function (w) { return !have[w.id] && (!only || only[w.id]); });
    const out = [];
    while (out.length < count && pool.length) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0].id);
    return out;
  }
  // The meaning of a new word was known at first sight: that direction is
  // proven (it starts at the mastered confidence). The other side (writing the
  // word itself) has shown nothing yet: it starts below a friend and is asked soon.
  // `hinted`: guessed with the hint's help: its meaning starts just under mastered, one more right answer takes it there
  function knownAtSight(state, wordId, params, hinted) {
    const d = card(state, wordId, 'd2e'), g = card(state, wordId, 'e2d');
    if (g) g.c = Math.max(conf(g, params), Math.min(params.knownConfidence, params.sightOtherSide));
    if (d && hinted) d.c = Math.max(conf(d, params), Math.min(params.knownConfidence, params.hintedSight));   // the other side still jumps on its first right answer
    else if (d) d.c = Math.max(conf(d, params), g ? params.masteredAt : params.knownConfidence);   // a one-way word has nothing else to prove: it takes the usual road
    if (d && g) { d.t = d.t || clock(); state.first = state.first || {}; state.first[wordId] = true; }
  }
  function adopt(state, wordId, confidence, oneWay) {
    if (state.introduced.indexOf(wordId) >= 0) return false;
    state.introduced.push(wordId);
    (oneWay ? ['d2e'] : DIRS).forEach(function (d) {
      state.cards[cardKey(wordId, d)] = { c: confidence, last: state.q, right: 0, wrong: 0, t: clock() };
    });
    state.shown[wordId] = true;
    return true;
  }

  // A small step of one card's confidence from outside a typed answer (the lazy swipes: +0.05 / -0.05), or (to) set
  // to a value. What it is worth now is the base, and its fading starts again from now. Nothing else of the card changes.
  function nudge(state, wordId, dir, delta, params, to) {
    const c = card(state, wordId, dir);
    if (!c) return null;
    const before = conf(c, params);
    c.c = Math.min(1, Math.max(0, typeof to === 'number' ? to : before + delta));
    c.t = clock();
    if (params.halfLifeStart > 0 && !c.h) c.h = params.halfLifeStart;
    return { before: before, after: c.c };
  }

  // A sentence got right counts as having seen its words: their fading
  // starts again from now. Nothing else about the cards changes.
  function refresh(state, ids) {
    ids.forEach(function (id) {
      DIRS.forEach(function (d) { const c = card(state, id, d); if (c) c.t = clock(); });
    });
  }

  function markShown(state, wordId, params) {
    state.shown[wordId] = true;
    state.q++;
    remember(state, wordId, params);
  }

  // Applies an answer to the card's confidence, starting from what the card
  // is worth now, after fading. A right answer after a break shows the word
  // was not forgotten: the fading is undone before the gain, and the card
  // fades more slowly from then on. A wrong answer makes it fade faster.
  // `listen` marks a listening card: a right answer notes the word as
  // understood by ear, and a miss costs little, because not catching a word
  // by ear is not the same as having forgotten it.
  // `boost` multiplies the gain of a right answer (a fast one earns more).
  // less: taken off the gain rate before anything else (0.05 for each backspace), never below zero.
  function answer(state, wordId, dir, gradeName, params, listen, boost, less) {
    const c = card(state, wordId, dir);
    if (listen && gradeName === 'correct') { state.heard = state.heard || {}; state.heard[wordId] = true; }
    if (listen && gradeName === 'wrong') gradeName = 'heardWrong';
    const fading = params.halfLifeStart > 0;
    const before = conf(c, params), stored = c.c, h = halfLife(c, params);
    // Right after a rest of the whole word: the proof that mastering needs.
    // A wrong answer takes it away again.
    const rested = lastAnswered(state, wordId);
    state.proof = state.proof || {};
    if (gradeName === 'correct' && rested && clock() - rested >= Math.max(0, params.masterGap) * 60000) state.proof[wordId] = true;
    if (gradeName === 'wrong') delete state.proof[wordId];
    const gapped = fading && !!c.t && daysSince(c) >= Math.max(0, params.gapShare) * h;
    // Asked again within moments, the answer is still fresh in mind: a smaller gain.
    const quick = params.quickWindow > 0 && !!rested && clock() - rested < params.quickWindow * 60000 &&
      !(state.first && state.first[wordId]);   // not for the one answer a word known at first sight still owes
    // Mastered once and faded since: relearning is quicker than learning.
    const was = !!(state.ever && state.ever[wordId]) && !isMastered(state, wordId, params);
    const gain = Math.min(1, Math.max(0, params.gain - (less > 0 ? less : 0)) * (quick ? Math.min(1, Math.max(0, params.quickFactor)) : 1) * (boost > 0 ? boost : 1) * (was && params.rustyBoost > 1 ? params.rustyBoost : 1));
    if (was) c.back = gradeName === 'correct' || gradeName === 'almost';   // answered right since it faded: catching up
    else delete c.back;
    let refunded = false;
    if (gradeName === 'correct') {
      const base = gapped ? Math.max(before, stored) : before;
      refunded = base - before > 0.005;
      c.c = base + gain * (1 - base);
      if (gapped) c.h = Math.min(Math.max(params.halfLifeStart, params.halfLifeMax), h * Math.max(1, params.halfLifeGrowth));
    } else if (gradeName === 'almost') c.c = before + gain * params.almostFactor * (1 - before);
    else if (gradeName === 'article') c.c = before * Math.min(1, Math.max(0, params.articleFactor));
    else if (gradeName === 'heardWrong') c.c = before * Math.min(1, Math.max(0, params.listenWrongFactor));
    else {
      c.c = before * params.wrongFactor;
      if (fading) c.h = Math.max(params.halfLifeStart, h / Math.max(1, params.halfLifeGrowth));
    }
    c.c = Math.min(1, Math.max(0, c.c));
    // Several right answers to this card in a short time: it steps aside for
    // a while, whatever its confidence, so other words get their turn.
    const burst = Math.round(params.burstCount), span = params.burstWindow * 60000;
    if (gradeName === 'correct' && burst > 0 && span > 0) {
      c.ok = (c.ok || []).filter(function (t) { return clock() - t < span; });
      c.ok.push(clock());
      if (c.ok.length >= burst) { c.block = clock() + span; c.ok = []; }
    }
    c.t = clock();
    if (fading && !c.h) c.h = params.halfLifeStart;
    if (gradeName === 'wrong') c.wrong++; else c.right++;
    c.miss = gradeName === 'wrong' ? (c.miss || 0) + 1 : 0; // misses in a row
    state.q++;
    c.last = state.q;
    // Asked often enough lately: the word rests for a while, right or wrong (variety over drilling)
    if (params.freezeCards > 0) {
      const asks = state.asks || (state.asks = {}), a = asks[wordId] || (asks[wordId] = { d2e: 0, e2d: 0, n: 0 });
      a[dir] = (a[dir] || 0) + 1; a.n++;
      if (a[dir] >= (params.freezeSame || 2) || a.n >= (params.freezeTotal || 3)) {
        (state.frozen || (state.frozen = {}))[wordId] = state.q + Math.round(params.freezeCards);
        delete asks[wordId];
      }
    }
    if (state.run && state.run.dir === dir) {
      state.run.left--;
      if (state.run.left === 0) state.runsDone = (state.runsDone || 0) + 1;   // a run finished: the picture round counts them
      if (gradeName === 'correct') (state.run.done = state.run.done || []).push(wordId);
    }
    remember(state, wordId, params);
    // A word known at first sight has only its German left to prove: the
    // first right answer that brings it to the mastered confidence masters
    // the word there and then, without the rest that other words need. A
    // wrong answer makes it a word like any other.
    if (state.first && state.first[wordId]) {
      // the side it still owes, written right at once: proven like the other side was (it started below a friend)
      if (gradeName === 'correct' && dir === 'e2d') c.c = Math.max(c.c, params.knownConfidence + gain * (1 - params.knownConfidence));
      if (gradeName === 'wrong') delete state.first[wordId];
      else if (gradeName === 'correct' && thresholdMet(state, wordId, params)) { state.proof[wordId] = true; delete state.first[wordId]; }
    }
    state.ever = state.ever || {};
    if (isMastered(state, wordId, params)) {
      // how hard the word was to make stick says a little about the level: few misses a bit harder, many a bit easier
      if (!state.ever[wordId] && params.skillStick > 0) {
        const miss = DIRS.reduce(function (n, d) { const k = card(state, wordId, d); return n + (k ? k.wrong || 0 : 0); }, 0);
        if (miss <= 1) state.skill = Math.min(3, skillOf(state, params) + params.skillStick);
        else if (miss >= 4) state.skill = Math.max(0, skillOf(state, params) - params.skillStick);
      }
      state.ever[wordId] = true;
    }
    return { before: before, after: c.c, blocked: c.block > clock(), refunded: refunded, quick: quick && (gradeName === 'correct' || gradeName === 'almost'), halfLife: fading ? halfLife(c, params) : 0 };
  }

  // A weak card: low confidence and missed several times running.
  function isWeak(state, wordId, dir, params) {
    const c = card(state, wordId, dir);
    return !!c && conf(c, params) < params.weakBelow && (c.miss || 0) >= Math.max(1, Math.round(params.weakMisses));
  }

  // How well a card is known, as a name. A ladder by confidence (stranger,
  // familiar, friend), then by the word as a whole (close = mastered, old =
  // mastered and fading slowly). Two names tell a story the number cannot:
  // trouble (low and missed several times running) and rusty (mastered once,
  // faded since), so a word that was mastered never falls back down the ladder.
  // The name of a word on the ladder. It belongs to the whole word, not to
  // one direction: the weaker side decides, so the name is the same whichever
  // way the word is asked.
  function rank(state, wordId, dir, params) {
    const ds = dirsOf(state, wordId).filter(function (d) { return !!card(state, wordId, d); });
    if (!ds.length) return 'stranger';
    if (ds.some(function (d) { return isWeak(state, wordId, d, params); })) return 'trouble';
    if (isMastered(state, wordId, params)) {
      let days = Infinity;
      ds.forEach(function (d) { days = Math.min(days, halfLife(card(state, wordId, d), params)); });
      return params.halfLifeStart > 0 && days >= params.oldFriendDays ? 'old' : 'close';
    }
    if (state.ever && state.ever[wordId]) {
      // Answered right since it faded, and not long ago, in either direction: on its way back.
      const back = ds.some(function (d) { const c = card(state, wordId, d); return c.back && (!(params.halfLifeStart > 0) || daysSince(c) < halfLife(c, params)); });
      return back ? 'catching' : 'rusty';
    }
    if (isFriend(state, wordId, params)) return 'friend';   // its meaning known: the same rule as the friends count
    let v = 1;
    ds.forEach(function (d) { v = Math.min(v, conf(card(state, wordId, d), params)); });
    return v < params.familiarAt ? 'stranger' : 'familiar';
  }

  // How many words are friends or more: every direction at the friend
  // confidence. The size of the vocabulary that is really known.
  // A friend or more: a close friend always counts, also while its confidence fades during a rest.
  // A word that lost touch (a close friend once, faded since) stays a friend too: it is still counted while it comes back.
  // A friend: its meaning known (German → English at the friend confidence). The other way only matters for a close friend.
  function isFriend(state, id, params) {
    if (isMastered(state, id, params) || (state.ever && state.ever[id])) return true;
    const m = card(state, id, 'd2e');
    if (m) return conf(m, params) >= params.friendAt;
    const ds = dirsOf(state, id);
    return ds.length > 0 && ds.every(function (d) { const c = card(state, id, d); return !!c && conf(c, params) >= params.friendAt; });
  }
  function tier(v, params) { return v >= params.masteredAt ? 3 : v >= params.friendAt ? 2 : v >= params.familiarAt ? 1 : 0; }
  function friends(state, params) {
    let n = 0;
    state.introduced.forEach(function (id) { if (isFriend(state, id, params)) n++; });
    return n;
  }

  // Every direction the word has at the mastered confidence.
  function thresholdMet(state, wordId, params) {
    return dirsOf(state, wordId).every(function (d) {
      const c = card(state, wordId, d);
      // a proven card that rests between reviews still counts, though it fades
      return c && (conf(c, params) >= params.masteredAt || atRest(c, params));
    });
  }
  // When the word was last answered, in either direction.
  function lastAnswered(state, wordId) {
    let t = 0;
    DIRS.forEach(function (d) { const c = card(state, wordId, d); if (c && c.t > t) t = c.t; });
    return t;
  }
  // Mastered: the confidence, plus one right answer given after a rest.
  function isMastered(state, wordId, params) {
    return thresholdMet(state, wordId, params) && (!(params.masterGap > 0) || !!(state.proof && state.proof[wordId]));
  }
  // The confidence is there and only the right answer after a rest is missing.
  function isPending(state, wordId, params) {
    return params.masterGap > 0 && thresholdMet(state, wordId, params) && !(state.proof && state.proof[wordId]);
  }
  function isDue(state, wordId, params) {
    return isPending(state, wordId, params) && clock() - lastAnswered(state, wordId) >= params.masterGap * 60000;
  }

  // Words in play that still need work. A word that only waits for its rest
  // is not counted, so it does not hold new words back.
  function unfinished(state, params, only) {
    return inPlay(state, only).filter(function (id) { return !thresholdMet(state, id, params) && !(state.eased && state.eased[id]); }).length;   // a beginner's step words do not hold new words back
  }

  function stats(state, words, params, only, key) {
    const byId = {};
    words.forEach(function (w) { byId[w.id] = w; });
    let mastered = 0, a1 = 0;
    const a1Total = params.a1Total > 0 ? params.a1Total :
      words.filter(function (w) { return w.lvl === 'A1'; }).length;
    let refresh = 0, pending = 0;
    state.introduced.forEach(function (id) { if (isPending(state, id, params)) pending++; });
    state.introduced.forEach(function (id) {
      if (!isMastered(state, id, params)) { if (state.ever && state.ever[id]) refresh++; return; }
      mastered++;
      if (byId[id] && byId[id].lvl === 'A1') a1++;
    });
    return {
      mastered: mastered,
      refresh: refresh,           // mastered once, faded since
      pending: pending,           // confidence reached, waiting for the right answer after a rest
      a1Mastered: a1,
      a1Total: a1Total,
      a1Percent: a1Total > 0 ? Math.min(100, (100 * a1) / a1Total) : 0,
      pool: inPlay(state, only).length,
      remaining: (only ? words.filter(function (w) { return only[w.id]; }).length : words.length) - inPlay(state, only).length,
      windowAverage: windowAverage(state, params, only),
      unfinished: unfinished(state, params, only),
      wave: waveInfo(state, params, key), // starting waves still pending for this mode, or null
      answered: state.q
    };
  }

  // ---- group rounds (app.js groupInfo): when a card is done for the round, and which cards count toward its 100%.
  // Not part of the confidence maths: a card done for the round keeps its own confidence.
  // One answer right in the round is enough, also after misses, and an "almost" too (a near miss, a second try, a hint).
  // A practice retype never counts.
  function groupHit(grade, practice) { return !practice && (grade === 'correct' || grade === 'almost'); }
  // Only German → English (d2e) counts toward a word group's 100%: the other way may still come, it never holds the group up.
  // Sentence parts and tense forms always count. The beginner's steps (starter) keep both ways: they meet each word from English first.
  function groupCounts(c, starter) { return !!starter || c.ss !== undefined || c.dir !== 'e2d'; }
  // How far a group is (0..1): its counted cards, each up to the target t
  function groupProgress(cards, t, starter) {
    let use = cards.filter(function (c) { return groupCounts(c, starter); });
    if (!use.length) use = cards;
    if (!use.length) return 0;
    return use.reduce(function (sum, c) { return sum + Math.min(c.v, t) / t; }, 0) / use.length;
  }
  // ---- a group practised again (the "Practice again" button of its end card): each of its cards ({ id, dir }) asked once,
  // in a shuffled order, never the same word twice in a row when it can be helped. rnd: a random source (Math.random).
  // The run: { q: the cards still to come, n: how many in all, done: how many answered }.
  function againRun(cards, rnd) {
    const r = rnd || Math.random, q = cards.map(function (c) { return { id: c.id, dir: c.dir }; });
    for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), x = q[i]; q[i] = q[j]; q[j] = x; }
    for (let i = 1; i < q.length; i++) {   // the same word as the one before: swap in the next card of another word
      if (q[i].id !== q[i - 1].id) continue;
      for (let j = i + 1; j < q.length; j++) if (q[j].id !== q[i - 1].id) { const x = q[i]; q[i] = q[j]; q[j] = x; break; }
    }
    return { q: q, n: q.length, done: 0 };
  }
  // The next card of the run (taken off its list), or null when none is left
  function againNext(run) { return run && run.q.length ? run.q.shift() : null; }
  // A card of the run answered (right or not: each is asked once)
  function againAnswered(run) { if (run) run.done = Math.min(run.n, (run.done || 0) + 1); }
  // How far the run is (0..1): the cards answered
  function againShare(run) { return run && run.n ? Math.min(1, (run.done || 0) / run.n) : 0; }
  // The run is over: nothing left to ask
  function againOver(run) { return !run || !run.q.length; }
  // The group bar's fill (0..1) after a change: the real share, but a step forward is never thinner than `step`
  // (so each one is seen), and the bar never runs more than `lead` ahead of the real share; full only when it is.
  // prev: { show, real } as last drawn (null: draw it as it is).
  function barShow(prev, real, step, lead) {
    if (real >= 1) return 1;
    if (!prev) return real;
    const s = step === undefined ? 0.025 : step, l = lead === undefined ? 0.04 : lead;
    const want = real > prev.real + 1e-6 ? Math.max(real, prev.show + s) : prev.show;   // forward: at least a step; else it holds
    return Math.max(real, Math.min(want, real + l, 0.99));
  }

  // ---- the ease break: a hard stretch gets a short rest. The regular word cards answered are looked at in blocks of 4:
  // a block with fewer than 2 right (an "almost" counts as right) makes the next card a break, but never sooner than
  // 8 such cards after the last break. ease = { h: the answers since the last break (1 right, 0 not; at most 8 kept),
  // n: cards since the last break (null: no break yet), last: 'lagoon' | 'pics' | '', due: a break comes next }.
  const EASE_BLOCK = 4, EASE_GAP = 8;
  function easeClean(x) {
    x = x && typeof x === 'object' ? x : {};
    const h = Array.isArray(x.h) ? x.h.map(function (v) { return v ? 1 : 0; }) : [];
    return { h: h.slice(h.length > 2 * EASE_BLOCK ? h.length - EASE_BLOCK - h.length % EASE_BLOCK : 0), n: typeof x.n === 'number' && x.n >= 0 ? x.n : null,
      last: x.last === 'lagoon' || x.last === 'pics' ? x.last : '', due: !!x.due };
  }
  // history: the answers since the last break (or the start), the newest last; sinceBreak: cards since the last break (null: none yet)
  function easeDue(history, sinceBreak) {
    const k = (history || []).length;
    if (!k || k % EASE_BLOCK) return false;   // only when a block of 4 is complete
    if (sinceBreak !== null && sinceBreak !== undefined && sinceBreak < EASE_GAP) return false;
    return history.slice(-EASE_BLOCK).filter(function (v) { return v; }).length < 2;
  }
  // one regular card answered: true when the next card is a break
  function easeRecord(ease, right) {
    ease.h.push(right ? 1 : 0);
    if (ease.h.length > 2 * EASE_BLOCK) ease.h = ease.h.slice(EASE_BLOCK);   // the blocks stay in step
    if (ease.n !== null) ease.n++;
    if (easeDue(ease.h, ease.n)) ease.due = true;
    return ease.due;
  }
  // which break: the lagoon or 3 pictures, taking turns when both can come (the first one by chance); '' when neither can
  function easePick(last, lagoon, pics, rnd) {
    if (lagoon && pics) return last === 'lagoon' ? 'pics' : last === 'pics' ? 'lagoon' : ((rnd || Math.random)() < 0.5 ? 'lagoon' : 'pics');
    return lagoon ? 'lagoon' : pics ? 'pics' : '';
  }
  // a break taken (or let go, when none could come): its window starts again
  function easeTaken(ease, kind) {
    ease.h = []; ease.due = false;
    if (kind) { ease.n = 0; ease.last = kind; }
  }

  // ---- the picture round: after each cycle of directions (a run German → English, then one English → German) a few
  // single pictures of words in play. state.runsDone counts the runs finished; pr = { at: runsDone when the last round
  // came or was let go, seen: { picture: card number when it was last shown } }.
  function runEnd(state) {   // a run cut short (nothing left in its direction): it counts as finished
    if (state.run && state.run.left > 0) state.runsDone = (state.runsDone || 0) + 1;
    if (state.run) state.run.left = 0;
  }
  function picRoundClean(x) {
    x = x && typeof x === 'object' ? x : {};
    const seen = {};
    if (x.seen && typeof x.seen === 'object') Object.keys(x.seen).forEach(function (f) { if (typeof x.seen[f] === 'number' && isFinite(x.seen[f])) seen[f] = x.seen[f]; });
    return { at: +x.at || 0, seen: seen };
  }
  // true when a full cycle (2 runs) has finished since the last round
  function picRoundDue(pr, runsDone) { return (runsDone || 0) - (pr.at || 0) >= 2; }
  // the round came, or was let go (a group round, the steps, by voice, no pictures, an ease break just now): the count starts again
  function picRoundReset(pr, runsDone) { pr.at = runsDone || 0; }
  // what the round does now: '' not due (or switched off), 'wait' (a sentence round under way or just over, a game open:
  // a card first), 'skip' (a group round, the steps, by voice, a narrowed practice: let go), 'go'.
  // o = { on, sentences, busy, blocked }
  function picRoundWhen(pr, runsDone, o) {
    if (!o.on || !picRoundDue(pr, runsDone)) return '';
    if (o.sentences || o.busy) return 'wait';
    return o.blocked ? 'skip' : 'go';
  }
  // a picture may come again only gap cards after it was last shown (now: cards shown so far)
  function picFresh(seen, f, now, gap) { return !(seen && typeof seen[f] === 'number') || now - seen[f] >= gap; }
  // cands: [{ id, f }] (a word in play and its picture), in any order. The fresh ones, one per picture, the longest
  // unseen first (never seen: first of all, as given). Up to k of them, or more when k is not given (to try in turn).
  function picRoundPick(cands, seen, now, gap, k) {
    const used = {}, out = [];
    (cands || []).filter(function (c) { return picFresh(seen, c.f, now, gap); })
      .map(function (c, i) { return { c: c, t: seen && typeof seen[c.f] === 'number' ? seen[c.f] : -Infinity, i: i }; })
      .sort(function (a, b) { return (a.t - b.t) || (a.i - b.i); })
      .forEach(function (x) { if (!used[x.c.f] && (k === undefined || out.length < k)) { used[x.c.f] = true; out.push(x.c); } });
    return out;
  }

  // ---- a word of a sentence, as its tile shows it (höre, Tage), to a word of the game (hören, Tag): for its meaning.
  // cands: the sentence's own words [{ id, de, forms }] (forms: a verb's forms, may be "habe gemacht");
  // all: { lowercased word: id } of every word; low: how words are lowercased. The sentence's word itself or one of
  // its forms first, then any word written the same, then a sentence word it starts like (at most 2 letters differ at
  // each end: höre → hören, Tage → Tag, not sie → sieben). null: not known.
  function tokenWord(tok, cands, all, low) {
    low = low || function (s) { return String(s).toLowerCase(); };
    const t = low(tok);
    let hit = null;
    (cands || []).forEach(function (c) { if (!hit && low(c.de) === t) hit = c.id; });
    (cands || []).forEach(function (c) {
      if (!hit && (c.forms || []).some(function (f) { return String(f).split(' ').some(function (x) { return low(x) === t; }); })) hit = c.id;
    });
    if (!hit && all && Object.prototype.hasOwnProperty.call(all, t)) hit = all[t];
    let best = 0;
    if (!hit) (cands || []).forEach(function (c) {
      const d = low(c.de);
      let k = 0;
      while (k < d.length && k < t.length && d[k] === t[k]) k++;
      if (k >= 3 && d.length - k <= 2 && t.length - k <= 2 && k > best) { best = k; hit = c.id; }
    });
    return hit || null;
  }

  // ---- a sentence's own confidence, and the card form it brings (easy to hard):
  // heard ordering (🔊, tiles) → seen ordering (English shown, tiles) → read (German → English typed)
  // → listen (heard German → English typed) → write (English → German typed, the hardest).
  // A sentence keeps { v, last, n, h }: the value at its last answer, that time, its answers, and its half-life in days.
  const SENT = {
    start: 0.15,      // a new sentence: heard ordering
    seenAt: 0.35,     // from here: seen ordering (two clean passes from the start)
    readAt: 0.6,      // from here: typed, read (all its words mastered); a saved "ordered right" starts here
    listenAt: 0.72,   // from here: listen
    writeAt: 0.84,    // from here: write
    gainOrder: 0.1, gainOrderSlip: 0.04, lossOrder: 0.08,   // an ordering card: no slip, 1-2 slips, 3 or more slips
    gainTyped: 0.06, gainTypedAlmost: 0.03, lossTyped: 0.12, // a typed card: right, close enough, wrong (about one form down)
    orderCap: 0.65,   // ordering alone lifts a sentence only just into the typed forms
    floor: 0.35,      // fading with time stops here: a sentence forgotten comes back as seen ordering, not lower
    h0: 7, hGrow: 1.3, hMin: 3, hMax: 120   // half-life in days: grows on a clean pass, shrinks on a miss
  };
  function sentRound(x) { return Math.round(x * 1000) / 1000; }
  // How the player's last sentences went (hist: 1 clean, 0 a slip or a miss, newest last): 2 the last 4 all clean,
  // 1 three of the last 4, 0 otherwise (or fewer than 4 yet). A player who does them well skips the easy forms.
  function sentLevel(hist) {
    const h = (hist || []).slice(-4);
    if (h.length < 4) return 0;
    const n = h.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0);
    return n === 4 ? 2 : n === 3 ? 1 : 0;
  }
  // A sentence met for the first time. long: too many words to order: it starts at the first typed form.
  // lvl (sentLevel): 1 starts at seen ordering, 2 at the first typed form (seen ordering while typing is not open).
  function sentNew(long, lvl) { return { v: long || lvl >= 2 ? SENT.readAt : lvl === 1 ? SENT.seenAt : SENT.start, last: 0, n: 0, h: SENT.h0 }; }
  // What a sentence is worth now: above the floor it fades with time, like a word.
  function sentConf(rec, now) {
    if (!rec) return 0;
    const v = rec.v, h = Math.max(0.01, rec.h || SENT.h0);
    if (!rec.last || v <= SENT.floor) return v;
    const days = Math.max(0, ((now === undefined ? clock() : now) - rec.last) / DAY);
    return SENT.floor + (v - SENT.floor) * Math.pow(0.5, days / h);
  }
  // The card form for a value. o.hear: sound is on and there is a voice; o.typed: typing allowed (all words mastered,
  // not the English course); o.long: too long to order; o.voice: by voice (spoken cards, no tiles).
  // { kind: 'order' | 'read' | 'listen' | 'write' | 'speak', ear } or null (not now).
  function sentForm(v, o) {
    o = o || {};
    if (o.voice) return o.typed ? { kind: v >= SENT.listenAt ? 'speak' : 'read', ear: false } : null;   // by voice: German said → English said; from listen on, the other way
    if ((o.long || v >= SENT.readAt) && o.typed) {
      if (v >= SENT.writeAt) return { kind: 'write', ear: false };
      if (v >= SENT.listenAt && o.hear) return { kind: 'listen', ear: false };
      return { kind: 'read', ear: false };   // also listen without sound, and a long sentence below the typed forms
    }
    if (o.long) return null;   // too long to order, its words not all mastered yet: it waits
    return { kind: 'order', ear: v < SENT.seenAt && !!o.hear };   // without sound heard ordering is seen ordering
  }
  // An ordering card's slips to how it went
  function sentHow(slips) { return !slips ? 'clean' : slips <= 2 ? 'slip' : 'miss'; }
  // A heard ordering card's second part: the English sentence as tiles. Its words without the punctuation around them
  // (don't, it's, o'clock and well-known stay one tile); the first one small, unless it is I (I'm, I'll) or a name.
  // caps: { word: true } of words written with a capital inside a sentence (names).
  function enTiles(en, caps) {
    const out = String(en || '').split(/\s+/).map(function (x) {
      return x.replace(/^[„“”"»«‚‘’'(\[¿¡–—-]+|[.,!?;:"“”»«‘’')\]…–—-]+$/g, '');
    }).filter(function (x) { return /[0-9A-Za-zÀ-ÿ]/.test(x); });
    if (out.length) {
      const f = out[0];
      const keep = /^I(['’]|$)/.test(f) || (caps && caps[f]) || /^[A-Z]{2,}$/.test(f);
      if (!keep) out[0] = f.charAt(0).toLowerCase() + f.slice(1);
    }
    return out;
  }
  // A sentence answered: how 'clean' | 'slip' | 'miss'; order: it was an ordering card. Returns the new record.
  // lvl 2 (sentLevel, the last sentences all clean): a clean answer lifts the sentence at least to its next form.
  function sentAnswer(rec, how, order, now, lvl) {
    now = now === undefined ? clock() : now;
    rec = rec || sentNew(false);
    let v = sentConf(rec, now), h = Math.max(0.01, rec.h || SENT.h0);
    const v0 = v, jump = lvl >= 2 && how === 'clean' ? [SENT.seenAt, SENT.readAt, SENT.listenAt, SENT.writeAt].filter(function (x) { return x > v0; })[0] : undefined;
    if (order) {
      const up = how === 'clean' ? SENT.gainOrder : how === 'slip' ? SENT.gainOrderSlip : 0;
      if (up) { if (v < SENT.orderCap) v = Math.min(SENT.orderCap, Math.max(v + up, jump === undefined || jump > SENT.readAt ? 0 : jump)); } else v -= SENT.lossOrder;
    } else v = Math.max(v + (how === 'clean' ? SENT.gainTyped : how === 'slip' ? SENT.gainTypedAlmost : -SENT.lossTyped), jump === undefined ? 0 : jump);
    if (how === 'clean') h = Math.min(SENT.hMax, h * SENT.hGrow);
    if (how === 'miss') h = Math.max(SENT.hMin, h / SENT.hGrow);
    return { v: sentRound(Math.max(0, Math.min(1, v))), last: now, n: (rec.n || 0) + 1, h: sentRound(h) };
  }
  // A saved record, checked (null: not one)
  function sentClean(r) {
    if (!r || typeof r !== 'object' || typeof r.v !== 'number' || !isFinite(r.v)) return null;
    return { v: Math.max(0, Math.min(1, r.v)), last: +r.last || 0, n: +r.n || 0, h: +r.h > 0 ? +r.h : SENT.h0 };
  }
  // The earlier ladder (ord: 1 ordered right, -1 went wrong) to confidences: 1 at the first typed form, -1 at the start.
  function sentMigrate(ord, now) {
    const out = {};
    Object.keys(ord || {}).forEach(function (k) {
      if (ord[k] === 1) out[k] = { v: SENT.readAt, last: now, n: 1, h: SENT.h0 };
      else if (ord[k] === -1) out[k] = { v: SENT.start, last: now, n: 1, h: SENT.h0 };
    });
    return out;
  }

  return {
    SENT: SENT, sentLevel: sentLevel, sentNew: sentNew, sentConf: sentConf, sentForm: sentForm, sentHow: sentHow, enTiles: enTiles, sentAnswer: sentAnswer, sentClean: sentClean, sentMigrate: sentMigrate,
    tokenWord: tokenWord, easeClean: easeClean, easeDue: easeDue, easeRecord: easeRecord, easePick: easePick, easeTaken: easeTaken,
    picRoundClean: picRoundClean, picRoundDue: picRoundDue, picRoundReset: picRoundReset, picRoundWhen: picRoundWhen, picFresh: picFresh, picRoundPick: picRoundPick,
    groupHit: groupHit, groupCounts: groupCounts, groupProgress: groupProgress,
    againRun: againRun, againNext: againNext, againAnswered: againAnswered, againShare: againShare, againOver: againOver, barShow: barShow,
    DEFAULTS: DEFAULTS, DIRS: DIRS, DIGRAPH: DIGRAPH, PACE: PACE, pace: pace,
    align: align, tolerance: tolerance, lookalike: lookalike, normEn: normEn, normDe: normDe, normHe: normHe, grade: grade, display: display, halfHint: halfHint, hintSide: hintSide, helpStage: helpStage, tilesBooking: tilesBooking,
    newState: newState, reconcile: reconcile, expandIfReady: expandIfReady, windowAverage: windowAverage,
    pick: pick, markShown: markShown, answer: answer, isMastered: isMastered, isWeak: isWeak, stats: stats, card: card,
    isFriend: isFriend, knownAtSight: knownAtSight, fastLimit: fastLimit, fastFor: fastFor, adventureWords: adventureWords, adopt: adopt, refresh: refresh, waveInfo: waveInfo,
    focusSize: focusSize, weakest: weakest, rank: rank, friends: friends, difficulty: difficulty, introduce: introduce, skillMove: skillMove, relevel: relevel, tenseTwins: tenseTwins, skillOf: skillOf,
    conf: conf, nudge: nudge, upgrade: upgrade, setClock: setClock, isPending: isPending, isDue: isDue
  };
});
