// Simulated players for tests/sim/ladder_sim.js. The same player plays the game of today and the ladder.
// A player answers a card from its kind: how hard the card is (EASE: the share of the player's misses that is
// left on this kind of card; 1 = the hardest, a typed German word) and the player's own accuracy.
// Results: 'right' | 'almost' (a slip: spelling, an article) | 'wrong' | 'skip' (empty: "I don't know").
'use strict';

const EASE = {
  typedE: 1.0,     // English → German typed
  typedD: 0.8,     // German → English typed
  listen: 1.0,     // heard German → English typed
  half: 0.6,       // half the word given
  tiles: 0.4,      // the word built from its parts
  practice: 0.6,   // a practice card right after the answer was shown
  pic: 0.5, scene: 0.5,
  swipe: 0.4, heardSwipe: 0.6,   // the lagoon
  orderHeard: 0.6, orderSeen: 0.5, read: 0.9, slisten: 1.0, write: 1.15,   // sentences
  qtiles: 0.5, qpick: 0.7, qtype: 1.0, qfree: 1.15,                        // questions
  article: 0.7, grammar: 1.0, retry: 0.35, match: 0.3
};
const HARD = { typedE: 1, listen: 1, read: 1, slisten: 1, write: 1, qtype: 1, qfree: 1, grammar: 1 };
const SPELL = { typedE: 1, half: 1, practice: 1, write: 1, qtype: 1, qfree: 1 };   // kinds where German is written

function clamp(x) { return Math.max(0, Math.min(1, x)); }

// profile: { name, acc(t, word) → accuracy on the hardest card, guess(word) → chance to know a new word at sight,
// almost: share of misses that are slips, skip: share of misses left empty, spell: share of right German answers
// written with a slip, skipHard: share of misses left empty on hard cards, memory: true for the step-dependent learner }
function make(profile, rng, total) {
  const mem = {}, seenAt = {};   // the memory learner: per word 0..1, and when it was last met
  let t = 0;
  function memOf(id) {
    let m = mem[id] || 0;
    if (seenAt[id] !== undefined) m *= Math.pow(0.997, t - seenAt[id]);   // a little forgetting between meetings
    return m;
  }
  function touch(id, gain) { const m = memOf(id); mem[id] = m + gain * (1 - m); seenAt[id] = t; }
  function accFor(word) {
    if (profile.memory) return word ? memOf(word.id) : 0.5;
    return profile.acc(t / Math.max(1, total), word);
  }
  const P = {
    name: profile.name,
    tick: function () { t++; },
    // a new word: is its meaning known at sight?
    guess: function (word) {
      if (profile.memory) {
        if (mem[word.id] === undefined) mem[word.id] = rng() < 0.15 ? 0.6 : 0;   // a few words known from before
        const k = mem[word.id] >= 0.5;
        touch(word.id, 0.12);
        return k;
      }
      return rng() < profile.guess(word);
    },
    // one card answered; kind from EASE; word may be null (sentences: a word of it is not needed)
    answer: function (kind, word) {
      const e = EASE[kind] === undefined ? 1 : EASE[kind];
      let a = accFor(word);
      if (word && !profile.memory && (kind === 'typedE' || kind === 'typedD' || kind === 'listen')) a -= 0.03 * ((typeof word.diffLvl === 'number' ? word.diffLvl : 1) - 1);
      // the second try after a wrong answer (no answer shown yet): half the usual chance
      const p = kind === 'second' ? 0.5 * clamp(a) : clamp(1 - (1 - clamp(a)) * e * (profile.memory ? 0.95 : 1));
      let res;
      if (rng() < p) res = profile.spell && SPELL[kind] && rng() < profile.spell ? 'almost' : 'right';
      else {
        const r = rng(), skip = HARD[kind] && profile.skipHard ? profile.skipHard : (profile.skip || 0.15);
        res = r < skip ? 'skip' : r < skip + (SPELL[kind] && profile.spellMiss ? profile.spellMiss : (profile.almost || 0.3)) ? 'almost' : 'wrong';
      }
      if (profile.memory && word) touch(word.id, res === 'right' || res === 'almost' ? 0.18 : 0.08);
      return res;
    },
    // a word seen without an answer to give (a picture found, a word shown): a small step of memory
    see: function (word, g) { if (profile.memory && word) touch(word.id, g || 0.05); }
  };
  return P;
}

const FLAT = [95, 90, 80, 70, 60, 50, 40, 30, 20, 10];
function flat(pct) {
  const a = pct / 100;
  return { name: 'acc' + pct, acc: function () { return a; }, guess: function () { return Math.max(0, a - 0.5) * 0.8; } };
}
const PROFILES = FLAT.map(flat).concat([
  { name: 'improver 40→85', acc: function (f) { return 0.4 + 0.45 * Math.min(1, f); }, guess: function () { return 0.1; } },
  { name: 'knows A1', acc: function (f, w) { return w && !w.a2new ? 0.95 : 0.4; }, guess: function (w) { return w && !w.a2new ? 0.85 : 0.05; } },
  { name: 'spelling-weak', acc: function () { return 0.75; }, guess: function () { return 0.15; }, spell: 0.55, spellMiss: 0.6 },
  { name: 'skipper', acc: function () { return 0.6; }, guess: function () { return 0.08; }, skipHard: 0.7 },
  { name: 'realistic (by step)', memory: true }
]);

module.exports = { make: make, PROFILES: PROFILES, EASE: EASE };
