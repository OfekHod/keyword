// A stub mini-game, only for testing the arcade's host (app.js KW_GAME_HOST): the test copies it in as games/<key>.js.
// It asks for words, shows them with their pictures, says one, plays every sound, credits the words and ends with 2 stars.
(function () {
  'use strict';
  const key = (document.currentScript && (document.currentScript.src.match(/games\/(\w+)\.js/) || [])[1]) || 'memory';
  (window.KW_GAMES = window.KW_GAMES || {})[key] = {
    name: 'Stub ' + key, icon: '🧪',
    start: function (host) {
      const log = window.STUB_LOG = [];
      const words = host.words(6, { pic: true }), any = host.words(4);
      log.push('words ' + words.length + ' ' + words.map(function (w) { return w.text + '=' + w.en + (w.pic ? '[' + w.pic + ']' : '') + (w.cls ? '{' + w.cls + '}' : ''); }).join(', '));
      log.push('any ' + any.length + ' ' + any.map(function (w) { return w.text + (w.pic ? '+pic' : ''); }).join(', '));
      const grid = document.createElement('div');
      grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:70px 14px 14px;';
      words.forEach(function (w) {
        const c = document.createElement('div');
        c.style.cssText = 'background:#2c1061;border:2px solid #34e7ff;border-radius:14px;padding:6px;text-align:center;color:#fff;font-size:15px';
        if (w.pic) { const i = document.createElement('img'); i.src = w.pic; i.style.cssText = 'width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px'; c.appendChild(i); }
        c.appendChild(document.createTextNode(w.text));
        grid.appendChild(c);
      });
      host.root.appendChild(grid);
      ['right', 'wrong', 'tick', 'pop', 'win'].forEach(function (n) { host.sfx(n); });
      words.forEach(function (w) { host.credit(w.id, true); });
      host.say(words[0] && words[0].id).then(function (ok) {
        log.push('said ' + ok);
        setTimeout(function () { if (!host.closed) host.end({ score: 120, stars: +(window.STUB_STARS || 2) }); }, 400);
      });
    }
  };
})();
