// KeyWord: the one sound engine (Web Audio) every part of the game shares: the game's chimes, the rides, the intro, the
// phone call, the shop. One context, so a single tap wakes the sound for all of them.
// (the owner) A sound is played now or not at all. A context a phone has stopped (before the first tap, after the page
// was away, 'interrupted' on an iPhone while a recorded word plays) keeps its clock still, and what was put on it then
// all came out together when it woke, seconds or a minute later. live() gives the context only while it runs (and its
// clock moves); otherwise it wakes it for the next sound and gives nothing.
(function (root) {
  'use strict';
  let ac = null, primed = false, seen = null;
  function ctx() {
    if (ac) return ac;
    const C = root.AudioContext || root.webkitAudioContext;
    if (!C) return null;
    try { ac = new C(); } catch (e) { ac = null; }
    return ac;
  }
  function wake() {
    const a = ctx();
    if (!a || a.state === 'running' || a.state === 'closed') return;
    try { const p = a.resume(); if (p && p.catch) p.catch(function () { /* not now: the next tap */ }); } catch (e) { /* not now */ }
  }
  // a finger lifted, a click, a key: what a phone takes as leave to sound. A silent sample once makes an iPhone's start for good.
  function unlock() {
    wake();
    if (primed || !ac) return;
    try { const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0); primed = true; } catch (e) { /* the next tap */ }
  }
  function live() {
    const a = ctx();
    if (!a) return null;
    if (a.state !== 'running' || (typeof document !== 'undefined' && document.hidden)) { seen = null; wake(); return null; }
    // 'running' with a clock that does not move (an iPhone, just after a word was played): not yet
    const w = Date.now(), t = a.currentTime;
    if (seen && w - seen.w > 400 && t - seen.t < 0.02) { seen = { w: w, t: t }; wake(); return null; }
    seen = { w: w, t: t };
    return a;
  }
  if (typeof root.addEventListener === 'function') {
    ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { root.addEventListener(ev, unlock, { capture: true, passive: true }); });
    ['pageshow', 'focus'].forEach(function (ev) { root.addEventListener(ev, wake); });
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
      ['ended', 'pause'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(wake, 60); }, true); });   // a recorded word over: back to sound
    }
  }
  root.KW_SND = { ctx: ctx, live: live, wake: wake };
})(typeof self !== 'undefined' ? self : this);
