// [notes] A word's note is shown, never typed (eh-words.js, en-words.js). Course from the seed (eh).
// The plan: window.NOTES_PLAN = [[id, 'intro' | 'e2d' | 'd2e'], ...]. For each card: the prompt, its note, the answer lines
// the box draws (their cells), and the answer typed in full is right.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, phase = 0, step = 0, sub = 0;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function cells() { return document.querySelectorAll('#abLines .ab-c.slot').length; }
function lines() { return Array.from(document.querySelectorAll('#abLines .ab-c')).map(function (c) { return c.classList.contains('sp') ? ' ' : c.textContent || '_'; }).join(''); }
function tick() {
  n++; out();
  if (n > 300) { log.push('stop'); return out(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); phase = 2; } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwWordGo || !window.kwCur) return setTimeout(tick, 300);
  var plan = window.NOTES_PLAN || [];
  if (step >= plan.length) { log.push('DONE'); return out(); }
  var p = plan[step], a = document.getElementById('answer');
  if (sub === 0) {
    kwFreePlay();
    var ok = p[1] === 'intro' ? kwIntroGo(p[0]) : kwWordGo(p[0], p[1]);
    log.push('== ' + p[0] + ' ' + p[1] + ' · shown ' + ok);
    sub = p[1] === 'intro' ? 0.5 : 1; return setTimeout(tick, 900);
  }
  if (sub === 0.5) { document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); sub = 1; return setTimeout(tick, 1500); }   // the guess left empty: the reveal, where the word is typed
  if (sub === 1) {
    var c = kwCur(), note = document.querySelector('#prompt .prompt-note');
    a.value = 'x'; a.dispatchEvent(new Event('input', { bubbles: true })); a.value = ''; a.dispatchEvent(new Event('input', { bubbles: true }));
    log.push('  card ' + c.mode + '/' + c.stage + ' ' + c.dir + ' · word "' + c.de + '" · prompt "' + document.getElementById('prompt').textContent + '" · note ' + JSON.stringify(note ? note.textContent : null) + ' · box ' + a.lang);
    log.push('  answer lines: ' + cells() + ' cells "' + lines() + '"');
    sub = 2; return setTimeout(tick, 300);
  }
  step++; sub = 0; return setTimeout(tick, 300);
}
setTimeout(tick, 800);
