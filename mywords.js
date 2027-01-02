// KeyWord: "Your words" (the owner), opened by a tap on the header's counts: the friends made (newest first, today's on top)
// and the words on the way to be one, each with its picture; a tap on a word says it and shows its meaning.
// KW_MINE: open(tab: 'friends' | 'way'), close(), on(). The words come from app.js KW_APP.mine().
(function (root) {
  if (typeof document === 'undefined') return;
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const el = function (tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const PAGE = 60;   // the tiles of a part drawn at once; the rest with "Show more"
  let dlg = null, was = null;
  function on() { return !!dlg && dlg.open; }
  function close() { if (dlg) dlg.close(); }

  function tile(id, k, foot) {
    const A = root.KW_APP, w = A.word(id), b = el('button', 'mw-w' + (k.friend ? ' fr' : ''));
    if (!w) return null;
    b.type = 'button';
    const f = el('span', 'mw-f');
    f.innerHTML = A.face(id);
    f.querySelectorAll('img').forEach(function (i) { i.loading = 'lazy'; i.decoding = 'async'; });
    b.appendChild(f);
    const n = el('b', '', w.text); n.dir = 'auto'; b.appendChild(n);
    if (k.steps) {   // how near: five small dots
      const d = el('span', 'mw-d'), s = A.nearFriend(id);
      for (let i = 0; i < 5; i++) d.appendChild(el('i', i < s ? 'on' : ''));
      b.appendChild(d);
    }
    b.addEventListener('click', function () {
      dlg.querySelectorAll('.mw-w.sel').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      foot.textContent = '';
      const a = el('b', '', w.text), m = el('span', '', w.en);
      a.dir = m.dir = 'auto';
      foot.appendChild(a); foot.appendChild(m); foot.appendChild(el('i', '', '🔊'));
      foot.hidden = false;
      foot.onclick = function () { A.sayIt(id); };
      A.sayIt(id);
    });
    return b;
  }
  function part(box, name, ids, k, foot) {
    if (!ids.length) return;
    const h = el('h3', '', name); h.appendChild(el('em', '', String(ids.length))); box.appendChild(h);
    const g = el('div', 'mw-g'); box.appendChild(g);
    let at = 0;
    const more = el('button', 'mw-more', T('Show more')); more.type = 'button';
    const add = function () {
      ids.slice(at, at + PAGE).forEach(function (id) { const t = tile(id, k, foot); if (t) g.appendChild(t); });
      at += PAGE;
      if (at < ids.length) box.insertBefore(more, g.nextSibling); else more.remove();
    };
    more.addEventListener('click', add);
    add();
  }
  function draw(tab) {
    const M = root.KW_APP.mine(), D = M.today;
    dlg.textContent = '';
    const head = el('div', 'mw-h'), x = el('button', 'mw-x', '✕');
    head.appendChild(el('h2', '', T('Your words')));
    x.type = 'button'; x.setAttribute('aria-label', T('Close')); x.addEventListener('click', close);
    head.appendChild(x);
    dlg.appendChild(head);
    const way = M.almost.length + M.learning.length + M.met.length, tabs = el('div', 'mw-t');
    [['friends', M.friends.length, T(M.friends.length === 1 ? 'friend' : 'friends')], ['way', way, T('on the way')]].forEach(function (t) {
      const b = el('button', t[0] === tab ? 'on ' + t[0] : t[0]);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(t[0] === tab));
      b.appendChild(el('b', '', String(t[1]))); b.appendChild(el('span', '', t[2]));
      b.addEventListener('click', function () { if (t[0] !== tab) draw(t[0]); });
      tabs.appendChild(b);
    });
    dlg.appendChild(tabs);
    const box = el('div', 'mw-s'), foot = el('div', 'mw-foot');
    foot.hidden = true;
    if (tab === 'friends') {
      if (D) {   // the daily goal, as in the header
        const g = el('div', 'mw-day'), p = el('span', 'mw-p');
        for (let i = 0; i < 6; i++) p.appendChild(el('i', i < Math.floor(D.n * 6 / D.goal) ? 'on' : '', '✓'));
        g.appendChild(p);
        g.appendChild(el('span', '', D.goal === 30 ? T(D.n >= 30 ? 'Today’s goal reached: {n} words' : 'Today: {n} of 30 words', { n: D.n }) : D.n >= D.goal ? T('Today’s goal reached: {n} new friends', { n: D.n }) : T('Today: {a} of {b} new friends', { a: D.n, b: D.goal })));
        box.appendChild(g);
      }
      const tod = {}, news = D ? M.friends.filter(function (id) { return D.friends.indexOf(id) >= 0; }) : [];
      news.forEach(function (id) { tod[id] = 1; });
      part(box, T('New today'), news, { friend: 1 }, foot);
      part(box, T(news.length ? 'Friends from before' : 'Your friends'), M.friends.filter(function (id) { return !tod[id]; }), { friend: 1 }, foot);
      if (!M.friends.length) box.appendChild(el('p', 'mw-none', T('No friends yet. A word you know well becomes a friend.')));
    } else {
      part(box, T('Almost friends'), M.almost, { steps: 1 }, foot);
      part(box, T('Getting to know'), M.learning, { steps: 1 }, foot);
      part(box, T('Just met'), M.met, {}, foot);
      if (!way) box.appendChild(el('p', 'mw-none', T('Every word you met is a friend.')));
    }
    dlg.appendChild(box);
    dlg.appendChild(foot);
  }
  function open(tab) {
    if (!root.KW_APP || !root.KW_APP.mine || on()) return;
    if (!dlg) {
      dlg = el('dialog', 'mw');
      dlg.setAttribute('aria-label', T('Your words')); dlg.tabIndex = -1;
      dlg.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === dlg) close(); });
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown'].forEach(function (t) { dlg.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
      dlg.addEventListener('close', function () { dlg.textContent = ''; if (was) was(); });
      document.body.appendChild(dlg);
    }
    was = root.KW_APP.refocus;
    draw(tab === 'way' ? 'way' : 'friends');
    dlg.showModal();
    try { dlg.focus({ preventScroll: true }); } catch (e) { /* as it is */ }   // (no ring on its first button)
  }
  root.KW_MINE = { open: open, close: close, on: on };
})(typeof self !== 'undefined' ? self : this);
