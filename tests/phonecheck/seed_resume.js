// seed.js for driver_resume.js (copy it to $W/seed.js): a German game from nothing, the rides' screens quick; and, under
// the game, a page that can be sent away the way an iPhone does it: document.hidden / visibilityState set by the driver,
// and while "frozen" no timer, interval or frame runs: they wait and all run at once when the page is back (Safari on an
// iPhone freezes a page it puts in the background). Every sound started is logged (window.SND) with its time.
if (!sessionStorage.getItem('drv.phase')) { localStorage.clear(); localStorage.setItem('keyword.course', 'de'); localStorage.setItem('keyword.reset', '9'); }
window.FASTR = 1; window.MAXT = 1500;
(function () {
  var H = false, BACK = new Map(), seq = 0;
  window.FROZEN = false;
  window.__H = function (v) { H = v; };
  Object.defineProperty(document, 'hidden', { get: function () { return H; }, configurable: true });
  Object.defineProperty(document, 'visibilityState', { get: function () { return H ? 'hidden' : 'visible'; }, configurable: true });
  var NT = window.setTimeout, NC = window.clearTimeout, NI = window.setInterval, NCI = window.clearInterval, NR = window.requestAnimationFrame;
  // the driver's own clock: a blank frame's timers (the page's may be the game's, which wait while the page is away)
  var fr = document.createElement('iframe'); fr.style.display = 'none'; document.documentElement.appendChild(fr);
  var FT = fr.contentWindow.setTimeout.bind(fr.contentWindow);
  window.__NT = function (f, d) { return FT(f, d); };
  // our ids map to the browser's; a timer cleared while waiting in the backlog never runs (as in a real browser)
  var ids = new Map();
  window.setTimeout = function (fn, d) {
    var a = [].slice.call(arguments, 2), id = ++seq;
    if (typeof fn !== 'function') return NT.apply(window, arguments);
    ids.set(id, NT.call(window, function () { ids.delete(id); if (window.FROZEN) BACK.set(id, function () { fn.apply(window, a); }); else fn.apply(window, a); }, d));
    return id;
  };
  window.clearTimeout = function (id) { if (ids.has(id)) { NC.call(window, ids.get(id)); ids.delete(id); } BACK.delete(id); };
  window.setInterval = function (fn, d) {
    var a = [].slice.call(arguments, 2), id = ++seq;
    if (typeof fn !== 'function') return NI.apply(window, arguments);
    ids.set(id, NI.call(window, function () { if (window.FROZEN) { if (!BACK.has(id)) BACK.set(id, function () { fn.apply(window, a); }); } else fn.apply(window, a); }, d));
    return id;
  };
  window.clearInterval = function (id) { if (ids.has(id)) { NCI.call(window, ids.get(id)); ids.delete(id); } BACK.delete(id); };
  window.requestAnimationFrame = function (fn) { return NR.call(window, function (t) { if (window.FROZEN) { var k = 'raf' + (++seq); BACK.set(k, function () { fn(performance.now()); }); } else fn(t); }); };
  window.__flush = function () { var l = Array.from(BACK.values()); BACK.clear(); window.SNDTAG = 'burst'; l.forEach(function (f) { try { f(); } catch (e) { (window.ERRS = window.ERRS || []).push('flush ' + e.message); } }); window.SNDTAG = ''; return l.length; };
  // ---- every sound started, with the time since the page opened (and whether the page was hidden or in the burst)
  var T0 = window.__T0 = performance.now();
  window.SND = [];
  window.__snd = function (k) { window.SND.push({ t: Math.round(performance.now() - T0), k: k + (/[?&]stk=1/.test(location.search) ? ' @ ' + String(new Error().stack).split('\n').slice(3, 7).map(function (l) { return l.trim().replace(/^at /, '').replace(/\(?file:.*\/([^/]+:\d+):\d+\)?/, '$1'); }).join(' < ') : ''), hid: H, tag: window.SNDTAG || '' }); };
  try {
    var st = AudioScheduledSourceNode.prototype.start;
    AudioScheduledSourceNode.prototype.start = function (when) {
      var c = this.context, ahead = when ? Math.max(0, when - c.currentTime) : 0;
      window.__snd((this.frequency ? 'tone ' + Math.round(this.frequency.value) : 'noise') + (ahead > 0.02 ? ' +' + ahead.toFixed(2) + 's' : '') + (c.state !== 'running' ? ' [ctx ' + c.state + ']' : ''));
      return st.apply(this, arguments);
    };
  } catch (e) { /* no Web Audio */ }
  var pl = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { if (!this.muted) window.__snd('clip ' + String(this.currentSrc || this.src).split('/').pop()); return pl.apply(this, arguments); };
  if (window.speechSynthesis) { var sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = function (u) { window.__snd('say ' + u.text); return sp(u); }; }
})();
