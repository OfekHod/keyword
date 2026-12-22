// KeyWord: the game open in two tabs. Each page keeps its own copy of the game, so an older tab come back to would write its
// old copy over the newer one. Opening the game, and every save, leaves a new mark (keyword.tab.<course>); a page whose mark is no longer the one
// there is stale: it writes nothing more, and opens again (with the newer save) when it is come back to or touched.
// The mark's logic runs in Node too (test.js).
(function (root) {
  // read(): the mark there now (throws: no storage); write(v). ok(): this page's copy is still the newest; mark(): just saved
  function make(read, write) {
    const now = function () { try { return read() || ''; } catch (e) { return null; } };
    let mine = now(), stale = false;
    return {
      ok: function () { const c = now(); if (c !== null && c !== mine) stale = true; return !stale; },
      mark: function () {
        try { write(Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); } catch (e) { /* storage full or off */ }
        mine = now();
      }
    };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { make: make }; return; }
  const id = (root.KW_COURSE && root.KW_COURSE.id) || 'de', K = 'keyword.tab.' + id;
  const T = root.KW_TAB = make(function () { return localStorage.getItem(K); }, function (v) { localStorage.setItem(K, v); });
  if (!document.hidden) T.mark();   // the page just opened takes over at once (before app.js reads the save): a tab left behind may still move on by itself
  let going = false;
  function check() {
    if (going || document.hidden || T.ok()) return;
    going = true;
    try { Object.keys(sessionStorage).forEach(function (k) { if (/^keyword\.card\./.test(k)) sessionStorage.removeItem(k); }); } catch (e) { /* storage off */ }   // (the card kept belongs to the old copy)
    location.reload();
  }
  document.addEventListener('visibilitychange', function () { check(); if (!document.hidden && !going) T.mark(); });   // (a page opened in the background takes over once shown)
  // only the player's own doing: the window's focus (not the answer box's, which the game gives itself), a real tap or key
  root.addEventListener('pageshow', check);
  root.addEventListener('focus', function (e) { if (e.target === root) check(); });
  ['pointerdown', 'keydown'].forEach(function (k) { root.addEventListener(k, function (e) { if (e.isTrusted) check(); }, true); });
})(typeof self !== 'undefined' ? self : this);
