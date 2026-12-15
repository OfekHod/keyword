// Sound check: after a typed answer in the language being learned (English → German/Hebrew/..., right or wrong, every kind of card) the right answer is heard;
// after an answer typed in English (German → English, by ear, adventures, new-word guesses, sentences read or heard) nothing is said: QUIET.
// app.js writes each try at a sound into window.KW_SOUNDS.
// Run with the headless harness of the brief (phonecheck/run.sh): copy this file as kw/driver.js, seed.js sets the course, then
//   QS="?phone=1&t=a1" ./run.sh 1500000   (t=a1: A1 warm-up, free cards both ways, a group round, tense cards, sentences · t=beg: the beginner's steps 1-6)
//   COARSE=1 in front plays it as a phone: the answer sound and the word share one-sound-at-a-time, and a word cut off counts as silent.
window.KW_SOUNDS = [];
(function () {   // audio that "plays" for a moment without a file, so a word stopped by another sound shows as result "stop"
  var M = HTMLMediaElement.prototype;
  Object.defineProperty(M, 'paused', { configurable: true, get: function () { return !this._on; } });
  M.play = function () {
    var el = this, s = String(el.src || '');
    el._on = true;
    clearTimeout(el._t);
    el._t = setTimeout(function () { el._on = false; if (el.onended) el.onended(); }, /^(blob|data):/.test(s) ? 150 : 300);
    return Promise.resolve();
  };
  M.pause = function () { this._on = false; clearTimeout(this._t); };
  // headless virtual time moves Date.now() but not performance.now(): the game's half-second guards need it moving
  var t0 = Date.now() - performance.now();
  try { performance.now = function () { return Date.now() - t0; }; } catch (e) { /* read-only */ }
})();
var P = document.createElement('pre'); P.id = 'OUT'; document.body.appendChild(P);
var log = [], n = 0, phase = 0, last = null, lastS = null, typedN = 0, checks = { ok: 0, bad: 0, quiet: 0 }, kinds = {}, stage = 'warm', stageN = 0, busy = false;
window.KW_STARTER_GAP = 2;   // the beginner's later steps come after two free cards (not the usual gap)
var HE = localStorage.getItem('keyword.course') === 'he';
var Q = new URLSearchParams(location.search), T = Q.get('t') || 'a1', LV = T === 'beg' ? 0 : 1;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function $(id) { return document.getElementById(id); }
function go() { var b = $('gkGo'); if (b && b.offsetParent !== null) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); }
function type(v) { var a = $('answer'), pre = ($('hintPrefix') && $('hintPrefix').textContent) || ''; if (pre && String(v).toLowerCase().indexOf(pre.toLowerCase()) === 0) v = String(v).slice(pre.length); a.value = v;   // a hint stands in front of the box already
  a.dispatchEvent(new Event('input', { bubbles: true })); }
function norm(s) { return String(s || '').normalize('NFC').replace(/[\u0591-\u05C7]/g, '').replace(/[.!?¿¡,;]/g, '')   // Hebrew points aside
    .replace(/\s+/g, ' ').trim().toLowerCase(); }
function en(x) { return String(x || '').replace(/\s*\([^)]*\)/g, '').split(/[,;/]/)[0].trim(); }
function finish() { log.push('DONE ' + T + (KW_SOUNDS.some(function (e) { return e.via === 'fx'; }) ? ' (as a phone)' : '') + ' · typed answers ' + typedN + ' · heard right ' + checks.ok + ' · quiet right ' + checks.quiet + ' · silent/wrong/noisy ' + checks.bad + ' · ' + JSON.stringify(kinds)); out(); }

// expect null: the answer was typed in English, so nothing may be said after it (answer sounds are fine)
function quietCheck(k, got) {
  var said = got.filter(function (e) { return e.via !== 'fx'; });
  kinds[k] = (kinds[k] || 0) + 1;
  if (!said.length) { checks.quiet++; if (kinds[k] === 1) log.push('ok ' + k + ' · quiet'); }
  else { checks.bad++; log.push('NOISY ' + k + ' · said ' + JSON.stringify(said.map(function (e) { return e.via + ':' + e.text; })) + ' · ' + $('label').textContent); }
}
// One typed answer: wrong first (sometimes), then the final one; then the plays it made are looked at.
function answer(kind, right, expect, wrongFirst, twoTries) {
  busy = true;
  typedN++;
  var cur = kwCurObj();
  var final = function (val) {
    var before = KW_SOUNDS.length;
    type(val); go();
    setTimeout(function () {
      var got = KW_SOUNDS.slice(before), said = got.filter(function (e) { return e.via !== 'fx'; });
      if (expect === null) { quietCheck(kind + (val === right ? ' right' : ' wrong'), got); busy = false; out(); setTimeout(tick, 200); return; }
      var hit = said.filter(function (e) { return norm(e.text) === norm(expect) || (cur && cur.word && e.id === cur.word.id); })[0];   // Hebrew: a pointed word may be spelled without its vav/yod
      var fxAt = got.map(function (e) { return e.via; }).indexOf('fx'), hitAt = got.indexOf(hit);
      var cut = hit && hit.result === 'stop';
      var order = hit && fxAt > hitAt;   // an answer sound after the word: it stops the word on a phone
      var k = kind + (val === right ? ' right' : ' wrong');
      kinds[k] = (kinds[k] || 0) + 1;
      if (hit && !cut && !order) checks.ok++;
      else { checks.bad++; log.push('SILENT ' + k + ' · want "' + expect + '" · heard ' + JSON.stringify(got.map(function (e) { return e.via + ':' + e.text + (e.result !== undefined ? '=' + e.result : ''); })) + ' · ' + $('label').textContent); }
      if (kinds[k] === 1 && hit && !cut && !order) log.push('ok ' + k + ' · "' + expect + '" via ' + hit.via + (hit.url ? ' ' + hit.url.slice(0, 60) : ''));
      busy = false;
      out();
      setTimeout(tick, 200);
    }, 1800);
  };
  if (wrongFirst) {
    setTimeout(function () { type('qqqx'); go(); }, 650);
    if (!twoTries) return;   // the wrong one is the final one
    setTimeout(function () { if (kwCurObj() === cur && /question|intro/.test(kwCur().mode)) final(''); else { busy = false; setTimeout(tick, 200); } }, 1100);
    return;
  }
  setTimeout(function () { final(right); }, 650);   // an Enter in the first half second is meant for the card before
}
// wrongFirst for a one-try card: the wrong answer is checked itself
function answerOnce(kind, right, expect, wrong) {
  if (!wrong) return answer(kind, right, expect, false);
  busy = true; typedN++;
  var before;
  setTimeout(function () { before = KW_SOUNDS.length; type('qqqx'); go(); }, 650);
  setTimeout(function () {
    var got = KW_SOUNDS.slice(before);
    if (expect === null) { quietCheck(kind + ' wrong', got); busy = false; out(); setTimeout(tick, 200); return; }
    var hit = got.filter(function (e) { return e.via !== 'fx' && norm(e.text) === norm(expect); })[0];
    var fxAt = got.map(function (e) { return e.via; }).indexOf('fx');
    var k = kind + ' wrong';
    kinds[k] = (kinds[k] || 0) + 1;
    if (hit && hit.result !== 'stop' && !(fxAt > got.indexOf(hit))) { checks.ok++; if (kinds[k] === 1) log.push('ok ' + k + ' · "' + expect + '" via ' + hit.via); }
    else { checks.bad++; log.push('SILENT ' + k + ' · want "' + expect + '" · heard ' + JSON.stringify(got.map(function (e) { return e.via + ':' + e.text + (e.result !== undefined ? '=' + e.result : ''); }))); }
    busy = false; out(); setTimeout(tick, 200);
  }, 2450);
}

function nextStage() {
  stageN = 0;
  if (stage === 'free') { stage = 'group'; var G = window.GROUPS || [], g = G[4] || G[0], id = g.id || g[0]; kwGroupGo(id); log.push('-- group round ' + id); return true; }
  if (stage === 'group') { stage = 'tense'; return startTense(); }
  if (stage === 'tense') { stage = 'sent'; return startSent(); }
  return false;
}
var tenseN = 0, sentKinds = ['write', 'read', 'listen'], sentN = 0;
function startTense() { log.push('-- tense card ' + tenseN); return kwTenseGo(null, tenseN * 2); }
function startSent() { if (sentN >= sentKinds.length) return false; log.push('-- sentence card ' + sentKinds[sentN]); return kwSentGo(sentKinds[sentN], sentN + 3); }

function tick() {
  if (busy) return;
  n++; out(); if (n % 150 === 0) log.push('state ' + n + ' ' + JSON.stringify(kwCur()) + ' label ' + $('label').textContent + ' go ' + ($('gkGo') ? $('gkGo').textContent + ($('gkGo').hidden ? ' hidden' : '') : '') + ' stage ' + stage);
  if (n > 3000) { log.push('STEP LIMIT'); return finish(); }
  if (phase === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); phase = 1; } else if (n > 8) phase = 1; return setTimeout(tick, 400); }
  if (phase === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[LV].click(); phase = 2; } else if (n > 16) phase = 2; return setTimeout(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return setTimeout(tick, 400); }
  var o = (document.querySelector('.round-end')||(window.kwNoteEl&&kwNoteEl())); if (o) { if (o !== lastS) { lastS = o; var h = o.querySelector('h2'); log.push('SCREEN ' + (h ? h.textContent : '')); if (T === 'beg' && h && /Step 6 .*done/.test(h.textContent)) return finish(); if (T === 'a1' && stage === 'warm') { stage = 'free'; stageN = 0; } } var ob = o.querySelector('button'); if (ob) ob.click(); return setTimeout(tick, 500); }
  var c = kwCur(), cur = kwCurObj(), g = kwVerb().group;
  if (!cur) { go(); return setTimeout(tick, 300); }
  if (T === 'a1' && stage === 'warm' && !(g && /^starter/.test(g.id)) && typedN > 3) stage = 'free';
  var fresh = cur !== last; if (fresh) last = cur;
  var wrong = typedN % 4 === 3;   // every fourth typed answer: wrong first
  // the beginner's sentences
  if (cur.ss) {
    if (c.mode === 'tiles') {
      if (!fresh) { go(); return setTimeout(tick, 300); }
      if (cur.ss.part === 'listen') { var b = Array.from(document.querySelectorAll('#verbSort .ss-pick')).find(function (x) { return x.textContent === cur.ss.text; }); if (b) b.click(); }
      else cur.ss.text.replace(/[¿?¡!;.,]/g, '').trim().split(/\s+/).forEach(function (x) { var t = Array.from(document.querySelectorAll('#verbSort .vs-tiles .vs-tile')).find(function (y) { return y.textContent === x; }); if (t) t.click(); });
      return setTimeout(tick, 400);
    }
    if (c.mode === 'question') {
      var heard = cur.ss.part === 'listen' || cur.ss.part === 'heard';
      return answerOnce('step-' + cur.ss.part, heard ? cur.ss.text.replace(/[.!?]/g, '').toLowerCase() : cur.ss.text, heard ? null : cur.ss.text, wrong);
    }
    go(); return setTimeout(tick, 300);
  }
  if (cur.gram && c.mode === 'question') return answer(cur.gram.verb ? 'tense' : 'grammar', cur.gram.gaps.join(' '), cur.gram.de, wrong, true);
  if (cur.sent && !cur.gram && c.mode === 'question') { var toDe = cur.sent.kind === 'write'; return answerOnce('sentence-' + cur.sent.kind, toDe ? cur.sent.de : cur.sent.en, toDe ? cur.sent.de : null, wrong); }
  if (c.mode === 'question' && c.id) {
    var where = cur.adv ? 'adventure' : (g && /^starter/.test(g.id)) ? (T === 'beg' ? 'step-word' : 'warm-up') : g ? 'group' : 'free';
    if (where === 'free' || where === 'group') stageN++;
    return answer(where + (cur.listen ? '-ear' : '') + ' ' + c.dir, c.dir === 'e2d' ? (HE ? cur.word.de : c.de) : en(c.en), c.dir === 'e2d' && !cur.adv ? c.de : null, wrong, !cur.adv);   // Hebrew is typed without its points
  }
  if (c.mode === 'intro' && c.stage === 'guess') return answer('new-word guess', en(c.en), null, false);
  if (c.mode === 'intro' || c.mode === 'copy') { type((HE && cur.word ? cur.word.de : c.de) || (cur.gram ? cur.gram.gaps.join(' ') : '')); go(); return setTimeout(tick, 300); }
  // feedback, a sort board, anything else: on
  if (c.mode === 'feedback' || c.mode === 'sorted') {
    if (T === 'a1' && stage === 'free' && stageN >= 14) { if (nextStage()) return setTimeout(tick, 500); }
    else if (T === 'a1' && stage === 'group' && stageN >= 8) { if (nextStage()) return setTimeout(tick, 500); }
    else if (T === 'a1' && stage === 'tense') { if (++tenseN < 3) { startTense(); return setTimeout(tick, 500); } if (!nextStage()) return finish(); return setTimeout(tick, 500); }
    else if (T === 'a1' && stage === 'sent') { if (++sentN < sentKinds.length) { startSent(); return setTimeout(tick, 500); } return finish(); }
  }
  go(); setTimeout(tick, 300);
}
setTimeout(tick, 1500);
