// The swipe break's card kinds, round after round: past the first screens (?lv=N: the level button, 1 = A1), the lagoon
// card brought (as the ladder does after a beat) and its round played, every swipe right (?miss=N: every Nth wrong), then
// again, ?rounds=N times (6). Logs each round: P a picture card of a word not met yet, o of a word in play, c a word check
// (four English words), H heard, g a grammar card; and how many words then wait for their word check (ladder S.lag).
window.lazyTest = true; window.lazyFrame = function (fn) { return setTimeout(fn, 16); };
var T0 = performance.now(); window.lazyClock = function () { return (performance.now() - T0) * 4; };
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var Q = location.search + decodeURIComponent(location.search), LV = +((Q.match(/lv=(\d)/) || [])[1] || 1), ROUNDS = +((Q.match(/rounds=(\d+)/) || [])[1] || 6), MISS = +((Q.match(/miss=(\d+)/) || [])[1] || 0);
var log = [], n = 0, phase = 0, rounds = 0, seq = '', lastCard = null, swipes = 0, waitN = 0;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); out(); });
function out() { P.textContent = log.join('\n'); }
function bring() { var S = kwLad(); S.queue = [{ type: 'lagoon', why: 'beat' }]; kwNext(); }
function tick() {
  n++; out();
  if (n % 50 === 0) log.push('… tick ' + n + ' phase ' + phase + (window.kwCur ? ' mode ' + kwCur().mode : '') + ' game ' + !!document.querySelector('.kwg'));
  if (n > 4000) { log.push('stop'); return out(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[Math.min(LV, lv.length - 1)].click(); phase = 2; } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwLad || !window.kwCur) return setTimeout(tick, 300);
  if (phase === 2) {
    if (window.kwFreePlay) kwFreePlay();
    var S = kwLad();
    log.push('start (level ' + LV + '): ' + Object.keys(S.words).length + ' words in play, ' + Object.keys(S.lag || {}).length + ' on their way in');
    bring(); phase = 3; return setTimeout(tick, 600);
  }
  var end = document.querySelector('.kwg-end');
  if (phase === 3 && end) {
    var S2 = kwLad(), wait = Object.keys(S2.lag || {}).filter(function (id) { return S2.lag[id].check; }).length;
    var cs = (seq.match(/c/g) || []).length, ps = (seq.match(/[PH]/g) || []).length;
    rounds++;
    log.push('round ' + rounds + ': ' + seq + '  (' + seq.length + ' cards: ' + cs + ' word checks, ' + ps + ' pictures of new words, ' + (seq.match(/[oO]/g) || []).length + ' of words in play, ' + (seq.match(/g/g) || []).length + ' grammar; ' + wait + ' words waiting for their check, ' + Object.keys(S2.words).length + ' in play)');
    seq = ''; lastCard = null;
    if (rounds >= ROUNDS) { log.push('DONE'); return out(); }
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
    if (s.n === 2) lazyGame.choose(bad ? !s.up : s.up); else lazyGame.choose(!bad);
    return setTimeout(tick, 80);
  }
  if (phase === 3 && ++waitN % 40 === 0) log.push('waiting: mode ' + kwCur().mode);
  return setTimeout(tick, 300);
}
setTimeout(tick, 800);
