// The game put away and come back to (an iPhone: the app switched away, the page frozen, then opened again). seed: seed_resume.js
// (copy it to $W/seed.js). ?sc= the scenario:
//   dest    the destination screen of a ride, sent away 0.5 s in (its sounds and counts mid-way)
//   card    a card of a ride, sent away for 2 hours (the welcome back is due on return)
//   answer  a right answer on a ride's card (the card about to go on by itself), sent away
//   friend  a new friend made on a ride (its pop and sounds), sent away at once
//   reload-card / reload-dest / reload-fp / reload-game: the page reloads (a phone that dropped it, a new version) on a
//           ride's card, its destination, a friend's card at the destination, a game ride's game
//   version: a newer version found on a ride's card (index.html): the page reopens at the next card, on the ride
//   reload-open: the app opened again two hours later (the picker was left): the welcome back, at once
// &ord=vis: on return the page is told it is visible before the frozen timers run (default: the timers first).
// &away=ms: how long the page is away (default 8000). Logs: the screen and card before and after, and every sound started
// after the return (a burst: many in the first moment).
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var Q = function (k, d) { var m = location.search.match(new RegExp('[?&]' + k + '=([^&]*)')); return m ? decodeURIComponent(m[1]) : d; };
var SC = Q('sc', 'dest'), ORD = Q('ord', 'timers'), AWAY = +Q('away', 8000), PH = +(sessionStorage.getItem('drv.phase') || 0);
var log = JSON.parse(sessionStorage.getItem('drv.log') || '[]'), n = 0, ph = 0, done = false;
var NT = window.__NT || setTimeout;
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.filename + ':' + e.lineno); });
function out() { P.textContent = log.join('\n'); sessionStorage.setItem('drv.log', JSON.stringify(log)); }
function finish(why) { if (done) return; done = true; log.push('END ' + why); if (window.ERRS && ERRS.length) log.push('ERRS ' + ERRS.join(' | ')); out(); }
function go() { var g = document.getElementById('gkGo'); if (g) g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }
function type(v) { var a = document.getElementById('answer'); a.value = v; a.dispatchEvent(new Event('input', { bubbles: true })); }
function scr() { return window.kwRideScreen ? window.kwRideScreen() : ''; }
function where() {
  var c = window.kwCur ? kwCur() : {}, st = window.KW_RIDES ? KW_RIDES.state() : {}, r = st.ride;
  return 'screen=' + (scr() || '-') + ' card=' + c.mode + (c.id ? ':' + c.id + '/' + c.dir : '') + (c.card ? ' (' + c.card + ')' : '') +
    ' ride=' + (r ? r.kind + '/' + r.phase : '-') + (document.querySelector('.fp') ? ' FRIENDCARD' : '') + (document.querySelector('.kwg') ? ' GAME' : '') +
    (document.querySelector('.kr-pop') ? ' POP' : '') + (document.querySelector('.kr-arrive') ? ' ARRIVING' : '');
}
function answer() {   // one step of a card: answered right
  var c = kwCur();
  if (c.mode === 'note') { var b = document.querySelector('#groupCard .gc-go'); if (b) b.click(); return; }
  if (c.mode === 'question' && c.id) { type(c.dir === 'e2d' ? c.de : String(c.en).replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0]); go(); return; }
  if (c.mode === 'intro' && c.stage === 'guess') { type(String(c.en).replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0]); go(); return; }
  if (c.mode === 'intro' || c.mode === 'copy') { type(c.de || ''); go(); return; }
  go();
}
// ---- away and back: hidden (the page is told), then frozen; back: unfrozen (the timers that came due run at once), visible
function away(ms, before, then) {
  log.push('AWAY ' + ms + 'ms at ' + Math.round(performance.now() - window.__T0) + 'ms · ' + where());
  if (before) before();
  window.__H(true); document.dispatchEvent(new Event('visibilitychange')); window.FROZEN = true;
  var mark = window.SND.length;
  NT(function () {
    var t = performance.now(), k;
    if (ORD === 'vis') { window.__H(false); document.dispatchEvent(new Event('visibilitychange')); window.FROZEN = false; k = window.__flush(); }
    else { window.FROZEN = false; k = window.__flush(); window.__H(false); document.dispatchEvent(new Event('visibilitychange')); }
    log.push('BACK at ' + Math.round(performance.now() - window.__T0) + 'ms (' + k + ' timers/frames were waiting) · ' + where());
    var back = Math.round(t - (performance.timeOrigin ? 0 : 0));
    NT(function () { log.push('  +0.5s ' + where()); }, 500);
    NT(function () {
      log.push('  +3s ' + where());
      var l = window.SND.slice(mark), t0 = Math.round(t - window.__T0), first = l.filter(function (s) { return !s.hid && s.t - t0 < 100; }).length;
      log.push('  sounds while away: ' + l.filter(function (s) { return s.hid; }).length + ' · after return: ' + l.filter(function (s) { return !s.hid; }).length + ' (in the first 100 ms after the return: ' + first + ')');
      l.forEach(function (s) { log.push('    ' + s.t + 'ms ' + s.k + (s.hid ? ' (hidden)' : '') + (s.tag ? ' (' + s.tag + ')' : '')); });
      if (then) then(); else finish(SC);
    }, 3000);
    void back;
  }, ms);
}
function reload(what) {
  if (window.KW_SAVE_NOW) KW_SAVE_NOW();
  window.__H(true); document.dispatchEvent(new Event('visibilitychange')); window.dispatchEvent(new Event('pagehide'));
  log.push('RELOAD on ' + what + ' · ' + where());
  sessionStorage.setItem('drv.phase', '1'); out();
  location.reload();
}
function after() {   // the page reloaded: what it shows
  var mark = 0;
  log.push('RELOADED · ' + where());
  NT(function () { log.push('  +1s ' + where()); }, 1000);
  NT(function () {
    log.push('  +4s ' + where());
    var l = window.SND.slice(mark);
    log.push('  sounds after the reload: ' + l.length);
    l.forEach(function (s) { log.push('    ' + s.t + 'ms ' + s.k); });
    sessionStorage.removeItem('drv.phase'); finish(SC);
  }, 4000);
}
var cards = 0, step = 0, kind = SC === 'reload-game' ? 'swipe' : 'stranger';
function tick() {
  n++; out();
  if (done) return;
  if (n > 400) return finish('timeout ' + where());
  if (ph === 0) { var sk = document.querySelector('.kw-intro-full .kw-skip'); if (sk) { sk.click(); ph = 1; } return NT(tick, 400); }
  if (ph === 1) { var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) { lv[1].click(); ph = 2; } else { var s2 = document.querySelector('.kw-intro-full .kw-skip'); if (s2) s2.click(); } return NT(tick, 400); }
  var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); return NT(tick, 400); }
  if (ph === 2) { if (document.querySelector('.kw-level, .kw-intro-full')) { answer(); return NT(tick, 400); } kwFreePlay(); kwNext(); ph = 3; return NT(tick, 800); }
  var s = scr();
  if (ph === 3) {
    if (s === 'welcome') { var wg = document.querySelector('.kr-scr:not(.kr-out) #kr-go'); if (wg && !wg.classList.contains('kr-press')) wg.click(); return NT(tick, 400); }
    if (s !== 'pick') { answer(); return NT(tick, 300); }
    if (SC === 'reload-open') { localStorage.setItem('keyword.active.de', String(Date.now() - 2 * 3600000)); return reload('the picker, the app opened again two hours later'); }
    if (kind === 'swipe') { KW_RIDES.state().first = 0; }
    kwRideGo(kind); ph = 4; log.push('ride ' + kind); return NT(tick, 1000);
  }
  if (ph === 4) {   // on the ride
    if (s === 'showcase') { var nb = document.querySelector('#kr-startR') || document.querySelector('.kr-nextb'); if (nb) nb.click(); return NT(tick, 400); }
    if (s) return NT(tick, 400);
    if (SC === 'reload-game') { if (document.querySelector('.kwg') || kwCur().mode === 'bonus') return NT(function () { reload('the swipe game'); }, 1500); return NT(tick, 400); }
    var c = kwCur();
    if (document.querySelector('.fp, .kr-pop')) return NT(tick, 300);
    if (c.mode !== 'question' && c.mode !== 'intro' && c.mode !== 'copy') { answer(); return NT(tick, 300); }
    cards++;
    if (cards < 4) { answer(); return NT(tick, 350); }
    ph = 5;
    if (SC === 'card') return away(AWAY, function () { localStorage.setItem('keyword.active.de', String(Date.now() - 2 * 3600000)); }, function () {
      log.push('  then a right answer:'); answer(); NT(function () { log.push('  +1.5s ' + where()); answer(); NT(function () { log.push('  +3s ' + where());
        log.push('  ride end: ' + kwRideEnd()); var w = function () { if (scr() !== 'dest') { if (++step > 40) return finish('no destination · ' + where()); return NT(w, 200); } log.push('  the ride ended: ' + where() + ' · New ride pressed'); document.querySelector('#kr-more').click(); NT(function () { log.push('  then: ' + where() + ' ' + ((document.querySelector('.kr-wb-lbl') || {}).textContent || '')); finish(SC); }, 2500); }; NT(w, 300); }, 1500); }, 1500); });
    if (SC === 'answer') { if (c.mode !== 'question') { ph = 4; answer(); return NT(tick, 300); } type(c.dir === 'e2d' ? c.de : String(c.en).replace(/\s*\([^)]*\)/g, '').split(/[,;]/)[0]); go(); return NT(function () { away(AWAY); }, 150); }
    if (SC === 'reload-card') return reload('a card');
    if (SC === 'version') {   // a newer version found on the return (index.html): it waits for the next card
      var held = window.KW_NEW_VERSION && KW_NEW_VERSION(location.pathname + location.search + '&v2=1');
      log.push('new version found on ' + where() + ' · held for the next card: ' + held);
      sessionStorage.setItem('drv.phase', '1');
      return NT(function () { log.push('  +2s (not answered yet) ' + where()); answer(); NT(function () { log.push('  answered: ' + where()); answer(); }, 1500); }, 2000);
    }
    if (SC === 'friend' || SC === 'reload-fp') {   // a friend made: its pop on the ride (friend: away at once)
      var S = KW_APP.data().lad, ids = Object.keys(S.words).filter(function (id) { var it = S.items[id + '|d2e']; return it && it.step < 5 && S.words[id].from !== 'known'; });
      if (window.KW_CIRCLE_TICK && ids.length) { S.items[ids[0] + '|d2e'].step = 5; if (S.items[ids[0] + '|e2d']) S.items[ids[0] + '|e2d'].step = 5; KW_APP.save(); KW_CIRCLE_TICK(); log.push('friend ' + ids[0]); }
      if (SC === 'friend') return NT(function () { away(AWAY); }, 700);
      return NT(function () { kwRideEnd(); ph = 6; tick(); }, 1500);
    }
    kwRideEnd(); ph = 6; return NT(tick, 100);
  }
  if (ph === 6) {   // arrived: the destination (after a friend's card)
    if (SC === 'reload-fp' && document.querySelector('.fp')) return NT(function () { reload('a friend card at the destination'); }, 300);
    if (s !== 'dest') return NT(tick, 100);
    if (SC === 'reload-dest') return NT(function () { reload('the destination'); }, 600);
    return NT(function () { away(AWAY); }, 500);
  }
}
function live(l) { var p = l.push; l.push = function () { var r = p.apply(l, arguments); out(); return r; }; return l; }   // (every line written out at once)
if (PH === 1) { live(log); NT(after, 1500); } else { log = live([]); NT(tick, 1500); }
