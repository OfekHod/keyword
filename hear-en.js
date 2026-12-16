// KeyWord: the hearing card of the English courses (en, eh). A sentence's recording plays and the player taps the words
// heard in it (app.js hearFor). Here, for English: a word is said bare (no the, to, a; no note in brackets); a right word is
// one really heard in the sentence (itself, or a regular form of it: walks, walked, walking; went for go is not heard);
// little words never come; a wrong word sounds close to a right one (a rough English sound key, and its letters) but never
// sounds the same as a word of the sentence (hear for here, two for to).
// window.KW_HEAR_EN(Engine, like): { bare(w), right(w, text), wrong(w, text, bares), like(a, b), kin(a, b), sound(s) }; like(a, b) is
// app.js hearLike, how close two strings are. In node: module.exports, the same function.
(function (root) {
  'use strict';
  const LITTLE = {};
  ('i me my mine you your yours he him his she her hers it its we us our ours they them their theirs one oneself myself yourself himself herself itself ourselves themselves ' +
    'a an the and or but so if as at by for from in into of off on onto out over to up with without about than then that this these those there here ' +
    'be am is are was were been being have has had do does did not no yes all some any each every which who whom whose what when where why how ' +
    'can could will would shall should may might must also too very just still only').split(' ').forEach(function (x) { LITTLE[x] = 1; });
  // words said the same (the sound key does not catch them all)
  const SAME = ['to too two', 'no know', 'hear here', 'see sea', 'right write', 'meet meat', 'son sun', 'week weak', 'hour our', 'buy by bye', 'eight ate',
    'flower flour', 'for four', 'one won', 'new knew', 'there their', 'road rode', 'wait weight', 'whole hole', 'red read', 'blue blew', 'mail male', 'sale sail',
    'tail tale', 'pair pear', 'peace piece', 'plane plain', 'wear where', 'would wood', 'through threw', 'dear deer', 'break brake', 'heel heal', 'not knot',
    'night knight', 'so sew', 'made maid', 'allowed aloud', 'board bored', 'cent scent sent', 'steal steel', 'stair stare', 'way weigh', 'which witch',
    'weather whether', 'be bee', 'in inn', 'i eye', 'fair fare', 'great grate', 'higher hire', 'knows nose', 'rain reign', 'hi high', 'past passed',
    'guest guessed', 'missed mist', 'nun none', 'rose rows', 'wore war', 'tea tee', 'flu flew', 'cell sell', 'sight site', 'warn worn', 'die dye', 'hare hair',
    'sum some', 'sun son', 'whine wine', 'weak week', 'hall haul', 'horse hoarse', 'lead led', 'loan lone', 'medal meddle', 'morning mourning', 'poor pour pore',
    'roll role', 'sole soul', 'stake steak', 'threw through', 'toe tow', 'waist waste', 'wait weight', 'aunt aren\'t', 'berry bury', 'cereal serial'];
  // irregular forms (went: go): a wrong word is never the plain form of a word of the sentence (go when it says went)
  const IRR = {};
  ('become became become|begin began begun|bring brought|buy bought|come came|do did done does|drink drank drunk|drive drove driven|eat ate eaten|fall fell fallen|' +
    'feel felt|find found|fly flew flown flies|forget forgot forgotten|get got gotten|give gave given|go went gone goes|grow grew grown|have had has|hear heard|hold held|' +
    'keep kept|know knew known|leave left|lend lent|lose lost|make made|mean meant|meet met|pay paid|run ran|ride rode ridden|ring rang rung|rise rose risen|' +
    'say said says|see saw seen|sell sold|send sent|sing sang sung|sit sat|sleep slept|speak spoke spoken|spend spent|stand stood|steal stole stolen|swim swam swum|' +
    'take took taken|teach taught|tell told|think thought|throw threw thrown|understand understood|wake woke woken|wear wore worn|win won|write wrote written|' +
    'be was were been is are am|choose chose chosen|build built|catch caught|draw drew drawn|fight fought|hide hid hidden|hang hung|lay laid|lead led|lie lay lain|' +
    'shoot shot|shake shook shaken|sink sank sunk|break broke broken|tear tore torn|freeze froze frozen|forgive forgave forgiven|light lit|' +
    'man men|woman women|child children|foot feet|tooth teeth|mouse mice|person people|good better best|bad worse worst|many more most|much more most|little less least|far further farther')
    .split('|').forEach(function (g) { const xs = g.split(' '); xs.forEach(function (x) { IRR[x] = (IRR[x] || []).concat(xs); }); });
  const homo = {};
  SAME.forEach(function (g) { const xs = g.split(' '); xs.forEach(function (x) { homo[x] = (homo[x] || []).concat(xs); }); });

  // a rough key of how an English word sounds: ph f, ck k, soft c s, silent k / w / gh / final e, long vowels alike, no double letters
  const sounds = {};
  function sound(x) {
    x = String(x);
    if (sounds[x] !== undefined) return sounds[x];
    return (sounds[x] = String(x).toLowerCase().replace(/[^a-z ]/g, '').replace(/^kn|^gn/, 'n').replace(/^wr/, 'r').replace(/^wh/, 'w').replace(/ph/g, 'f').replace(/ck/g, 'k')
      .replace(/tch/g, 'ch').replace(/qu/g, 'kw').replace(/x/g, 'ks').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/igh/g, 'i').replace(/gh/g, '')
      .replace(/(ee|ea|ie)/g, 'i').replace(/(ai|ay|ey)/g, 'ei').replace(/oa|ow\b/g, 'o').replace(/([a-z]{2,})e\b/g, '$1').replace(/y\b/g, 'i').replace(/([a-z])\1/g, '$1'));
  }
  function words(text) {
    return String(text).toLowerCase().replace(/[’`]/g, "'").replace(/'s\b/g, '').replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
  }
  // a word of the sentence is this word, or a regular form of it (walks, walked, walking, tries, stopped, bigger)
  function form(tok, b) {
    if (tok === b) return true;
    const stem = /e$/.test(b) ? b.slice(0, -1) : b, y = /[^aeiou]y$/.test(b) ? b.slice(0, -1) : '', dbl = b + b.slice(-1);
    return tok === b + 's' || tok === b + 'es' || tok === b + 'ed' || tok === b + 'd' || tok === b + 'ing' || tok === stem + 'ing' || tok === b + 'er' || tok === b + 'est' ||
      (!!y && (tok === y + 'ies' || tok === y + 'ied' || tok === y + 'ier' || tok === y + 'iest')) || tok === dbl + 'ed' || tok === dbl + 'ing' || tok === dbl + 'er' || tok === dbl + 'est';
  }
  // in the sentence: a word of several (get up) with its last part in any regular form (gets up: the first part)
  function heard(b, text) {
    const toks = words(text), parts = b.split(' ');
    for (let i = 0; i + parts.length <= toks.length; i++) {
      if (parts.every(function (p, k) { return k === 0 ? form(toks[i + k], p) : toks[i + k] === p; })) return true;
    }
    return false;
  }

  const api = function (E, like) {
    const bare = function (w) { return E.display(w).replace(/\s*\([^)]*\)/g, '').replace(/^(the|to|a|an)\s+/i, '').replace(/\s+/g, ' ').trim().toLowerCase(); };
    const little = function (w) { const b = bare(w); return !b || b.length < 2 || !!LITTLE[b] || /[^a-z' -]/.test(b); };
    // sounds the same as a word of the sentence or a right word, or is a form of one: never a wrong one
    const alike = function (b, text, bares) {
      const sb = sound(b), toks = words(text).concat(bares);
      return toks.some(function (tok) { return sound(tok) === sb || (homo[b] && homo[b].indexOf(tok) >= 0) || (IRR[b] && IRR[b].indexOf(tok) >= 0) || form(tok, b) || form(b, tok); });
    };
    return {
      bare: bare,
      sound: sound,
      right: function (w, text) { return !little(w) && heard(bare(w), text); },
      wrong: function (w, text, bares) { return !little(w) && !alike(bare(w), text, bares || []); },
      like: function (a, b) { return 0.6 * like(sound(a), sound(b)) + 0.4 * like(a, b); },
      // two bare words that are forms of one word (close, closed; become, became): never two wrong words of one card
      kin: function (a, b) { return a === b || form(a, b) || form(b, a) || (!!IRR[a] && IRR[a].indexOf(b) >= 0); }
    };
  };
  root.KW_HEAR_EN = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
