// The Build card (app.js showBuild): a wrong piece (never let in, its word gets no step up), the next word dragged, the last
// tapped; then the card goes on by itself. ?w=id,id,id (default: the course's first words); ?stop=start|mid|done: held for a
// screenshot; ?all=N: N cards of random words, each checked for anything outside the card.
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], Q = new URLSearchParams(location.search), STOP = Q.get('stop'), ALL = +Q.get('all') || 0, n = 0, on = false;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function clear() { document.querySelectorAll('.course-pick, .kr-ov, .kw-level, .kw-intro-full').forEach(function (x) { x.remove(); }); document.body.classList.remove('kr-ov-on'); }
function hold(k) { if (STOP !== k) return false; log.push('SHOT'); out(); clear(); window.setTimeout = function () { return 0; }; return true; }
function tile(t) { return kwBuild().chips.filter(function (x) { return !x.found && x.t === t; })[0]; }
function drag(b, r) {
  var a = b.getBoundingClientRect(), z = r.getBoundingClientRect(), ev = function (k, x, y) { b.dispatchEvent(new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 1 })); };
  ev('pointerdown', a.left + 9, a.top + 9); ev('pointermove', a.left + 30, a.top - 20); ev('pointermove', z.left + 40, z.top + 20); ev('pointerup', z.left + 40, z.top + 20); b.click();
}
function fits() {
  document.getAnimations().forEach(function (a) { try { a.finish(); } catch (e) { a.cancel(); } });   // (the card's slide in: over)
  var c = document.getElementById('card').getBoundingClientRect(), bad = [], h = innerHeight, s = kwBuild(), all = [], ms = [];   // (the live card's own nodes: the card before, sliding away, is a copy with the same ids)
  s.rows.forEach(function (r) { all.push(r.node); r.node.querySelectorAll('*').forEach(function (x) { all.push(x); }); ms.push(r.node.querySelector('.bw-m')); }); s.chips.forEach(function (x) { all.push(x.node); });
  s.rows.forEach(function (r) { var q = r.node.getBoundingClientRect(), w = r.node.querySelector('.bw-w').getBoundingClientRect(); if (w.left < q.left || w.right > q.right) bad.push('word out of its row'); });
  all.forEach(function (x) { var r = x.getBoundingClientRect(); if (r.left < c.left - 1 || r.right > c.right + 1 || r.bottom > Math.min(h, c.bottom) + 1) bad.push(x.className + ' "' + x.textContent + '" ' + [r.left, r.right, r.bottom, c.left, c.right, c.bottom].map(Math.round).join()); });
  ms.forEach(function (x) { if (x.scrollWidth > x.clientWidth + 1 || x.clientWidth < 45) bad.push('meaning "' + x.textContent + '" ' + x.clientWidth); });
  return bad;
}
function ids(k) { var a = Object.keys(KW_APP.data().lad.p && KW_APP.course().words).map(function (i) { return KW_APP.course().words[i].id; }); if (k) a = a.map(function (x) { return [Math.random(), x]; }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }); return KW_APP.course().build(a, 3); }
function show(s) { return s.rows.map(function (r) { return r.want.join('|'); }).join(' ') + ' + ' + s.chips.map(function (x) { return x.t; }).join(','); }
function go() {
  clear(); on = true;
  var list = Q.get('w') ? Q.get('w').split(',') : ids(0), S = KW_APP.data().lad;
  kwBuildGo(list);
  if (ALL) { log.push('go'); out(); var bad = 0; for (var i = 0; i < ALL; i++) { kwBuildGo(ids(1)); var f = fits(); kwBuild().rows.forEach(function (r) { r.at.forEach(function (x, k) { x.textContent = r.want[k]; x.classList.add('in'); }); }); f = f.concat(fits().map(function (x) { return 'filled: ' + x; })); if (f.length) { bad++; log.push('OUT ' + show(kwBuild()) + ' :: ' + f.join('; ')); } } log.push('course ' + KW_APP.data().lad.n + ' ' + document.body.className + ' ' + innerWidth + 'x' + innerHeight); log.push('cards ' + ALL + ' outside ' + bad); log.push('DONE'); return out(); }
  list.forEach(function (id) { ['e2d', 'd2e'].forEach(function (d) { S.items[id + '|' + d].step = 2; }); });
  var s = kwBuild(), card = kwLadCard(), st = function () { return list.map(function (id) { return S.items[id + '|e2d'].step + '/' + S.items[id + '|d2e'].step; }).join(' '); };
  log.push(show(s) + ' · ' + document.getElementById('label').textContent + ' · ' + document.getElementById('sub').textContent + ' · fits ' + JSON.stringify(fits()) + ' · keyboard ' + !!(document.getElementById('gkb') || {}).offsetParent);
  if (hold('start')) return;
  var R = s.rows, wrong = s.chips.filter(function (x) { return x.t !== R[0].want[0]; })[0];
  wrong.node.click(); log.push('wrong piece let in: ' + !!wrong.found + ' red ' + wrong.node.classList.contains('bw-no') + ' slips ' + R[0].slips);
  tile(R[0].want[0]).node.click(); tile(R[0].want[1]).node.click(); log.push('first word built by taps: ' + R[0].ok + ' "' + R[0].node.querySelector('.bw-w').textContent + '"');
  drag(tile(R[2].want[0]).node, R[2].node); drag(tile(R[2].want[1]).node, R[2].node); log.push('third word built by dragging: ' + R[2].ok + ' slips ' + R[2].slips + ' lit row ' + s.act);
  tile(R[1].want[0]).node.click();
  if (hold('mid')) return;
  tile(R[1].want[1]).node.click(); log.push('done ' + s.done + ' · "' + (document.querySelector('.bw-done') || {}).textContent + '" steps ' + st() + ' answered ' + !kwLadCard());
  if (hold('done')) return;
  var t = Date.now(), w = setInterval(function () { if (kwBuild() !== s) { clearInterval(w); log.push('on by itself after ' + Math.round((Date.now() - t) / 100) / 10 + ' s'); log.push('DONE'); out(); } else if (Date.now() - t > 15000) { clearInterval(w); log.push('STUCK'); out(); } }, 100);
  out();
}
(function tick() {
  n++; if (n % 10 === 0) log.push('t' + n); out();
  var sk = document.querySelector('.kw-intro-full .kw-skip'), lv = document.querySelectorAll('.kw-level button.kw-lv');
  if (sk) sk.click(); else if (lv.length) lv[1].click();
  if (n > 25 && window.kwBuildGo) { kwFreePlay(); clear(); return setTimeout(go, 500); }
  setTimeout(tick, 300);
})();
