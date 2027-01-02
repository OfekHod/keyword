// KeyWord ladder: the game's one set of rules for what comes next, its type and its form.
// Pure logic, no DOM: it runs in the browser and in Node (test.js, tests/sim/ladder_sim.js).
//
// The whole idea in five lines:
// 1. Every card climbs one ladder, step by step. Right: one step up (a never-missed card skips the helped steps faster).
//    Missed: one step down. No percentages.
// 2. Each step has a gap, counted in cards: a card comes back when its gap is over. A small learning group cycles
//    (W cars), a small friend group takes turns (F cars), any other word now and then (R cars).
// 3. The session runs on a beat of 10 slots (W, F, R word cards, N new word, S a round of sentences or questions, P a picture...).
// 4. How the last answers went picks the beat: struggling, normal or strong. That is the only skill rule
//    (it also sets the size of the two groups).
// 5. The Lazy Lagoon, pictures, groups, tenses and the warm-up use the same ladder.
// 6. Days away: a side that holds fewer days than the player was away comes due; away much longer, it steps down one.
//
// Use: const S = Ladder.newState(); card = Ladder.next(S, course, rng); ... Ladder.answer(S, card, 'right').
// course: { words: [{ id, oneWay, pic }] in the order new words should come, sentences: [{ key, ids, long, hear }],
//   questions: [{ key, lvl, qids, aids, long }], grammar: [{ key, ids }] (gap sentences), singles: { id: picture },
//   scenes: [{ f, ids }], lagoon: { id: true } (words with a lagoon picture), known: { id: true } (words the player said
//   are known in the start's level check: never in the swipe bank), front: { id: true } (the words of the story the new
//   words lead to: never in the swipe bank; sentences with them first), sentences may hold a story's lines ({ story: true,
//   top: 1 }: put in order only) }.
// result: 'right' (first try) | 'almost' (a slip, or right at the second try) | 'wrong' | 'skip' ("I don't know").
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KW_LADDER = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Every knob, in one place.
  const DEFAULTS = {
    // ---- the word ladder: one per word and direction (d2e: German shown, its meaning typed; e2d: the German written)
    // step:     0 new      1          2             3            4 familiar   5 friend         6 mastered
    forms: {
      e2d: ['intro', 'tiles', 'halfStart', 'halfEnd', 'typed', 'typed', 'typed'],     // tiles: the word built from its parts
      d2e: ['intro', 'picture', 'halfStart', 'halfEnd', 'typed', 'listen', 'listen']  // picture: its picture picked (else the half
    },                                                                                 // word); listen: heard, its meaning typed
    noPicture: 'halfStart',   // the form of a 'picture' step for a word without a picture
    names: ['stranger', 'stranger', 'stranger', 'stranger', 'familiar', 'friend', 'close friend'],   // a word's name: its weaker side
    gaps: [1, 2, 3, 4, 5, 20, 40],   // cards until a card at this step comes again (step 6: a rare refresh)
    // ---- days away: a side at this step holds this many days; away longer it comes due, away 3 times longer it steps down one
    holdDays: [0, 1, 1, 2, 4, 10, 30],
    awayDown: 3,
    restDays: [1, 3, 7, 16, 60],   // (the owner) a friend got right on a word card rests so many days, longer each time in a row (rested)
    introNext: 2,         // a new word's first card comes this many cards after its intro (the other side one later)
    knownAtSight: { d2e: 5, e2d: 4 },   // a new word whose meaning was guessed right: its meaning a friend, the German familiar
    backAfter: 3,         // (the owner) a new word heard, written and understood: from the language you know this many cards later (askBack)
    qualAfter: 3,         // ... and its German typed this many cards later (the friend step: one right, a friend)
    // ---- a miss
    missGap: 4,           // a missed card comes back after this many cards, whatever its step
    missPair: 2,          // the foreign side below friend: a step down for every this many misses in a row
    missTop: 4,           // right after a miss a card is never above this step (a forgotten friend gets typing practice again)
    floor: 1,             // and never below this one (the new-word card is shown once)
    almostUpBelow: 4,     // an "almost" on a helped step (tiles, half word) counts as right
    almostPair: 2,        // from step 4 on: this many "almost" in a row count as one right (spelling slips do not block)
    friendGap: 10,        // shown the answer (a miss, a second try, a hint, a new word not known): no side reaches step 5 (friend) within this many cards of it
    cleanJump: 3,         // a card never missed yet climbs the helped steps (below 4) this many steps at a time
    parkMisses: 3,        // missed this many times in a row: the word rests ...
    parkCards: 30,        // ... for this many cards (no stuck loops); it does not hold new words back meanwhile
    wordSpacing: 3,       // at least this many cards between two cards of one word, when there is a choice
    sameFormMax: 2,       // at most this many word cards of one form in a row (tiles, tiles...), when there is a choice
    // ---- the two groups and new words
    // W cars: the learning group, the first maxLow words with a side below learnTop (in the order they came in; resting
    // ones aside). Only its sides that are due come; a side at learnTop waits for the other. A new word (an N slot)
    // always comes: into the group, its strongest word stepping out, first in line to come back
    // (makeRoom). The words beyond it wait their turn (after a break), so the group's words come back soon.
    maxLow: { struggling: 6, normal: 8, strong: 10 },
    bondLow: { struggling: 5, normal: 6, strong: 7 },   // Bond Lane's learning group (the owner: a focus set, the closest to a friend first)
    verbPlaces: 1,        // a verb's tense forms learned take one place of the learning group; at most this many verbs at once
    learnTop: 5,          // a word leaves the learning group when both sides reach this step (typed right without help once)
    // F cars: the friend group, this many words with both sides at learnTop or above, taking turns (the one seen longest
    // ago first, whatever its gap), so a friend comes back within the session. A side right at the top step rests; when
    // both did, the word leaves and the friend seen longest ago comes in. A friend missed drops back to the learning side.
    friendGroup: { struggling: 4, normal: 6, strong: 8 },
    // R cars: any word in play outside both groups, by chance (variety)
    chainMax: 6,
    chainRest: 6,         // after a full run: this many cards before another can start         // a run of new words (a new word known at sight brings the next at once, until 2 not known in a row): at most this many
    // (no daily limit on new words: a circle's end may ask explore / strengthen, rounds.js, answer({type:'choice'}))
    exploreRoom: 5,       // in the explore beat the learning group may grow by this many
    // ---- the beat: one letter per card slot. W a word of the learning group, F a word of the friend group, R any other
    // word in play, N new word, S a round (3 sentences or 3 questions, taking turns), P a scene or a hearing card
    // (taking turns), E an ease break (the lagoon or 3 pictures, taking turns). A slot that cannot be filled (no new word
    // allowed, no round fits) becomes a W; a W with nothing due takes an F, an F with no friend a W.
    // explore: the beat right after the player chose to explore new words.
    beats: { struggling: 'WWWWEWWFSWPWW', normal: 'WWNWWFSWRWPFW', strong: 'WNWFNWSWRNWFP', explore: 'NWNFWNWNFWNWW' },   // 13 slots: 3 more W each (more words moved toward friends)
    strongJump: 2,        // a strong player's right answer: this many steps up at once, below the friend step (step 4 to 5 is always one, typed)
                          // struggling: its S slot is a story only (the easiest form), else a word card
    lagoonEvery: 1,       // after every this many beats (0: never) a card between them, by turns: Market Pier (the delivery game),
                          // the Lazy Lagoon (the swipe card), then a "Who took the key?" case (suspect.js) when course.suspect(S)
                          // says one can be made (not struggling); one that cannot be played: the lagoon (breakCard)
    tierLook: 4,          // the skill tier: first-try answers of the last this many typed word cards (it reacts fast, and fades fast)
    tierMin: 4,           // fewer answers than this: normal
    tierFrom: 2,          // only cards at this step or above count for the tier (the first two helped steps are too easy to tell)
    tierAlmost: 0.5,      // an "almost" (a spelling slip) counts this much of a right answer for the tier
    strugglingBelow: 0.75, // under this share right: struggling (2.5 of 4 or less)
    strongFrom: 1,        // this share or more: strong (4 of 4, no help)
    // ---- sentences: heard order → seen order → one word of it typed; questions: tiles → pick → type gaps. (the owner) a whole
    // sentence is never typed: its pieces are put in order, however long it is, or one word is missing and typed
    sentForms: ['orderHeard', 'orderSeen', 'gap'],
    sentNeed: [1, 1, 4],           // the step every word of the sentence needs for each form
    qaForms: ['tiles', 'pick', 'type'],
    qaNeed: [1, 3, 4],             // the same for the answer's words of a question
    gramForms: ['gap'],            // grammar gap sentences (the third kind of round): the missing words typed
    gramNeed: [4],                 // every word of it familiar
    qaFriends: [0, 0, 40, 90, 160, 260],   // friends (meaning at step 5) that open question level 1..5 (qa.js)
    qaShare: 0.5,                  // at least this share of a question's own words in play
    talkShare: 0.3,                // a sentence or question with this share of its words met (in play or looked up, S.wanted) but not
                                   // all of them in play: usable at its first form only, put in order with its meaning shown (orderSeen,
                                   // tiles), so a card asks nothing of a word not met; its words shown count as met (S.wanted)
    qaWordEvery: 3,       // every this many new words, one is the missing word of the question closest to complete
                          // (questions need words like "heißen" that the course brings late; 0: off)
    qaEarly: 2,                    // the first this many question rounds: easy level-1 questions as tiles, whatever is in play
    roundSize: 3,
    roundKinds: ['qa', 'sent', 'gram'],   // the S slot's rounds take turns in this order (one that cannot be made: the next)
                          // (a story is not one of them: it ends every beat, before its game; storyEvery)
    storyEvery: true,     // every beat ends with a story (when course.story(S) says one can be shown), then the game between beats
                          // story: a story (story.js), when course.story(S) says one can be shown now; struggling: only the story turns
                          // (a "Who took the key?" case, suspect.js: the card between beats, its turn with the lagoon: lagoonEvery)
    roundGaps: [1, 2, 3, 5, 8],    // rounds until a sentence or question at this step comes again
    strongStart: 1,                // a strong player's new sentences and questions start this many steps higher
    // ---- pictures and the lagoon
    picGap: 30,           // cards before the same picture may come again
    picLift: 2,           // a word found in a picture climbs its meaning side up to this step (recognising is not recalling)
    lagoonSwipes: 10,     // swipes in a lagoon round (the swipe break: 10 swipes)
    lagoonTop: 2,         // the lagoon plays own words up to this step (their meaning side), and the bank's words (not in play)
    // The swipe bank (S.bank): the Swipe game's words to explore, words the player does not know yet. Each with a picture,
    // from a little further on in the course (the next new words stay the regular game's), never a word in play or one
    // the player said is known (course.known: the start's level check). While in the bank the regular game does not bring the word (nextNewWord);
    // it leaves only by its word check, and then the bank takes the next one from the course (it stays at its size).
    lagoonBank: 20,       // words in the bank
    lagoonBankSkip: 6,    // the bank starts past the next this many new words of the course (the ones the game brings next)
    lagoonOwn: 0,         // (the owner: Speed Dating is new words only, its own vocabulary) a round: this many own words (in play, steps 1..lagoonTop, the weakest first), once each: easy wins;
    lagoonTwice: 2,       // the rest bank words, each this many times in the round (about 4 of them; 5 when there is no own word)
    lagoonRight: 2,       // a bank word: this many right swipes in a row (one round or more; a wrong one starts again): its next
                          // card is its word check (its picture, four English words)
    lagoonChecks: 3,      // at most this many word checks in a round, never the first card, never two running
    lagoonFocusAt: 6,     // (the owner: a round played all right brings 2 or 3 new words) after this many swipes of a round,
    lagoonFocus: 3,       // only this many of its bank words, the closest to their word check (lagoonRound)
    lagoonJoin: { d2e: 4, e2d: 4 },   // its word check passed: it joins at free typing on both sides (two right typed answers: a friend;
                          // a miss steps back as ever). Missed check: back to 0 right, it stays
    lagoonGrammarFrom: 3, // the lagoon's grammar cards use only words at this step or above
    // ---- groups and the warm-up: the same rules, only the group's words
    groupDone: 4,         // a group is done when every card of its words is at this step
    warmDone: 2,          // the warm-up's five words: done when each card climbed once
    groupLetGo: 3,        // a card asked this many times in a group round is let go for the round (no endless loop)
    // blending in (app.js: every group round and warm-up is played light, at warmDone): every side is asked at least once,
    // right or wrong, and never in a form above this step (pictures, picking, word parts; no full typing). A side above it,
    // asked in the lighter form: a right answer keeps its step (an easy form lifts nothing), a miss counts as any miss.
    groupForm: 2,
    // ---- tenses: each verb form is a card of its own on the same ladder (dir 'tense'), brought in when its part opens
    tenseSpread: 2,       // the forms of a part come due this many cards apart
    lagoonAfterWarm: true, // the lagoon card right after the warm-up
    // ---- rides (rides.js): a session is made of rides the player picks. A word ride plays the cards of this ladder with
    // its own beat, counts its cards (S.ride.n), and takes no break between beats (no story, game or case card).
    // stranger (Stranger Express): its first `show` new words are shown first (rides.js), then one beat of `len` slots with
    //   at least 4 N; the run of new words (chainMax) goes on as ever: a run still on at card `len` runs on, `more` cards at most.
    // friends (Friendship Line): the tier beats, one after another, until `goal` new friends or `len` cards, whichever comes first (the owner; as long as Stranger Express).
    // mystery (Small Talk Express; the id of the old Mystery Ride, kept for the saves): sentences and questions (S slots, a
    //   round of 3 each: `kinds` in turn, none longer than the cards left) of the words met only, and one word card in the
    //   middle (the owner: the weakest word, at its own step); `len` cards. The phone rings after its last card (rides.js, call.js). Opens with at least `pool`
    //   sentences and questions that can be made of the words met (talkPool, sentences and questions mixed); with fewer than
    //   `full` of them the ride is `short` cards (a round of the 2 or 3 there are, word cards when none can be made).
    // time (Time Traveller): `len` stations, all about one verb's tenses: its one matching board first (app.js, timeWarm
    //   counts it), then a deck of tense cards of that verb only (timeDeck: which time is it?, pick the form, type the form).
    //   The first ride of a verb's tense: its intro cards (tintro, one per form asked) before the board, inside the `len`.
    rides: {
      // (the owner) `first`: the sizes of a ride the first time it is ridden (rides.js passes it: never taken), smaller to
      // take in; from the second time on, the regular ones. Speed Dating's 8 first swipes: rides.js swipes().
      stranger: { len: 8, more: 3, show: 3, beat: 'NWWNWWNW', first: { len: 6, beat: 'NWNWNW' } },   // (the owner: 8 cards, 3 new words, each seen again twice; the first time 6, once)
      friends: { goal: 3, len: 8, beat: 'WWFWWRWWFWWR', first: { goal: 2, len: 6 } },   // Bond Lane: words met only (no new word, no tense form, no round), until 3 friends or 8 cards (the first time 2 or 6), whichever comes first (the owner)
      // (the owner) the two as one ride, Bond Lane (rides.js; rideStart's join): its first `meet` cards by Stranger Express's rules, the rest
      // by Bond Lane's, no goal of friends; the station's words met already: all of its cards Bond Lane's
      // (the owner) five words swiped, all five on the ride (deckJoin); meet: without a swipe deck (its five introduced, each asked, and the other stations' cards between)
      bond: { len: 16, meet: 13, show: 5, beat: 'NWNWNWNWNWWWW', first: { len: 12, meet: 6, show: 3, beat: 'NWNWNW' } },
      mystery: { len: 7, short: 6, full: 6, beat: 'SSSSSSSS', kinds: ['qa', 'sent'], pool: 2, callAt: 3, first: { len: 4, short: 4 } },   // (the owner: 7 cards, the phone rings after the 3rd; the first time 4)
      time: { len: 8, beat: 'WWWWWWWW', deck: ['twhen', 'tpick', 'tense', 'tpick', 'twhen', 'tpick', 'tense'] }
    }
  };

  const DIRS = ['d2e', 'e2d'];

  function newState(params) {
    return {
      v: 1, p: Object.assign({}, DEFAULTS, params || {}),
      n: 0,             // cards shown so far: the clock of every gap
      items: {},        // 'id|dir' → { id, dir, step, due, miss, almost, asks, right, wrong }
      words: {},        // id → { at: card it came in, from: 'intro' | 'lagoon' | 'group' }
      park: {},         // id → the card it rests until
      hist: [],         // 1/0: first-try answers of the word cards, newest last
      beat: '', at: 0, beats: 0, tier: 'normal', started: false,
      picTurn: 0, easeTurn: 0, roundTurn: '', rounds: 0, qaRounds: 0,
      bank: null,       // the swipe bank: id → { ok: right swipes in a row, last: the swipe it was last swiped (S.lagN), n: swipes }
                        // (null: made at its first use; an old save's S.lag, the words on their way in then, go into it first)
      lagN: 0,          // swipes so far in the Swipe game (the bank's clock: least recently swiped first)
      sents: {}, qas: {}, grams: {}, lastRound: [], recent: [], forms: [], seenPic: {}, queue: [], group: null,
      sSlots: 0,        // S slots so far
      wanted: []        // words looked up (a word tapped for its meaning) not in play yet: the next new words, in this order
    };
  }
  // A saved state made whole again (fields added since it was saved; the knobs back to the shipped ones, a set one kept)
  function fix(S, params) {
    const fresh = newState(params);
    if (!S || typeof S !== 'object' || !S.items || !S.words) return fresh;
    Object.keys(fresh).forEach(function (k) { if (S[k] === undefined) S[k] = fresh[k]; });
    S.p = Object.assign({}, DEFAULTS, params || {});
    dropEasy(S);
    return S;
  }
  // (the owner) words that are no part of the vocabulary any more (easy.js): out of the game, whatever it knew of them; what was there, to be kept aside
  function take(S, is) {
    const was = {}, own = function (o, f) { Object.keys(o || {}).forEach(function (k) { const id = k.split('|')[0].split('@')[0].split('#')[0]; if (is[id]) { (was[f] = was[f] || {})[k] = o[k]; delete o[k]; } }); };
    ['words', 'items', 'bank', 'park', 'lag', 'seenPic', 'ever'].forEach(function (f) { own(S[f], f); });
    if (S.wanted) S.wanted = S.wanted.filter(function (id) { return !is[id]; });
    if (S.order) S.order = S.order.filter(function (id) { return !is[id]; });
    if (S.queue) S.queue = S.queue.filter(function (c) { return !c || !(is[c.id] || (c.ids || []).some(function (x) { return is[x]; })); });
    return was;
  }
  // (the owner) a level's few easy words (a man, a woman, tall, short), assumed known and asked from the first ride on, are no more: in a
  // game that has them, never answered, they are new words again, taught at their stations (one seen in a line: waiting for its card, still
  // met). A game at A2, its A1 words resting for good: they rest too. The words answered stay the player's
  function dropEasy(S) {
    const all = Object.keys(S.words).filter(function (id) { return S.words[id] && S.words[id].from === 'known'; }), park = S.park || (S.park = {});
    const rests = function (id) { return (park[id] || 0) > S.n + 1e6; }, a2 = all.some(rests), gone = {};
    all.forEach(function (id) {
      const w = S.words[id]; if (rests(id) || (a2 && w.seen)) return;
      if (a2) { park[id] = S.n + 1e9; DIRS.forEach(function (d) { const it = S.items[key(id, d)]; if (it) it.due = S.n + 1e9; }); return; }
      if (w.seen) { S.wanted = S.wanted || []; if (S.wanted.indexOf(id) < 0) S.wanted.push(id); }
      delete S.words[id]; delete park[id]; DIRS.forEach(function (d) { delete S.items[key(id, d)]; }); gone[id] = true;
    });
    if (S.queue) S.queue = S.queue.filter(function (c) { return !c || !(gone[c.id] || (c.ids || []).some(function (x) { return gone[x]; })); });
  }

  // ---------------------------------------------------------------- reading the state
  function key(id, dir) { return id + '|' + dir; }
  function inPlay(S, id) { return !!S.words[id]; }
  // (the owner) Bond Lane: the words a level assumes known (from 'known', never answered yet) come after its first
  // KNOWN_AFTER cards only: one right answer makes such a word the ride's friend, and the ride was over after 3 cards
  const KNOWN_AFTER = 8;
  // A joined Bond Lane (S.ride.half): 1 while it meets its words (r.m cards), then 2. meetsOn: Stranger Express's rules now; bondOn: Bond Lane's;
  // bondN: the cards of its Bond Lane part so far
  function meetsOn(S) { return !!S.ride && (S.ride.kind === 'stranger' || S.ride.half === 1); }
  function meetEnd(r) { return r.half === 1 ? r.m : r.len; }
  function bondN(S) { return S.ride.n - (S.ride.n0 || 0); }
  // The joined ride's Bond Lane part is 8 cards: there they wait for half of it, and one of them comes a ride (easyRests), so a word
  // assumed known and seen in a line does come back (seeKnown)
  function knownAfter(S) { return S.ride.half ? KNOWN_AFTER / 2 : KNOWN_AFTER; }
  function knownWaits(S, id) { return bondOn(S) && bondN(S) < knownAfter(S) && !S.ride.knOpen && !!S.words[id] && S.words[id].from === 'known'; }
  // (the owner) Bond Lane: such an easy word (assumed known, or once assumed so: from 'level') comes once a ride, and the one
  // seen longest ago first (friendCard), so the next ride has another: the same Frau came again and again. A miss too: it is one
  // to practise the next ride (S.ride.ez: those that came). r.ezAgain: nothing else to ask
  function assumed(S, id) { const w = S.words[id]; return !!w && (w.from === 'known' || w.from === 'level'); }
  // (the owner: "I do want them to be there") a word a level assumed known, seen in a sentence, a question, a talk or a story: from then on
  // it is met (w.seen: the counts), and one that rested for good is among the easy words that come (it stays from 'known', no friend, until
  // it was answered). true: it is met now, and was not before
  function seeKnown(S, id) {
    const w = S.words[id]; if (!w || w.from !== 'known' || w.seen) return false;
    w.seen = 1;
    if ((S.park[id] || 0) > S.n + 1e6) { delete S.park[id]; DIRS.forEach(function (d, i) { const it = S.items[key(id, d)]; if (it && it.due > S.n + 1e6) it.due = S.n + S.p.gaps[6] + i; }); }
    return true;
  }
  function easyRests(S, id) { const z = bondOn(S) && !S.ride.ezAgain && S.ride.ez; return !!z && (z.indexOf(id) >= 0 || (!!S.ride.half && z.length > 0 && !!S.words[id] && S.words[id].from === 'known')); }
  // (the owner) All my words: the words met and nothing else (S.only: { all, ids }, app.js KW_PATHV.all). A station's Bond Lane ridden again
  // (S.only: { st: its id }, app.js only) keeps to no list: the first time and again choose the same way (ownNext)
  function parked(S, id) { return (!!S.only && !!S.ride && !!S.only.ids && !S.only.ids[id]) || (S.park[id] || 0) > S.n || knownWaits(S, id) || easyRests(S, id); }
  // (the owner) Bond Lane: every friend comes once before one comes again on the same ride (S.ride.frN: how often each came)
  function cameN(S, id) { return (S.ride && S.ride.frN && S.ride.frN[id]) || 0; }
  // A word's step: its weaker side (0: not in play)
  function wordStep(S, id) {
    if (!S.words[id]) return 0;
    let s = 99;
    DIRS.forEach(function (d) { const it = S.items[key(id, d)]; if (it) s = Math.min(s, it.step); });
    return s === 99 ? 0 : s;
  }
  function meaningStep(S, id) { const it = S.items[key(id, 'd2e')]; return it ? it.step : 0; }
  function rank(S, id) { return S.p.names[Math.min(S.p.names.length - 1, wordStep(S, id))]; }
  // Words still learning: a side below learnTop (resting words aside), in the order they came in
  function learningIds(S) {
    return Object.keys(S.words).filter(function (id) { const w = wordStep(S, id); return w >= 1 && w < S.p.learnTop && !parked(S, id); })
      .sort(function (a, b) { return (S.words[a].at - S.words[b].at) || (a < b ? -1 : 1); });
  }
  function lowCount(S) { return learningIds(S).length; }
  // A verb's tense forms (ids 'verb@slot') learned together take one place in the learning group, like one word: the
  // verb with a form below learnTop (at most verbPlaces verbs; the one opened last). Its place in the order: when its
  // first form came (S.verbAt; older saves: first of all).
  function verbOf(id) { const i = String(id).lastIndexOf('@'); return i > 0 ? String(id).slice(0, i) : String(id); }
  function learnUnits(S) {
    const out = learningIds(S).map(function (id) { return { k: id, at: S.words[id].at }; }), vs = {}, va = S.verbAt || {};
    Object.keys(S.items).forEach(function (k) {
      const it = S.items[k];
      if (it.dir !== 'tense' || it.step < 1 || it.step >= S.p.learnTop || parked(S, it.id)) return;
      const v = verbOf(it.id);
      if (!(v in vs)) vs[v] = typeof va[v] === 'number' ? va[v] : -1e9;
    });
    Object.keys(vs).sort(function (a, b) { return (vs[b] - vs[a]) || (a < b ? -1 : 1); }).slice(0, S.p.verbPlaces)   // the newest verb opened (an older one's forms, at TENSE_DONE already, come by the R cars)
      .forEach(function (v) { out.push({ k: '@' + v, at: vs[v], verb: v }); });
    if (bondOn(S)) {   // Bond Lane (the owner): the words closest to a friend first (both sides' steps), then the order they came in
      const near = function (u) { return u.verb ? -1 : sidesOf(S, u.k).reduce(function (n, it) { return n + Math.min(it.step, S.p.learnTop); }, 0); };
      out.sort(function (a, b) { return (near(b) - near(a)) || (a.at - b.at) || (a.k < b.k ? -1 : 1); });
      // (the owner) half the focus set the closest to a friend, the other half the easiest of the rest (like its
      // meaning, short, a first word: course.ease); a word that took an easy place keeps its double steps all the ride
      const cap = groupCap(S), nClose = Math.ceil(cap / 2), r = S.ride;
      if (!easeNow || out.length <= nClose) return hereFirst(S, out, cap);
      const ez = function (u) { if (u.verb) return Infinity; const e = easeNow(u.k); return typeof e === 'number' ? e : Infinity; };
      const rest = out.slice(nClose), pick = rest.filter(function (u) { return ez(u) < Infinity; })
        .sort(function (a, b) { return (ez(a) - ez(b)) || (near(b) - near(a)) || (a.k < b.k ? -1 : 1); }).slice(0, cap - nClose);
      pick.forEach(function (u) { if ((r.easyIn || (r.easyIn = [])).indexOf(u.k) < 0) r.easyIn.push(u.k); });
      return hereFirst(S, out.slice(0, nClose).concat(pick, rest.filter(function (u) { return pick.indexOf(u) < 0; })), cap);
    }
    return out.sort(function (a, b) { return (a.at - b.at) || (a.k < b.k ? -1 : 1); });
  }
  let easeNow = null;   // the course's course.ease(id) (lower: easier), from the last next(S, course)
  let hereNow = null, rankNow = null;   // the path (path.js, app.js course.pathHere / pathRank): a word of the station (or a later one); how far from it
  // (the owner) Bond Lane's focus set on the path: the station's words, and at most one word of an earlier station (the one
  // seen longest ago); a station with too few words met: earlier stations' words fill the places left (seen longest ago first)
  function hereFirst(S, list, cap) {
    if (!hereNow) return list;
    let cur = list.filter(function (u) { return u.verb || hereNow(u.k); });
    // (the owner) a station asks for friends of its own words: those first, a later station's only after them
    if (rankNow) { const own = cur.filter(function (u) { return !u.verb && rankNow(u.k) === 0; }); cur = own.concat(cur.filter(function (u) { return own.indexOf(u) < 0; })); }
    const seen = function (u) { return sidesOf(S, u.k).reduce(function (m, it) { return Math.min(m, it.seen || 0); }, Infinity); };
    const old = list.filter(function (u) { return cur.indexOf(u) < 0; }).sort(function (a, b) { return (seen(a) - seen(b)) || (a.k < b.k ? -1 : 1); });
    const nOld = Math.min(old.length, Math.max(old.length ? 1 : 0, cap - cur.length));
    const focus = cur.slice(0, cap - nOld).concat(old.slice(0, nOld));
    return focus.concat(list.filter(function (u) { return focus.indexOf(u) < 0; }));
  }
  function easyIn(S, id) { return bondOn(S) && (S.ride.easyIn || []).indexOf(id) >= 0; }   // Bond Lane: a word of the easy half (two steps at a time)
  function maxLowOf(S) { const m = bondOn(S) && S.p.bondLow ? S.p.bondLow : S.p.maxLow;   // (Bond Lane: its own smaller focus set)
    return typeof m === 'number' ? m : (m && m[S.tier]) || 8; }
  function exploring(S) { return !!S.p.beats.explore && S.beat === S.p.beats.explore; }
  function groupCap(S) { return maxLowOf(S) + (exploring(S) ? S.p.exploreRoom : 0); }
  // The learning group: the first groupCap learning words (the rest wait their turn)
  function learnGroup(S) { const g = {}; learnUnits(S).slice(0, groupCap(S)).forEach(function (u) { g[u.k] = true; }); return g; }   // (a verb: '@verb')
  function unitOf(it) { return it.dir === 'tense' ? '@' + verbOf(it.id) : it.id; }
  function inGroup(g, it) { return it.dir === 'tense' ? !!g['@' + verbOf(it.id)] : !!g[it.id]; }
  function sidesOf(S, id) { return DIRS.map(function (d) { return S.items[key(id, d)]; }).filter(Boolean); }
  // (the owner) A friend got right rests: it is asked on no word card for a day, the next time 3, 7, 16, 60 (restDays; w.rest: { n: right in
  // a row, until: the day it comes back }). Word cards only: the station's others and All my words; sentences, stories and games know
  // nothing of it. Right again while it rests: nothing changes. Right with a slip: as many days as the last time; with a clue: back the next day. Missed
  // anywhere: awake at once, from the start. A day is the phone's own (midnight), not 24 hours. Only resting ones left: the one nearest its day
  function dayNo(S) { if (S.dayT != null) return S.dayT; const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }   // (S.dayT: for tests)
  function restUntil(S, id) { const w = S.words[id]; return w && w.rest ? w.rest.until : 0; }
  function resting(S, id) { return restUntil(S, id) > dayNo(S) && isFriend(S, id); }
  function back(S, id) { const u = restUntil(S, id); return u > 0 && u <= dayNo(S); }   // its day has come
  // (the owner: "I asked a clue and it became my friend") A clue on the card, on either side of it
  function clued(card) { return !!card && (!!card.hinted || DIRS.some(function (d) { return !!(card.two && card.two[d] && card.two[d].hint); })); }
  // ... makes no friend, whatever the card: a word only assumed known so far (from 'known', both its sides high) too. was: a friend before it
  function clueNoFriend(S, card, was) {
    const id = card && card.id; if (!id || was || !S.words[id] || !clued(card) || !isFriend(S, id)) return;
    const two = card.two || {}, hit = DIRS.filter(function (d) { return two[d] && two[d].hint; }), on = hit.length ? hit : [card.dir];
    on.forEach(function (d) { const it = S.items[key(id, d)]; if (it) { it.step = Math.min(it.step, 4); it.shown = S.n; it.due = S.n + S.p.gaps[4]; } });
    delete S.words[id].fr;
  }
  function rested(S, card, result) {
    const w = card && card.type === 'word' && S.words[card.id]; if (!w) return;
    const ok = result === 'right' || result === 'almost', hint = clued(card), help = result === 'almost' || hint;
    if (!ok || !isFriend(S, card.id)) { delete w.rest; return; }
    if (!card.form || card.light) return;   // (no form: a story's or a game's answer)
    if (resting(S, card.id)) { w.rest.day = dayNo(S); return; }
    const days = S.p.restDays, n = hint ? 1 : Math.min(days.length, Math.max(1, ((w.rest && w.rest.n) || 0) + (help ? 0 : 1)));
    w.rest = { n: n, until: dayNo(S) + days[n - 1], day: dayNo(S) };
  }
  // Two resting ones, nothing else left to ask: one not asked today first, then the one nearest its day (asked today both: the one seen longest ago)
  function restOrder(S, a, b) {
    const now = dayNo(S), t = function (id) { const r = S.words[id].rest; return r && r.day === now ? 1 : 0; }, last = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); };
    return (t(a) - t(b)) || (t(a) ? 0 : restUntil(S, a) - restUntil(S, b)) || (last(a) - last(b));
  }
  function seenAt(it) { return it.seen === undefined ? -1 : it.seen; }
  function topDone(it) { return (it.top || 0) >= 1; }
  // The friend group: words with both sides at learnTop or above; a word whose sides were all right at the top step
  // leaves (and one dropped back to learning); free places go to the friends seen longest ago
  function friendGroup(S) {
    const p = S.p, fg = p.friendGroup, cap = typeof fg === 'number' ? fg : (fg && fg[S.tier]) || 6;
    S.fg = (S.fg || []).filter(function (id) { return S.words[id] && wordStep(S, id) >= p.learnTop && !resting(S, id) && !sidesOf(S, id).every(topDone); });
    if (S.fg.length < cap) {
      const inG = {};
      S.fg.forEach(function (id) { inG[id] = true; });
      const last = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); };
      const cand = Object.keys(S.words).filter(function (id) { return !inG[id] && !parked(S, id) && !resting(S, id) && wordStep(S, id) >= p.learnTop; })
        .sort(function (a, b) { return (last(a) - last(b)) || (a < b ? -1 : 1); });
      while (S.fg.length < cap && cand.length) {
        const id = cand.shift();
        sidesOf(S, id).forEach(function (it) { it.top = 0; });
        S.fg.push(id);
      }
    }
    const g = {};
    S.fg.forEach(function (id) { g[id] = true; });
    return g;
  }
  // A friend: its meaning known without help (step 5) AND the word itself written in full, right, at least once (its writing
  // side past the 'typed' step 4). A word without a writing side: its meaning alone.
  function isFriend(S, id) { const w = S.items[key(id, 'e2d')]; return meaningStep(S, id) >= 5 && (!w || w.step >= 5); }
  function friends(S) { let n = 0; Object.keys(S.words).forEach(function (id) { if (isFriend(S, id)) n++; }); return n; }
  // The highest form all the given words support (need: the step each form needs), -1: none
  function support(S, ids, need) {
    let low = 99;
    ids.forEach(function (id) { low = Math.min(low, wordStep(S, id)); });
    if (!ids.length) low = 99;
    let k = -1;
    for (let i = 0; i < need.length; i++) if (low >= need[i]) k = i;
    return k;
  }
  // A word met: in play, or looked up / shown in a sentence and waiting for its first card (S.wanted)
  function metWord(S, id) { return !!S.words[id] || (S.wanted || []).indexOf(id) >= 0; }
  function metShare(S, ids) {
    const u = ids.filter(function (id, i) { return ids.indexOf(id) === i; });
    return u.length ? u.filter(function (id) { return metWord(S, id); }).length / u.length : 0;
  }
  // A sentence or question not all of whose words are in play, usable at its first form (talkShare of its words met)
  function partOk(S, ids) { return !!ids && ids.length > 0 && metShare(S, ids) >= S.p.talkShare; }
  function qaIds(q) { return (q.qids || []).concat(q.aids || []); }
  // (the owner) Small Talk Express: one sentence of every ride is heard and put in order, whatever is known of it (even
  // nothing). Which: one with a word of the station the train is at (course.pathAt) first; then one with a word not met yet
  // (a way to meet new words); then the one played least (all known: they take turns); then the most of its words in play.
  // A new word the course could never ask (another level's) only when there is no other.
  // (the owner) a station's own Small Talk ride (S.ride.st): its sentences and questions, each once, whatever is known of them
  function ofStation(S, list) { const st = S.ride && S.ride.st, said = (S.ride && S.ride.said) || {}; return st ? (list || []).filter(function (x) { return x.st === st && !said[x.key]; }) : list || []; }
  function earPick(S, course, rng) {
    const last = {}, mine = {}, at = typeof course.pathAt === 'function' ? course.pathAt : function () { return false; };
    S.lastRound.forEach(function (k) { last[k] = true; });
    (course.words || []).forEach(function (w) { mine[w.id] = true; });
    let best = null, bs = null;
    ofStation(S, course.sentences).forEach(function (s) {
      if (s.story || s.heard || !s.ids || !s.ids.length || last[s.key]) return;
      const u = s.ids.filter(function (id, i) { return s.ids.indexOf(id) === i; }), rec = S.sents[s.key];
      const fresh = u.filter(function (id) { return !metWord(S, id); });
      const sc = [fresh.every(function (id) { return mine[id] || at(id); }) ? 1 : 0, u.some(at) ? 1 : 0, fresh.length ? 1 : 0, -(rec ? rec.n : 0),
        u.filter(function (id) { return inPlay(S, id); }).length / u.length, rng()];
      let k = 0;
      while (bs && k < sc.length - 1 && sc[k] === bs[k]) k++;
      if (!bs || sc[k] > bs[k]) { bs = sc; best = { x: s, fresh: fresh.length > 0 }; }
    });
    return best;
  }
  // The words shown on a sentence or question card count as met: one not in play is wanted (its first card comes later)
  function shownMet(S, ids) {
    S.wanted = S.wanted || [];
    (ids || []).forEach(function (id) { if (id && !S.words[id] && S.wanted.indexOf(id) < 0) S.wanted.push(id); });
  }
  // How the last answers went: 'struggling' | 'normal' | 'strong'
  function tierOf(S) {
    const p = S.p, h = S.hist.slice(-p.tierLook);
    if (h.length < p.tierMin) return 'normal';
    const a = h.reduce(function (x, y) { return x + y; }, 0) / h.length;
    return a < p.strugglingBelow ? 'struggling' : a >= p.strongFrom ? 'strong' : 'normal';
  }

  // ---------------------------------------------------------------- the next card
  // Every card goes out through serve: the card clock moves, and the word is remembered for the spacing.
  function serve(S, card) {
    S.n++;
    if (S.ride && S.ride.kind === 'friends' && card.id && rankNow) S.ride.mix = ((S.ride.mix || '') + (own0(card.id) ? 's' : 'o')).slice(-24);   // (ownNext)
    if (S.ride && card.type !== 'none') S.ride.n++;   // a ride counts its cards
    if (bondOn(S) && card.type === 'word' && card.id && isFriend(S, card.id)) { const f = S.ride.frN || (S.ride.frN = {}); f[card.id] = (f[card.id] || 0) + 1; }   // (cameN)
    if (bondOn(S) && card.type === 'word' && card.id && assumed(S, card.id) && !easyOn(S, card.id)) { const z = S.ride.ez || (S.ride.ez = []); if (z.indexOf(card.id) < 0) z.push(card.id); }   // (easyRests)
    card.at = S.n;
    if (card.check || card.both) DIRS.forEach(function (d) { const x = S.items[key(card.id, d)]; if (x) x.seen = S.n; });
    if (card.key && S.items[card.key]) S.items[card.key].seen = S.n;   // when a side was last shown: the friend group's turns
    S.forms.push(card.type === 'word' ? card.form : card.type);
    if (S.forms.length > 6) S.forms.shift();
    (card.ids || (card.id ? [card.id] : [])).forEach(function (id) { S.recent.push(card.type === 'tense' ? '@' + verbOf(id) : id); });   // (a verb's forms: spaced as one word)
    if (card.type === 'tense' && card.id) (S.vLast || (S.vLast = {}))[verbOf(card.id)] = S.n;   // a verb's forms wait as one word: its overdue counts from its last form
    if (S.recent.length > 12) S.recent = S.recent.slice(-12);
    return card;
  }
  function recentSet(S) {
    const out = {}, k = Math.max(0, S.p.wordSpacing - 1);
    // the words of the last (spacing - 1) cards: a word waits at least `wordSpacing` cards
    S.recent.slice(-k).forEach(function (id) { out[id] = true; });
    return k > 0 ? out : {};
  }
  // (the owner) the card that asks both sides (form 'known'; app.js knownTurn): the word heard and written, then its meaning
  // written, on one card. Two words get it: a new word the first time it is asked after its intro card (its test, w.test:
  // up to one mistake a side, almost a friend: askBack), and a friend, every second time (turnEn). alt: what is asked where nothing can be heard: its meaning
  function twoOn(S, id) { const w = S.words[id]; return !!w && !!S.items[key(id, 'e2d')] && !!S.items[key(id, 'd2e')] && (!!w.test || isFriend(S, id)); }
  // (the owner: "I'm almost never asked English and write the German") a friend takes turns: by ear, then from the language you know, its word
  // written (w.en: that one is next), whatever the ride. A word of a game from before this: half of them each way
  function turnEn(S, id) { const e = S.words[id].en; if (e !== undefined) return !!e; let h = 0; for (let i = 0; i < id.length; i++) h += id.charCodeAt(i); return h % 2 === 1; }
  function turned(S, card) { const w = card && card.type === 'word' && card.form && S.words[card.id]; if (w) w.en = card.check || card.both || card.dir === 'd2e' ? 1 : 0; }   // (no form: a story's or a game's answer)
  function wordCard(S, it, course) {
    if (it.dir !== 'tense' && S.words[it.id] && S.words[it.id].xp) return { type: 'intro', id: it.id, step: 0, form: 'intro', key: it.id, xp: 1 };   // (the owner) met in Explore as new: its meaning first, before anything is asked
    if (it.dir !== 'tense' && twoOn(S, it.id) && !S.words[it.id].test && turnEn(S, it.id)) { const e = S.items[key(it.id, 'e2d')]; return { type: 'word', key: key(it.id, 'e2d'), id: it.id, dir: 'e2d', step: e.step, form: 'typed' }; }
    if (it.dir !== 'tense' && twoOn(S, it.id)) {
      const e = S.items[key(it.id, 'e2d')], c = { type: 'word', key: key(it.id, 'e2d'), id: it.id, dir: 'e2d', step: e.step, form: 'known', alt: 'd2e' };
      c[S.words[it.id].test ? 'check' : 'both'] = true;
      return c;
    }
    const form = formOf(S, it, course);
    return { type: it.dir === 'tense' ? 'tense' : 'word', key: key(it.id, it.dir), id: it.id, dir: it.dir, step: it.step, form: form };
  }
  // The word card that is most overdue; null when nothing is due (only: the words it may come from)
  function formOf(S, it, course) {
    if (it.dir === 'tense') return 'tense';
    if (twoOn(S, it.id)) return 'known';
    // (the owner) a friend's meaning is always asked by ear, never shown in writing; one miss does not bring the writing back
    // (it.ear, answerWord), a second one in a row does
    const live = it.dir === 'd2e' ? S.items[key(it.id, 'd2e')] : null, ear = !!live && ((live.step >= 5 && isFriend(S, it.id)) || (live.step === 4 && !!live.ear));
    const f = S.p.forms[it.dir][ear ? Math.max(5, it.step) : it.step];
    return f === 'picture' && !(course && course.singles && course.singles[it.id]) ? S.p.noPicture : f;
  }
  // The weakest side of the words in play: the lowest step (then the most overdue, the foreign side first); not one just
  // shown, unless every one was
  function weakestSide(S) {
    const recent = recentSet(S), list = [];
    Object.keys(S.items).forEach(function (k) {
      const it = S.items[k];
      if (DIRS.indexOf(it.dir) < 0 || !S.words[it.id] || it.step < 1 || parked(S, it.id)) return;
      list.push(it);
    });
    const up = list.filter(function (it) { return !resting(S, it.id); }), free = (up.length ? up : list).filter(function (it) { return !recent[unitOf(it)]; }), pool = free.length ? free : up.length ? up : list;
    pool.sort(function (a, b) { return (a.step - b.step) || ((a.due || 0) - (b.due || 0)) || (a.dir === 'e2d' ? -1 : 1); });
    return pool[0] || null;
  }
  // (the owner) Bond Lane, the first time and again alike: of any 4 cards one after another 3 are the station's words, one an earlier station's.
  // r.mix: whose words its cards were ('s' the station's, 'o' another's); an 'o' among the last 3: the next is the station's
  function own0(id) { return !rankNow || rankNow(id) === 0; }
  function ownNext(S) { const r = S.ride; return !!rankNow && !!r && r.kind === 'friends' && !r.own && /o/.test((r.mix || '').slice(-3)); }
  // (the owner) the five words swiped before the ride come first: what they still need on it, in cards (new: met, asked by ear, asked from the
  // player's language; known: the last two). A word never swiped comes in only once the station's cards left are more than that (roomNew)
  function owes(S) {
    const r = S.ride; let n = 0;
    (r.five || []).forEach(function (id) { const w = S.words[id]; if (!w) n += 3; else if (!isFriend(S, id)) n += sidesOf(S, id).some(function (it) { return it.asks > 0; }) ? 1 : 2; });
    return n;
  }
  function roomNew(S) { const r = S.ride; return !r || !r.five || (r.half !== 1 && Math.ceil((r.len - r.n) * .75) >= owes(S) + 2); }
  function showLeft(S) { const r = S.ride; return !!r && (r.show || []).some(function (id) { return !S.words[id]; }); }
  // one of the five that was met and is still to be asked, its turn come
  function fiveCard(S, course) {
    const r = S.ride, recent = recentSet(S), id = (r.five || []).filter(function (x) { return S.words[x] && !recent[x] && !isFriend(S, x) && !sidesOf(S, x).some(function (it) { return it.asks > 0; }); })[0];
    return id ? wordCard(S, S.items[key(id, 'd2e')] || S.items[key(id, 'e2d')], course) : null;
  }
  // that card: a station's word that is no friend yet, else a new one of it (3 a ride at most), else a friend of it that did not come on this ride
  function ownCard(S, course, rng) {
    const recent = recentSet(S), learning = function (it) { return DIRS.indexOf(it.dir) >= 0 && own0(it.id) && !recent[it.id] && wordStep(S, it.id) < S.p.learnTop && !waiting(S, it.id); };
    const it = dueCard(S, rng, learning, false, course) || dueCard(S, rng, learning, true, course);
    if (it) return wordCard(S, it, course);
    const w = typeof course.pathNew === 'function' && (S.ride.xn || 0) < 3 ? (showLeft(S) && meetsOn(S) ? nextNewWord(S, course) : roomNew(S) ? course.pathNew(S) : null) : null;
    if (w && own0(w.id)) { S.ride.xn = (S.ride.xn || 0) + 1; return introCard(S, w); }
    const last = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); };
    const fr = Object.keys(S.words).filter(function (id) { return own0(id) && !recent[id] && !parked(S, id) && S.words[id].from !== 'known' && isFriend(S, id) && !cameN(S, id); }).sort(function (a, b) { const x = resting(S, a), y = resting(S, b); return x || y ? (x && y ? restOrder(S, a, b) : x ? 1 : -1) : last(a) - last(b); })[0];
    return fr ? wordCard(S, S.items[key(fr, 'e2d')] || S.items[key(fr, 'd2e')], course) : null;
  }
  // (the owner) All my words, card by card in turn: a word that is no friend yet, then a friend, each time the one not come on this ride
  // that was seen longest ago (a word missed on it comes again before its end); its weaker side
  // (the owner) the five words swiped before it (r.sw: { no, yes }, mixJoin): one forgotten comes most, up to 3 times (right twice: enough),
  // one known is asked once, to be sure; the rest of the stops as ever
  function mixJoin(S, seq) {
    const r = S.ride; if (!r || !mixOn(S)) return;
    r.sw = { no: [], yes: [], n: {}, ok: {}, t: 0 };
    (seq || []).forEach(function (x) {
      if (!x || !S.words[x.id]) return; r.sw[x.know ? 'yes' : 'no'].push(x.id); if (x.know) return;
      delete S.words[x.id].rest;
      sidesOf(S, x.id).forEach(function (it) { it.step = Math.min(it.step, 1); it.due = S.n; it.miss = 0; it.almost = 0; delete it.ear; delete it.shown; });   // (the owner) not known any more: back to its word parts, a friend too; then up again as ever
    });
  }
  function swipedCard(S, course) {
    const q = S.ride.sw, recent = recentSet(S), t = q.t++; if (S.ride.len - S.ride.n <= 0) return null;
    const no = q.no.filter(function (id) { return !recent[id] && (q.n[id] || 0) < 3 && (q.ok[id] || 0) < 2; }).sort(function (a, b) { return (q.n[a] || 0) - (q.n[b] || 0); })[0];
    const yes = q.yes.filter(function (id) { return !recent[id] && !q.n[id]; })[0], id = t % 4 === 2 ? yes || no : no || yes;
    if (!id) return null;
    q.n[id] = (q.n[id] || 0) + 1; const w0 = S.items[key(id, 'e2d')]; if (q.n[id] === 1 && q.no.indexOf(id) >= 0 && w0) return wordCard(S, w0, course);   // (one forgotten: its word parts first)
    return wordCard(S, sidesOf(S, id).slice().sort(function (a, b) { return (a.step - b.step) || (seenAt(a) - seenAt(b)); })[0], course);
  }
  // the words such a deck asks: a word that is no friend yet, then a friend, by turns, the one seen longest ago first; n at most
  function mixDeck(S, ids, n) {
    const last = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); }, mixed = function (id) { let h = S.n + 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100003; return h; }, by = [[], []], out = [];
    ids.filter(function (id) { return S.words[id] && !S.words[id].xp && !S.words[id].test && id.indexOf('@') < 0 && wordStep(S, id) >= 1; }).sort(function (a, b) { return (last(a) - last(b)) || (mixed(a) - mixed(b)); }).forEach(function (id) { by[isFriend(S, id) ? 1 : 0].push(id); });
    const asleep = by[1].filter(function (id) { return resting(S, id); }).sort(function (a, b) { return restOrder(S, a, b); });   // (the resting ones only when nothing else is left)
    by[1] = by[1].filter(function (id) { return !resting(S, id); });
    while (out.length < n && (by[0].length || by[1].length)) { const l = by[out.length % 2].length ? by[out.length % 2] : by[1 - out.length % 2]; out.push(l.shift()); }
    return out.concat(asleep).slice(0, n);
  }
  function mixCard(S, course) {
    if (S.ride.sw) { const c = swipedCard(S, course); if (c) return c; }
    const recent = recentSet(S), r = S.ride, sw = r.sw, weak = (r.mixN = (r.mixN || 0) + 1) % 2 === 1;
    const last = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); };
    const all0 = Object.keys(S.words).filter(function (id) { return id.indexOf('@') < 0 && !recent[id] && !parked(S, id) && wordStep(S, id) >= 1; }), all1 = sw ? all0.filter(function (id) { return !sw.n[id] && sw.no.indexOf(id) < 0; }) : all0, all = all1.length ? all1 : all0;
    const first = r.mixN % 4 === 0;   // (every second friend: one whose day has come, the longest overdue first; the others: the one seen longest ago)
    const miss = function (id, fr) { return !fr && r.seen.indexOf(id) >= 0 && sidesOf(S, id).some(function (it) { return it.miss > 0 && it.due <= S.n; }) ? 0 : r.seen.indexOf(id) < 0 ? 1 : 2; };
    const pick = function (fr, asleep) {
      const l = all.filter(function (id) { return isFriend(S, id) === fr && resting(S, id) === !!asleep; });
      const due = function (id) { return fr && first ? (back(S, id) ? restUntil(S, id) : 1e9) : 0; };
      return l.sort(asleep ? function (a, b) { return (miss(a, fr) - miss(b, fr)) || restOrder(S, a, b); } : function (a, b) { return (miss(a, fr) - miss(b, fr)) || (due(a) - due(b)) || (last(a) - last(b)) || (a < b ? -1 : 1); })[0];
    };
    let id = pick(!weak) || pick(weak);
    const z = !id || (r.seen.indexOf(id) >= 0 && miss(id, isFriend(S, id))) ? pick(true, true) : null;   // (nothing awake that did not come on this ride yet: a resting one, before the same word again)
    if (z && (!id || r.seen.indexOf(z) < 0)) id = z;
    if (!id) return null;
    const it = sidesOf(S, id).slice().sort(function (a, b) { return (a.step - b.step) || (a.dir === 'e2d' ? -1 : 1); })[0];   // (the owner: "start from English, it's harder") its weaker side; both alike: from the language you know
    return wordCard(S, it, course);
  }
  function mixOn(S) { return bondOn(S) && !!S.only && !!S.only.all; }
  function dueCard(S, rng, only, soonest, course) {
    const recent = recentSet(S), list = [];
    Object.keys(S.items).forEach(function (k) {
      const it = S.items[k];
      if (it.step < 1 || parked(S, it.id) || resting(S, it.id) || (only && !only(it))) return;
      list.push(it);
    });
    if (!list.length) return null;
    let free = list.filter(function (it) { return !recent[unitOf(it)]; });
    if (!free.length) free = list;
    // the same form many times running (a burst of tiles): another form first, when one is there
    const runForm = S.forms.length >= S.p.sameFormMax && S.forms.slice(-S.p.sameFormMax).every(function (f) { return f === S.forms[S.forms.length - 1]; }) ? S.forms[S.forms.length - 1] : '';
    if (runForm) { const other = free.filter(function (it) { return formOf(S, it, course) !== runForm; }); if (other.some(function (it) { return it.due <= S.n; }) || (soonest && other.length)) free = other; }
    const due = free.filter(function (it) { return it.due <= S.n; });
    const use = due.length ? due : soonest ? free : [];
    if (!use.length) return null;
    const vl = S.vLast || {};
    const late = function (it) { return S.n - (it.dir === 'tense' ? Math.max(it.due, vl[verbOf(it.id)] || -1e9) : it.due); };   // a verb: from its last form at the soonest
    let best = null, bestScore = -Infinity;
    const weak = meetsOn(S) && S.n % 2 === 1;   // Stranger Express (the owner): card by card in turn the most overdue, then the weakest (lowest step), then overdue …
    use.forEach(function (it) {
      const score = bondOn(S) ? Math.floor(late(it) / 5) * 1000 + closeness(S, it) * 10 + rng()   // Bond Lane: overdue in bands of 5 cards; within one, the word nearest to friendship
        : weak ? -it.step * 1000 + late(it) * 10 + rng()   // the weakest; then the more overdue
        : late(it) * 100 - it.step * 10 + rng();   // most overdue; then the lower step; then by chance
      if (score > bestScore) { bestScore = score; best = it; }
    });
    return best;
  }
  // A friend card. Turn by turn (S.fTurn), two ways (the owner):
  //   Stranger Express (and the rest): the side of the friend group seen longest ago (every friend's turn comes), then the weakest friend;
  //   Bond Lane: the newest friend, then the weakest friend; of those that came least on this ride (cameN), the words a level
  //   assumes known among them (knownWaits). Without them the first one answered was the only friend there was, and came all the time.
  // The weakest: the friend missed most for its answers (misses / answers), then seen longest ago.
  function friendCard(S, asleep) {   // asleep: nothing else to ask, a resting one then, the one nearest its day
    const recent = recentSet(S), bond = bondOn(S);
    S.fTurn = (S.fTurn || 0) + 1;
    const weakTurn = S.fTurn % 2 === 0;
    const side = function (id) {   // a friend's side to ask: the one seen longest ago (a side right at the top step rests while the other is not)
      let best = null;
      sidesOf(S, id).forEach(function (it) { if (it.step < S.p.learnTop || topDone(it)) return; if (!best || seenAt(it) < seenAt(best)) best = it; });
      return best;
    };
    if (asleep) { const z = Object.keys(S.words).filter(function (id) { return resting(S, id) && !parked(S, id) && side(id); }), f = z.filter(function (id) { return !recent[id]; }); return (f.length ? f : z).sort(function (a, b) { return (cameN(S, a) - cameN(S, b)) || restOrder(S, a, b); }).map(side)[0] || null; }
    if (bond || weakTurn) {
      let fr = Object.keys(S.words).filter(function (id) { return !recent[id] && !resting(S, id) && !parked(S, id) && (bond || S.words[id].from !== 'known') && isFriend(S, id) && side(id); });
      if (bond) {   // of the easy words (assumed) only the one seen longest ago
        const seen = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); }, ez = fr.filter(function (id) { return assumed(S, id); }).sort(function (a, b) { return seen(a) - seen(b); })[0];
        fr = fr.filter(function (id) { return id === ez || !assumed(S, id); });
      }
      if (fr.length) {
        const rate = function (id) { let w = 0, n = 0; sidesOf(S, id).forEach(function (it) { w += it.wrong || 0; n += (it.wrong || 0) + (it.right || 0); }); return w / (n + 1); };
        const last = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); };
        const when = function (id) { const w = S.words[id]; return w.fr != null ? w.fr : w.at || 0; };
        const came = function (x, y) { return bond ? cameN(S, x) - cameN(S, y) : 0; };
        const dated = function (x, y) { const a = back(S, x) ? restUntil(S, x) : 1e9, b = back(S, y) ? restUntil(S, y) : 1e9; return a - b; };   // (one whose day has come before the newest)
        fr.sort(weakTurn ? function (x, y) { return came(x, y) || (rate(y) - rate(x)) || (last(x) - last(y)); } : function (x, y) { return came(x, y) || dated(x, y) || (when(y) - when(x)) || (last(x) - last(y)); });
        return side(fr[0]);
      }
    }
    const g = friendGroup(S);
    let best = null;
    Object.keys(g).forEach(function (id) {
      if (recent[id] || knownWaits(S, id) || easyRests(S, id) || (S.only && S.only.ids && !S.only.ids[id])) return;
      sidesOf(S, id).forEach(function (it) {
        if (it.step < S.p.learnTop || topDone(it)) return;
        if (!best || seenAt(it) < seenAt(best)) best = it;
      });
    });
    return best;
  }
  // Any side in play outside both groups, by chance (a verb's form outside the group too)
  function otherCard(S, rng) {
    const lg = learnGroup(S), fg = friendGroup(S), recent = recentSet(S);
    let list = [];
    Object.keys(S.words).forEach(function (id) {
      if (lg[id] || fg[id] || recent[id] || parked(S, id) || resting(S, id)) return;
      sidesOf(S, id).forEach(function (it) { if (it.step >= 1) list.push(it); });
    });
    if (!metOnly(S)) Object.keys(S.items).forEach(function (k) { const it = S.items[k]; if (it.dir === 'tense' && it.step >= 1 && !inGroup(lg, it) && !parked(S, it.id) && !recent[unitOf(it)]) list.push(it); });
    if (bondOn(S)) {   // its friends: only the ones that came least on this ride
      const fr = list.filter(function (it) { return isFriend(S, it.id); }), least = Math.min.apply(null, Object.keys(S.words).filter(function (id) { return !parked(S, id) && isFriend(S, id); }).map(function (id) { return cameN(S, id); }));
      list = list.filter(function (it) { return fr.indexOf(it) < 0 || cameN(S, it.id) <= least; });
    }
    return list.length ? list[Math.floor(rng() * list.length)] : null;
  }
  // A due side of the learning group (a verb in it: one of its forms, the one due longest: the verb counts as one word)
  function learnCard(S, rng, course) {
    const g = learnGroup(S), top = S.p.learnTop, recent = recentSet(S), one = {}, bond = metOnly(S);
    Object.keys(S.items).forEach(function (k) {
      const it = S.items[k];
      if (bond || it.dir !== 'tense' || it.step < 1 || it.step >= top || it.due > S.n || !inGroup(g, it) || parked(S, it.id)) return;
      const v = verbOf(it.id);
      if (recent['@' + v]) return;   // its last form a moment ago: the verb waits as a word does
      if (!one[v] || it.due < one[v].due || (it.due === one[v].due && it.step < one[v].step)) one[v] = it;
    });
    return dueCard(S, rng, function (it) { return it.dir === 'tense' ? one[verbOf(it.id)] === it : inGroup(g, it) && it.step < top; }, false, course);
  }
  function bondOn(S) { return !!S.ride && S.ride.kind === 'friends' && S.ride.half !== 1; }   // Bond Lane: the words met, nothing else
  // (the owner) The Build card: three words, each cut in two pieces, put together on one card (app.js showBuild). Once a ride,
  // never on a ride's first time: Bond Lane's 4th card (the words closest to a friend, got right once before, none of the card
  // just before); Stranger Express's last one (the words met on it). Fewer than three that fit (course.build): a card as any.
  // Easier than writing: it brings a word closer, never makes a friend (buildUp).
  const BUILD_AT = 3, BUILD_N = 3;
  function buildDue(S) {
    const r = S.ride;
    if (!r || r.first || r.own || r.build || r.half === 1 || (r.kind !== 'friends' && r.kind !== 'stranger')) return false;   // (the owner: once a ride, not once in each half: a joined ride's comes in its second)
    const bond = bondOn(S), n = bondN(S);
    if (bond ? n < BUILD_AT : r.n < meetEnd(r) - 1) return false;
    r.build = true;   // its turn, once: made or not
    return !bond || n === BUILD_AT;
  }
  // (the owner: "exactly the same as the last time") Which three: a word never on this card first, then the one on it longest
  // ago, in no set order (S.built: the words of its last times, the newest last). Words of the last time only when nothing
  // else is left: before them a friend (of this station; on All my words any), for which nothing changes.
  const BUILT_KEEP = 90;
  function buildWords(S, course, rng) {
    if (!course || typeof course.build !== 'function') return null;
    const last = S.recent[S.recent.length - 1], bond = bondOn(S);
    const ok = function (id) { return !!S.words[id] && !isFriend(S, id) && !assumed(S, id) && !parked(S, id); };
    const got = function (id) { return sidesOf(S, id).some(function (it) { return it.step >= 2 || it.right > 0; }); };
    const list = bond ? learnUnits(S).filter(function (u) { return !u.verb && (!ownNext(S) || own0(u.k)) && ok(u.k) && u.k !== last && got(u.k); }).map(function (u) { return u.k; })
      : S.ride.met.filter(ok).concat(S.ride.met.filter(function (id) { return isFriend(S, id) && !!S.words[id]; }));   // (one that became a friend on the ride: built too, after the others; nothing changes for it)
    const lost = S.ride.sw ? S.ride.sw.no.filter(function (id) { return ok(id) && id !== last; }) : []; lost.forEach(function (id) { if (list.indexOf(id) < 0) list.push(id); });   // (All my words: the ones just swiped as forgotten go on it first)
    if (list.length < BUILD_N) return null;
    const was = S.built || [], late = was.slice(-BUILD_N), dice = {}, isLate = function (id) { return late.indexOf(id) >= 0; };
    const turn = function (ids) { ids.forEach(function (id) { dice[id] = rng(); }); return ids.sort(function (a, b) { return (was.indexOf(a) - was.indexOf(b)) || (dice[a] - dice[b]); }); };
    const all = !!(S.only && S.only.all), more = !bond ? [] : Object.keys(S.words).filter(function (id) {
      return list.indexOf(id) < 0 && id !== last && !isLate(id) && isFriend(S, id) && !assumed(S, id) && !parked(S, id) && (all || !hereNow || hereNow(id)) && (!S.only || !S.only.ids || S.only.ids[id]);
    });
    const fresh = list.filter(function (id) { return !isLate(id); });
    const out = course.build(lost.concat(turn(fresh.filter(function (id) { return lost.indexOf(id) < 0; })), turn(more), turn(list.filter(function (id) { return isLate(id) && lost.indexOf(id) < 0; }))), BUILD_N);
    if (!out || out.length !== BUILD_N) return null;
    S.built = was.filter(function (id) { return out.indexOf(id) < 0; }).concat(out).slice(-BUILT_KEEP);
    return out;
  }
  // A word built with no wrong piece: its weaker side one step up, never to the friend step; its writing comes soon
  function buildUp(S, id) {
    const w = S.items[key(id, 'e2d')], m = S.items[key(id, 'd2e')];
    const it = [w, m].filter(function (x) { return x && x.step >= 1 && x.step < 4; }).sort(function (a, b) { return a.step - b.step; })[0];
    if (it) { it.step++; it.due = S.n + S.p.gaps[it.step]; }
    if (w && w.step < 5) w.due = Math.min(w.due, S.n + 2);
  }
  function talkOn(S) { return !!S.ride && S.ride.kind === 'mystery'; }   // Small Talk Express: sentences and questions of the words met
  function metOnly(S) { return bondOn(S) || talkOn(S); }   // a ride of the words met only: no new word, no tense form
  // how near a word is to friendship: both its sides' steps together (a friend: 5 and 5)
  function closeness(S, it) { return sidesOf(S, it.id).reduce(function (a, x) { return a + Math.min(5, x.step || 0); }, 0); }
  function newWordOk(S, course) {
    if (S.group || S.holdNew || metOnly(S) || (meetsOn(S) && !showLeft(S) && !roomNew(S))) return false;   // (a full learning group does not hold a new word back: it takes the place of the group's strongest, makeRoom)
    return !!nextNewWord(S, course);
  }
  // A word coming in (a new word, a lagoon word that joined) goes into the learning group. A full group makes room: its
  // strongest word (its weaker side the highest; then the most steps; of two, the newer) steps out, first in line to come back once a place
  // opens (a word of the group reaching learnTop). The newcomer takes its place in the group's order.
  function makeRoom(S, id) {   // id: a word, or '@verb' (a verb part opened)
    const verb = id.charAt(0) === '@' ? id.slice(1) : '';
    const us = learnUnits(S).filter(function (u) { return u.k !== id; }), cap = groupCap(S);
    if ((verb ? typeof (S.verbAt || {})[verb] !== 'number' : !S.words[id]) || us.length < cap) return '';   // room: it comes in last (the newest)
    const setAt = function (v) { if (verb) S.verbAt[verb] = v; else S.words[id].at = v; }, myAt = function () { return verb ? S.verbAt[verb] : S.words[id].at; };
    const at = function (u) { return u.verb ? u.at : S.words[u.k].at; };
    const gu = us.slice(0, cap), wait = us.slice(cap), g = gu.filter(function (u) { return !u.verb; }).map(function (u) { return u.k; });   // (a verb is never pushed out)
    if (!g.length) return '';
    // the strongest: its weaker side highest (closest to leaving the group), then the most steps on both, then the newer
    const sum = function (x) { return sidesOf(S, x).reduce(function (a, it) { return a + it.step; }, 0); };
    const cmp = function (x, y) { return (wordStep(S, x) - wordStep(S, y)) || (sum(x) - sum(y)) || (S.words[x].at - S.words[y].at); };
    let out = g[0];
    g.forEach(function (x) { if (cmp(x, out) > 0) out = x; });
    setAt(S.words[out].at);   // in the group, where the strongest stood
    const rest = gu.filter(function (u) { return u.k !== out; }).map(at).concat([myAt()]);
    const hi = Math.max.apply(null, rest), next = wait.length ? at(wait[0]) : hi + 1;
    S.words[out].at = (hi + next) / 2;   // the first of the waiting words
    return out;
  }
  // A new day (the app gives the date): a 'strengthen' chosen at a circle's end holds no longer
  function today(S, day) {
    if (S.day === day) return;
    S.day = day; S.choice = '';
  }
  function wordIndex(course) {
    if (!course._byId) { course._byId = {}; (course.words || []).forEach(function (w, i) { course._byId[w.id] = i; }); }
    return course._byId;
  }
  function qaLevel(S) {
    let level = 1;
    const fr = friends(S);
    for (let l = 2; l < S.p.qaFriends.length; l++) if (fr >= S.p.qaFriends[l]) level = l;
    return level;
  }
  // The missing word of the question (at the open level) that lacks the fewest words; null when none is close
  function wantedForQa(S, course) {
    const idx = wordIndex(course), level = qaLevel(S);
    let best = null, bestMiss = 99;
    (course.questions || []).forEach(function (q) {
      if (q.lvl > level || S.qas[q.key]) return;
      const missA = q.aids.filter(function (id) { return !inPlay(S, id); });
      const haveQ = q.qids.filter(function (id) { return inPlay(S, id); }).length;
      const missQ = q.qids.filter(function (id) { return !inPlay(S, id); }).slice(0, Math.max(0, Math.ceil(S.p.qaShare * q.qids.length) - haveQ));
      const miss = missA.concat(missQ);
      if (!miss.length || miss.length >= bestMiss || !miss.every(function (id) { return idx[id] !== undefined; })) return;
      best = miss[0]; bestMiss = miss.length;
    });
    return best === null || bestMiss > 2 ? null : course.words[idx[best]];
  }
  // The next new word. Never a word of the swipe bank (S.bank): it comes in only by its word check in the Swipe game.
  function nextNewWord(S, course) {
    if (S.ride && S.only && S.only.all) return null;   // (All my words: none)
    const ws = course.words || [], bank = S.bank || {};
    if (S.ride && S.ride.show && S.ride.show.length) {   // Stranger Express: the strangers shown before the ride board first, in turn
      const idx0 = wordIndex(course), left = S.ride.show.filter(function (x) { return !S.words[x] && idx0[x] !== undefined; }), sid = (ownNext(S) ? left.filter(own0) : []).concat(left)[0];
      if (sid !== undefined) return ws[idx0[sid]];
    }
    if (S.wanted && S.wanted.length) {   // a word looked up first: the player asked for it
      const idx = wordIndex(course);
      S.wanted = S.wanted.filter(function (id) { return !S.words[id] && idx[id] !== undefined; });
      const id = S.wanted.filter(function (x) { return !bank[x]; })[0];
      if (id !== undefined) return ws[idx[id]];
    }
    if (typeof course.pathNew === 'function') {   // the path (the owner): the station's words, then the next stations' (struggling: the earlier ones' first)
      const pw = course.pathNew(S);
      if (pw) return pw;
    }
    if (!course.pathNew && S.p.qaWordEvery > 0 && (S.newCount || 0) % S.p.qaWordEvery === S.p.qaWordEvery - 1) {
      const w = wantedForQa(S, course);
      if (w && !bank[w.id]) return w;
    }
    S.newAt = S.newAt || 0;
    while (S.newAt < ws.length && S.words[ws[S.newAt].id]) S.newAt++;
    for (let i = S.newAt; i < ws.length; i++) if (!S.words[ws[i].id] && !bank[ws[i].id]) return ws[i];
    return null;
  }
  function bring(S, w, from, step) {
    if (rankNow && w && rankNow(w.id) > 0 && rankNow(w.id) < 1000) S.oldId = w.id;   // a word of an earlier station came: the next one is another station's (app.js pathOlder)
    S.words[w.id] = { at: S.n, from: from };
    (w.oneWay ? ['d2e'] : DIRS).forEach(function (d, i) {
      S.items[key(w.id, d)] = { id: w.id, dir: d, step: step, due: S.n + S.p.introNext + i, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 };
    });
    const h = S.held && S.held[w.id];   // (Write: a word met before, swiped again)
    if (h) { if (h.w.deep) S.words[w.id].deep = 1; delete S.held[w.id]; if (S.ride) (S.ride.old5 || (S.ride.old5 = [])).push(w.id); }
  }
  // (the owner: "Write keeps starting with the swipes") its words were matched already: the ones swiped before a Write ride step out and come back in as
  // any word swiped does (left: its meaning first; right: its test). Kept in S.held until then, or put back as they were when the ride ends (rideEnd)
  function stepOut(S, ids) {
    const H = S.held || (S.held = {});
    ids.forEach(function (id) {
      const w = S.words[id]; if (!w || isFriend(S, id)) return; const h = H[id] = { w: w, it: {} };
      DIRS.forEach(function (d) { const k = key(id, d); if (S.items[k]) { h.it[k] = S.items[k]; delete S.items[k]; } });
      delete S.words[id]; if (S.park) delete S.park[id]; if (S.qual) S.qual = S.qual.filter(function (q) { return q.id !== id; });
    });
  }
  function stepIn(S) { const H = S.held || {}; Object.keys(H).forEach(function (id) { if (!S.words[id]) { S.words[id] = H[id].w; Object.assign(S.items, H[id].it); } }); delete S.held; }
  // (the owner) Match: the words of a round are met, all of them, none a friend by it. deep: the ones taken further in it (heard, asked from the player's
  // language, put together): one step further, so Write asks them at once (the others: their meaning first) and a miss there does not send them back to
  // the start. Returns the ids that were new
  function matched(S, ids, deep) {
    const old = S.oldId, out = [];
    ids.forEach(function (id) {
      const on = deep.indexOf(id) >= 0, w0 = S.words[id];
      if (!w0 || w0.from === 'known') {
        delete S.words[id]; if (S.park) delete S.park[id]; bring(S, { id: id }, 'match', 1); DIRS.forEach(function (d, k) { const it = S.items[key(id, d)]; if (it) it.due = S.n + S.p.introNext + k; });
        S.words[id].xp = 1; if (S.bank) delete S.bank[id]; out.push(id);
      }
      const w = S.words[id]; if (!on || isFriend(S, id)) return; w.deep = 1;
      if (w.xp) { delete w.xp; w.test = 1; }
    });
    if (old === undefined) delete S.oldId; else S.oldId = old; return out;
  }
  // a word matched (or explored) and never asked since: in Write it is as a word never swiped, it waits for the five swiped
  function waiting(S, id) { const w = S.words[id], r = S.ride; return !!r && !!r.five && !!w && (w.xp || w.test && w.from === 'match') && r.five.indexOf(id) < 0 && !roomNew(S); }
  function introCard(S, w) {
    S.newCount = (S.newCount || 0) + 1;
    if (S.ride && S.ride.met.indexOf(w.id) < 0) S.ride.met.push(w.id);   // a ride's strangers met
    bring(S, w, 'intro', 0);
    makeRoom(S, w.id);
    return { type: 'intro', id: w.id, step: 0, form: 'intro', key: w.id };
  }
  function outFriend(S) {
    const recent = recentSet(S), last = function (id) { return Math.max.apply(null, sidesOf(S, id).map(seenAt)); }, day = function (id) { return back(S, id) ? restUntil(S, id) : 1e9; };
    const id = Object.keys(S.words).filter(function (id) { return !own0(id) && id.indexOf('@') < 0 && !recent[id] && !parked(S, id) && !assumed(S, id) && isFriend(S, id) && !resting(S, id) && !cameN(S, id); }).sort(function (a, b) { return (day(a) - day(b)) || (last(a) - last(b)) || (a < b ? -1 : 1); })[0];
    return id ? sidesOf(S, id).slice().sort(function (a, b) { return (a.step - b.step) || (seenAt(a) - seenAt(b)); })[0] : null;
  }
  // A word card for a slot: first: 'W' (default) a due side of the learning group, else a friend; 'F' a friend, else the
  // learning group; 'R' any other word, else as W. Nothing of these: a new word (mayNew), else the soonest due.
  function anyWordCard(S, course, rng, mayNew, only, first) {
    if (!only && (mixOn(S) || ownNext(S))) { const c = mixOn(S) ? mixCard(S, course) : ownCard(S, course, rng); if (c) return c; }
    if (!only && rankNow && bondOn(S) && !S.ride.own) {   // (the owner) the card that is another station's: every second one a friend, one whose day has come first (rested), else the one seen longest ago
      if ((S.ride.outN = (S.ride.outN || 0) + 1) % 2 === 1) { const f = outFriend(S); if (f) { const c = wordCard(S, f, course); c.lane = 'F'; return c; } }
    }
    if (!only) {
      const order = first === 'F' ? ['F', 'W'] : first === 'R' ? ['R', 'W', 'F'] : ['W', 'F'];
      for (let i = 0; i < order.length; i++) {
        const l = order[i], x = l === 'W' ? learnCard(S, rng, course) : l === 'F' ? friendCard(S) : otherCard(S, rng);
        if (x) { const c = wordCard(S, x, course); c.lane = l; return c; }
      }
      const lg = learnGroup(S);   // the soonest of the learning group (its verb's forms), the friends (not the ones waiting their turn)
      only = function (it) { return it.dir === 'tense' ? !metOnly(S) && (inGroup(lg, it) || it.step >= S.p.learnTop) : lg[it.id] || wordStep(S, it.id) >= S.p.learnTop; };
    }
    const it = dueCard(S, rng, only, false, course);
    if (it) return wordCard(S, it, course);
    if (mayNew && newWordOk(S, course)) return introCard(S, nextNewWord(S, course));
    const soon = dueCard(S, rng, only, true, course), z = !soon || recentSet(S)[unitOf(soon)] ? friendCard(S, true) : null;
    if (z || soon) return wordCard(S, z || soon, course);
    const w = metOnly(S) ? null : nextNewWord(S, course);   // nothing in play at all: a new word whatever the limit (Bond Lane, Small Talk Express: never)
    if (!(w && !S.group) && bondOn(S) && !S.ride.knOpen && bondN(S) < knownAfter(S)) { S.ride.knOpen = true; return anyWordCard(S, course, rng, mayNew); }   // (nothing else to ask: the words assumed known at once, never an empty card)
    if (!(w && !S.group) && bondOn(S) && !S.ride.ezAgain && (S.ride.ez || []).length) { S.ride.ezAgain = true; return anyWordCard(S, course, rng, mayNew); }   // (nor then: the easy ones that came, again)
    return w && !S.group ? introCard(S, w) : { type: 'none' };
  }

  // ---- rounds of sentences, questions and grammar gap sentences
  const TYPE = { qa: 'question', sent: 'sentence', gram: 'grammar' }, KIND = { question: 'qa', sentence: 'sent', grammar: 'gram' };
  function storeOf(S, kind) { return kind === 'qa' ? S.qas : kind === 'gram' ? (S.grams || (S.grams = {})) : S.sents; }
  function metPart(S, ids) { return ids && ids.length ? ids.filter(function (id) { return inPlay(S, id); }).length / ids.length : 0; }   // how much of it is met
  function roundOf(S, course, kind, rng) {
    const p = S.p, strong = S.tier === 'strong', last = {};
    // (the owner) Small Talk Express: a round no longer than the cards left (one kept for its word card in the middle)
    const size = talkOn(S) ? Math.max(1, Math.min(p.roundSize, S.ride.len - S.ride.n - (S.ride.mid ? 0 : 1))) : p.roundSize;
    const left = talkOn(S) && S.ride.left ? S.ride.left[kind] || 0 : Infinity;   // (a short first ride: its 2 sentences, its 2 questions)
    if (!left) return null;
    S.lastRound.forEach(function (k) { last[k] = true; });
    const store = storeOf(S, kind), need = kind === 'qa' ? p.qaNeed : kind === 'gram' ? p.gramNeed : p.sentNeed;
    const forms = kind === 'qa' ? p.qaForms : kind === 'gram' ? p.gramForms : p.sentForms;
    let pool = [];
    const front = course.front || {}, near = function (ids) { return ids.filter(function (id) { return front[id]; }).length; };
    if (kind === 'qa') {
      const level = qaLevel(S), own = talkOn(S) && !!S.ride.st;
      const early = S.qaRounds < p.qaEarly && !talkOn(S);   // (Small Talk Express: only questions of the words met)
      ofStation(S, course.questions).forEach(function (q) {
        if (own) { const k = support(S, q.aids, need); pool.push({ x: q, sup: Math.max(0, k), share: left < Infinity ? metPart(S, qaIds(q)) : 1, part: k < 0 }); return; }
        if (q.lvl > level || last[q.key]) return;
        const sup = support(S, q.aids, need);
        const share = q.qids.length ? q.qids.filter(function (id) { return inPlay(S, id); }).length / q.qids.length : 1;
        if (early && q.lvl === 1 && !store[q.key]) { pool.push({ x: q, sup: Math.max(0, sup), early: true, share: share }); return; }
        const full = sup >= 0 && share >= p.qaShare;
        if (!full && !partOk(S, qaIds(q))) return;   // a part met: its first form only (tiles, the answer's meaning shown)
        pool.push({ x: q, sup: full ? sup : 0, share: share, part: !full, near: near(qaIds(q)) });
      });
    } else {
      const own = kind === 'sent' && talkOn(S) && !!S.ride.st;
      (kind === 'gram' ? course.grammar || [] : ofStation(S, course.sentences)).forEach(function (s) {
        if (!own && last[s.key]) return;
        let sup = support(S, s.ids, need);
        if (own) { pool.push({ x: s, sup: Math.max(0, sup), share: left < Infinity ? metPart(S, s.ids) : 1, part: sup < 0 }); return; }
        const full = sup >= 0;
        if (!full && (kind === 'gram' || !partOk(S, s.ids))) return;   // a part met: put in order, its meaning shown
        if (!full) sup = 0;
        if (typeof s.top === 'number') sup = Math.min(sup, s.top);   // (a story's line: put in order only)
        pool.push({ x: s, sup: sup, share: 1, part: !full, near: s.story ? 99 : near(s.ids) });
      });
    }
    const ear = kind === 'sent' && talkOn(S) && !S.ride.ear ? earPick(S, course, rng) : null;   // (the owner) the ride's sentence heard and put in order
    if (!ear && pool.length < (talkOn(S) ? 1 : size)) return null;   // (Small Talk Express: a round of the 1 to 3 there are)
    // due first (the most overdue, then the lower step), then new ones (the best supported first), then the soonest due
    const due = [], fresh = [], later = [];
    pool.forEach(function (c) {
      const rec = store[c.x.key];
      c.r = rng();
      if (!rec) fresh.push(c); else if (rec.due <= S.rounds) due.push(c); else later.push(c);
    });
    due.sort(function (a, b) { return (store[a.x.key].due - store[b.x.key].due) || (store[a.x.key].step - store[b.x.key].step) || (a.r - b.r); });
    // new ones: the lines of the story the new words lead to first (course.front: its words; a line of it: s.story), then
    // those with the most of its words, then as before
    fresh.sort(function (a, b) { return ((b.near || 0) - (a.near || 0)) || (b.share - a.share) || (b.sup - a.sup) || (a.r - b.r); });
    later.sort(function (a, b) { return (store[a.x.key].due - store[b.x.key].due) || (a.r - b.r); });
    let pick = due.slice(0, size - 1).concat(fresh).concat(due.slice(size - 1)).concat(later);
    if (ear) { S.ride.ear = true; pick = [{ x: ear.x, sup: 0, ear: ear }].concat(pick.filter(function (c) { return c.x.key !== ear.x.key; })); }
    pick = pick.slice(0, Math.min(size, left));
    if (left < Infinity) S.ride.left[kind] -= pick.length;
    S.rounds++;
    if (kind === 'qa') S.qaRounds++;
    S.lastRound = pick.map(function (c) { return c.x.key; });
    if (S.ride && S.ride.st) { S.ride.said = S.ride.said || {}; S.lastRound.forEach(function (k) { S.ride.said[k] = 1; }); }
    const cards = pick.map(function (c) {
      let rec = store[c.x.key];
      if (!rec) {
        rec = store[c.x.key] = { step: Math.min(strong ? p.strongStart : 0, Math.max(0, c.sup)), due: S.rounds, n: 0 };
      }
      const step = c.ear ? 0 : Math.min(rec.step, forms.length - 1, Math.max(0, c.sup));   // (a save from when whole sentences were typed: a step there is no more)
      const card = { type: TYPE[kind], key: c.x.key, ids: (kind === 'qa' ? c.x.aids : c.x.ids).slice(), step: step, form: forms[step] };
      if (c.part) { card.part = true; card.form = kind === 'sent' ? 'orderSeen' : forms[0]; }   // not every word met: put in order, its meaning shown
      if (c.ear && c.ear.fresh) card.fresh = true;   // a word of it is new: only its meaning is shown after it, never asked
      if (kind !== 'gram') shownMet(S, kind === 'qa' ? qaIds(c.x) : c.x.ids);
      return card;
    });
    cards.sort(function (a, b) { return a.step - b.step; });   // the easiest first
    return cards;
  }

  // ---- a suspect case (suspect.js): one card; the app makes the case and books its clue words as word answers (answer())
  function suspectRound(S, course) { return course.suspect && course.suspect(S) ? [{ type: 'suspect' }] : null; }
  // Market Pier as the card between beats, when the app says its stall can be stocked (8 of the player's words with pictures)
  function pierRound(S, course) { return course.pier && course.pier(S) ? [{ type: 'pier', why: 'beat' }] : null; }
  // ---- a story (story.js): one card; the app picks the story and books its words as word answers (answer(), lookedUp())
  function storyRound(S, course) { return course.story && course.story(S) ? [{ type: 'story' }] : null; }

  // ---- pictures
  function picFresh(S, f) { return S.seenPic[f] === undefined || S.n - S.seenPic[f] >= S.p.picGap; }
  function singleCard(S, course) {
    const sing = course.singles || {}, recent = recentSet(S);
    let best = null, bs = Infinity;
    Object.keys(S.words).forEach(function (id) {
      const f = sing[id];
      if (!f || !picFresh(S, f) || recent[id]) return;
      const s = (S.seenPic[f] === undefined ? 0 : 1e7) + meaningStep(S, id) * 1e5 + (S.seenPic[f] || 0);   // a picture not seen yet first, then a weak meaning, then the longest unseen
      if (s < bs) { bs = s; best = { id: id, f: f }; }
    });
    if (!best) return null;
    S.seenPic[best.f] = S.n + 1;
    return { type: 'picture', id: best.id, ids: [best.id], f: best.f };
  }
  function sceneCard(S, course, rng) {
    let best = null, bn = 1;
    (course.scenes || []).forEach(function (sc) {
      if (!picFresh(S, sc.f)) return;
      const ids = sc.ids.filter(function (id) { return inPlay(S, id); });
      const score = ids.length + rng() * 0.5;
      if (ids.length >= 2 && score > bn) { bn = score; best = { f: sc.f, ids: ids.slice(0, 4) }; }
    });
    if (!best) return null;
    S.seenPic[best.f] = S.n + 1;
    return { type: 'scene', ids: best.ids, f: best.f };
  }
  // A hearing card: a recorded sentence whose words are all in play; the player picks the words heard in it among
  // sound-alikes (app.js). Sentences with words still being learnt first, then one not heard yet.
  function hearCard(S, course, rng) {
    if (course.hear === false) return null;   // a course without the hearing card (features.js)
    rng = rng || Math.random;
    const recent = recentSet(S);
    let best = null, bs = -Infinity;
    (course.sentences || []).forEach(function (sn) {
      if (sn.heard || sn.long || sn.hear === false || !sn.ids || sn.ids.length < 2) return;   // hear false: too few of its words heard in it (app.js, English)
      const f = 'h:' + sn.key;
      if (!picFresh(S, f) || !sn.ids.every(function (id) { return inPlay(S, id) && !recent[id]; })) return;
      const learning = sn.ids.filter(function (id) { const m = meaningStep(S, id); return m >= 1 && m < 5; }).length;
      const s = (S.seenPic[f] === undefined ? 100 : 0) + learning * 10 + rng();
      if (s > bs) { bs = s; best = { f: f, key: sn.key, ids: sn.ids.slice() }; }
    });
    if (!best) return null;
    S.seenPic[best.f] = S.n + 1;
    return { type: 'hear', key: best.key, ids: best.ids, f: best.f };
  }
  // The P slot: a scene and a hearing card take turns (single pictures come in the E slot's ease break)
  function picCard(S, course, rng) {
    const hear = S.picTurn % 2 === 1;
    S.picTurn++;
    return hear ? hearCard(S, course, rng) || sceneCard(S, course, rng) : sceneCard(S, course, rng) || hearCard(S, course, rng);
  }

  // ---- one slot of the beat
  function slotCard(S, course, slot, rng) {
    if (slot === 'N') {
      if (newWordOk(S, course)) return introCard(S, nextNewWord(S, course));
      return anyWordCard(S, course, rng, false);
    }
    if (slot === 'F' || slot === 'R') return anyWordCard(S, course, rng, true, null, slot);
    if (slot === 'S') {
      S.sSlots = (S.sSlots || 0) + 1;
      const kinds = (talkOn(S) && S.p.rides.mystery.kinds) || S.p.roundKinds, at = kinds.indexOf(S.roundTurn) + 1;
      if (talkOn(S) && S.ride.sentFirst) {   // (the owner) the tutorial's Small Talk: all its sentences, then its questions
        for (const kind of ['sent', 'qa']) { const cards = roundOf(S, course, kind, rng); if (cards) { S.roundTurn = kind; S.queue = cards.slice(1); return cards[0]; } }
      }
      const make = function (kind) { return kind === 'story' ? storyRound(S, course) : roundOf(S, course, kind, rng); };
      if (S.tier === 'struggling' && !talkOn(S)) {   // (Small Talk Express: its rounds are the ride; they start at the easy forms)   // struggling: the turns go on, but only a story is played (else a word card)
        const kind = kinds[at % kinds.length], st = kind === 'story' && !S.ride ? storyRound(S, course) : null;   // (a ride: no story in it)
        S.roundTurn = kind;
        return st ? st[0] : anyWordCard(S, course, rng, false);
      }   // (with the story at every beat's end, struggling's S slot is a word card: no story among roundKinds)
      // Small Talk Express: its last round, and no sentence heard yet: sentences now (the first ride has one round only)
      const need = talkOn(S) && !S.ride.ear && S.ride.len - S.ride.n - (S.ride.mid ? 0 : 1) <= S.p.roundSize && kinds.indexOf('sent') >= 0;
      for (let k = need ? -1 : 0; k < kinds.length; k++) {
        const kind = k < 0 ? 'sent' : kinds[(at + k) % kinds.length], cards = make(kind);
        if (cards) { S.roundTurn = kind; S.queue = cards.slice(1); return cards[0]; }
      }
      return anyWordCard(S, course, rng, true);
    }
    if (slot === 'P') return picCard(S, course, rng) || anyWordCard(S, course, rng, true);
    if (slot === 'E') {
      const lagoon = S.easeTurn % 2 === 0 && !S.ride;   // a ride: never the swipe card in it (3 pictures, else a word card)
      S.easeTurn++;
      if (lagoon) return { type: 'lagoon', why: 'ease' };
      const a = singleCard(S, course), b = a && singleCard(S, course), c = b && singleCard(S, course);
      if (c) { S.queue = [b, c]; return a; }
      [a, b].forEach(function (x) { if (x) delete S.seenPic[x.f]; });
      return S.ride ? anyWordCard(S, course, rng, true) : { type: 'lagoon', why: 'ease' };
    }
    return anyWordCard(S, course, rng, true);
  }

  // ---- a group (or the warm-up): its words only, new ones introduced first, until every card reaches its step
  function groupCard(S, course, rng) {
    const g = S.group, mine = {};
    g.ids.forEach(function (id) { mine[id] = true; });
    g.asks = g.asks || {};
    // a card is let go for the round once it was asked (at least once) and reached `done`, or was asked groupLetGo times,
    // or its word is resting (o.base, startGroup: each card a step up from where it was, at least `done`; o.dirs: only these sides)
    const top = function (it) { return g.base ? Math.max(g.done, (g.base[it.id] || 0) + 1) : g.done; };
    const open = function (it) { return groupOpen(S, g, it, top(it)) && mine[it.id]; };
    const byId = {};
    (course.words || []).forEach(function (w) { byId[w.id] = w; });
    const fresh = g.ids.filter(function (id) { return !inPlay(S, id) && byId[id]; });
    if (fresh.length) { const c = introCard(S, byId[fresh[0]]); S.words[fresh[0]].from = 'group'; return c; }
    const done = g.ids.every(function (id) { return DIRS.every(function (d) { const it = S.items[key(id, d)]; return !it || !open(it); }); });
    if (done) {
      S.group = null;
      if (g.warm && !g.calm && S.p.lagoonAfterWarm) return { type: 'lagoon', why: 'warm-up' };
      return null;
    }
    const card = anyWordCard(S, course, rng, false, open);
    if (card.key) (card.check || card.both ? DIRS.map(function (d) { return key(card.id, d); }) : [card.key]).forEach(function (k) { g.asks[k] = (g.asks[k] || 0) + 1; });   // (both sides on one card: both asked)
    // light: never a form above groupForm (the welcome warm-up, g.base, keeps each side's own form: a step up from where it was)
    const cap = S.p.groupForm;
    if (card.type === 'word' && !g.base && typeof cap === 'number' && card.step > cap) {
      card.form = formOf(S, { id: card.id, dir: card.dir, step: cap }, course);
      card.light = true;
    }
    return card;
  }
  // A side still open in a group round g (top: its step to reach): not resting, one of the round's sides, and either never
  // asked in this round (every side once, right or wrong) or below its top and asked fewer than groupLetGo times
  function groupOpen(S, g, it, top) {
    if (!it || it.dir === 'tense' || parked(S, it.id) || (g.dirs && g.dirs.indexOf(it.dir) < 0)) return false;
    const asks = (g.asks || {})[key(it.id, it.dir)] || 0;
    return asks === 0 || (it.step < top && asks < (g.letGo || S.p.groupLetGo));
  }

  // The game between beats, by turns: Market Pier (the delivery game, when course.shop(S) says it can be played), the
  // swipe card (the lagoon), then a "Who took the key?" case (when one can be made, not struggling). One that cannot be
  // played: the swipe card.
  function breakCard(S, course) {
    const turn = (S.breakTurn = (S.breakTurn || 0) + 1) % 3;
    if (turn === 1 && course.shop && course.shop(S)) return { type: 'shop', why: 'beat' };
    const sus = turn === 0 && S.tier !== 'struggling' && suspectRound(S, course);
    return sus ? sus[0] : { type: 'lagoon', why: 'beat' };
  }
  function endChain(S) { S.chainOn = false; S.chainMiss = 0; S.chainN = 0; }
  // A light break between beats (a story, Market Pier, the swipe card, a case): none while a group round is on (blending
  // in, a group round, a warm-up: only the round). Queued ones wait in the queue and come once the round is over.
  const BREAKS = { story: 1, shop: 1, pier: 1, lagoon: 1, suspect: 1 };
  function isBreak(c) { return !!(c && BREAKS[c.type]); }
  // The next card. rng: a random source (Math.random by default).
  function next(S, course, rng) {
    rng = rng || Math.random;
    easeNow = course && typeof course.ease === 'function' ? course.ease : null;
    hereNow = course && typeof course.pathHere === 'function' ? course.pathHere : null;
    rankNow = course && typeof course.pathRank === 'function' ? course.pathRank : null;
    if (S.ride && S.ride.half === 1 && S.ride.n >= S.ride.m) toBond(S, course);
    if (S.ride && S.ride.deck && S.ride.deck.length) return serve(S, S.ride.deck.shift());   // Time Traveller: its deck, card by card
    // (the owner) the tutorial's very first card is always a new word's intro card: the arrow to the keys comes on it (app.js tapWatch)
    if (meetsOn(S) && S.ride.own && !S.ride.n && !S.ride.met.length) {
      const w0 = nextNewWord(S, course);
      if (w0) { if (S.beat[S.at] === 'N') S.at++; return serve(S, introCard(S, w0)); }
    }
    if (meetsOn(S) && S.ride.check && S.ride.check.length) {   // Stranger Express: the words swiped right, checked first
      while (S.ride.check.length) {
        const id = S.ride.check.shift(), it = S.items[key(id, 'e2d')];
        if (it && S.words[id] && !isFriend(S, id) && !parked(S, id)) return serve(S, Object.assign(wordCard(S, it, course), { form: 'known', check: true }));
      }
    }
    // Stranger Express: its strangers all come, whatever else took a card (a word known at sight written, below): each with a
    // card after it, so the last ones board now when only that many cards are left
    if (meetsOn(S) && S.ride.show && S.ride.show.length) {
      const ix = wordIndex(course), wait = S.ride.show.filter(function (id) { return !S.words[id] && ix[id] !== undefined; }).length;
      if (wait && meetEnd(S.ride) - S.ride.n <= wait * 2) {
        if (S.beat[S.at] === 'N') S.at++;   // (its own turn for a new word: this one, not one more after it)
        return serve(S, introCard(S, nextNewWord(S, course)));
      }
    }
    if (S.queue.length) {
      const k = S.group ? S.queue.findIndex(function (c) { return !isBreak(c); }) : 0;   // (in a group round: the first that is no break)
      if (k >= 0) return serve(S, S.queue.splice(k, 1)[0]);
    }
    const bw = buildDue(S) ? buildWords(S, course, rng) : null;   // (the owner) Build: three words put together from their pieces, once a ride
    if (bw) return serve(S, { type: 'build', ids: bw });
    // a new word known at sight: its test (the friend step) a couple of cards later, before anything else. (the owner) The
    // test of a word said to be known (form 'known'; swiped right too, below): heard, written, then its meaning written (app.js
    // knownTurn): all right the first time, almost a friend; then, 3 cards later, from the language you know (askBack)
    const qn = talkOn(S) ? -1 : (S.qual || []).findIndex(function (q) { return S.n >= q.at && (!ownNext(S) || own0(q.id)); });   // (the owner: Small Talk Express is its sentences and questions; these wait for its end)
    if (qn >= 0) {
      const q = S.qual.splice(qn, 1)[0], it = S.items[key(q.id, 'e2d')];
      if (it && S.words[q.id] && it.step === 4 && !parked(S, q.id)) {
        const qc = wordCard(S, it, course);
        if (!qc.check) qc.back = true;   // its test passed: now from the language you know (askBack)
        return serve(S, qc);
      }
    }
    if (S.group) {
      const g = groupCard(S, course, rng);
      if (g) return serve(S, g);
    }
    if (S.chainOn) {   // a run of new words: the next new word now
      if ((S.chainN || 0) < (S.p.chainMax || 0) && newWordOk(S, course)) { S.chainN = (S.chainN || 0) + 1; return serve(S, introCard(S, nextNewWord(S, course))); }
      if ((S.chainN || 0) >= (S.p.chainMax || 0)) S.chainNext = S.n + (S.p.chainRest || 0);   // a full run: the words met get their turn before another
      endChain(S);
    }
    if (S.ride && S.ride.five && S.ride.kind === 'friends') {   // (the owner) each of the five swiped is asked on the ride, before any other word
      const left = S.ride.half === 1 && S.beat[S.at] === 'N' && showLeft(S), c5 = left ? null : fiveCard(S, course);
      if (c5) { if (S.ride.half === 1) S.at++; return serve(S, c5); }
    }
    if (bondOn(S) && !mixOn(S)) {   // Bond Lane with too few words that are not friends yet: new words fill the gap, up to 3 in a row (the owner)
      const r = S.ride, p = S.p.rides.friends || {}, pool = Object.keys(S.words).filter(function (id) { return !isFriend(S, id) && !parked(S, id) && !(r.own && assumed(S, id)); }).length;
      const fill = ({ struggling: 4, normal: 6, strong: 8 })[S.tier] || 6;   // the pool to keep: by how the player goes (strong: 8)
      // (the owner) every 10 cards with the ride's friends not all made: an easy new word (a look-alike, else one of the
      // first words), its friendship quick: known at sight, a friend at once; else the next time it is answered right
      const oc = olderCard(S, course);
      if (oc) return serve(S, oc);
      const every = p.easyEvery || 10;
      if (course.easy && r.friends.length < (r.goal === 0 ? Infinity : r.goal || p.goal || 3) && bondN(S) >= (r.easyNext || every)) {
        r.easyNext = bondN(S) + every;
        const em = easyMet(S);   // (the owner) the easiest word met first: its weaker side, now, and two steps at a time from then on
        if (em) { (r.easyMet || (r.easyMet = [])).push(em.id); if ((r.easyIn || (r.easyIn = [])).indexOf(em.id) < 0) r.easyIn.push(em.id); return serve(S, wordCard(S, em, course)); }
        const ew = roomNew(S) ? course.easy(S) : null;   // none: an easy new word
        if (ew && !S.words[ew.id] && !(r.own && course.pathAt && !course.pathAt(ew.id))) { (r.easy || (r.easy = [])).push(ew.id); return serve(S, introCard(S, ew)); }
      }
      // (the owner) a new word got right (guessed on its first card, or its test) brings the next new word at once, up to 3 in a
      // row with the ones that fill the gap; never as the ride's last card (r.more: answerCard)
      const last = r.n >= (r.len || p.len || 8) - 1, more = !!r.more && !last;
      const least = !r.own ? fill : last ? 2 : 4;   // (the owner) the tutorial: 4 words to practise (2 let the same ones come round), no new one as its last card for that
      r.more = 0;
      if ((more || pool < least) && roomNew(S) && (r.fillRun || 0) < 3 && S.n >= (r.fillRest || 0)) {
        const w = nextNewWord(S, course);
        if (w) { r.fillRun = (r.fillRun || 0) + 1; if (r.fillRun >= 3) { r.fillRun = 0; r.fillRest = S.n + 4; } return serve(S, introCard(S, w)); }
      } else r.fillRun = 0;
    }
    if (talkOn(S) && !S.ride.mid && S.ride.n >= Math.floor((S.ride.len - 1) / 2)) {   // (the owner) Small Talk Express: one word card, in its middle: the weakest word, at its own step
      S.ride.mid = true;
      const it = weakestSide(S);
      if (it) return serve(S, wordCard(S, it, course));
    }
    if (S.at >= S.beat.length && S.ride) {   // a ride: its next beat, with no break between them
      S.beat = rideBeat(S);
      S.at = 0;
      S.ride.beats = (S.ride.beats || 0) + 1;
    } else if (S.at >= S.beat.length) {   // a beat is over: the next one, chosen by how the last answers went
      const ended = S.started;
      S.started = true;
      S.tier = tierOf(S);
      S.beat = S.p.beats[S.tier] || S.p.beats.normal;
      S.at = 0;
      if (ended) {
        S.beats++;
        // a beat's end: a story, then the game between beats (to ease it)
        const st = S.p.storyEvery ? storyRound(S, course) : null;
        const game = S.p.lagoonEvery > 0 && S.beats % S.p.lagoonEvery === 0 ? breakCard(S, course) : null;
        if (st && game) { S.queue.push(game); return serve(S, st[0]); }
        if (st || game) return serve(S, st ? st[0] : game);
      }
    }
    const slot = S.beat[S.at++];
    const card = slotCard(S, course, slot, rng);
    card.slot = slot;
    return serve(S, card);
  }

  // ---------------------------------------------------------------- answers
  function up(S, it) { const was = it.step; it.step = Math.min(S.p.gaps.length - 1, it.step + 1); it.due = S.n + S.p.gaps[it.step]; notFresh(S, it, was); }
  // A side does not become a friend from an answer given soon after the answer was shown to the player (a miss, its copy,
  // a second try, a hint, a new word guessed wrong): it stays one step below and comes again once that is behind it.
  function notFresh(S, it, was) {
    const p = S.p, gap = p.friendGap || 0;
    if (it.step >= 5 && was < 5 && it.shown != null && S.n - it.shown < gap) { it.step = 4; it.due = Math.max(S.n + 1, it.shown + gap); }
  }
  function answerWord(S, it, result, light) {
    const p = S.p, ok = result === 'right', almost = result === 'almost';
    if (light && (ok || almost)) {   // a lighter form than its step (a group round): right keeps the step, it comes again in its time
      it.asks++; it.right++; it.miss = 0; it.almost = 0;
      it.due = Math.max(it.due, S.n + p.gaps[it.step]);
      return;
    }
    it.asks++;
    if (ok && it.step >= p.gaps.length - 1) it.top = (it.top || 0) + 1;   // right at the top step: it rests in the friend group
    if (it.step >= p.tierFrom) S.hist.push(ok ? 1 : almost ? p.tierAlmost : 0);
    if (S.hist.length > p.tierLook * 2) S.hist = S.hist.slice(-p.tierLook);
    S.tier = tierOf(S);   // the tier lives with every answer (a strong run gets its double steps at once, not only from the next beat)
    if (ok || (almost && it.step < p.almostUpBelow)) {
      it.right++; it.miss = 0; it.almost = 0;
      const was = it.step, jump = ok && it.wrong === 0 && it.shown == null && it.step < 4 ? Math.max(1, p.cleanJump) : ok && (S.tier === 'strong' || easyIn(S, it.id) || (S.tier !== 'struggling' && it.dir === 'd2e')) ? Math.max(1, p.strongJump || 1) : 1;   // never missed (never shown): the helped steps go faster; a strong player (and a normal one on the meaning side, the easier one): two at a time (never past 4 at once: the friend step is its own, typed; Bond Lane's easy words: two at a time for every player, the owner)
      it.step = Math.min(Math.max(it.step + 1, Math.min(4, it.step + jump)), p.gaps.length - 1);
      it.due = S.n + p.gaps[it.step];
      if (almost) it.shown = S.n;   // helped (a second try, a hint): as good as shown
      notFresh(S, it, was);
      return;
    }
    if (almost) {
      it.miss = 0;
      it.shown = S.n;   // a second try or a hint: the answer was as good as shown
      it.almost++;
      if (it.almost >= p.almostPair) { it.almost = 0; it.right++; up(S, it); return; }
      it.due = S.n + Math.ceil(p.gaps[it.step] / 2);   // it stays, and comes back a little sooner
      return;
    }
    it.wrong++;
    it.shown = S.n;   // a miss: the answer is shown (and copied)
    it.almost = 0;
    it.miss++;
    // (the owner) the foreign word typed, not yet a friend (step 4 or below): one step down only for every 2 misses in a row
    const pair = it.dir === 'e2d' && it.step <= 4 && p.missPair > 1;
    if (it.dir === 'd2e') { if (it.step >= 5) it.ear = 1; else delete it.ear; }   // (heard on after a first miss: formOf)
    if (!pair || it.miss % p.missPair === 0) it.step = Math.max(p.floor, Math.min(it.step - 1, p.missTop));
    it.due = S.n + p.missGap;
    if (it.miss >= p.parkMisses) { it.miss = 0; S.park[it.id] = S.n + p.parkCards; it.due = S.n + p.parkCards; }
  }
  function answerRound(S, card, result) {
    const p = S.p, kind = KIND[card.type], store = storeOf(S, kind), rec = store[card.key];
    if (!rec) return;
    const need = kind === 'qa' ? p.qaNeed : kind === 'gram' ? p.gramNeed : p.sentNeed, sup = support(S, card.ids, need);
    rec.n++;
    rec.step = Math.min(rec.step, need.length - 1);
    if (result === 'right') { if (rec.step + 1 < need.length && sup >= rec.step + 1) rec.step++; }
    else if (result !== 'almost') rec.step = Math.max(0, rec.step - 1);
    const ok = result === 'right' || result === 'almost';
    rec.r = ok ? (rec.r || 0) + 1 : 0;   // right in a row: what spaces a kind of one form (grammar)
    const at = need.length > 1 ? rec.step : rec.r - 1;
    rec.due = S.rounds + (ok ? p.roundGaps[Math.max(0, Math.min(p.roundGaps.length - 1, at))] : 1);
  }
  // A card answered. card: what next() gave; result: 'right' | 'almost' | 'wrong' | 'skip' (a lagoon offer: 'played' or 'skip').
  function answer(S, card, result) {
    // a word a level assumes known (app.js suspectKnown: from 'known', neither met nor a friend in the counts) is the
    // player's own once its card was answered: from then on it counts (met, and a friend if it is one)
    const own = !card ? [] : card.type === 'word' || card.type === 'intro' ? [card.id] : card.type === 'picture' || card.type === 'scene' || card.type === 'hear' ? card.ids || [] : [];
    const was = !!card && !!card.id && !!S.words[card.id] && S.words[card.id].from !== 'known' && isFriend(S, card.id);
    own.forEach(function (id) { if (id && S.words[id] && S.words[id].from === 'known') S.words[id].from = 'level'; });
    answerCard(S, card, result);
    clueNoFriend(S, card, was);
    rested(S, card, result); turned(S, card);
    if (S.ride && card) rideTrack(S, card, result);
  }
  // Bond Lane's easy word met: the easiest word met that is no friend (not parked, not one just shown, not picked
  // before this ride); its weaker side (the lower step; of two, the foreign one)
  function easyMet(S) {
    if (!easeNow) return null;
    const r = S.ride, done = r.easyMet || [], recent = recentSet(S);
    let best = null, bs = Infinity;
    Object.keys(S.words).forEach(function (id) {
      if (isFriend(S, id) || parked(S, id) || recent[id] || done.indexOf(id) >= 0 || id.indexOf('@') > 0 || S.words[id].from === 'known' || (ownNext(S) && !own0(id))) return;
      const sides = sidesOf(S, id).filter(function (it) { return DIRS.indexOf(it.dir) >= 0 && it.step >= 1; });
      if (!sides.length) return;
      const e0 = easeNow(id), e = typeof e0 === 'number' && rankNow ? rankNow(id) * 100 + e0 : e0;   // on the path: this station first, then the earlier ones (nearest first), then the next
      if (typeof e !== 'number' || !(e < bs)) return;
      bs = e;
      best = sides.sort(function (a, b) { return (a.step - b.step) || (a.dir === 'e2d' ? -1 : 1); })[0];
    });
    return best;
  }
  // (the owner) "I know it" on a new word's intro card (Stranger Express): no practice of it now; its meaning at friend, its
  // foreign side one step below, and that side written a couple of cards later (qual): right, a friend
  function knowIt(S, id) {
    if (!S.words[id]) return false;
    DIRS.forEach(function (d) { const it = S.items[key(id, d)]; if (it) { it.step = Math.max(it.step, S.p.knownAtSight[d]); it.due = S.n + S.p.gaps[it.step]; delete it.shown; } });
    const e = S.items[key(id, 'e2d')];
    if (e && e.step === 4) { S.qual = (S.qual || []).filter(function (q) { return q.id !== id; }); S.qual.push({ id: id, at: S.n + (S.p.qualAfter || 3) }); }
    S.words[id].test = 1;
    if (meetsOn(S)) S.ride.click = (S.ride.click || 0) + 1;
    return true;
  }
  function easyOn(S, id) { return bondOn(S) && (S.ride.easy || []).indexOf(id) >= 0 && !isFriend(S, id); }
  function easyFriend(S, id) {   // both sides at the friend step
    DIRS.forEach(function (d) { const it = S.items[key(id, d)]; if (it) { it.step = Math.max(it.step, 5); it.due = S.n + S.p.gaps[it.step]; delete it.shown; } });
    if (S.qual) S.qual = S.qual.filter(function (q) { return q.id !== id; });
    if (S.words[id] && S.words[id].fr == null) S.words[id].fr = S.n;
  }
  // (the owner) Hearing a word and writing it, then its meaning, is not enough for a friend: that makes it almost one. 3 cards
  // later (backAfter) it is asked from the language you know (card.back, up to one mistake as in the test): right, a friend
  function askBack(S, id) {
    const h = S.items[key(id, 'd2e')], e = S.items[key(id, 'e2d')];
    if (!h || !e) return;
    h.step = Math.max(h.step, 5); h.due = S.n + S.p.gaps[h.step]; delete h.shown; h.miss = 0; delete h.ear;
    e.step = Math.max(e.step, 4); e.due = S.n + S.p.gaps[e.step]; delete e.shown; e.miss = 0;
    S.qual = (S.qual || []).filter(function (q) { return q.id !== id; });
    if (e.step === 4) S.qual.push({ id: id, at: S.n + (S.p.backAfter || 3) });
    else if (S.words[id].fr == null) S.words[id].fr = S.n;   // (written from it already)
  }
  function answerCard(S, card, result) {
    const p = S.p;
    if (!card) return;
    if (card.type === 'intro') {
      const known = result === 'right' || result === 'almost';
      if (known && bondOn(S)) S.ride.more = 1;
      if (S.words[card.id]) { S.words[card.id].test = 1; delete S.words[card.id].xp; }   // (the owner) the first time it is asked: its test (twoOn)
      DIRS.forEach(function (d, i) {
        const it = S.items[key(card.id, d)];
        if (!it) return;
        it.step = known ? p.knownAtSight[d] : 1;
        it.due = S.n + (known ? p.gaps[it.step] : p.introNext + i);
        if (!known) it.shown = S.n;   // its answer was shown: no fast way up, no friend soon
      });
      if (easyOn(S, card.id)) {   // Bond Lane's easy word: known at sight, a friend now; else it comes back soon
        if (known) askBack(S, card.id);
        else DIRS.forEach(function (d, i) { const it = S.items[key(card.id, d)]; if (it) it.due = S.n + 2 + i; });
        return;
      }
      // known at sight: its German written (step 4, typed) comes a couple of cards later, its chance to be a friend at once
      if (known && S.items[key(card.id, 'e2d')] && S.items[key(card.id, 'e2d')].step === 4) (S.qual || (S.qual = [])).push({ id: card.id, at: S.n + (p.qualAfter || 3) });
      // the run of new words: one known at sight (right, no hint) brings the next at once; it ends at 2 not known in a row
      if (result === 'right' && (S.chainOn || S.n >= (S.chainNext || 0))) { S.chainOn = true; S.chainMiss = 0; }
      else if (result === 'part' || result === 'met') { /* partly right (right with the hint), or met on its intro card (Stranger Express: no guess): not known, but no miss in the run */ }
      else if (S.chainOn && ++S.chainMiss >= 2) endChain(S);
      return;
    }
    if (card.type === 'choice') {   // explore: more new words today, the explore beat first; anything else: no more today
      // (a circle's end, rounds.js: explore: more new words; strengthen: no new words until the next circle's end, holdNew)
      if (result === 'explore') { S.beat = p.beats.explore || S.beat; S.at = 0; S.choice = ''; S.holdNew = false; }
      else { S.choice = 'strengthen'; if (card.circle) S.holdNew = true; }
      return;
    }
    if (card.type === 'word' && (card.check || card.both) && S.items[card.key]) {   // both sides asked. card.two (app.js): each side's own { r: result, ok: at most one mistake and no hint, hint: right, but with a hint }; none: the card's result for both
      const id = card.id, two = card.two || {}, w = S.words[id], got = result === 'right' || result === 'almost', all = { r: result, ok: got && !(card.read && card.hinted), hint: got && !!card.read && !!card.hinted };   // (card.read: the word was written there instead of heard, its meaning asked)
      const of = function (d) { return two[d] || all; }, side = function (d) { return S.items[key(id, d)]; };
      if (card.both) {   // a friend: each side goes its own way, as ever
        DIRS.forEach(function (d) { if (side(d)) answerWord(S, side(d), of(d).r, !!card.light); });
        if (w && w.fr == null && isFriend(S, id)) w.fr = S.n;
        return;
      }
      if (w) delete w.test;
      DIRS.forEach(function (d) { const x = side(d); if (x) { x.asks++; if (of(d).ok) x.right++; else x.wrong++; } });
      const ok = DIRS.filter(function (d) { return of(d).ok; }), some = ok.length || DIRS.some(function (d) { return of(d).hint; });
      if (ok.length === DIRS.length) { if (card.single) easyFriend(S, id); else askBack(S, id); if (bondOn(S)) S.ride.more = 1; return; }
      // (the owner) one side missed: it is one step before "almost friends", the other one done; both: from the start, a new
      // word as any. No sound (card.single): only its writing was asked, both sides one step before
      DIRS.forEach(function (d, i) {
        const x = side(d); if (!x) return;
        const good = ok.indexOf(d) >= 0;
        x.miss = 0; delete x.ear;
        if (good) { x.step = d === 'e2d' && !card.single ? 4 : 5; x.due = S.n + p.gaps[x.step]; return; }   // (written by ear only: from the language you know still to come)
        if (of(d).hint) { x.step = 4; x.shown = S.n; x.due = S.n + p.gaps[4]; return; }   // (the owner) right with a hint: almost a friend, never one by it
        x.step = some || card.single || card.read ? 3 : w && w.deep ? 2 : 1; x.shown = S.n; x.due = S.n + p.introNext + i;
      });
      return;
    }
    if (card.back && S.items[card.key] && !card.hinted && (card.two && card.two.e2d ? card.two.e2d.ok : result === 'right')) { const x = S.items[card.key]; x.asks++; x.right++; easyFriend(S, x.id); return; }   // (askBack)
    if (card.type === 'word' && (result === 'right' || result === 'almost') && !card.hinted && S.items[card.key] && easyOn(S, S.items[card.key].id)) { const x = S.items[card.key]; if (x.dir === 'e2d' && card.step >= 4) easyFriend(S, x.id); else askBack(S, x.id); return; }
    if (card.type === 'word' || card.type === 'tense') { const it = S.items[card.key]; if (it) { answerWord(S, it, result, !!card.light); const w = S.words[it.id]; if (w && w.fr == null && it.dir !== 'tense' && isFriend(S, it.id)) w.fr = S.n; } return; }   // w.fr: when it became a friend (Bond Lane's newest)
    if (TIME_KINDS[card.type]) { const it = S.items[card.key]; if (it) answerWord(S, it, result, true); return; }   // a tense card picked (Time Traveller): a lighter form
    if (card.type === 'tintro') { if (card.tp) (S.tIntro || (S.tIntro = {}))[card.tp] = 1; return; }   // a form met on its intro card (Time Traveller): its tense introduced, no step
    if (KIND[card.type]) { answerRound(S, card, result); return; }
    if (card.type === 'build') { (card.clean || []).forEach(function (id) { buildUp(S, id); }); return; }   // card.clean: the words built with no wrong piece
    if (card.type === 'picture' || card.type === 'scene' || card.type === 'hear') {
      if (result !== 'right' && result !== 'almost') return;   // a wrong tap costs nothing
      (card.ids || []).forEach(function (id) {
        const it = S.items[key(id, 'd2e')];
        if (it && it.step >= 1 && it.step < p.picLift) it.step++;
      });
    }
  }

  // ---------------------------------------------------------------- rides (rides.js picks them; S.ride: the one going on)
  // A ride of cards on this ladder: S.ride = { kind, n: its cards so far, len, base: the friends there were at its start,
  //   friends: the new friends made in it, met: the new words met in it, show: Stranger Express's strangers shown first }.
  // Nothing else changes: the same slots, the same run of new words, the same knownAtSight and its typed card (qual).
  // st (Small Talk only): a station's own ride, its sentences and questions and nothing else (no word card, no call)
  // join (rides.js, kind 'friends'): the joined Bond Lane; { meet: false }: no new words to meet, Bond Lane's cards only
  function rideStart(S, kind, course, first, st, join) {
    const p0 = (S.p.rides || {})[join ? 'bond' : kind];
    if (!p0) return null;
    const p = first && p0.first ? Object.assign({}, p0, p0.first, typeof first === 'object' ? first : {}) : p0;   // (first, an object: its own sizes, the path's tutorial: rides.js tutSize)   // (the owner) its first time: its smaller sizes
    const base = Object.keys(S.words).filter(function (id) { return S.words[id].from !== 'known' && isFriend(S, id); });   // (a level's assumed words: a friend of the ride once answered in it)
    S.ride = { kind: kind, n: 0, len: p.len || 0, goal: p.goal || 0, show0: p.show || 0, beat0: p.beat || '', first: !!first, base: base, friends: [], met: [], show: [], seen: [], res: [], beats: 0, called: false, talk: 0 };
    if (first && typeof first === 'object') S.ride.own = true;   // (the path's tutorial) no new word of another station comes in; (the owner) a friend of any station counts
    S.queue = S.queue.filter(function (c) { return !isBreak(c); });   // a break waiting (the swipe card after a warm-up): not in a ride
    S.started = true;
    S.at = 0;
    if (kind === 'mystery') S.ride.len = talkLen(S, course, p);   // a short pool: a short ride
    if (kind === 'mystery' && st) { if (first) S.ride.sentFirst = true; S.ride.st = st; S.ride.mid = S.ride.called = true; const a = ofStation(S, course.sentences).length, b = ofStation(S, course.questions).length; S.ride.len = a + b;
      if (first && p.len < a + b) { const q = Math.min(b, p.len >> 1), t = Math.min(a, p.len - q); S.ride.left = { sent: t, qa: q }; S.ride.len = t + q; } }   // (the owner: the tutorial's, any first one, is short: 4 stops) left: how many of each are still to come
    if (join && typeof join.fresh === 'number') S.ride.show0 = Math.min(S.ride.show0, join.fresh);   // (only as many new words as the station still has)
    if (join) { S.ride.goal = 0; if (join.meet !== false) { S.ride.half = 1; S.ride.m = S.ride.show0 < (p.show || 0) ? Math.min(p.meet, S.ride.show0 * 2 + 2) : p.meet; } }
    if (meetsOn(S)) {
      S.holdNew = false; S.choice = '';   // (an old "strengthen" choice does not keep the strangers away)
      S.ride.show = peekNew(S, course, join ? S.ride.show0 : p.show || 5);
      const old = join && !S.ride.own && course && typeof course.older === 'function' ? course.older(S) : null;   // (the owner) one of its new words is one an earlier station left behind (a ride with a deck: app.js deckRun)
      if (old && S.ride.show.length > 1 && S.ride.show.indexOf(old.id) < 0) S.ride.show[S.ride.show.length - 1] = old.id;
    }
    wake(S, course);
    S.beat = bondOn(S) ? rideBeat(S) : p.beat;
    return S.ride;
  }
  // a joined Bond Lane's words met: from its next card on Bond Lane's rules, as if it began here
  function toBond(S, course) {
    const r = S.ride;
    r.half = 2; r.n0 = r.n; r.build = false; r.more = 0;
    endChain(S);
    wake(S, course);
    S.beat = rideBeat(S); S.at = 0;
  }
  // (the owner) a station asks for friends of its own words: those resting after misses (parkMisses) are awake again on a new Bond Lane ride
  function wake(S, course) {
    if (bondOn(S) && course && typeof course.pathAt === 'function') Object.keys(S.park || {}).forEach(function (id) { if (course.pathAt(id) && S.words[id] && S.park[id] < 1e6) delete S.park[id]; });
  }
  // (the owner) Bond Lane never leaves an earlier station's words behind. A word that came as a new word, was never asked, and whose
  // station the train has left: asked now (it waited in line for the one place an earlier station has in the focus set, and was
  // forgotten), at most every 2nd card, the one waiting longest first (every 3rd: they waited 25 rides). Else, on one stop of this part (two when the whole ride is
  // this part), in place of a practice card: a word not met yet of an earlier station, the stations in turn (course.older). null: neither
  const OWED_GAP = 2, OLD_AT = 4, OLD_AT2 = 11;
  function olderCard(S, course) {
    const r = S.ride;
    if (r.own || !rankNow || typeof course.older !== 'function' || ownNext(S)) return null;
    const n = bondN(S), at = Math.min(OLD_AT, Math.floor((r.len - (r.n0 || 0)) / 2)), k = r.old || 0;
    if (r.n < r.len - 1 && (k < 1 && n >= at || k < 2 && !r.half && n >= OLD_AT2)) {   // (never the ride's last card)
      r.old = k + 1;
      const w = course.older(S);
      if (w) return introCard(S, w);
    }
    if (S.n < (S.owedAt || 0)) return null;
    const id = owed(S)[0];
    if (!id) return null;
    S.owedAt = S.n + OWED_GAP;
    return wordCard(S, S.items[key(id, 'd2e')] || S.items[key(id, 'e2d')], course);
  }
  function owed(S) {
    const recent = recentSet(S), since = function (id) { return Math.min.apply(null, sidesOf(S, id).map(function (it) { return it.due; })); };
    return Object.keys(S.words).filter(function (id) {
      const k = rankNow ? rankNow(id) : 0, its = sidesOf(S, id);
      return S.words[id].from === 'intro' && k > 0 && k < 1000 && !parked(S, id) && !recent[id] && its.length > 0 && wordStep(S, id) >= 1 && wordStep(S, id) < S.p.learnTop &&
        its.every(function (it) { return !it.asks; }) && its.some(function (it) { return it.due <= S.n; });
    }).sort(function (a, b) { return (since(a) - since(b)) || (a < b ? -1 : 1); });
  }
  // The beat of a ride: Friendship Line the tier's beat (chosen afresh each time, as between beats); the others their own
  // beat first, then word cards.
  function rideBeat(S) {
    const r = S.ride;
    if (bondOn(S)) { S.tier = tierOf(S); return (S.p.rides.friends || {}).beat || 'WWFWWRWWFWWR'; }
    const p = S.p.rides[r.kind] || {}, b = r.beat0 || (r.half ? '' : p.beat);
    if (r.kind === 'mystery') return b;   // Small Talk Express: its beat again (a round that could not be made: a word card)
    return S.beat === b ? 'WWWWWWWWWW' : b || 'WWWWWWWWWW';
  }
  // The next k new words, as nextNewWord would bring them one after another (nothing changes)
  function peekNew(S, course, k) {
    const keep = { words: S.words, newCount: S.newCount, newAt: S.newAt, wanted: (S.wanted || []).slice() }, out = [];
    S.words = Object.assign({}, S.words);
    for (let i = 0; i < k; i++) {
      const w = nextNewWord(S, course);
      if (!w) break;
      out.push(w.id);
      S.words[w.id] = { at: S.n, from: 'peek' };
      S.newCount = (S.newCount || 0) + 1;
    }
    S.words = keep.words; S.newCount = keep.newCount; S.newAt = keep.newAt; S.wanted = keep.wanted;
    return out;
  }
  // Stranger Express's swipe deck, played (rides.js, before the ride): seq, its 10 cards in turn ({ id, know }). The train's
  // strangers: the last ones swiped left ("new to me"), fewer when fewer were: a word swiped right is never one of them (the owner);
  // every word swiped right ("I know it") comes in as a word met, typed on both sides (step 4, as Speed Dating's word
  // check: lagoonJoin), one step before a friend. From then on the regular rules only. r.click: the words known (its bag).
  // pre (the first Stranger Express only, app.js deckRun): the words swiped "new to me" in the level check (deckPre), the
  // first strangers; the deck only completes them (its left swipes up to N in all), and with N of them there is no deck.
  function deckJoin(S, course, seq, pre) {
    const r = S.ride;
    if (!meetsOn(S)) return [];
    if (course && typeof course.pathRank === 'function') rankNow = course.pathRank;   // (bring: which station a word is of)
    const N = r.show0 || 4;   // the train's strangers (rides.stranger.show; Bond Lane: the five swiped)
    pre = deckPre(S, pre, N);
    seq = (seq || []).filter(function (x) { return x && x.id && !S.words[x.id] && pre.indexOf(x.id) < 0; });
    const lefts = seq.filter(function (x) { return !x.know; }), want = N - pre.length;
    const show = want > 0 ? lefts.slice(-want).map(function (x) { return x.id; }) : [];
    const order = pre.concat(seq.map(function (x) { return x.id; }).filter(function (id) { return show.indexOf(id) >= 0; }));   // the level check's first, then in the order swiped
    const by = {};
    (course.words || []).forEach(function (w) { by[w.id] = w; });
    seq.forEach(function (x) {
      if (!x.know || order.indexOf(x.id) >= 0 || !by[x.id]) return;
      bring(S, by[x.id], 'deck', 4);
      if (r.met.indexOf(x.id) < 0) r.met.push(x.id);   // (the owner) met on this ride too: its end counts it with the strangers
      DIRS.forEach(function (d, i) { const it = S.items[key(x.id, d)]; if (it) { it.step = S.p.lagoonJoin[d] || 4; it.due = S.n + S.p.introNext + i; } });
      makeRoom(S, x.id);
      if (S.items[key(x.id, 'e2d')]) (r.check || (r.check = [])).push(x.id);
    });
    // (the owner) the words swiped right ("I know it"): each tested first, one card (form 'known': heard, written, its
    // meaning written); right the first time: a friend at once, else a word to learn as any (answerCard, card.check). They take
    // practice cards' places: a joined ride has its 16 stops whatever was swiped (the owner); its first part is longer only by what its
    // tests and its strangers (each with a card after it) need. (Stranger Express alone: that much longer.)
    // Fewer strangers than places (the others were swiped right): the first part ends with its tests and the ones there are, so no word
    // never swiped is introduced in the empty places; the second part brings such a word as a guess, if it needs one (the owner)
    const tests = (r.check || []).length, own = tests + 2 * order.length;
    // (the owner) Bond Lane: every word swiped is on the ride, none left for later. Its first part: as long as they need, and one card of
    // another station's word after every three of the station's
    if (r.half && !r.first && (seq.length || pre.length)) { r.five = pre.concat(seq.map(function (x) { return x.id; })).filter(function (id) { return S.words[id] || order.indexOf(id) >= 0; }); r.m = Math.min(r.len - 3, own + Math.floor(Math.max(0, own - 1) / 3)); }
    else if (tests) { if (r.half) r.m = Math.min(r.len - 3, order.length < N ? own : Math.max(r.m, own)); else r.len += tests; }
    if (S.bank) order.concat(seq.map(function (x) { return x.id; })).forEach(function (id) { if (S.words[id]) delete S.bank[id]; });
    if (seq.length || order.length) r.show = order;
    r.aboard = pre.concat(seq.map(function (x) { return x.id; }));   // every word swiped (and the level check's strangers): all ride the train (rides.js showcase, its arrival)
    r.click = seq.filter(function (x) { return x.know; }).length;
    return r.show;
  }
  // The level check's "new to me" words still to meet (none met, in play or in the bank), in their order, n at most:
  // the first Stranger Express's strangers (the owner: they were asked already)
  function deckPre(S, ids, n) {
    const out = [], bank = S.bank || {};
    (Array.isArray(ids) ? ids : []).forEach(function (id) { if (typeof id === 'string' && !S.words[id] && !bank[id] && out.indexOf(id) < 0) out.push(id); });
    return out.slice(0, typeof n === 'number' ? Math.max(0, n) : out.length);
  }
  // After each answer in a ride: a word of the card that became a friend (and was none at the start) counts for it
  function rideTrack(S, card, result) {
    const r = S.ride;
    if (['right', 'almost', 'wrong', 'skip'].indexOf(result) >= 0 && card.type !== 'choice') r.res.push(result === 'wrong' || result === 'skip' ? 0 : 1);   // the bar's dots
    if (card.type === 'sentence' || card.type === 'question') r.talk = (r.talk || 0) + 1;
    if (card.tf && (result === 'right' || result === 'almost')) r.tf = (r.tf || 0) + 1;   // Time Traveller: tense forms right (the destination's pouch)
    if (card.type === 'intro' && (result === 'right' || result === 'almost')) r.click = (r.click || 0) + 1;   // a stranger known at first sight (the destination's bag)
    if ((card.type === 'intro' || card.type === 'tintro') && result === 'met') r.res.push(1);   // a word (a tense form: Time Traveller) met on its intro card: its dot, done
    if (r.sw && card.id && result === 'right') r.sw.ok[card.id] = (r.sw.ok[card.id] || 0) + 1;
    const ids = card.ids || (card.id ? [card.id] : card.key ? [String(card.key).split('|')[0]] : []), fr0 = r.friends.length;
    ids.forEach(function (id) {
      if (id && r.seen.indexOf(id) < 0) r.seen.push(id);
      if (id && S.words[id] && S.words[id].from !== 'known' && isFriend(S, id) && r.base.indexOf(id) < 0 && r.friends.indexOf(id) < 0) { r.friends.push(id); (r.frAt || (r.frAt = {}))[id] = Math.max(0, r.res.length - 1); }   // (frAt: the stop it was made at, rides.js bar)
    });
    if (r.kind === 'friends' && card.type === 'build') seatFill(S, card.clean || [], !!(card.clean || []).length, false);
    else if (r.kind === 'friends') seatFill(S, ids, result === 'right' || result === 'almost', r.friends.length > fr0);
  }
  // (the owner) Bond Lane: the next friend's seat fills a little with every right answer, so each one is seen to count.
  // r.seat (0..1, never full before the friend is made; a miss takes nothing away): a step of what is left, or as far as
  // the word just answered is on its way to a friend, whichever is more. A friend made: the next seat, from empty.
  function seatFill(S, ids, ok, made) {
    const r = S.ride;
    if (made) { r.seat = 0; return; }
    if (!ok) return;
    let near = 0;
    ids.forEach(function (id) {
      if (!S.words[id] || isFriend(S, id)) return;
      const sides = DIRS.map(function (d) { return S.items[key(id, d)]; }).filter(Boolean);
      if (sides.length) near = Math.max(near, sides.reduce(function (a, it) { return a + Math.min(5, it.step); }, 0) / (5 * sides.length));
    });
    const f = r.seat || 0;
    r.seat = Math.min(.94, Math.max(f + (1 - f) * .11, (near - .5) * 1.7));
  }
  // ---- Time Traveller: 8 stations about one verb's tenses. Station 1, its matching board (app.js): timeWarm, right or not.
  // Then its deck (S.ride.deck, served first by next): p.deck's kinds in turn, each a form of the verb ('verb@slot'):
  // twhen: which time is it? (a form → now, before, later); tpick: the right form for a time word (2-3 forms of one person);
  // tense: the form typed (the ladder's own tense card). slots: [{ i, t: its tense (0-2), pick, when: it can be asked so }];
  // part: the tense opened on this ride (its forms are typed; the choice cards go through all three, this one most).
  const TIME_KINDS = { twhen: 1, tpick: 1 };
  function timeWarm(S, ok) {
    const r = S.ride;
    if (!r || r.kind !== 'time' || r.warmed) return;
    r.warmed = true; r.n++; r.res.push(ok ? 1 : 0);
  }
  // (the owner) Every ride of a verb meets one new person (S.tIntro: 'verb@person', a person met on an intro card of the
  // verb, in any of its tense rides): its intro cards first (tintro, that person's form in each tense: now, before, later),
  // then its board (the forms met on this ride and one person met before: plan.board, app.js), then its guessing cards,
  // of the persons met only; still 8 stations. Every person met: no intro cards, the board of two of them, the full deck.
  // Slots without persons (old saves' tests): the first ride of a tense has its intros (S.tIntro 'verb#part'), as before.
  function timePlan(S, v, slots, part, rng) {
    rng = rng || Math.random;
    const has = slots.some(function (x) { return x.who != null; });
    if (!has) return null;
    const seen = S.tIntro || {}, mine = {}, order = [];
    slots.forEach(function (x) { if (x.who == null) return; if (!mine[x.who]) { mine[x.who] = {}; order.push(x.who); } mine[x.who][x.t] = 1; });
    const known = order.filter(function (w) { return seen[v + '@' + w]; });
    // the new person: one with a form of the ride's tense, the one with the most tenses first (then in the table's order)
    const fresh = order.filter(function (w) { return !seen[v + '@' + w] && mine[w][part]; })
      .map(function (w, k) { return [-Object.keys(mine[w]).length, k, w]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    const who = fresh.length ? fresh[0][2] : null, one = function (w) {   // a person's forms: one per tense, in their order
      const out = [], by = {};
      slots.forEach(function (x) { if (x.who === w && !by[x.t]) { by[x.t] = 1; out.push(x); } });
      return out.sort(function (a, b) { return a.t - b.t; });
    };
    let intro = who ? one(who) : [];
    if (who && intro.length < 3) [0, 1, 2].forEach(function (t) {   // a person without a form of some tense: another one's, not met yet first
      if (intro.some(function (x) { return x.t === t; })) return;
      const ts = slots.filter(function (x) { return x.t === t && x.who !== who; }), nw = ts.filter(function (x) { return !seen[v + '@' + x.who]; });
      const l = nw.length ? nw : ts;
      if (l.length) intro.push(l[Math.floor(rng() * l.length) % l.length]);
    });
    intro = intro.sort(function (a, b) { return a.t - b.t || a.i - b.i; });
    const met = {};
    known.forEach(function (w) { met[w] = 1; });
    intro.forEach(function (x) { met[x.who] = 1; });
    const pool = slots.filter(function (x) { return met[x.who]; });
    // its board: the forms met on this ride, and one person met before (two when there is no new one), at most 6 forms
    const back = known.slice(), board = intro.map(function (x) { return x.i; });
    for (let n = who ? 1 : 2; n > 0 && back.length; n--) {
      const w = back.splice(Math.floor(rng() * back.length) % back.length, 1)[0];
      one(w).forEach(function (x) { if (board.length < 6 && board.indexOf(x.i) < 0) board.push(x.i); });
    }
    return { who: who, intro: intro, pool: pool.length ? pool : slots, board: board };
  }
  function timeDeck(S, v, slots, part, rng, plan) {
    rng = rng || Math.random;
    const kinds = ((S.p.rides || {}).time || {}).deck || [], tp = v + '#' + part;
    if (plan === undefined) plan = timePlan(S, v, slots, part, rng);
    if (plan) {
      const want = Math.max(0, kinds.length - plan.intro.length);
      let guess = timeCards(v, plan.pool, part, rng, kinds.slice(0, want));
      if (guess.length < want) guess = guess.concat(timeCards(v, slots, part, rng, kinds.slice(guess.length, want)));
      return plan.intro.map(function (x) { return { type: 'tintro', id: v + '@' + x.i, key: v + '@' + x.i + '|tense', dir: 'tense', form: 'tintro', tp: v + '@' + x.who, t: x.t }; }).concat(guess);
    }
    if ((S.tIntro || {})[tp]) return timeCards(v, slots, part, rng, kinds);
    const intro = timeIntroSlots(slots, part, rng);
    if (!intro.length) return timeCards(v, slots, part, rng, kinds);
    const want = Math.max(0, kinds.length - intro.length);
    let guess = timeCards(v, intro, part, rng, kinds.slice(0, want));   // its guessing cards: the forms met only
    if (guess.length < want) guess = guess.concat(timeCards(v, slots, part, rng, kinds.slice(guess.length, want)));
    return intro.map(function (x) { return { type: 'tintro', id: v + '@' + x.i, key: v + '@' + x.i + '|tense', dir: 'tense', form: 'tintro', tp: tp, t: x.t }; }).concat(guess);
  }
  // The forms met first: one of the ride's tense (one that can be asked every way, if there is one), then the same person
  // in each other tense; fewer than 3: more of the ride's tense, then any. In the order of the tenses (now, before, later).
  function timeIntroSlots(slots, part, rng) {
    const pick = function (list) {
      if (!list.length) return null;
      const best = list.filter(function (x) { return x.when && x.pick; }), l = best.length ? best : list;
      return l[Math.floor(rng() * l.length) % l.length];
    };
    const out = [], has = function (x) { return out.indexOf(x) >= 0; };
    const first = pick(slots.filter(function (x) { return x.t === part; }));
    if (!first) return [];
    out.push(first);
    [0, 1, 2].filter(function (t) { return t !== part; }).forEach(function (t) {
      const ts = slots.filter(function (x) { return x.t === t; }), same = ts.filter(function (x) { return first.who != null && x.who === first.who; });
      const x = pick(same.length ? same : ts);
      if (x) out.push(x);
    });
    while (out.length < 3) {
      const x = pick(slots.filter(function (y) { return y.t === part && !has(y); })) || pick(slots.filter(function (y) { return !has(y); }));
      if (!x) break;
      out.push(x);
    }
    return out.sort(function (a, b) { return a.t - b.t || a.i - b.i; });
  }
  function timeCards(v, slots, part, rng, kinds) {
    const used = {}, out = [], others = [0, 1, 2].filter(function (t) { return t !== part; });
    let turn = 0;
    const take = function (k, t) {   // a slot for this kind (of tense t, if one can be): the least used, then any
      const ok = function (x) { return k === 'tense' ? x.t === part : !!x[k === 'twhen' ? 'when' : 'pick']; };
      let list = slots.filter(function (x) { return ok(x) && (t < 0 || x.t === t); });
      if (!list.length) list = slots.filter(ok);
      if (!list.length) return null;
      const least = Math.min.apply(null, list.map(function (x) { return used[x.i] || 0; }));
      list = list.filter(function (x) { return (used[x.i] || 0) === least; });
      const x = list[Math.floor(rng() * list.length) % list.length];
      used[x.i] = (used[x.i] || 0) + 1;
      return x;
    };
    kinds.forEach(function (k) {
      let x = null, kk = k;
      if (k !== 'tense') { const t = turn % 2 === 0 ? part : others[(turn >> 1) % others.length]; turn++; x = take(k, t); }
      else x = take(k, -1);
      ['tpick', 'twhen', 'tense'].forEach(function (alt) { if (!x) { x = take(alt, -1); if (x) kk = alt; } });   // none of this kind: another
      if (x) out.push({ type: kk, id: v + '@' + x.i, key: v + '@' + x.i + '|tense', dir: 'tense', form: kk, tf: 1 });
    });
    return out;
  }
  // The run of new words still on after the ride's last card: it runs on (Stranger Express)
  function rideRoll(S) { return false; }   // (no rolling on past the 20th card any more)
  // The ride is over (its next card would be one too many)
  function rideDone(S) {
    const r = S.ride;
    if (!r) return false;
    const p = S.p.rides[r.kind] || {};
    if (r.half || (r.kind === 'friends' && r.goal === 0)) return r.n >= r.len;   // (the owner) the joined Bond Lane: all its cards, however many friends
    if (r.kind === 'friends') return r.friends.length >= (r.goal || p.goal || 3) || r.n >= (r.len || p.len || 8);   // (the owner) whichever comes first
    if (r.kind === 'stranger') return r.n >= r.len;   // (the owner: 12 and done, a run of new words or not)
    if (r.kind === 'mystery') return r.n >= r.len && !S.queue.some(function (c) { return !!KIND[c.type]; });   // its last round played to its end
    return r.n >= r.len;
  }
  // Small Talk Express: true once, when its call is due (the phone rings then; the ride goes on after it)
  // (the owner: after its 3rd card, callAt, a round there or not; a ride shorter than that: at its end)
  function rideCall(S) {
    const r = S.ride;
    if (!r || r.kind !== 'mystery' || r.called) return false;
    const at = Math.min((S.p.rides.mystery || {}).callAt || r.len, r.len);
    if (r.n < at && !rideDone(S)) return false;   // (mid-round too: the round goes on after the call)
    r.called = true;
    return true;
  }
  // Small Talk Express: the sentences and questions that can be made of the words met now (as roundOf would pick them at
  // their first form: every word of a sentence in play, or talkShare of its words met; a question's answer words in play
  // and half its words, or talkShare of all its words met)
  function talkPool(S, course) {
    const p = S.p, level = qaLevel(S);
    const sent = (course.sentences || []).filter(function (s) { return s.ids && s.ids.length && (support(S, s.ids, p.sentNeed) >= 0 || partOk(S, s.ids)); }).length;
    const qa = (course.questions || []).filter(function (q) {
      if (q.lvl > level) return false;
      if (partOk(S, qaIds(q), false)) return true;
      if (support(S, q.aids, p.qaNeed) < 0) return false;
      return !q.qids.length || q.qids.filter(function (id) { return inPlay(S, id); }).length / q.qids.length >= p.qaShare;
    }).length;
    return { sent: sent, qa: qa, n: sent + qa, words: Object.keys(S.words).length };
  }
  // Small Talk Express can be ridden: at least `pool` sentences and questions of the words met (of either kind)
  function talkReady(S, course) {
    const p = S.p.rides.mystery || {}, t = talkPool(S, course);
    return t.words >= (p.need || 0) && t.n >= (p.pool || 2);
  }
  // Small Talk Express's length: `len` cards, `short` when fewer than `full` sentences and questions can be made
  function talkLen(S, course, rp) {
    const p = rp || S.p.rides.mystery || {};
    return course && talkPool(S, course).n < (p.full || 0) ? p.short || p.len : p.len;
  }
  // The ride ends (done, or dropped): what it was. The game starts its next ride with a fresh beat, no break before it.
  function rideEnd(S) {
    const r = S.ride;
    S.ride = null; delete S.only; if (S.held) stepIn(S);
    if (!r) return null;
    endChain(S);
    S.beat = ''; S.at = 0; S.started = false;
    return r;
  }

  // ---------------------------------------------------------------- the Lazy Lagoon (the Swipe game)
  // The swipe bank (S.bank, p.lagoonBank): made at its first use, then kept full. A word leaves it only when it comes into
  // play (its word check passed, or brought some other way), or when it is no longer a lagoon word or the player said it is
  // known; then the bank takes the next word of the course: one with a picture, past the next lagoonBankSkip new words, not
  // in play, not known (course.known: the level check's known words), not looked up (S.wanted: those come next by the regular game).
  // An old save: its S.lag (the words on their way in then) go into the bank first, their progress kept (a word that was
  // waiting for its word check: ready for it), the ones closest first. Returns the bank's ids, in the order they joined.
  function lagoonBank(S, course) {
    const p = S.p, lag = course.lagoon || course.singles || {}, known = course.known || {}, wanted = {}, front = course.front || {};
    (S.wanted || []).forEach(function (id) { wanted[id] = true; });
    const fits = function (id) { return !!lag[id] && !S.words[id] && !known[id] && !front[id]; };   // (the words of the story the new words lead to: the regular game's)
    if (!S.bank || typeof S.bank !== 'object') {
      S.bank = {};
      const old = S.lag || {};
      Object.keys(old).filter(fits).sort(function (a, b) { return (old[b].check ? 99 : old[b].ok || 0) - (old[a].check ? 99 : old[a].ok || 0); })
        .slice(0, p.lagoonBank).forEach(function (id) {
          const r = old[id] || {};
          S.bank[id] = { ok: r.check ? p.lagoonRight : Math.min(r.ok || 0, p.lagoonRight - 1), last: 0, n: 1 };
        });
      delete S.lag;
    }
    const bank = S.bank;
    Object.keys(bank).forEach(function (id) { if (!fits(id)) delete bank[id]; });
    // (the owner) its words come from the path's stations now: the ones chosen before and never swiped make room, once
    if (typeof course.pathBank === 'function' && S.bankV !== 2) { S.bankV = 2; Object.keys(bank).forEach(function (id) { if (!bank[id].n && !bank[id].ok) delete bank[id]; }); }
    let size = Object.keys(bank).length;
    const pb = size < p.lagoonBank && typeof course.pathBank === 'function' ? course.pathBank(S) : null;
    if (pb) {   // the path (the owner): half the station's words, half earlier stations' never met (app.js pathBank)
      const fit = function (id) { return !bank[id] && fits(id) && !wanted[id]; }, list = pb.filter(fit);
      const take = function (id) { bank[id] = { ok: 0, last: 0, n: 0 }; size++; };
      // in turn, each half on: a half whose words have no picture leaves its places to the other
      for (let i = 0; i < list.length && size < p.lagoonBank; i++) take(list[i]);
    }
    if (!pb && size < p.lagoonBank) {
      const ws = course.words || [];
      let skip = p.lagoonBankSkip || 0;
      for (let i = S.newAt || 0; i < ws.length && size < p.lagoonBank; i++) {
        const id = ws[i].id;
        if (S.words[id] || bank[id]) continue;
        if (skip > 0) { skip--; continue; }   // the next new words: the regular game brings them
        if (!fits(id) || wanted[id]) continue;
        bank[id] = { ok: 0, last: 0, n: 0 };
        size++;
      }
    }
    return Object.keys(bank);
  }
  function inBank(S, id) { return !!(S.bank && S.bank[id]); }
  // A bank word ready for its word check (lagoonRight right swipes in a row)
  function lagoonReady(S, id) { return inBank(S, id) && S.bank[id].ok >= S.p.lagoonRight; }

  // One round of swipes (p.lagoonSwipes), with repetition inside it: lagoonOwn own words (in play, meaning step 1..lagoonTop,
  // the weakest first) once each, the rest bank words lagoonTwice times each (about 4; 5 when there is no own word). The bank
  // words of a round: the ones closest to their word check first, then the least recently swiped. No word again within 3
  // swipes (across rounds too: S.lagRecent; a list too small for it: as far apart as it allows).
  // Each { type: 'swipe', id, heard, bank }: a step-1 own word comes heard (the word only heard, the picture picked);
  // check: a bank word ready for its word check at its first card of the round (never the round's first card, never two
  // running, at most lagoonChecks). As the round is played the host asks again card by card (lagoonCheckNow): a word that
  // gets ready during the round has its next card as its check.
  function lagoonRound(S, course, rng, n) {
    rng = rng || Math.random;
    const p = S.p, size = n || p.lagoonSwipes, lag = course.lagoon || course.singles || {};
    const bankIds = lagoonBank(S, course), bank = S.bank;
    // own words: the weakest first (of equals: at random)
    const own = Object.keys(S.words).filter(function (id) { const s = meaningStep(S, id); return s >= 1 && s <= p.lagoonTop && lag[id]; })
      .map(function (id) { return [meaningStep(S, id), rng(), id]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; })
      .map(function (x) { return x[2]; });
    const nOwn = Math.min(p.lagoonOwn, own.length), twice = Math.max(1, p.lagoonTwice || 2);
    const picked = bankIds.slice().sort(function (a, b) { return bank[b].ok - bank[a].ok || bank[a].last - bank[b].last; })
      .slice(0, Math.ceil((size - nOwn) / twice));
    // the plan: each pass the round's bank words once, an own word in the middle of the first passes
    const plan = [];
    for (let t = 0; t < twice; t++) {
      picked.forEach(function (id, i) { plan.push(id); if (i === Math.floor(picked.length / 2) - 1 && t < nOwn) plan.push(own[t]); });
      if (picked.length < 2 && t < nOwn) plan.push(own[t]);
    }
    for (let t = twice; t < nOwn; t++) plan.push(own[t]);
    // too few: more own words (the weakest first, again and again), then more of the bank's
    const more = own.slice(nOwn).concat(own.slice(0, nOwn)).concat(picked);
    for (let i = 0; plan.length < size && more.length && i < size * 3; i++) plan.push(more[i % more.length]);
    plan.splice(size);
    // in order, no word again within NO_AGAIN cards
    const NO_AGAIN = 3, recent = (S.lagRecent || []).slice(-NO_AGAIN);
    const blocked = function (id, depth) { return recent.slice(Math.max(0, recent.length - depth)).indexOf(id) >= 0; };
    const out = [], okAt = {};
    bankIds.forEach(function (id) { okAt[id] = bank[id].ok; });
    while (plan.length) {
      let j = -1;
      for (let depth = NO_AGAIN; depth >= 1 && j < 0; depth--) {
        for (let i = 0; i < plan.length; i++) {
          if (blocked(plan[i], depth)) continue;
          if (!out.length && lagoonReady(S, plan[i]) && plan.some(function (x) { return !lagoonReady(S, x) && !blocked(x, depth); })) continue;   // not a check first
          j = i; break;
        }
      }
      if (j < 0) break;   // (only one word to play)
      const id = plan.splice(j, 1)[0];
      recent.push(id); if (recent.length > NO_AGAIN) recent.shift();
      out.push({ type: 'swipe', id: id, heard: inPlay(S, id) && meaningStep(S, id) === 1, bank: !!bank[id] });
    }
    focusTail(S, out, size);
    S.lagRecent = (S.lagRecent || []).concat(out.map(function (c) { return c.id; })).slice(-NO_AGAIN);
    // the word checks as the round stands now (no swipe made yet)
    const flow = { n: 0, last: false, checks: 0, done: {} };
    out.forEach(function (c) { lagoonCheckNow(S, c, flow); });
    return out;
  }
  // The round's last swipes (from p.lagoonFocusAt on): only lagoonFocus of its bank words, the closest to their word check
  // once the swipes before are played all right, so that a round played all right brings 2 or 3 new words in. Each swipe
  // goes to a ready word whose check may come now (not right after another check, at most lagoonChecks), else to the
  // closest word not ready yet, never the same word twice running. (The checks themselves are set as the round is played,
  // lagoonCheckNow: a wrong swipe only means fewer.) out: the round's cards, changed in place.
  function focusTail(S, out, size) {
    const p = S.p, at = p.lagoonFocusAt || 0, R = p.lagoonRight, max = p.lagoonChecks || 3;
    if (!p.lagoonFocus || !at || out.length <= at || size <= at) return;
    const head = out.slice(0, at), ok = {}, joined = {}, f = { n: 0, last: false, checks: 0, done: {} }, order = [];
    head.forEach(function (c) {
      if (!c.bank) { f.n++; f.last = false; return; }
      if (!(c.id in ok)) { ok[c.id] = S.bank[c.id].ok; order.push(c.id); }
      const chk = ok[c.id] >= R && f.n > 0 && !f.last && f.checks < max && !f.done[c.id];
      f.n++; f.last = chk;
      if (chk) { f.checks++; f.done[c.id] = joined[c.id] = true; } else ok[c.id]++;
    });
    const focus = order.filter(function (id) { return !joined[id]; })
      .sort(function (a, b) { return ok[b] - ok[a] || order.indexOf(a) - order.indexOf(b); }).slice(0, p.lagoonFocus);
    const tail = [], rest = out.slice(at).filter(function (c) { return !joined[c.id]; });
    let prev = head[head.length - 1].id;
    for (let i = at; i < size; i++) {
      const can = focus.filter(function (id) { return !joined[id] && id !== prev; });
      if (!can.length) {   // its focus words all in (or only the one just swiped left): the round's other cards
        const j = rest.findIndex(function (c) { return c.id !== prev && !joined[c.id]; });
        if (j < 0) break;
        const c = rest.splice(j, 1)[0];
        tail.push(c); prev = c.id; f.last = false;
        continue;
      }
      const chk = can.filter(function (id) { return ok[id] >= R && !f.last && f.checks < max && !f.done[id]; });
      const wait = can.filter(function (id) { return ok[id] < R; }).sort(function (a, b) { return ok[b] - ok[a]; });
      const id = chk[0] || wait[0] || can[0], isChk = id === chk[0];
      f.last = isChk;
      if (isChk) { f.checks++; f.done[id] = joined[id] = true; } else ok[id]++;
      tail.push({ type: 'swipe', id: id, heard: false, bank: true });
      prev = id;
    }
    if (tail.length) out.splice(at, out.length - at, ...tail);
  }
  // A card of the round about to be shown: is it its word check? A bank word ready for it, not the round's first card, not
  // right after another check, at most lagoonChecks a round, once a word a round. flow: the round so far
  // ({ n: cards, last: the last was a check, checks, done: { id: true } }), moved on. Sets and returns card.check.
  function lagoonCheckNow(S, card, flow) {
    const id = card.id;
    card.check = !!card.bank && lagoonReady(S, id) && flow.n > 0 && !flow.last && flow.checks < (S.p.lagoonChecks || 3) && !flow.done[id];
    flow.n++;
    flow.last = card.check;
    if (card.check) { flow.checks++; flow.done[id] = true; }
    return card.check;
  }
  // One swipe. A bank word: right counts its right swipes in a row (lagoonRight: its next card is its word check), wrong
  // starts again. Its word check passed: it leaves the bank and joins (meaning at lagoonJoin.d2e, writing at lagoonJoin.e2d)
  // into the learning group (makeRoom), and the bank takes the next word; missed: back to 0, it stays. Not one of the day's
  // new words (the lagoon is a way in of its own).
  // A word in play: right on a heard step-1 word: its meaning to step 2. Returns 'joined' when a word joined.
  function lagoonSwipe(S, course, card, ok) {
    if (!card) return;
    const id = card.id, p = S.p;
    if (!inPlay(S, id)) {
      if (!inBank(S, id)) return;
      const r = S.bank[id];
      S.lagN = (S.lagN || 0) + 1;
      r.last = S.lagN;
      r.n = (r.n || 0) + 1;
      if (!ok) { r.ok = 0; return; }
      if (!(card.check && r.ok >= p.lagoonRight)) { r.ok++; return; }
      const w = (course.words || []).filter(function (x) { return x.id === id; })[0] || { id: id };
      bring(S, w, 'lagoon', 1);
      DIRS.forEach(function (d, i) { const it = S.items[key(id, d)]; if (it) { it.step = p.lagoonJoin[d] || 1; it.due = S.n + p.introNext + i; } });
      makeRoom(S, id);   // into the learning group, as a new word comes in
      delete S.bank[id];
      lagoonBank(S, course);   // and the bank takes the next word
      return 'joined';
    }
    if (!ok) return;
    const it = S.items[key(id, 'd2e')];
    if (it && card.heard && it.step === 1) { it.step = 2; it.due = Math.max(it.due, S.n + S.p.gaps[2]); }
  }
  // The lagoon's grammar cards: only words at lagoonGrammarFrom or above
  function lagoonGrammarOk(S, ids) { return ids.every(function (id) { return wordStep(S, id) >= S.p.lagoonGrammarFrom; }); }

  // ---------------------------------------------------------------- groups
  // A group round (or the warm-up: done = warmDone): the next cards come from its words only, until each is at `done`.
  // o (optional, the welcome back warm-up): base { id: its meaning step at the start }: each card a step up from there;
  // dirs: only these sides; calm: no swipe card after it (a warm-up of words already in play, then the game goes on).
  // o.asks: the asks so far (a round going on with more of its words: its second board)
  function startGroup(S, ids, done, warm, o) {
    S.group = { ids: ids.slice(), done: typeof done === 'number' ? done : S.p.groupDone, warm: !!warm, asks: Object.assign({}, (o && o.asks) || {}) };
    if (o && o.base) S.group.base = Object.assign({}, o.base);
    if (o && o.dirs) S.group.dirs = o.dirs.slice();
    if (o && o.calm) S.group.calm = true;
    if (o && o.letGo) S.group.letGo = o.letGo;   // (blending in: a side asked this many times is let go)
  }
  function groupProgress(S, ids, done) {
    let n = 0, t = 0;
    done = typeof done === 'number' ? done : S.p.groupDone;
    ids.forEach(function (id) { DIRS.forEach(function (d) { const it = S.items[key(id, d)]; if (it || !inPlay(S, id)) { t++; n += it ? Math.min(it.step, done) / done : 0; } }); });
    return t ? n / t : 0;
  }

  // ---------------------------------------------------------------- tenses
  // A verb part opened (its warm-up shown): each of its forms becomes a card on the ladder (id: the form's key), at step 1,
  // due a few cards apart. A form already there keeps its step.
  function addTense(S, ids) {
    let k = 0;
    const va = S.verbAt || (S.verbAt = {}), fresh = [];
    ids.forEach(function (id) { const v = verbOf(id); if (typeof va[v] !== 'number') { va[v] = S.n; fresh.push(v); } });   // its place in the learning group's order
    ids.forEach(function (id) {
      const kk = key(id, 'tense');
      if (S.items[kk]) return;
      S.items[kk] = { id: id, dir: 'tense', step: 1, due: S.n + 1 + S.p.tenseSpread * k++, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 };
    });
    fresh.forEach(function (v) { makeRoom(S, '@' + v); });   // a verb opened comes into the learning group as a new word does
  }
  function tenseStep(S, id) { const it = S.items[key(id, 'tense')]; return it ? it.step : 0; }
  // A verb just made a friend (app.js tenseUpCard): the tense part its unlock card offers. parts: its parts in order, each
  // { open: its forms on the ladder, done: every form of it learned }; offered: per part, offered on such a card before.
  // The first part not open, when each one before it is done (as tenses come in on their own, app.js tenseDue); -1: none.
  function tenseUnlock(parts, offered) {
    for (let p = 0; p < parts.length; p++) {
      if (parts[p].open) { if (!parts[p].done) return -1; continue; }
      return offered && offered[p] ? -1 : p;
    }
    return -1;
  }
  // A card put aside for a while (a tense warm-up skipped): it rests parkCards cards
  function rest(S, id) { S.park[id] = S.n + S.p.parkCards; }

  // ---------------------------------------------------------------- a word looked up (tapped for its meaning)
  // In play: its meaning side steps down one (never below 1) and comes again soon. Not in play: it is wanted, the next new
  // word (nextNewWord), after any looked up before it. Returns 'soon' | 'wanted' | ''.
  function lookedUp(S, id) {
    if (!id) return '';
    if (S.words[id]) {
      const it = S.items[key(id, 'd2e')] || S.items[key(id, 'e2d')];
      if (!it) return '';
      if (it.step > 1) it.step--;
      it.due = Math.min(it.due, S.n + 1);
      return 'soon';
    }
    S.wanted = S.wanted || [];
    if (S.wanted.indexOf(id) < 0) S.wanted.push(id);
    return 'wanted';
  }

  // ---------------------------------------------------------------- days away
  // The player was away `days` days: a side whose step holds fewer days comes due now; away more than awayDown times
  // its hold, it also steps down one (never below 1). Returns how many sides came due.
  function away(S, days) {
    const p = S.p;
    if (!(days >= 1)) return 0;
    let n = 0;
    Object.keys(S.items).forEach(function (k) {
      const it = S.items[k];
      if (it.step < 1) return;
      const hold = p.holdDays[Math.min(p.holdDays.length - 1, it.step)];
      if (days <= hold || resting(S, it.id)) return;   // (a resting friend keeps its day)
      if (days > p.awayDown * hold && it.step > 1) it.step--;
      it.due = Math.min(it.due, S.n);
      n++;
    });
    return n;
  }

  // ---------------------------------------------------------------- words met outside the beat
  // Words met all at once (a group's matching board, a starter step): in play, each side at step 1, due soon.
  // (the owner) Explore: words of the level swiped with no ride, met from now on. New: its meaning comes first, the first time it is on a card
  // (xp, wordCard); known: tested the first time (test, twoOn), as a word swiped right before a ride. Returns the ids taken in
  function explore(S, seq) {
    const old = S.oldId, out = [];
    (seq || []).forEach(function (x, i) {
      if (!x || !x.id || S.words[x.id]) return;
      bring(S, { id: x.id }, 'explore', x.know ? 4 : 1);
      if (x.know) DIRS.forEach(function (d) { const it = S.items[key(x.id, d)]; if (it) it.step = S.p.lagoonJoin[d] || 4; });
      DIRS.forEach(function (d, k) { const it = S.items[key(x.id, d)]; if (it) it.due = S.n + S.p.introNext + i + k; });
      S.words[x.id][x.know ? 'test' : 'xp'] = 1;
      if (S.bank) delete S.bank[x.id];
      out.push(x.id);
    });
    if (old === undefined) delete S.oldId; else S.oldId = old;   // (no stop of a ride: whose turn it is among the earlier stations stays)
    return out;
  }
  function meet(S, ws, from) {
    ws.forEach(function (w) {
      if (S.words[w.id]) return;
      bring(S, w, from || 'group', 0);
      DIRS.forEach(function (d, i) { const it = S.items[key(w.id, d)]; if (it) { it.step = 1; it.due = S.n + S.p.introNext + i; } });
    });
  }
  // The card of one side, now, whatever is due (a group practised again, a test): served like any card
  function cardOf(S, id, dir, course) {
    const it = S.items[key(id, dir)];
    return it ? serve(S, wordCard(S, it, course)) : null;
  }

  // ---------------------------------------------------------------- the order new words come in
  // Worked out once per game: by difficulty (o.difficulty: 0 the first words … 3 hard), each level shuffled, the topics
  // taking turns (a word group that has begun goes on first, w.grp), a word's lookalikes (o.lookalike) right after it.
  // The level question sets where it starts (level: 0 beginner, 1 A1, 2 A2): the easier words come at the end.
  // A verb with tenses (w.vb) is among the first 8, so the tenses come early. Returns the word ids in order.
  function courseOrder(words, o) {
    o = o || {};
    const rng = o.rng || Math.random, diff = o.difficulty || function (w) { return typeof w.diff === 'number' ? w.diff : 1; };
    const look = o.lookalike || function () { return false; }, level = Math.max(0, Math.min(3, o.level || 0));
    const lv = {};
    words.forEach(function (w) { lv[w.id] = Math.max(0, Math.min(3, diff(w))); });
    const out = [], used = {};
    for (let l = 0; l <= 3; l++) {
      let left = words.filter(function (w) { return lv[w.id] === l; }).map(function (w) { return [rng(), w]; })
        .sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
      const started = {};
      let last = '';
      while (left.length) {
        const going = left.filter(function (w) { return w.grp && started[w.grp]; });
        const prio = left.filter(function (w) { return w.priority; });
        const other = left.filter(function (w) { return (w.topic || '') !== last; });
        const w = (going.length ? going : prio.length ? prio : other.length ? other : left)[0];
        const take = function (x) { if (used[x.id]) return; used[x.id] = true; out.push(x); left = left.filter(function (y) { return y !== x; }); if (x.grp) started[x.grp] = true; };
        take(w);
        last = w.topic || '';
        left.filter(function (x) { return look(w, x); }).slice(0, 2).forEach(take);
      }
    }
    let start = out.findIndex(function (w) { return lv[w.id] >= level; });
    if (start < 0) start = 0;
    const ids = out.slice(start).concat(out.slice(0, start));
    if (!ids.slice(0, 8).some(function (w) { return w.vb; })) {
      const v = ids.filter(function (w) { return w.vb && !w.grp; }).sort(function (a, b) { return lv[a.id] - lv[b.id]; })[0];
      if (v) { ids.splice(ids.indexOf(v), 1); ids.splice(Math.min(7, ids.length), 0, v); }
    }
    return ids.map(function (w) { return w.id; });
  }

  // ---------------------------------------------------------------- moving a saved game over
  // Today's confidence of one side (0..1, engine.js) to its step: below 12% the tiles, below 25% the half word (start,
  // then end), then typed: familiar below 50%, a friend below the mastered 85%, mastered from there. No card: 0 (new).
  function fromConfidence(conf) {
    if (typeof conf !== 'number' || !isFinite(conf)) return 0;
    if (conf < 0.12) return 1;
    if (conf < 0.18) return 2;
    if (conf < 0.25) return 3;
    if (conf < 0.5) return 4;
    if (conf < 0.85) return 5;
    return 6;
  }
  // A whole saved engine state (engine.js: introduced, shown, cards { 'id|dir': { c } }) to a ladder state. Each side
  // starts due at once, the weakest first; conf(card) gives what the card is worth now (fading), else its stored c.
  // conf: by default the stored confidence faded by its half-life (c.h days) since its last answer (c.t), as engine.js did.
  // extra: { sents: { key: step }, qas: { key: step } (sentence and question records), lagoon: { id: confidence }
  //   (the lagoon's own words: swiped right at least once, 30% or more, they come into play at step 1; 60% or more: their
  //   meaning at step 2), oneWay: { id: true } (a function word: one side), now }.
  function fade(now) {
    return function (c) { return !c.t || !(c.h > 0) ? c.c : c.c * Math.pow(0.5, Math.max(0, (now - c.t) / 864e5) / c.h); };
  }
  function migrate(engineState, conf, params, extra) {
    const S = newState(params), es = engineState || {};
    extra = extra || {};
    conf = conf || fade(extra.now || Date.now());
    (es.introduced || []).forEach(function (id) {
      if (!(es.shown && es.shown[id])) return;
      S.words[id] = { at: 0, from: 'saved' };
      DIRS.forEach(function (d) {
        const c = es.cards && es.cards[key(id, d)];
        if (!c) return;
        const step = Math.max(1, fromConfidence(conf ? conf(c) : c.c));
        S.items[key(id, d)] = { id: id, dir: d, step: step, due: step - S.p.gaps.length, miss: 0, almost: 0, asks: 0, right: 0, wrong: 0 };
      });
    });
    const lag = extra.lagoon || {};
    Object.keys(lag).forEach(function (id) {
      if (S.words[id] || !(lag[id] >= 0.3)) return;
      bring(S, { id: id, oneWay: !!(extra.oneWay && extra.oneWay[id]) }, 'lagoon', 1);
      const it = S.items[key(id, 'd2e')];
      if (it) { it.due = 0; if (lag[id] >= 0.6) it.step = 2; }
      const g = S.items[key(id, 'e2d')];
      if (g) g.due = 0;
    });
    [['sents', S.sents], ['qas', S.qas]].forEach(function (x) {
      const src = extra[x[0]] || {};
      Object.keys(src).forEach(function (k) { const st = Math.max(0, Math.min(4, Math.round(+src[k] || 0))); x[1][k] = { step: st, due: 0, n: 1 }; });
    });
    return S;
  }
  // An old sentence or question confidence (engine.js SENT) to its form step: sentences heard ordering 0 … write 4,
  // questions tiles 0 … free 3
  function fromSentConf(v, qa) {
    if (typeof v !== 'number' || !isFinite(v)) return 0;
    if (qa) return v < 0.35 ? 0 : v < 0.6 ? 1 : v < 0.84 ? 2 : 3;
    return v < 0.35 ? 0 : v < 0.6 ? 1 : v < 0.72 ? 2 : v < 0.84 ? 3 : 4;
  }

  return {
    DEFAULTS: DEFAULTS, DIRS: DIRS, newState: newState, next: next, resting: resting, breakCard: breakCard, answer: answer, tierOf: tierOf, wordStep: wordStep, meaningStep: meaningStep,
    rank: rank, lowCount: lowCount, friends: friends, isFriend: isFriend, support: support, lagoonRound: lagoonRound, lagoonSwipe: lagoonSwipe, lagoonBank: lagoonBank, lagoonCheckNow: lagoonCheckNow, lagoonReady: lagoonReady, inBank: inBank,
    lagoonGrammarOk: lagoonGrammarOk, startGroup: startGroup, groupProgress: groupProgress, groupOpen: groupOpen, fromConfidence: fromConfidence, migrate: migrate,
    fix: fix, take: take, addTense: addTense, tenseStep: tenseStep, tenseUnlock: tenseUnlock, rest: rest, away: away, meet: meet, explore: explore, matched: matched, stepOut: stepOut, stepIn: stepIn, cardOf: cardOf, courseOrder: courseOrder,
    fromSentConf: fromSentConf, inPlay: inPlay, parked: parked, seeKnown: seeKnown, key: key, maxLowOf: maxLowOf, lookedUp: lookedUp, nextNewWord: nextNewWord,
    today: today, learnGroup: learnGroup, friendGroup: friendGroup, friendCard: friendCard, learningIds: learningIds,
    rideStart: rideStart, rideDone: rideDone, deckJoin: deckJoin, mixJoin: mixJoin, mixDeck: mixDeck, knowIt: knowIt, deckPre: deckPre, timeWarm: timeWarm, timePlan: timePlan, timeDeck: timeDeck, rideRoll: rideRoll, rideCall: rideCall, talkPool: talkPool, talkReady: talkReady, talkLen: talkLen, metShare: metShare, rideEnd: rideEnd, peekNew: peekNew, isBreak: isBreak
  };
});
