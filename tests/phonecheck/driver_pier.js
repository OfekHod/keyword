// Market Pier: its card between beats and a break round of 6 customers. A fresh A1 player, past the warm-up, meets 40 words
// of the course; then ?card=1: the pier's card (kwPierCard) logged and checked (kwFit, with layout.js), Go opens the game;
// else the game opened as the break opens it (KW_GAME_OPEN('shop', { bonus, customers: 6 })) and played: customers served
// right, one wrong give in between (the face, the goods back on the counter, the order again), to its end and back to the cards.
// Headless Edge does not run animations or frames in its virtual time: the game's frames run on timers (window.shopFrame),
// and shot=card|mid|right|wrong holds every animation at a point of its own and stops all timers there, for a screenshot.
// usage: cp driver_pier.js $W/driver.js (or cat layout.js driver_pier.js); seed.js with the course; WIN=390,844 COARSE=1
//   QS="?phone=1&shot=wrong" run.sh 60000 shot.png; a phone's real width: serve $W, URL=http://localhost:PORT/phone.html
//   QS="?w=390&h=844&q=phone%3D1%26shot%3Dwrong" WIN=390,844 run.sh 60000 shot.png
window.shopTest = true; window.KW_QUIET = true; window.KW_STARTER_GAP = 999;
window.shopFrame = function (fn) { return setTimeout(function () { fn(performance.now()); }, 16); };
var P = document.createElement('pre'); P.id = 'OUT'; P.style.display = 'none'; document.body.appendChild(P);
var log = [], phase = 0, n = 0, SHOT = (location.search.match(/shot=(\w+)/) || [])[1] || '', CARD = /card=1/.test(location.search);
window.addEventListener('error', function (e) { log.push('ERR ' + e.message + ' @' + e.lineno); });
function out() { P.textContent = log.join('\n'); }
function txt(s) { var e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }
function fit(tag) { if (!window.kwFit) return; var f = kwFit(tag); log.push(f || 'fits ' + tag); }
// every animation held at a point (transitions and those from before the moment shown at their end, the endless ones
// 1.7 s in, the rest at frac of their way), every timer stopped
var before = null;
function mark() { before = new Set(document.getAnimations()); }
function hold(frac) {
  document.getAnimations().forEach(function (a) {
    try {
      var t = a.effect.getComputedTiming();
      if ((window.CSSTransition && a instanceof CSSTransition) || (before && before.has(a) && t.iterations !== Infinity)) a.finish();
      else if (t.iterations === Infinity) a.currentTime = 1700;
      else a.currentTime = (a.effect.getTiming().delay || 0) + t.duration * frac;
      a.pause();
    } catch (e) { /* fine */ }
  });
  var last = setTimeout(function () {}, 0); for (var k = 0; k <= last; k++) { clearTimeout(k); clearInterval(k); }   // the game's timers waiting too
  window.setTimeout = function () { return 0; };
  log.push('DONE (held for the screenshot)'); out();
}
function face() { var s = shopGame.state(); return s.face + (s.busy ? ' busy' : '') + (s.ready ? ' ready' : ''); }
function tick() {
  n++; out(); if (n > 600) { log.push('stop'); return out(); }
  if (phase === 0) {   // the intro, the level (A1), the name
    var sk = document.querySelector('.kw-intro-full .kw-skip, .kw-intro .kw-skip'); if (sk) sk.click();
    var lv = document.querySelectorAll('.kw-level button.kw-lv'); if (lv.length) lv[1].click();
    var nm = document.querySelector('.kw-level input.kw-name'); if (nm) { nm.value = 'Lina'; document.querySelector('.kw-level .re-row button').click(); }
    if (n > 8 && window.kwFreePlay) { kwFreePlay(); var ws = kwCourseNow().words.slice(0, 40).map(function (w) { return { id: w.id }; }); KW_LADDER.meet(kwLad(), ws, 'test'); phase = 1; }
    return setTimeout(tick, 400);
  }
  if (phase === 1) {
    if (CARD) {
      var ok = kwPierCard();
      log.push('CARD ' + ok + ': label "' + txt('#label') + '" / "' + txt('#prompt') + '" / "' + txt('#sub') + '"');
      log.push('  stall bubble "' + txt('.pi-bub') + '", steps: ' + Array.from(document.querySelectorAll('.pi-step')).map(function (s) { return '"' + s.innerText.replace(/\s+/g, ' ') + '"'; }).join(' '));
      log.push('  buttons "' + txt('.pi-go') + '" / "' + txt('.pi-not') + '" · mode ' + kwCur().mode + ' card ' + kwCur().card);
      phase = 2; return setTimeout(tick, 5000);
    }
    KW_GAME_OPEN('shop', { bonus: true, customers: 6 }); phase = 3; return setTimeout(tick, 300);
  }
  if (phase === 2) {   // the card after its steps came: checked, then Go
    log.push('  after 5 s: ' + document.querySelectorAll('.pi-step.on').length + ' steps shown'); fit('pier card');
    if (SHOT === 'card') { mark(); return hold(.99); }
    document.querySelector('.pi-go').click(); phase = 3;
    log.push('GO: game open ' + !!document.querySelector('.kwg .mp')); return setTimeout(tick, 300);
  }
  var s = window.shopGame && shopGame.state();
  if (phase === 3) {
    if (!s) return setTimeout(tick, 200);
    log.push('GAME: limit ' + s.limit + ', stall "' + s.topic + '", stock ' + s.stock.length + ' · hud "' + txt('.mp-hud') + '"'); phase = 4; return setTimeout(tick, 200);
  }
  if (document.querySelector('.kwg-end')) {
    log.push('END: "' + txt('.kwg-panel') + '"');
    document.querySelector('.kwg-again').click();
    return setTimeout(function () { log.push('BACK: game closed ' + !document.querySelector('.kwg') + ', mode ' + kwCur().mode); log.push('DONE'); out(); }, 800);
  }
  if (phase === 4 && s.ready && !s.busy) {
    if (SHOT === 'mid') { mark(); var i = +Object.keys(s.want)[0]; shopGame.add(i); setTimeout(function () { if (s.want[i] > 1) shopGame.add(i); setTimeout(function () { log.push('MID: tray ' + JSON.stringify(shopGame.state().tray) + ' want ' + JSON.stringify(s.want)); hold(.99); }, 400); }, 200); return; }
    if (s.served === 1 && !window.missed) {   // the second customer: a wrong give first (one short, or two of a one)
      window.missed = 1;
      var j = +Object.keys(s.want)[0], m = s.want[j] > 1 ? s.want[j] - 1 : 2;
      for (var k = 0; k < m; k++) shopGame.add(j);
      return setTimeout(function () {   // the counter filled (its own animations over): Give
        mark(); shopGame.give();
        log.push('WRONG give: tray ' + JSON.stringify(shopGame.state().tray) + ' for ' + JSON.stringify(s.want) + ' → face at once: ' + face());
        if (SHOT === 'wrong') return setTimeout(function () { log.push('  at 0.6 s: ' + face()); hold(.3); }, 600);
        setTimeout(function () { log.push('  at 0.6 s: ' + face() + ' · goods away ' + document.querySelectorAll('.mp-chip.mp-away').length + ' · flying ' + document.querySelectorAll('.mp-fly').length); }, 600);
        setTimeout(function () { var t = shopGame.state(); log.push('  at 1.7 s: ' + face() + ' · back on the counter ' + JSON.stringify(t.tray) + ' (tinted ' + document.querySelectorAll('.mp-chip.mp-bad').length + ') · served ' + t.served + ' combo ' + t.combo); }, 1700);
        setTimeout(tick, 1800);
      }, 400);
    }
    var b = s.served;
    shopGame.clear();   // (a wrong give's goods are back on the counter)
    Object.keys(s.want).forEach(function (i) { for (var k = 0; k < s.want[i]; k++) shopGame.add(+i); });
    return setTimeout(function () {
      mark(); shopGame.give();
      log.push('SERVE #' + (b + 1) + ' ' + JSON.stringify(s.want) + ': flying ' + document.querySelectorAll('.mp-fly').length + ', served ' + shopGame.state().served);
      if (SHOT === 'right') return setTimeout(function () { log.push('  at 0.85 s: ' + face() + ', bag ' + !!document.querySelector('.mp-bag.on')); hold(.4); }, 850);
      setTimeout(function () { log.push('  at 0.5 s: front ' + face() + ', bag ' + !!document.querySelector('.mp-bag.on') + ', happy ' + document.querySelectorAll('.mp-cust.mp-happy').length); }, 560);
      setTimeout(function () { var t = shopGame.state(); log.push('  at 2 s: served ' + t.served + ' done ' + t.done + ' coins ' + t.coins + ' · hud "' + txt('.mp-hud') + '"'); }, 2000);
      setTimeout(tick, 2100);
    }, 400);
  }
  return setTimeout(tick, 200);
}
setTimeout(tick, 1500);
