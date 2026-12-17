// The swipe break's card kinds, round after round: past the first screens (?lv=N: the level button, 1 = A1), the lagoon
// card brought (as the ladder does after a beat) and its round played, every swipe right (?miss=N: every Nth wrong), then
// again, ?rounds=N times (6). Logs each round: P a picture card of a word not met yet, o of a word in play, c a word check
// (four English words), H heard, g a grammar card; the round's words in order (b a bank word, o in play, ✗ a wrong swipe,
// ✓C / ✗C a word check, →IN it joined); and the swipe bank then (ladder S.bank: its size, words ready for their check).
window.lazyTest = true; window.lazyFrame = function (fn) { return setTimeout(fn, 16); };
var T0 = performance.now(); window.lazyClock = function () { return (performance.now() - T0) * 4; };
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var Q = location.search + decodeURIComponent(location.search), LV = +((Q.match(/lv=(\d)/) || [])[1] || 1), ROUNDS = +((Q.match(/rounds=(\d+)/) || [])[1] || 6), MISS = +((Q.match(/miss=(\d+)/) || [])[1] || 0);
var log = [], n = 0, phase = 0, rounds = 0, seq = '', words = [], lastCard = null, swipes = 0, waitN = 0;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); out(); });
function out() { P.textContent = log.join('\n'); }
// ?known=1: the level check says 20 A1 words with a picture are known (KW_START.set with knownIds): none may come in a round
var KNOWN = [], seenKnown = [];
function wrapStart() {
  if (window._kwWrapped || !window.KW_START || !/known=1/.test(location.search)) return;
  window._kwWrapped = true;
  var set0 = KW_START.set;
  KW_START.set = function (lv, res) {
    KNOWN = (window.WORDS || []).filter(function (w) { return !w.fn && (w.lvl || 'A1') === 'A1' && window.kwLazyPicFor && kwLazyPicFor(w.id); }).slice(6, 26).map(function (w) { return w.id; });
    return set0.call(this, lv, res || { newIds: [], knownIds: KNOWN });
  };
}
function bring() { var S = kwLad(); S.queue = [{ type: 'lagoon', why: 'beat' }]; kwNext(); }
function tick() {
  n++; out();
  if (n % 50 === 0) log.push('… tick ' + n + ' phase ' + phase + (window.kwCur ? ' mode ' + kwCur().mode : '') + ' game ' + !!document.querySelector('.kwg'));
  if (n > 4000) { log.push('stop'); return out(); }
  wrapStart();
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } else if (document.querySelector('.kw-level button.kw-lv')) phase = 1; else if (window.kwLad && n > 8) phase = 2; return setTimeout(tick, 400); }   // (no first screens: the game is on)
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[Math.min(LV, lv.length - 1)].click(); phase = 2; } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwLad || !window.kwCur) return setTimeout(tick, 300);
  if (phase === 2) {
    if (window.kwFreePlay) kwFreePlay();
    var S = kwLad();
    log.push('start (level ' + LV + '): ' + Object.keys(S.words).length + ' words in play, ' + Object.keys(S.bank || {}).length + ' in the swipe bank');
    bring(); phase = 3; return setTimeout(tick, 600);
  }
  var end = document.querySelector('.kwg-end');
  if (phase === 3 && end) {
    var S2 = kwLad(), bk = S2.bank || {}, wait = Object.keys(bk).filter(function (id) { return bk[id].ok >= S2.p.lagoonRight; }).length;
    var cs = (seq.match(/c/g) || []).length, ps = (seq.match(/[PH]/g) || []).length;
    rounds++;
    log.push('round ' + rounds + ': ' + seq + '  (' + seq.length + ' cards: ' + cs + ' word checks, ' + ps + ' pictures of new words, ' + (seq.match(/[oO]/g) || []).length + ' of words in play, ' + (seq.match(/g/g) || []).length + ' grammar; ' + wait + ' words waiting for their check, bank ' + Object.keys(bk).length + ', ' + Object.keys(S2.words).length + ' in play)');
    words.forEach(function (x) { if (x.id && !x.done) { x.done = true; if (x.chk && x.ok && S2.words[x.id] && !bk[x.id]) x.t += '→IN'; } });
    log.push('   ' + words.map(function (x) { return x.t; }).join(' '));
    words = [];
    seq = ''; lastCard = null;
    if (rounds >= ROUNDS) { if (KNOWN.length) log.push('known (level check): ' + KNOWN.length + ' words, ' + (kwLad().start ? '' : '') + 'in the bank ' + KNOWN.filter(function (id) { return (kwLad().bank || {})[id]; }).length + ', swiped ' + seenKnown.length); log.push('DONE'); return out(); }
    var back = end.querySelector('.kwg-back'); if (back) back.click(); else { var x = document.querySelector('.kwg-x'); if (x) x.click(); }
    phase = 4; return setTimeout(tick, 700);
  }
  if (phase === 4) {
    if (document.querySelector('.kwg')) { var x2 = document.querySelector('.kwg-x'); if (x2) x2.click(); return setTimeout(tick, 400); }
    var o = document.querySelector('.round-end') || (window.kwNoteEl && kwNoteEl()); if (o && o.querySelector('button')) { o.querySelector('button').click(); return setTimeout(tick, 400); }
    bring(); phase = 3; waitN = 0; return setTimeout(tick, 600);
  }
  if (phase === 3 && kwCur().mode === 'bonus' && !document.querySelector('.kwg')) { var go = document.querySelector('#groupCard .gc-go'); if (go) go.click(); return setTimeout(tick, 800); }
  if (phase === 3 && window.lazyGame && document.querySelector('.kwg .lazy-wrap')) {
    var s = lazyGame.state();
    if (s.busy || !s.card || s.card === lastCard) return setTimeout(tick, 80);
    lastCard = s.card;
    var hd = s.kind === 'listen' || s.kind === 'listen4' || s.kind === 'gplear', inPlay = !!kwLad().words[s.id];
    seq += s.check ? 'c' : s.gram ? 'g' : hd ? (inPlay ? 'O' : 'H') : inPlay ? 'o' : 'P';
    swipes++;
    var bad = MISS && swipes % MISS === 0;
    if (KNOWN.indexOf(s.id) >= 0 && !s.gram) seenKnown.push(s.id);
    words.push({ id: s.gram ? '' : s.id, chk: !!s.check, ok: !bad, t: s.gram ? '[gram]' : (s.word || s.id) + (s.check ? (bad ? '✗C' : '✓C') : (bad ? '✗' : '')) + (s.gram ? '' : inPlay ? '·o' : '') });
    if (s.n === 2) lazyGame.choose(bad ? !s.up : s.up); else lazyGame.choose(!bad);
    return setTimeout(tick, 80);
  }
  if (phase === 3 && ++waitN % 40 === 0) log.push('waiting: mode ' + kwCur().mode);
  return setTimeout(tick, 300);
}
setTimeout(tick, 800);
