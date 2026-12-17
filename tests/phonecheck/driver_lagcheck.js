// The Lazy Lagoon's word check: past the first screens, the next lagoon words set one step from their check (ladder S.lag),
// the bonus card brought and played: a word check must come (its picture, four English words), checked with kwFit; a right
// pick: the word joins the player's words (meaning step 3, writing step 1). Also the round's length (30 s).
window.lazyTest = true; window.lazyFrame = function (fn) { return setTimeout(fn, 16); };
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, phase = 0, made = false, ids = [], seenCheck = 0, swipes = 0, lastCard = null;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function tick() {
  n++; out();
  if (n > 900) { log.push('stop'); return out(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); phase = 2; } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwLad || !window.kwCur) return setTimeout(tick, 300);
  var S = kwLad();
  if (!made) {
    made = true;
    if (window.kwFreePlay) kwFreePlay();
    ids = kwLazyList().filter(function (id, i, a) { return !(S.words[id]) && a.indexOf(id) === i; });
    S.lag = S.lag || {};
    if (!/nolag=1/.test(location.search)) ids.forEach(function (id) { S.lag[id] = { ok: 3, games: [0, 1], check: true }; });
    log.push('set for their check: ' + ids.join(', '));
    log.push('pairs: ' + ids.slice(0, 3).map(function (id) { return id + ' ' + JSON.stringify(window.kwCheckPair && kwCheckPair(id)); }).join(' | '));
    S.queue = [{ type: 'lagoon', why: 'beat' }];
    kwNext();
    return setTimeout(tick, 600);
  }
  if (phase === 2) {
    if (kwCur().mode !== 'bonus') { log.push('NO BONUS CARD: mode ' + kwCur().mode); log.push('DONE'); return out(); }
    log.push('BONUS "' + document.getElementById('sub').textContent + '"');
    document.querySelector('#groupCard .gc-go').click();
    phase = 3;
    return setTimeout(tick, 900);
  }
  if (phase === 3 && window.lazyGame && document.querySelector('.kwg .lazy-wrap')) {
    var s = lazyGame.state();
    if (s.busy || !s.card || s.card === lastCard) return setTimeout(tick, 120);
    lastCard = s.card;
    if (s.check || (s.kind === 'four' && S.lag[s.id] && S.lag[s.id].check)) {
      seenCheck++;
      var opts = Array.from(document.querySelectorAll('.lazy-wtag')).map(function (x) { return x.textContent; });
      log.push((s.check ? 'WORD CHECK ' : 'PICTURE CHECK (4) ') + s.id + ': options ' + (s.check ? opts.length + ' (' + opts.join(' / ') + '), right "' + s.check.right + '"' : s.n));
      if (window.kwFit) { var r = kwFit('check'); log.push(r || 'ok check'); }
      var id = s.id;
      lazyGame.choose(s.n > 2 ? true : s.up);
      setTimeout(function () { log.push('  after the right pick: in play ' + !!S.words[id] + ', steps meaning ' + (S.items[id + '|d2e'] || {}).step + ' writing ' + (S.items[id + '|e2d'] || {}).step + ', on its way ' + !!S.lag[id]); }, 400);
      if (seenCheck >= 2) { phase = 4; setTimeout(function () { log.push('DONE'); out(); }, 900); return; }
      return setTimeout(tick, 600);
    }
    swipes++;
    lazyGame.choose(s.n > 2 ? true : s.up);
    if (swipes > 40) { log.push('no word check in 40 swipes'); log.push('DONE'); return out(); }
    return setTimeout(tick, 200);
  }
  if (phase === 3 && n % 10 === 0) { out(); }
  if (phase === 3 && n % 10 === 0) log.push('waiting: mode ' + kwCur().mode + ' lazyGame ' + !!window.lazyGame + ' wrap ' + !!document.querySelector('.kwg .lazy-wrap') + ' kwg ' + !!document.querySelector('.kwg') + ' card ' + (document.getElementById('prompt') || {}).textContent + ' errs ' + JSON.stringify(window.ERRS || []));
  return setTimeout(tick, 300);
}
setTimeout(tick, 800);
