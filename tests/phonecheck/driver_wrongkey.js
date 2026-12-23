// A wrong letter is never let in, on any card (the owner). ?w=<id>&dir=e2d|d2e: the word made a friend, a wrong letter touched, then the
// right first one, then 8 s of waiting: the Delete key must never flash. Then every kind of typed card (CARDS): a wrong key before
// each of its first letters, then its whole answer: no line of the log may say BAD. ?w2: the word of the first guess.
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
  if (n > 400) { log.push('stop in phase ' + phase + ' ' + document.body.className + ' ' + document.body.innerText.slice(0, 300)); return out(); }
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
  if (phase === 4) { log.push((kwCur().mode === 'question' ? '' : 'CARD GONE: ' + kwCur().mode + ' · ') + '8 s later: box "' + $('answer').value + '", Delete lit ' + del + ' times; keys lit: ' + (Object.keys(helped).join(' ') || 'NONE (the check says nothing)')); phase = 5; return setTimeout(tick, 300); }
  // every kind of typed card: before each letter of its answer a wrong key is touched: never let in, the key red
  if (phase === 5) {
    var c = CARDS.shift(); if (!c) { log.push('DONE'); return out(); }
    clear(); var ok = false; try { ok = c[1](id); } catch (e) { log.push('ERR ' + c[0] + ' ' + e.message); }
    phase = ok === false ? 5 : 6; if (ok === false) log.push(c[0] + ': no such card'); window.CN = c[0]; return setTimeout(tick, 1800);
  }
  if (phase === 6) {
    var ans = window.kwAbTarget() || '', a = letters(), inn = 0, notRed = 0, stuck = 0, seen = '';
    if (!ans) { log.push(CN + ': NO ANSWER ON THE LINES, mode ' + kwCur().mode); phase = 5; return setTimeout(tick, 300); }
    Array.from(ans).forEach(function (ch, i) {
      if (ch === ' ' || ch === '-') return;
      var was = $('answer').value, no = a.find(function (k) { return k !== ch.toLowerCase() && 'qxyזסק'.indexOf(k) >= 0; }) || a.find(function (k) { return k !== ch.toLowerCase(); });
      if (i < 3) { var r = key(no); if ($('answer').value !== was) inn++; if (!/red/.test(r)) notRed++; was = $('answer').value; }
      key(ch.toLowerCase()); if ($('answer').value === was) { stuck++; seen += ch; }
    });
    log.push(CN + ': "' + ans + '" wrong letters let in ' + inn + ', key not red ' + notRed + ', right letters refused ' + stuck + (seen ? ' (' + seen + ')' : '') + ' · box "' + $('answer').value + '"' + (inn || notRed || stuck ? ' BAD' : ' ok'));
    phase = 7; return setTimeout(tick, 2500);
  }
  if (phase === 7) { log.push('   then: ' + kwCur().mode + ' ' + (kwCur().stage || '') + ' ' + $('verdict').textContent); phase = 5; return setTimeout(tick, 300); }
}
function kwCourseQa() { return /^(de|he|en|eh)$/.test((window.KW_COURSE || {}).id); }   // (the courses with questions)
var CARDS = [['first guess', function (id) { return kwIntroGo(Q.get('w2') || id); }], ['known-word test', function (id) { return kwCardGo({ type: 'word', id: id, dir: 'e2d', form: 'known' }); }],
  ['grammar gap', function () { return kwGramGo(+(Q.get('g') || 0)); }], ['sentence, foreign', function () { return kwSentGo('write', 0); }], ['sentence, own language', function () { return kwSentGo('read', 0); }],
  ['question gap', function () { return kwCourseQa() && kwQaGo('gap'); }], ['question free', function () { return kwCourseQa() && kwQaGo('free'); }]];
setTimeout(tick, 800);
