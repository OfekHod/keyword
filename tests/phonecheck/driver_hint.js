// Right with a hint is never a friend (the owner). Real cards, the real Hint button: a word's test (hint while writing it, on
// its meaning, on both, none), and an "almost friends" word typed on one side with a hint. Only "no hint" may say friend true.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, on = null, Q = new URLSearchParams(location.search), W = (Q.get('w') || 'Zelt,Apfel,Haus,Hund,Katze,Tisch').split(',');
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { if (!P.isConnected) document.body.appendChild(P); P.textContent = log.join('\n'); }
function $(i) { return document.getElementById(i); }
function key(k) { var b = Array.from(document.querySelectorAll('#gkb button')).find(function (x) { return x.dataset.k === k && x.offsetParent !== null; }); if (!b) return; var r = b.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); }
function clear() { document.querySelectorAll('.course-pick, .kr-ov, .kw-level, .kw-intro-full').forEach(function (x) { x.remove(); }); document.body.classList.remove('kr-ov-on'); }
function write(t) { Array.from(t).forEach(function (c) { if (c !== ' ' && c !== '-') key(c.toLowerCase()); }); }
var CASES = [['test, no hint', 'test', []], ['test, hint while writing it', 'test', ['e2d']], ['test, hint on its meaning', 'test', ['d2e']], ['test, hint on both', 'test', ['e2d', 'd2e']], ['almost friends, written with a hint', 'e2d', ['e2d']], ['almost friends, its meaning with a hint', 'd2e', ['d2e']]];
function begin() {
  var c = CASES.shift(); if (!c) { log.push('DONE'); return out(); }
  var id = W.shift(), S = KW_APP.data().lad; clear(); on = { c: c, id: id, side: '', at: n };
  KW_APP.L.meet(S, [KW_APP.word ? { id: id } : { id: id }], 'test');
  var a = S.items[id + '|e2d'], b = S.items[id + '|d2e'];
  if (c[1] === 'test') { a.step = b.step = 1; S.words[id].test = 1; } else { a.step = c[1] === 'e2d' ? 4 : 5; b.step = c[1] === 'd2e' ? 4 : 5; }
  kwCardGo(c[1] === 'test' ? { type: 'word', id: id, key: id + '|e2d', dir: 'e2d', form: 'known', check: true } : { type: 'word', id: id, key: id + '|' + c[1], dir: c[1], form: 'typed' });
  setTimeout(step, 1800);
}
function step() {
  n++; out(); clear();
  var S = KW_APP.data().lad, o = on, id = o.id, m = kwCur().mode;
  if (!kwLadCard() || n - o.at > 60) {
    log.push(o.c[0] + ' (' + id + '): hints pressed ' + (o.h || 0) + ' · steps written ' + S.items[id + '|e2d'].step + ', meaning ' + S.items[id + '|d2e'].step + ' · friend ' + KW_APP.L.isFriend(S, id) + (kwLadCard() ? ' NOT ANSWERED ' + m + ' "' + $('answer').value + '"' : ''));
    return setTimeout(begin, 2500);
  }
  var dir = (kwCurObj() || {}).dir;
  if (m === 'question' && !$('answerArea').hidden && dir !== o.side && kwAbTarget()) {
    o.side = dir;
    if (o.c[2].indexOf(dir) >= 0) { $('gkHint').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); $('gkHint').click(); if (kwCurObj().hint) o.h = (o.h || 0) + 1; }
    write(kwAbTarget());
  }
  setTimeout(step, 400);
}
(function tick() {
  n++; out();
  var sk = document.querySelector('.kw-intro-full .kw-skip'), lv = document.querySelectorAll('.kw-level button.kw-lv');
  if (sk) sk.click(); else if (lv.length) lv[1].click();
  if (n > 25 && window.kwCardGo) { kwFreePlay(); clear(); return setTimeout(begin, 5000); }
  setTimeout(tick, 300);
})();
