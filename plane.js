// KeyWord: the sound of the landing's plane, from the very tap that starts a new game: a flag (course.js startHere), or the end of a
// listening story (tools/listen/play.js). Both call KW_PLANE_ON() inside the tap; .ready() makes the sounds beforehand.
(function (root) {
  // The plane as recordings made here (nothing to fetch): on an iPhone only a recording is sure to be heard at the tap itself, and with the
  // silent switch on. hum: a loop, from the tap till the plane is there; down: the 4.9 s it comes down, its wheels touching at 3.6 s.
  function planeSounds() {
    const F = 11025, make = function (sec, over, at, vol) {   // a rush of air through a filter that opens (at: its pitch, by second)
      const n = Math.round(sec * F), m = Math.round(over * F), y = new Float32Array(n + m), V = new DataView(new ArrayBuffer(44 + n * 2));
      let lo = 0, bd = 0, lo2 = 0, bd2 = 0, top = .0001;
      for (let i = 0; i < n + m; i++) {
        const t = i / F, x = Math.random() * 2 - 1, f = 2 * Math.sin(Math.PI * at(t) / F), touch = over || t < 3.55 ? 0 : Math.exp(-(t - 3.55) * 3.4) * Math.min(1, (t - 3.55) * 40), f2 = 2 * Math.sin(Math.PI * Math.max(300, Math.min(1100, 1100 - (t - 3.55) * 700)) / F);
        lo += f * bd; bd += f * (x - lo - 1.5 * bd); lo2 += f2 * bd2; bd2 += f2 * (x - lo2 - 1.2 * bd2);
        y[i] = (bd + lo * .5) * vol(t) + bd2 * touch * 1.1;
      }
      for (let i = 0; i < m; i++) y[i] = y[i] * Math.sqrt(i / m) + y[n + i] * Math.sqrt(1 - i / m);   // (its end runs into its start: a loop with no seam)
      for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(y[i]));
      const s = function (o, w) { for (let i = 0; i < w.length; i++) V.setUint8(o + i, w.charCodeAt(i)); };
      s(0, 'RIFF'); V.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); V.setUint32(16, 16, true); V.setUint16(20, 1, true); V.setUint16(22, 1, true); V.setUint32(24, F, true); V.setUint32(28, F * 2, true); V.setUint16(32, 2, true); V.setUint16(34, 16, true); s(36, 'data'); V.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) V.setInt16(44 + i * 2, y[i] / top * (over ? .24 : .62) * 32767, true);
      return URL.createObjectURL(new Blob([V.buffer], { type: 'audio/wav' }));
    };
    return { hum: make(3, .6, function () { return 230; }, function () { return 1; }), down: make(4.9, 0, function (t) { return 230 + t * 55; }, function (t) { return Math.min(1, .55 + t * .14) * (t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6) * .8)); }) };
  }
  // the plane is heard from the tap on (landing.js takes it over; nobody does within 20 s, or the page is left: silence), and the tap's
  // leave to speak is kept in a player (landing.js takes it too): a moment of silence, played now
  function planeOn() {
    const w = planeOn.made || planeSounds(), a = new Audio(w.hum), P = root.KW_PLANE = { down: w.down, ok: false, stop: function () { a.loop = false; clearTimeout(id); try { a.pause(); } catch (e) { /* silent */ } document.removeEventListener('visibilitychange', off); } };
    const off = function () { if (document.hidden) P.stop(); }, id = setTimeout(P.stop, 20000);
    a.loop = true; document.addEventListener('visibilitychange', off);
    const p = a.play(); if (p && p.then) p.then(function () { P.ok = true; }, function () { /* landing.js asks again */ });
    try {
      const a = root.KW_TAP_SOUND = new Audio('data:audio/wav;base64,' + btoa('RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0' + '\x80'.repeat(800))), p = a.play();
      if (p && p.catch) p.catch(function () { /* the next tap */ });
    } catch (e) { /* the same */ }
  }
  planeOn.ready = function () { planeOn.made = planeOn.made || planeSounds(); };
  root.KW_PLANE_ON = planeOn;
})(window);
