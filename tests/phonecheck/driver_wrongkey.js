// A wrong letter is never let in: on a friend's word (its keys free), and in the gaps a miss leaves (a sentence's gap).
// ?w=<id>&dir=e2d|d2e: the word made a friend, a wrong letter touched, then the right first one, then 8 s of waiting: the
// Delete key must never flash. Then a sentence card answered wrong: a wrong letter in its gap is refused, the right one goes in.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, phase = 0, Q = new URLSearchParams(location.search), del = 0;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { if (!P.isConnected) document.body.appendChild(P); P.textContent = log.join('\n'); }
function $(i) { return document.getElementById(i); }
function btn(k) { return Array.from(document.querySelectorAll('#gkb button')).find(function (x) { return x.dataset.k === k && x.offsetParent !== null; }); }
function key(k) {
  var b = btn(k); if (!b) return 'no key ' + k;
  var r = b.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
  b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o));
  return '"' + $('answer').value + '"' + (b.classList.contains('kb-bad') ? ' (red)' : '');
}
function letters() { return Array.from(document.querySelectorAll('#gkb button.ch')).filter(function (b) { return b.offsetParent !== null && b.dataset.k.length === 1 && /\p{L}/u.test(b.dataset.k); }).map(function (b) { return b.dataset.k; }); }
function clear() { document.querySelectorAll('.course-pick, .kr-ov').forEach(function (x) { x.remove(); }); document.body.classList.remove('kr-ov-on'); }   // the start pages: while one is open the keys give no help, and the check would pass for nothing
var helped = {};
new MutationObserver(function (m) { m.forEach(function (x) { var t = x.target; if (t.dataset && t.dataset.k && /key-help/.test(t.className)) helped[t.dataset.k] = 1; }); }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
setInterval(function () { if (phase > 2) clear(); var d = btn('del'); if (d && (d.classList.contains('key-help') || d.classList.contains('kb-next'))) del++; }, 100);
function tick() {
  n++; out();
  if (n > 200) { log.push('stop in phase ' + phase + ' ' + document.body.className + ' ' + document.body.innerText.slice(0, 300)); return out(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } else if (n > 12) phase = 2; return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); phase = 2; } else if (n > 25) phase = 2; return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm && phase < 3 && n < 60) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  if (!window.kwWordGo || !window.kwCur) return setTimeout(tick, 300);
  var id = Q.get('w') || 'Zelt', dir = Q.get('dir') || 'e2d';
  if (phase === 2) { phase = 2.5; clear(); return setTimeout(tick, 5000); }
  if (phase === 2.5) { phase = 3; clear(); kwFreePlay(); kwWordGo(id, dir); kwAdopt([id], +(Q.get('step') || 5)); kwWordGo(id, dir); return setTimeout(tick, 1500); }
  if (phase === 3) {
    var w = kwCurObj().word, t = dir === 'e2d' ? w.de : w.en[0].replace(/^to /, ''), c = t.charAt(0).toLowerCase(), bad = letters().find(function (k) { return 'xqwyזק'.indexOf(k) >= 0 && k !== c; });
    log.push('friend card: ' + JSON.stringify({ mode: kwCur().mode, id: kwCur().id, dir: kwCur().dir }) + ' lit letters only: ' + !!document.querySelector('#gkb .kb-fade'));
    log.push('wrong ' + bad + ' → ' + key(bad)); if (dir === 'e2d' && w.art) log.push('article → ' + key(w.art)); log.push('right ' + c + ' → ' + key(c)); log.push('wrong ' + bad + ' → ' + key(bad));
    phase = 4; return setTimeout(tick, 8000);
  }
  if (phase === 4) { log.push((kwCur().mode === 'question' ? '' : 'CARD GONE: ' + kwCur().mode + ' · ') + '8 s later: box "' + $('answer').value + '", Delete lit ' + del + ' times; keys lit: ' + (Object.keys(helped).join(' ') || 'NONE (the check says nothing)')); phase = 5; if (Q.get('kind')) kwSentGo(Q.get('kind'), 0); else kwGramGo(+(Q.get('g') || 0)); return setTimeout(tick, 1500); }
  if (phase === 5) {
    log.push('sentence card: mode ' + kwCur().mode + ' ' + $('prompt').textContent.slice(0, 60) + ' · box shown ' + !$('answerArea').hidden + ' · lines ' + document.querySelectorAll('#abLines .ab-c').length);
    phase = 6; var L = document.querySelectorAll('#abLines .ab-c').length, a = letters();
    var ans = window.kwAbTarget ? kwAbTarget() : ''; log.push('answer ' + ans);
    Array.from(ans).forEach(function (ch, i) { if (ch !== ' ') key(i === 1 ? a.find(function (k) { return k !== ch.toLowerCase(); }) : ch.toLowerCase()); });
    log.push('typed "' + $('answer').value + '"'); window.ANS = ans; return setTimeout(tick, 2500);
  }
  if (phase === 6) {
    var want = window.ANS.charAt(1).toLowerCase(), no = letters().find(function (k) { return k !== want; });
    log.push('after the miss: "' + $('answer').value + '"'); log.push('wrong ' + no + ' → ' + key(no)); del = 0; phase = 7; return setTimeout(tick, 8000);
  }
  if (phase === 7) { log.push('8 s later: Delete lit ' + del + ' times'); log.push('right → ' + key(window.ANS.charAt(1).toLowerCase())); log.push('DONE'); return out(); }
}
setTimeout(tick, 800);
