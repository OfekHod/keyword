// KeyWord: the one sound engine (Web Audio) every part of the game shares: the game's chimes, the rides, the intro, the
// phone call, the shop. One context, so a single tap wakes the sound for all of them.
// (the owner) A sound is played now or not at all, never kept for later. What made sounds lag and then come out all
// together (after the page was put away and back, or a while into play on an iPhone):
//  - a context a phone has stopped (before the first tap, after the page was away, 'interrupted' while a recorded word
//    plays) keeps its clock still, and what was put on it then waits for the clock;
//  - a clock that says 'running' but does not move: the first sound after it was let through before;
//  - the page's timers, held while it was away, all firing at once the moment it comes back.
// So: live() gives the context only while it runs and its clock moves (a heartbeat watches the clock); every made sound
// goes out through out(), a bus cut and made anew whenever the page goes away or the clock stalls (what was queued on
// the old one is never heard); for a moment after the page comes back (or a frozen page thaws) hush() drops the held
// timers' sounds; and a clock still stuck after a tap gets a fresh context.
(function (root) {
  'use strict';
  let ac = null, primed = false, bus = null, gen = 0, seen = null;
  let backAt = 0, beat = Date.now(), clk = null, stuckSince = 0, kicked = 0, tapAt = 0;
  const HUSH_MS = 700;
  const hidden = function () { return typeof document !== 'undefined' && document.hidden; };
  function ctx() {
    if (ac && ac.state !== 'closed') return ac;
    const C = root.AudioContext || root.webkitAudioContext;
    if (!C) return null;
    try { ac = new C(); } catch (e) { ac = null; }
    primed = false; bus = null; gen++; clk = null; seen = null; stuckSince = 0;
    // stopped by the phone (a recording starting, a call): what was still to come would wait for it and be heard late: cut
    if (ac) { const a = ac; try { a.onstatechange = function () { if (a === ac && a.state !== 'running') flush(); }; } catch (e) { /* the heartbeat has it */ } }
    return ac;
  }
  // where every made sound goes: the bus (a context not ours: its own output)
  function out(a) {
    if (!a) return null;
    if (a !== ac) return a.destination;
    if (!bus) { try { bus = ac.createGain(); bus.gain.value = 1; bus.connect(ac.destination); } catch (e) { return ac.destination; } }
    return bus;
  }
  // cut what was queued: the old bus silent and gone; the next sound gets a new one
  function flush() {
    if (bus) {
      try { bus.gain.cancelScheduledValues(0); bus.gain.value = 0; } catch (e) { /* gone anyway */ }
      try { bus.disconnect(); } catch (e) { /* gone anyway */ }
      bus = null;
    }
    gen++; seen = null;
  }
  function wake() {
    const a = ctx();
    if (!a || a.state === 'running' || a.state === 'closed') return;
    try { const p = a.resume(); if (p && p.catch) p.catch(function () { /* not now: the next tap */ }); } catch (e) { /* not now */ }
  }
  // a finger lifted, a click, a key: what a phone takes as leave to sound. A silent sample once makes an iPhone's start for good.
  function unlock() {
    tapAt = Date.now();
    // (an iPhone's silent switch mutes made sounds, not recordings, unless the page says it plays like a player: from the first tap on)
    try { const s = root.navigator && root.navigator.audioSession; if (s && s.type !== 'playback') s.type = 'playback'; } catch (e) { /* older Safari */ }
    wake();
    if (!ac || primed) return;
    try { const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0); primed = true; } catch (e) { /* the next tap */ }
  }
  function hush() { return Date.now() - backAt < HUSH_MS; }
  function live() {
    const a = ctx();
    if (!a) return null;
    if (hidden() || hush()) return null;
    if (a.state !== 'running') { wake(); return null; }
    if (stuckSince) { wake(); return null; }   // the heartbeat saw its clock stand still
    const w = Date.now(), t = a.currentTime;
    if (seen && w - seen.w > 400 && t - seen.t < 0.02) { seen = { w: w, t: t }; stuckSince = w; flush(); wake(); return null; }
    seen = { w: w, t: t };
    return a;
  }
  // The heartbeat. A page that was frozen (its timers held) thaws: hush and cut. A running clock that stands still: cut,
  // nudge it (suspend, resume); still stuck a while after a tap: a fresh context.
  function tick() {
    const now = Date.now();
    if (now - beat > 1500) { backAt = now; flush(); clk = null; }   // (its clock measured afresh from now)
    beat = now;
    if (!ac || hidden()) { clk = null; return; }
    if (ac.state !== 'running') { clk = null; stuckSince = 0; return; }
    const t = ac.currentTime;
    if (!clk) { clk = { w: now, t: t }; return; }
    if (now - clk.w < 500) return;
    if (t - clk.t < 0.02) {
      if (!stuckSince) { stuckSince = now; flush(); }
      if (now - kicked > 1500) { kicked = now; const a = ac; try { a.suspend().then(function () { return a.resume(); }).catch(function () {}); } catch (e) { /* the next tap */ } }
      if (now - stuckSince > 4000 && tapAt > stuckSince) { const old = ac; ac = null; try { old.close(); } catch (e) { /* replaced anyway */ } ctx(); unlock(); }
    } else stuckSince = 0;
    clk = { w: now, t: t };
  }
  if (typeof root.setInterval === 'function' && typeof document !== 'undefined') root.setInterval(tick, 250);
  if (typeof root.addEventListener === 'function') {
    ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { root.addEventListener(ev, unlock, { capture: true, passive: true }); });
    root.addEventListener('pageshow', function () { backAt = Date.now(); flush(); wake(); });
    root.addEventListener('pagehide', flush);
    root.addEventListener('focus', wake);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); else { backAt = beat = Date.now(); clk = null; wake(); } });
      ['ended', 'pause'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(wake, 60); }, true); });   // a recorded word over: back to sound
    }
  }
  root.KW_SND = { ctx: ctx, live: live, wake: wake, out: out, hush: hush, flush: flush, gen: function () { return gen; } };
})(typeof self !== 'undefined' ? self : this);
