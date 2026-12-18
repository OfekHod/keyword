// Platform Detective's clue lines (suspect.js play): a hard case (tier 2: its lines hidden, "• • •"), the witness heard
// out, then its first line tapped TAPS times (0: hidden; 1: its writing in the course's language; 2: its English too) and
// left there for a screenshot. Logs each line's text and English. Seed: the course (keyword.course) and window.TAPS.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, ph = 0, tapped = 0;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.filename + ':' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function lines() { return [].map.call(document.querySelectorAll('#verbSort .sus-clue'), function (li) { return (li.querySelector('.sus-tx') || {}).textContent + ' | ' + (li.querySelector('.sus-en') || {}).textContent; }).join(' / '); }
function tick() {
  n++; out();
  if (n > 400) { log.push('end ' + n); return out(); }
  if (ph === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); ph = 1; } return setTimeout(tick, 400); }
  if (ph === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); ph = 2; } else { var sk2 = document.querySelector('.kw-intro-full .kw-skip'); if (sk2) sk2.click(); } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (ph === 2) { if (document.querySelector('.kw-level, .kw-intro-full')) return setTimeout(tick, 400); if (window.kwFreePlay) kwFreePlay(); var ov = document.querySelector('.kr-ov'); if (ov) ov.remove(); var r = kwSuspectGo(2, true); log.push('case: ' + (r ? r.clues.join(' / ') : 'none')); ph = 3; return setTimeout(tick, 600); }
  if (ph === 3) {   // the witness done: every line on, the lineup ready
    if (!document.querySelector('#verbSort .sus.ready')) return setTimeout(tick, 300);
    log.push('ready: ' + lines() + ' · sub: ' + document.getElementById('sub').textContent);
    ph = 4; return setTimeout(tick, 300);
  }
  if (ph === 4) {
    if (tapped < (window.TAPS || 0)) { document.querySelector('#verbSort .sus-clue').click(); tapped++; log.push('tap ' + tapped + ': ' + lines()); return setTimeout(tick, 900); }
    log.push('DONE'); return out();
  }
}
setTimeout(tick, 1500);
