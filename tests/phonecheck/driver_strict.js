// While only the word's letters are lit (the phone keyboard's fade), only the right next key types; a wrong one shakes.
// der Abend asked in German: keys touched as a finger would (pointerdown at the key's middle), the box read after each.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, phase = 0, made = 0;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function key(k) {
  var b = Array.from(document.querySelectorAll('#gkb button')).find(function (x) { return x.dataset.k === k && x.offsetParent !== null; });
  if (!b) return 'no key ' + k;
  var r = b.getBoundingClientRect();
  b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  return document.getElementById('answer').value + (b.classList.contains('kb-no') ? ' (shook)' : '');
}
function tick() {
  n++; out();
  if (n > 300) { log.push('stop'); return out(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); phase = 2; } return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwWordGo || !window.kwCur) return setTimeout(tick, 300);
  if (!made) { made = 1; kwFreePlay(); kwWordGo('Abend', 'e2d'); return setTimeout(tick, 1200); }
  var faded = document.querySelectorAll('#gkb button.kb-fade').length;
  log.push('card: ' + kwCur().mode + ' ' + kwCur().id + ' ' + kwCur().dir + ' · faded keys ' + faded);
  if (!faded) { log.push('NOT IN THE FADE MODE'); log.push('DONE'); return out(); }
  log.push('das → "' + key('das') + '"');
  log.push('d → "' + key('d') + '"');
  log.push('space → "' + key(' ') + '"');
  log.push('a → "' + key('a') + '"');
  log.push('e → "' + key('e') + '"');
  log.push('r → "' + key('r') + '"');
  log.push('space → "' + key(' ') + '"');
  log.push('b → "' + key('b') + '"');
  log.push('a → "' + key('a') + '"');
  log.push('del → "' + key('del') + '"');
  // capitals follow the answer: shift off before the noun's first letter, shift on before a small letter
  if (document.getElementById('gkb').classList.contains('caps')) key('shift');
  log.push('caps off, a → "' + key('a') + '"');
  if (!document.getElementById('gkb').classList.contains('caps')) key('shift');
  log.push('caps on, b → "' + key('b') + '" caps now ' + document.getElementById('gkb').classList.contains('caps'));
  log.push('DONE'); out();
}
setTimeout(tick, 800);
