// Lazy Lagoon: one word at a time, flick it up or down into its picture. Nearly no thinking.
(function () {
  const CARDS = 15;   // cards in one session
  const T = window.KW_T || function (s) { return s; };   // the player's language (ui-de.js)

  const CSS = `
  .lazy-wrap { position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #fff; user-select: none; -webkit-user-select: none;
    touch-action: none; -webkit-touch-callout: none;
    background: radial-gradient(120% 70% at 50% 50%, rgba(52,231,255,.13), rgba(0,0,0,0) 70%); }
  .lazy-hud { flex: none; height: 48px; display: flex; align-items: center; gap: 10px; padding: 0 60px 0 14px; }
  .lazy-count { font-weight: 800; font-size: 15px; letter-spacing: .04em; color: #cfc6ff; min-width: 42px; }
  .lazy-bar { flex: 1; height: 8px; border-radius: 6px; background: rgba(255,255,255,.12); overflow: hidden; }
  .lazy-fill { height: 100%; width: 0; border-radius: 6px; background: linear-gradient(90deg, #34e7ff, #b6ff3c); transition: width .3s ease; }
  .lazy-combo { font-weight: 900; font-size: 15px; padding: 3px 9px; border-radius: 12px; color: #ffd34d;
    border: 2px solid rgba(255,211,77,.55); opacity: 0; transform: scale(.6); transition: opacity .2s, transform .25s cubic-bezier(.3,1.8,.5,1), box-shadow .3s; }
  .lazy-combo.on { opacity: 1; transform: scale(1); }
  .lazy-combo.bump { animation: lazy-bump .3s cubic-bezier(.3,1.8,.5,1); }
  .lazy-stage { position: relative; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly; padding: 4px 0 12px; min-height: 0; }
  .lazy-pic { position: relative; width: min(29vh, 62vw, 250px); height: min(29vh, 62vw, 250px); border-radius: 26px; overflow: hidden;
    background: #fff; border: 4px solid rgba(255,255,255,.85); box-shadow: 0 0 0 3px rgba(52,231,255,.25), 0 10px 26px rgba(0,0,0,.45);
    transition: transform .22s ease, box-shadow .25s, opacity .2s; cursor: pointer; }
  .lazy-pic img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; -webkit-user-drag: none; }
  .lazy-pic.fade { opacity: 0; transform: scale(.85); }
  .lazy-pic.gulp { animation: lazy-gulp .38s cubic-bezier(.3,1.8,.5,1); box-shadow: 0 0 0 4px #b6ff3c, 0 0 34px rgba(182,255,60,.8); }
  .lazy-pic.glow { animation: lazy-glow .9s ease; box-shadow: 0 0 0 5px #ffd34d, 0 0 40px rgba(255,211,77,.9); }
  .lazy-pic.dim { opacity: .45; transform: scale(.94); }
  .lazy-mid { position: relative; width: 100%; display: flex; justify-content: center; z-index: 2; }
  .lazy-card { position: relative; max-width: 88vw; min-width: 58vw; padding: 16px 22px; border-radius: 24px; text-align: center;
    background: linear-gradient(180deg, #3a1f86, #24125a); border: 3px solid rgba(255,79,216,.75);
    box-shadow: 0 0 22px rgba(255,79,216,.45), 0 12px 28px rgba(0,0,0,.5); cursor: grab; will-change: transform; }
  .lazy-card.in { animation: lazy-in .32s cubic-bezier(.3,1.6,.5,1); }
  .lazy-card.fly { transition: transform .26s cubic-bezier(.5,0,.9,.6), opacity .26s ease; }
  .lazy-card.back { transition: transform .3s cubic-bezier(.3,1.6,.5,1); }
  .lazy-card.shake { animation: lazy-shake .42s ease; border-color: rgba(255,120,120,.8); }
  .lazy-word { font-weight: 900; font-size: 36px; line-height: 1.1; white-space: nowrap; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,.35); }
  .lazy-word.g-der { color: #7fa8ff; } .lazy-word.g-die { color: #ff7fb8; } .lazy-word.g-das { color: #3cc8b6; }
  .lazy-hint { position: absolute; left: 50%; width: 22px; margin-left: -11px; text-align: center; font-size: 16px; color: rgba(255,255,255,.45); line-height: 1; pointer-events: none; }
  .lazy-hint.up { top: -2px; } .lazy-hint.dn { bottom: -1px; }
  .lazy-spark { position: absolute; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; pointer-events: none; z-index: 5;
    animation: lazy-spark .65s ease-out forwards; }
  @keyframes lazy-in { from { transform: scale(.55); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  @keyframes lazy-gulp { 0% { transform: scale(1); } 40% { transform: scale(1.12); } 100% { transform: scale(1); } }
  @keyframes lazy-glow { 0%, 100% { transform: scale(1); } 30% { transform: scale(1.08); } }
  @keyframes lazy-bump { 0% { transform: scale(1); } 40% { transform: scale(1.35); } 100% { transform: scale(1); } }
  @keyframes lazy-shake { 0%, 100% { transform: translateX(0); } 20% { transform: translateX(-12px); } 40% { transform: translateX(10px); } 60% { transform: translateX(-7px); } 80% { transform: translateX(4px); } }
  @keyframes lazy-spark { from { transform: translate(0,0) scale(1); opacity: 1; } to { transform: translate(var(--dx), var(--dy)) scale(.2); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .lazy-card.in, .lazy-pic.gulp, .lazy-pic.glow, .lazy-combo.bump { animation-duration: .01s; }
    .lazy-card.shake { animation: none; }
    .lazy-spark { display: none; }
  }`;

  function addCss() {
    if (document.getElementById('lazy-css')) return;
    const st = document.createElement('style');
    st.id = 'lazy-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, parent) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // The 15 cards: each a word plus a wrong picture from another word; the right picture goes up or down at random.
  function makeDeck(words) {
    const deck = [];
    let bag = [];
    let last = null;
    while (deck.length < CARDS) {
      if (!bag.length) bag = shuffle(words.slice());
      let w = bag.pop();
      if (last && w.id === last.id && words.length > 1) { bag.unshift(w); w = bag.pop(); }
      const others = words.filter(function (o) { return o.id !== w.id && o.pic !== w.pic; });
      const wrong = others[Math.floor(Math.random() * others.length)];
      deck.push({ w: w, wrong: wrong, up: Math.random() < 0.5 });
      last = w;
    }
    return deck;
  }

  function start(host) {
    addCss();
    const root = host.root;
    const words = (host.words(CARDS, { pic: true }) || []).filter(function (w) { return w && w.pic; });
    const wrap = el('div', 'lazy-wrap', root);
    if (words.length < 2) {
      wrap.innerHTML = '<div style="margin:auto;padding:24px;text-align:center;font-size:18px">' + T('Meet a few more words first, then come back to the lagoon.') + '</div>';
      return;
    }
    words.forEach(function (w) { const im = new Image(); im.src = w.pic; });   // warm the pictures

    // Layout: a slim bar on top, then picture / word / picture.
    const hud = el('div', 'lazy-hud', wrap);
    const count = el('div', 'lazy-count', hud);
    const fill = el('div', 'lazy-fill', el('div', 'lazy-bar', hud));
    const combo = el('div', 'lazy-combo', hud);
    const stage = el('div', 'lazy-stage', wrap);
    const picUp = el('div', 'lazy-pic', stage);
    const imgUp = el('img', '', picUp);
    const mid = el('div', 'lazy-mid', stage);
    const picDn = el('div', 'lazy-pic', stage);
    const imgDn = el('img', '', picDn);
    imgUp.alt = imgDn.alt = '';
    imgUp.draggable = imgDn.draggable = false;

    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const deck = makeDeck(words);
    let at = -1, right = 0, streak = 0, best = 0, score = 0;
    let card = null, busy = true, alive = true;
    let talk = Promise.resolve();   // words are said one after another, never on top of each other

    function gone() {
      if (alive && !document.body.contains(root)) { alive = false; window.removeEventListener('keydown', onKey); }
      return !alive;
    }
    function later(fn, ms) { setTimeout(function () { if (!gone()) fn(); }, ms); }
    // If the player is fast, words of cards already gone are skipped (only the last right answer is still said).
    function say(id, idx, fresh) {
      talk = talk.then(function () {
        if (gone() || idx < at - (fresh ? 0 : 1)) return;
        return host.say(id);
      }).catch(function () {});
    }

    function showCombo() {
      combo.textContent = '×' + streak;
      combo.classList.toggle('on', streak >= 2);
      const g = Math.min(streak, 12);
      combo.style.boxShadow = streak >= 2 ? '0 0 ' + (6 + g * 3) + 'px rgba(255,211,77,' + (0.3 + g * 0.05) + ')' : 'none';
      combo.classList.remove('bump'); void combo.offsetWidth;
      if (streak >= 2) combo.classList.add('bump');
      // The whole lagoon warms up with a long combo.
      wrap.style.boxShadow = streak >= 3 ? 'inset 0 0 ' + (10 + g * 5) + 'px rgba(182,255,60,' + Math.min(0.08 + g * 0.03, 0.4) + ')' : 'none';
    }

    function next() {
      at++;
      count.textContent = Math.min(at + 1, CARDS) + '/' + CARDS;
      fill.style.width = (at / CARDS * 100) + '%';
      if (at >= CARDS) return finish();
      const c = deck[at];
      const upW = c.up ? c.w : c.wrong, dnW = c.up ? c.wrong : c.w;
      picUp.classList.remove('gulp', 'glow', 'dim'); picDn.classList.remove('gulp', 'glow', 'dim');
      imgUp.src = upW.pic; imgDn.src = dnW.pic;
      picUp.style.transform = picDn.style.transform = '';
      if (card) card.remove();
      card = el('div', 'lazy-card in', mid);
      card.dataset.id = c.w.id;
      el('div', 'lazy-hint up', card).textContent = '⌃';
      const word = el('div', 'lazy-word' + (c.w.cls ? ' ' + c.w.cls : ''), card);
      word.textContent = c.w.text;
      el('div', 'lazy-hint dn', card).textContent = '⌄';
      // Long words shrink until they fit on the card.
      let fs = 36;
      while (fs > 18 && word.scrollWidth > card.clientWidth - 30) { fs -= 2; word.style.fontSize = fs + 'px'; }
      say(c.w.id, at, true);
      busy = false;
    }

    function sparks(x, y, colors) {
      if (still) return;
      const box = wrap.getBoundingClientRect();
      for (let i = 0; i < 14; i++) {
        const s = el('div', 'lazy-spark', wrap);
        const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
        s.style.left = (x - box.left) + 'px'; s.style.top = (y - box.top) + 'px';
        s.style.background = colors[i % colors.length];
        s.style.setProperty('--dx', Math.cos(a) * d + 'px');
        s.style.setProperty('--dy', Math.sin(a) * d + 'px');
        setTimeout(function () { s.remove(); }, 700);
      }
    }

    // The player chose up (true) or down (false).
    function choose(up) {
      if (busy || gone()) return;
      busy = true;
      const c = deck[at];
      const pic = up ? picUp : picDn, other = up ? picDn : picUp;
      if (up === c.up) {
        right++; streak++; best = Math.max(best, streak);
        score += 10 + 2 * Math.min(streak - 1, 10);
        host.sfx('right');
        say(c.w.id, at, false);
        host.credit(c.w.id, true);
        // The card flies into its picture.
        const pr = pic.getBoundingClientRect(), cr = card.getBoundingClientRect();
        const dy = (pr.top + pr.height / 2) - (cr.top + cr.height / 2);
        card.classList.remove('in', 'back');
        card.classList.add('fly');
        card.style.transform = 'translateY(' + dy + 'px) scale(.2)';
        card.style.opacity = '0';
        other.classList.add('dim');
        showCombo();
        later(function () {
          pic.classList.add('gulp');
          sparks(pr.left + pr.width / 2, pr.top + pr.height / 2, ['#b6ff3c', '#34e7ff', '#ffd34d', '#ff4fd8']);
          later(next, 140);
        }, still ? 0 : 230);
      } else {
        streak = 0;
        showCombo();
        host.sfx('wrong');
        card.classList.remove('in', 'fly');
        card.classList.add('back');
        card.style.transform = '';
        later(function () { card.classList.remove('back'); card.classList.add('shake'); }, 0);
        const good = c.up ? picUp : picDn;
        good.classList.add('glow');
        pic.classList.add('dim');
        later(next, 1000);
      }
    }

    function finish() {
      busy = true;
      if (card) { card.remove(); card = null; }
      fill.style.width = '100%';
      const acc = right / CARDS;
      const stars = acc >= 0.93 ? 3 : acc >= 0.73 ? 2 : acc >= 0.45 ? 1 : 0;
      later(function () { talk.then(function () { if (!gone()) host.end({ score: score, stars: stars }); }); }, 350);
    }

    // Drag: the card follows the finger up or down and snaps back unless flicked far or fast enough.
    let drag = null;
    function onDown(e) {
      if (busy || !card || (e.button !== undefined && e.button > 0)) return;
      drag = { y0: e.clientY, x0: e.clientX, dy: 0, t: performance.now(), vy: 0, ly: e.clientY, lt: performance.now(), target: e.target };
      card.classList.remove('in', 'back');
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
    function onMove(e) {
      if (!drag || busy) return;
      const now = performance.now();
      drag.dy = e.clientY - drag.y0;
      if (now > drag.lt) { drag.vy = (e.clientY - drag.ly) / (now - drag.lt); drag.ly = e.clientY; drag.lt = now; }
      const k = Math.max(-1, Math.min(1, drag.dy / 140));
      card.style.transform = 'translateY(' + drag.dy + 'px) rotate(' + (k * 3) + 'deg) scale(' + (1 - Math.abs(k) * 0.08) + ')';
      picUp.style.transform = 'scale(' + (1 + Math.max(0, -k) * 0.08) + ')';
      picDn.style.transform = 'scale(' + (1 + Math.max(0, k) * 0.08) + ')';
    }
    function onUp(e) {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const d = drag; drag = null;
      if (!d || busy) return;
      picUp.style.transform = picDn.style.transform = '';
      const moved = Math.abs(d.dy) + Math.abs(e.clientX - d.x0);
      if (moved < 10) {   // a tap: on a picture chooses it
        if (picUp.contains(d.target)) return choose(true);
        if (picDn.contains(d.target)) return choose(false);
        card.style.transform = '';
        return;
      }
      if (Math.abs(d.dy) > 70 || (Math.abs(d.vy) > 0.5 && Math.abs(d.dy) > 20)) return choose(d.dy < 0);
      card.classList.add('back');
      card.style.transform = '';
    }
    function onKey(e) {
      if (gone()) return;
      if (e.key === 'ArrowUp') { e.preventDefault(); choose(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); choose(false); }
    }
    stage.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);

    showCombo();
    next();
  }

  (window.KW_GAMES = window.KW_GAMES || {}).lazy = { name: T('Lazy Lagoon'), icon: '🏝️', start: start };
})();
