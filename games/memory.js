// Memory Cove: a mini-game of the Arcade Isles.
// Face-down cards: each pair is a word card + its picture card. Flip two:
// a match stays open (sparkle, word spoken), a mismatch flips back. Stars by moves.
(function () {
  const CSS = `
.mem-wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;
  padding:10px 10px 12px;box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;
  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.mem-head{width:100%;max-width:520px;display:flex;align-items:center;gap:10px;padding:2px 52px 8px 4px;box-sizing:border-box;height:52px;flex:none}
.mem-title{font-weight:800;font-size:19px;letter-spacing:.5px;color:#34e7ff;text-shadow:0 0 10px rgba(52,231,255,.6);white-space:nowrap}
.mem-moves{margin-left:auto;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:14px;
  padding:4px 10px;font-weight:700;font-size:15px;white-space:nowrap}
.mem-moves b{color:#ffd34d;display:inline-block;min-width:1.2em;text-align:center}
.mem-moves b.mem-bump{animation:mem-bump .3s ease}
.mem-stars{font-size:15px;letter-spacing:1px;white-space:nowrap}
.mem-stars span{color:#ffd34d;text-shadow:0 0 8px rgba(255,211,77,.7);transition:color .3s,text-shadow .3s}
.mem-stars span.mem-off{color:rgba(255,255,255,.2);text-shadow:none}
.mem-board{flex:1;width:100%;position:relative;min-height:0}
.mem-grid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid}
.mem-card{position:relative;perspective:700px;cursor:pointer;touch-action:manipulation;
  animation:mem-deal .45s cubic-bezier(.2,1.4,.4,1) both}
.mem-inner{position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;
  transition:transform .45s cubic-bezier(.3,1.5,.5,1)}
.mem-open .mem-inner{transform:rotateY(180deg)}
.mem-face{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;
  display:flex;align-items:center;justify-content:center;box-sizing:border-box;overflow:hidden}
.mem-back{background:radial-gradient(circle at 30% 25%,#7a3cff,#3a1580 70%);border:2px solid rgba(255,79,216,.55);
  box-shadow:0 4px 0 #22094f,0 0 12px rgba(255,79,216,.25)}
.mem-back:after{content:"?";font-size:34px;font-weight:900;color:rgba(255,255,255,.85);text-shadow:0 0 10px #ff4fd8}
.mem-back:before{content:"";position:absolute;inset:6px;border-radius:9px;border:2px dashed rgba(255,255,255,.18)}
.mem-front{transform:rotateY(180deg);background:#fdfbff;color:#2a1660;border:3px solid #34e7ff;
  box-shadow:0 4px 0 #1b8aa0,0 0 14px rgba(52,231,255,.45);padding:6px}
.mem-front img{width:100%;height:100%;object-fit:contain;pointer-events:none}
.mem-word{font-weight:800;text-align:center;line-height:1.1;word-break:break-word;hyphens:auto}
.mem-word.g-der{color:#1f63d6}.mem-word.g-die{color:#d6246b}.mem-word.g-das{color:#14935a}
.mem-done .mem-front{border-color:#b6ff3c;box-shadow:0 4px 0 #5f9a12,0 0 18px rgba(182,255,60,.7)}
.mem-done{animation:mem-pop .5s cubic-bezier(.2,1.6,.4,1)}
.mem-bad .mem-front{border-color:#ff4f7a;box-shadow:0 4px 0 #9a1f3a,0 0 14px rgba(255,79,122,.6)}
.mem-bad{animation:mem-shake .4s ease}
.mem-spark{position:absolute;width:8px;height:8px;border-radius:50%;pointer-events:none;z-index:5;
  animation:mem-spark .7s ease-out forwards}
.mem-msg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.4);opacity:0;pointer-events:none;
  font-size:40px;font-weight:900;color:#ffd34d;text-shadow:0 0 18px #ff4fd8,0 3px 0 #6b2bff;transition:all .45s cubic-bezier(.2,1.6,.4,1);z-index:6;white-space:nowrap}
.mem-msg.mem-show{opacity:1;transform:translate(-50%,-50%) scale(1)}
@keyframes mem-deal{from{opacity:0;transform:translateY(30px) scale(.6) rotate(-8deg)}to{opacity:1;transform:none}}
@keyframes mem-pop{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}
@keyframes mem-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(4px)}}
@keyframes mem-bump{0%{transform:scale(1)}50%{transform:scale(1.5)}100%{transform:scale(1)}}
@keyframes mem-spark{from{transform:translate(0,0) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
@media (max-width:370px){.mem-tname{display:none}.mem-head{gap:8px}}
@media (prefers-reduced-motion: reduce){.mem-card,.mem-done,.mem-bad{animation:none}.mem-inner{transition-duration:.15s}}
`;
  function addCss() {
    if (document.getElementById('mem-css')) return;
    const st = document.createElement('style');
    st.id = 'mem-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  const T = window.KW_T || function (s) { return s; };   // the player's language (ui-de.js)
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Stars by moves (one move = two cards turned): perfect is 6 moves for 6 pairs
  function starsFor(moves, pairs) {
    if (moves <= pairs + 3) return 3;
    if (moves <= pairs * 2 + 2) return 2;
    return 1;
  }

  function start(host) {
    addCss();
    const root = host.root;
    root.innerHTML = '';
    let words = host.words(6, { pic: true }).filter(function (w) { return w && w.pic; });
    if (words.length < 2) words = host.words(6, {}) || [];
    const pairs = words.length;

    const wrap = el('div', 'mem-wrap');
    const head = el('div', 'mem-head');
    head.appendChild(el('div', 'mem-title', '🃏 <span class="mem-tname">' + T('Memory Cove') + '</span>'));
    const movesEl = el('div', 'mem-moves', T('Moves') + ' <b>0</b>');
    const starsEl = el('div', 'mem-stars', '<span>★</span><span>★</span><span>★</span>');
    head.appendChild(movesEl); head.appendChild(starsEl);
    const board = el('div', 'mem-board');
    const grid = el('div', 'mem-grid');
    const msg = el('div', 'mem-msg', '');
    board.appendChild(grid); board.appendChild(msg);
    wrap.appendChild(head); wrap.appendChild(board);
    root.appendChild(wrap);

    // Build the deck: a word card and a picture card (or a second word card with English) per pair
    const deck = [];
    words.forEach(function (w, i) {
      deck.push({ k: i, w: w, kind: 'word' });
      deck.push({ k: i, w: w, kind: w.pic ? 'pic' : 'en' });
    });
    shuffle(deck);
    const cards = deck.map(function (d, i) {
      const c = el('div', 'mem-card');
      c.dataset.k = d.k;
      c.style.animationDelay = (i * 0.035) + 's';
      let front;
      if (d.kind === 'pic') front = '<img src="' + esc(d.w.pic) + '" alt="" draggable="false">';
      else if (d.kind === 'word') front = '<div class="mem-word ' + esc(d.w.cls || '') + '">' + esc(d.w.text) + '</div>';
      else front = '<div class="mem-word">' + esc(d.w.en) + '</div>';
      c.innerHTML = '<div class="mem-inner"><div class="mem-face mem-back"></div><div class="mem-face mem-front">' + front + '</div></div>';
      c.addEventListener('click', function () { tap(c, d); });
      d.node = c;
      grid.appendChild(c);
      return d;
    });

    // Fit the grid in the board: 3x4 on tall screens, 4x3 on wide ones
    function layout() {
      if (!board.isConnected) { window.removeEventListener('resize', layout); return; }
      const W = board.clientWidth, H = board.clientHeight;
      const n = cards.length;
      const wide = W > H * 1.1;
      const cols = wide ? Math.ceil(n / 3) : Math.min(3, n);
      const rows = Math.ceil(n / cols);
      const gap = Math.max(6, Math.min(12, Math.round(W / 40)));
      const cw = Math.floor(Math.min((W - gap * (cols - 1)) / cols, (H - gap * (rows - 1)) / rows / 1.2, 150));
      const ch = Math.floor(cw * 1.2);
      grid.style.gridTemplateColumns = 'repeat(' + cols + ',' + cw + 'px)';
      grid.style.gridAutoRows = ch + 'px';
      grid.style.gap = gap + 'px';
      const fs = Math.max(13, Math.min(24, Math.round(cw / 4.6)));
      cards.forEach(function (d) {
        const wEl = d.node.querySelector('.mem-word');
        if (wEl) wEl.style.fontSize = (d.w.text.length > 9 ? Math.round(fs * 0.8) : fs) + 'px';
      });
    }
    layout();
    window.addEventListener('resize', layout);

    let open = [], lock = false, moves = 0, found = 0, over = false;

    function setMoves() {
      const b = movesEl.querySelector('b');
      b.textContent = moves;
      b.classList.remove('mem-bump'); void b.offsetWidth; b.classList.add('mem-bump');
      const s = starsFor(moves, pairs);
      starsEl.querySelectorAll('span').forEach(function (sp, i) { sp.classList.toggle('mem-off', i >= s); });
    }

    function sparkle(node, n) {
      if (reduced) return;
      const br = board.getBoundingClientRect(), r = node.getBoundingClientRect();
      const cx = r.left - br.left + r.width / 2, cy = r.top - br.top + r.height / 2;
      const cols = ['#ff4fd8', '#34e7ff', '#b6ff3c', '#ffd34d', '#fff'];
      for (let i = 0; i < n; i++) {
        const s = el('div', 'mem-spark');
        const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 60;
        s.style.left = (cx - 4) + 'px'; s.style.top = (cy - 4) + 'px';
        s.style.background = cols[i % cols.length];
        s.style.boxShadow = '0 0 8px ' + cols[i % cols.length];
        s.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px');
        s.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px');
        board.appendChild(s);
        setTimeout(function () { s.remove(); }, 750);
      }
    }

    function flash(text) {
      msg.textContent = text;
      msg.classList.add('mem-show');
      setTimeout(function () { msg.classList.remove('mem-show'); }, 900);
    }

    function tap(c, d) {
      if (over || lock || c.classList.contains('mem-open')) return;
      c.classList.add('mem-open');
      host.sfx('tick');
      open.push(d);
      if (open.length < 2) return;
      moves++; setMoves();
      const a = open[0], b = open[1];
      open = [];
      if (a.k === b.k) {
        found++;
        setTimeout(function () {
          a.node.classList.add('mem-done'); b.node.classList.add('mem-done');
          sparkle(a.node, 12); sparkle(b.node, 12);
          host.sfx('right');
          host.say(a.w.id);
          host.credit(a.w.id, true);
          if (found === pairs) finish();
        }, 350);
      } else {
        lock = true;
        setTimeout(function () {
          a.node.classList.add('mem-bad'); b.node.classList.add('mem-bad');
          host.sfx('wrong');
        }, 350);
        setTimeout(function () {
          a.node.classList.remove('mem-open', 'mem-bad'); b.node.classList.remove('mem-open', 'mem-bad');
          lock = false;
        }, 1150);
      }
    }

    function finish() {
      over = true;
      const stars = starsFor(moves, pairs);
      const score = Math.max(10, pairs * 100 - (moves - pairs) * 20);
      setTimeout(function () {
        host.sfx('win');
        flash(T(stars === 3 ? 'Perfect!' : stars === 2 ? 'Great!' : 'Done!'));
        cards.forEach(function (d, i) { setTimeout(function () { sparkle(d.node, 6); }, i * 40); });
      }, 600);
      setTimeout(function () {
        window.removeEventListener('resize', layout);
        host.end({ score: score, stars: stars });
      }, 1900);
    }
  }

  (window.KW_GAMES = window.KW_GAMES || {}).memory = {
    name: T('Memory Cove'), icon: '🃏',
    start: start
  };
})();
