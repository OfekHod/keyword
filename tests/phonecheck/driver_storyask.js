// A story's word asked both ways (app.js storyAsk): in the sentence only a speaker, the word heard and written, then its
// meaning. Sentence 1: both right (a friend); 2: I don't know, then the meaning right; 3: a wrong key before each of the
// first letters, then right; 4: right, then I don't know the meaning. ?story=<id>, ?stop=de|en: held there for a screenshot (sentence 1).
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], Q = new URLSearchParams(location.search), STOP = Q.get('stop'), n = 0, at = -1, st = '', said = [];
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function $(i) { return document.getElementById(i); }
function key(k) {
  var b = Array.from(document.querySelectorAll('#gkb button')).find(function (x) { return x.dataset.k === k && x.offsetParent !== null; }); if (!b) return 'no key ' + k;
  var r = b.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
  b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); return b.classList.contains('kb-bad') ? 'red' : '';
}
function clear() { document.querySelectorAll('.course-pick, .kr-ov, .kw-level, .kw-intro-full').forEach(function (x) { x.remove(); }); document.body.classList.remove('kr-ov-on'); }
function write(t, bad) { var r = []; Array.from(t).forEach(function (c, i) { if (c === ' ' || c === '-') return; if (bad && i < 3) { var was = $('answer').value; r.push(key(/[א-ת]/.test(c) ? (c === 'ק' ? 'ז' : 'ק') : c.toLowerCase() === 'x' ? 'q' : 'x') + ($('answer').value === was ? '' : ' LET IN')); } key(c.toLowerCase()); }); return r.join(','); }
function tick() {
  n++; out(); if (n > 900) { log.push('stop'); return out(); }
  var sk = document.querySelector('.kw-intro-full .kw-skip'), lv = document.querySelectorAll('.kw-level button.kw-lv');
  if (!window.STARTED) {
    if (sk) sk.click(); else if (lv.length) lv[1].click();
    if (n > 25 && window.kwStoryGo) { window.STARTED = 1; clear(); kwFreePlay(); log.push('story ' + kwStoryGo(Q.get('story') || undefined)); setTimeout(function () { kwStoryOpen(); }, 1200); }
    return setTimeout(tick, 300);
  }
  clear();
  var s = kwStory(), a = kwStoryAsk(), tok = document.querySelector('#verbSort .st-cur .st-hearw');
  if (!s || s.phase === 'q' || s.at > 3) { log.push('DONE'); return out(); }
  if (s.at !== at && s.phase === 'read') { at = s.at; st = ''; log.push((at + 1) + ': speaker in the sentence from the start: ' + !!tok); }
  if (a && !a.done && !$('answerArea').hidden && a.stage !== st && kwAbTarget()) {
    var id = a.id, t = kwAbTarget(), it = KW_APP.data().lad.items;
    if (STOP === a.stage && st !== 'held') { st = 'held'; if (STOP === 'en') { } log.push('SHOT'); setTimeout(function () { window.setTimeout = function () { return 0; }; }, 900); return out(); }
    st = a.stage;
    var idk = (at === 1 && st === 'de') || (at === 3 && st === 'en');
    log.push('  ' + st + ' "' + a.w + '" lines "' + t + '" speaker ' + !!tok + ' sub "' + $('sub').textContent + '" keys ' + $('answer').lang + ' friend ' + KW_APP.L.isFriend(KW_APP.data().lad, id));
    if (idk) $('gkIdk').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); else { var r = write(t, at === 2); if (r) log.push('    wrong keys: ' + r); }
    return setTimeout(tick, 300);
  }
  if (a && a.done && st !== 'done') { st = 'done'; var S = KW_APP.data().lad, i2 = S.items; log.push('  result ' + JSON.stringify(a.two) + ' steps ' + ['e2d', 'd2e'].map(function (d) { return (i2[a.id + '|' + d] || {}).step; }) + ' friend ' + KW_APP.L.isFriend(S, a.id) + ' · "' + $('sub').textContent + '" · sentence "' + document.querySelector('#verbSort .st-cur').textContent + '"'); }
  if (a && a.done && a.on && kwStoryOrd() && !kwStoryOrd().done) { kwStoryOrd().words.forEach(function (w) { kwStoryOrdTap(w); }); }
  setTimeout(tick, 300);
}
setTimeout(tick, 1000);
