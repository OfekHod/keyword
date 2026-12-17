// The choice card (the day's new words used up): past the first screens, the day's count set to its limit and an N slot
// next, so the ladder gives the choice card; its layout checked (kwFit), its two buttons named, then explore (or ?pick=s:
// strengthen) tapped and the next cards logged. shot=1 stops on the card for a screenshot.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, phase = 0, made = false, SHOT = /shot=1/.test(location.search), PICK = /pick=s/.test(location.search) ? 'again' : 'go';
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function tick() {
  n++; out();
  if (n > 400) { log.push('stop'); return out(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); phase = 2; } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwLad || !window.kwCur) return setTimeout(tick, 300);
  var S = kwLad();
  if (!made) {
    made = true;
    kwFreePlay();   // past the warm-up: the free game
    S.dayNew = 10; S.dayLimit = 10; S.choice = ''; S.beat = 'N'; S.at = 0; S.queue = [];
    kwNext();
    return setTimeout(tick, 600);
  }
  var note = window.kwNote && kwNote();
  if (phase === 2) {
    if (!note) { log.push('NO CHOICE CARD: mode ' + kwCur().mode + ' ladder card ' + (window.kwLadCard && kwLadCard())); log.push('DONE'); return out(); }
    log.push('CHOICE "' + document.getElementById('label').textContent + '" / "' + document.getElementById('prompt').textContent + '" / "' + document.getElementById('sub').textContent + '"');
    log.push('  buttons: ' + Array.from(document.querySelectorAll('#groupCard button')).map(function (b) { return '"' + b.textContent + '"'; }).join(' '));
    if (window.kwFit) { var r = kwFit('choice'); log.push(r || 'ok choice'); }
    if (SHOT) { log.push('DONE'); return out(); }
    phase = 3;
    document.querySelector(PICK === 'go' ? '#groupCard .gc-go' : '#groupCard .nc-again').click();
    return setTimeout(tick, 700);
  }
  if (phase >= 3 && phase < 9) {
    var c = window.kwLadCard && kwLadCard(), cc = c ? JSON.parse(c) : null;
    log.push('after: ' + (cc ? cc.type + (cc.slot ? ' slot ' + cc.slot : '') : 'mode ' + kwCur().mode) + ' · day limit ' + S.dayLimit + ' · choice "' + S.choice + '" · beat ' + S.beat);
    phase++;
    kwNext();
    return setTimeout(tick, 500);
  }
  log.push('DONE'); out();
}
setTimeout(tick, 800);
