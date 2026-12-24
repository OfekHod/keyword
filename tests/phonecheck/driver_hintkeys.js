// A hint, the lines and the lit keys are about one answer (the owner: der Herr is gentleman, Mr or sir). Every word with
// several meanings, each meaning in turn as the lines' own: a hint asked, then the whole answer typed with the lit keys only:
// each letter's key lit, the lines never another length. ?half=1: cards with half a word given; ?part=k&of=n: a share of the
// words; ?foreign=1: the foreign word asked instead (every word once).
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], Q = new URLSearchParams(location.search), n = 0, list = [], cases = 0, bad = 0, part = +Q.get('part') || 0, of = +Q.get('of') || 1, dir = Q.get('foreign') ? 'e2d' : 'd2e', half = !!Q.get('half');
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.concat(['cases ' + cases + ' bad ' + bad + ' left ' + list.length]).join('\n'); }
function $(i) { return document.getElementById(i); }
function lit(c) { var l = c.toLowerCase(); return Array.from(document.querySelectorAll('#gkb button.ch')).find(function (b) { return b.offsetParent !== null && !b.classList.contains('kb-fade') && ((b.dataset.k || '').toLowerCase() === l || (l === '׳' && b.dataset.k === "'")); }); }
function press(b) { var r = b.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + 5, clientY: r.top + 5 }; b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); }
function clear() { document.querySelectorAll('.course-pick, .kr-ov, .kw-level, .kw-intro-full').forEach(function (x) { x.remove(); }); document.body.classList.remove('kr-ov-on'); }
function plain(m) { return String(m).replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim(); }
function one() {
  if (cases % 20 === 0) out();
  var c = list.shift(); if (!c) { log.push('DONE'); return out(); }
  clear(); var id = c[0], D = KW_APP.data(), S = D.lad;
  KW_APP.L.meet(S, [{ id: id }], 'test'); S.items[id + '|' + dir].step = half ? 2 : 4; S.tier = 'normal';
  D.abPref = {}; if (c[1]) D.abPref[id + '|d2e'] = c[1];
  try { kwCardGo({ type: 'word', id: id, key: id + '|' + dir, dir: dir, form: half ? 'halfStart' : 'typed', step: half ? 2 : 4 }); } catch (e) { log.push('ERR ' + id + ' ' + e.message); return setTimeout(one, 50); }
  setTimeout(function () {
    var t = kwAbTarget(); if (!t) return setTimeout(one, 10);
    if (!half) $('gkHint').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    setTimeout(function () {
      cases++; var was = [], why = '', cur = kwCurObj(), t2 = kwAbTarget();
      if (t2 !== t) why = 'lines "' + t + '" became "' + t2 + '"';
      var g = cur.gPre || ''; if (g && t.toLowerCase().indexOf(g.toLowerCase()) !== 0) why = why || 'hint "' + g + '" for "' + t + '"';
      var a = Array.from(t);
      for (var i = 0; i < a.length && !why; i++) {
        if (!/[\p{L}'׳]/u.test(a[i])) continue;
        if (!lit(a[i])) { if (Array.from(document.querySelectorAll('#gkb button.ch')).some(function (b) { return (b.dataset.k || '').toLowerCase() === a[i].toLowerCase(); })) why = 'key ' + a[i] + ' (letter ' + (i + 1) + ') not lit'; continue; }
        if (i === a.length - 1) break;   // (the last letter would send the card on: lit is enough)
        var v = $('answer').value; press(lit(a[i]));
        if ($('answer').value === v) { if (dir === 'e2d' && i < 4) continue; why = 'letter ' + a[i] + ' (' + (i + 1) + ') refused'; }
        if (Array.from(kwAbTarget() || '').length !== a.length) why = why || 'lines changed to "' + kwAbTarget() + '" at letter ' + (i + 1);
      }
      if (why) { bad++; if (bad < 30) log.push('BAD ' + id + ' "' + t + '": ' + why + ' · box "' + $('answer').value + '"'); }
      setTimeout(one, 20);
    }, 350);
  }, 120);
}
(function tick() {
  n++; var sk = document.querySelector('.kw-intro-full .kw-skip'), lv = document.querySelectorAll('.kw-level button.kw-lv');
  if (sk) sk.click(); else if (lv.length) lv[1].click();
  if (n > 25 && window.kwCardGo) {
    kwFreePlay(); clear();
    KW_APP.course().words.forEach(function (w, k) { if (k % of !== part) return; if (dir === 'e2d') return list.push([w.id, '']); if (w.en.length < 2) return; w.en.forEach(function (m) { list.push([w.id, plain(m)]); }); });
    log.push('to check: ' + list.length); return setTimeout(one, 4000);
  }
  setTimeout(tick, 300);
})();
