// Words written alike (זקן: beard and old) and one-letter answers (I). Course from the seed; the plan: window.TWIN_PLAN = [[id, dir, keys...], ...]
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, phase = 0, step = 0, sub = 0;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function key(k) {
  var b = Array.from(document.querySelectorAll('#gkb button')).find(function (x) { return x.dataset.k === k && x.offsetParent !== null; });
  if (!b) return 'no key ' + k;
  var r = b.getBoundingClientRect();
  b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  return document.getElementById('answer').value;
}
function lit() { return Array.from(document.querySelectorAll('#gkb button.ch')).filter(function (b) { return b.offsetParent !== null && !b.classList.contains('kb-fade'); }).map(function (b) { return b.dataset.k; }).join(''); }
function tick() {
  n++; out();
  if (n > 400) { log.push('stop'); return out(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); phase = 2; } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwWordGo || !window.kwCur) return setTimeout(tick, 300);
  var plan = window.TWIN_PLAN || [];
  if (step >= plan.length) { log.push('DONE'); return out(); }
  var p = plan[step];
  if (sub === 0) { kwFreePlay(); kwWordGo(p[0], p[1]); sub = 0.5; return setTimeout(tick, 900); }
  if (sub === 0.5) { if (window.FADE) kwFadeNow(); sub = 1; return setTimeout(tick, 900); }
  if (sub === 1) {
    var c = kwCur();
    log.push('== ' + p[0] + ' ' + p[1] + ' · card ' + c.mode + ' ' + c.id + ' ' + c.dir + ' · box lang ' + document.getElementById('answer').lang + ' · twins ' + JSON.stringify(window.kwTwins ? kwTwins(p[0]) : null));
    log.push('  prompt "' + document.getElementById('prompt').textContent + '" · wanted ' + (window.kwWant ? kwWant() : '?') + ' · lit ' + lit() + ' · faded ' + document.querySelectorAll('#gkb button.kb-fade').length);
    p.slice(2).forEach(function (k) { var v = k === 'GO' || k === 'IDK' ? (document.getElementById(k === 'GO' ? 'gkGo' : 'gkIdk').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })), kwCur().mode + ' ' + document.getElementById('answer').value) : key(k); log.push('  ' + JSON.stringify(k) + ' → "' + v + '" · lit ' + lit()); });
    sub = 2; return setTimeout(tick, 400);
  }
  if (sub === 2) { document.getElementById('gkGo').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); log.push('  go · mode ' + kwCur().mode + ' · card ' + document.getElementById('card').className); sub = 3; return setTimeout(tick, 900); }
  log.push('  feedback hidden ' + document.getElementById('feedback').hidden + ' · mode ' + kwCur().mode + ' · feedback: ' + document.getElementById('feedback').textContent.replace(/\s+/g, ' ').slice(0, 200) + ' · box ' + document.getElementById('answer').value + ' hidden ' + document.getElementById('answerArea').hidden + ' · correct row: ' + ((document.getElementById('correctRow') || {}).textContent || '') + ' · notes: ' + ((document.getElementById('notes') || {}).textContent || ''));
  step++; sub = 0; return setTimeout(tick, 300);
}
setTimeout(tick, 800);
