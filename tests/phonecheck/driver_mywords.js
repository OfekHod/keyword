// "Your words" (mywords.js) and a word that is always heard (app.js saySure). A tap on the header's counts opens the view;
// ?tab=way: the words on the way; ?shot=1: left open for a screenshot. Then the player's play() is made to fail in three ways,
// one after the other (refused, cut, silent): the word must be tried again each time and play the fourth time.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], n = 0, Q = new URLSearchParams(location.search);
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function clear() { document.querySelectorAll('.course-pick, .kr-ov, .kw-level, .kw-intro-full').forEach(function (x) { x.remove(); }); document.body.classList.remove('kr-ov-on'); }
function tick() {
  n++; out();
  var sk = document.querySelector('.kw-intro-full .kw-skip'), lv = document.querySelectorAll('.kw-level button.kw-lv');
  if (n < 26 || !window.KW_MINE || !window.KW_STATIONS) { if (sk) sk.click(); else if (lv.length) lv[1].click(); return setTimeout(tick, 300); }
  clear(); kwFreePlay();
  var A = KW_APP, S = A.data().lad, ids = []; KW_STATIONS[KW_COURSE.id][0].stations.slice(0, 5).forEach(function (x) { ids = ids.concat(x.ids); });
  ids = ids.filter(function (i) { return A.word(i); });
  A.L.meet(S, ids.slice(0, 34).map(function (i) { return A.word(i); }));
  ids.slice(0, 34).forEach(function (i, k) { ['e2d', 'd2e'].forEach(function (d) { var it = S.items[i + '|' + d]; if (it) it.step = k < 15 ? 5 : k < 21 ? 4 : k % 4; }); if (k < 15) S.words[i].fr = k; });
  S.wanted = ids.slice(34);
  kwWordGo(ids[0], 'd2e');
  setTimeout(function () {
    var c = document.querySelector('#stats .s-' + (Q.get('tab') === 'way' ? 'met' : 'friends') + ' b'); c.click();
    var d = document.querySelector('dialog.mw'); log.push('open ' + KW_MINE.on() + ' · header "' + document.getElementById('stats').textContent + '" · tabs "' + Array.from(d.querySelectorAll('.mw-t button')).map(function (b) { return b.textContent; }).join('|') + '" · parts "' + Array.from(d.querySelectorAll('h3')).map(function (b) { return b.textContent; }).join('|') + '" · tiles ' + d.querySelectorAll('.mw-w').length);
    d.querySelectorAll('.mw-w')[1].click(); log.push('word tapped: "' + d.querySelector('.mw-foot').textContent + '"');
    if (Q.get('shot')) return out();
    d.querySelector('.mw-x').click(); log.push('closed ' + !KW_MINE.on());
    setTimeout(sound, 6000);
  }, 1500);
}
function sound() {
  var calls = 0, t0 = Date.now(), at = [];
  HTMLMediaElement.prototype.play = function () {
    if (/^data:/.test(this.src)) return Promise.resolve();
    calls++; at.push(Date.now() - t0); var me = this;
    if (calls === 1) return Promise.reject(new DOMException('no', 'NotAllowedError'));
    if (calls === 2) return Promise.reject(new DOMException('cut', 'AbortError'));
    if (calls === 3) return Promise.resolve();   // taken, never sounding
    setTimeout(function () { if (me.onended) me.onended(); }, 300); return Promise.resolve();
  };
  KW_APP.say(Object.keys(KW_APP.data().lad.words)[0]);
  setTimeout(function () { log.push('plays asked ' + calls + ' at ' + at.join(', ') + ' ms' + (calls === 4 ? ' ok' : ' BAD')); log.push('DONE'); out(); }, 9000);
}
setTimeout(tick, 800);
