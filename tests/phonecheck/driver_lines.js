// The answer lines (the owner): their number never changes while typing, except a longer answer that counts (its lines
// added once one line is left) and a shorter one (it counts when typed whole; the lines shrink to it). Each case: the
// lines after every letter. A word's lines next time: the answer last got right. Seed: a German game past its start
// (keyword.course de); serve the work dir and open phone.html (see run.sh).
var log = [], stopped = false;
function out() { var o = document.getElementById('OUT'); if (!o) { o = document.createElement('pre'); o.id = 'OUT'; o.style.display = 'none'; document.body.appendChild(o); } o.textContent = log.join('\n'); }
function type(v) { var a = document.getElementById('answer'); a.value = v; a.setSelectionRange(v.length, v.length); a.dispatchEvent(new Event('input', { bubbles: true })); }
function cells() { return document.querySelectorAll('#abLines .ab-c:not(.given)').length; }
var CASES = [['Kino', 'movie theater'], ['Meer', 'ocean'], ['Meer', ''], ['Himmel', 'heaven'], ['Mensch', 'human'], ['zuerst', 'first'], ['zuerst', 'first of all'], ['Mann', 'man'], ['Meer', 'sea'], ['Meer', '']];
var ci = 0;
function run() {
  if (ci >= CASES.length) { log.push('done'); out(); return; }
  var c = CASES[ci++], id = c[0], ans = c[1];
  window.kwCardGo({ type: 'word', id: id, dir: 'd2e', form: 'typed' });
  setTimeout(function () {
    var row = [id + ' "' + ans + '" start=' + cells() + ' t=' + kwSides().target];
    if (!ans) { log.push(row[0]); out(); setTimeout(run, 300); return; }
    var i = 0;
    (function step() {
      i++; type(ans.slice(0, i));
      setTimeout(function () {
        row.push(ans.slice(0, i).replace(/ /g, '_') + ':' + cells() + (kwCur().mode !== 'question' ? '[' + kwCur().mode + ']' : ''));
        if (i < ans.length && kwCur().mode === 'question') step();
        else setTimeout(function () { row.push('after2s:' + kwCur().mode + ' cells=' + cells()); log.push(row.join(' ')); out(); setTimeout(run, 400); }, 2000);
      }, 150);
    })();
  }, 900);
}
var w0 = setInterval(function () { if (window.kwCardGo && window.kwCur && window.KW_APP) { clearInterval(w0); setTimeout(run, 2500); } }, 200);
