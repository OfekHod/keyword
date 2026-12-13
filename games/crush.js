// Word Crush: a tiny candy-crush. Tiles are pictures of 4-5 words; swap two neighbours,
// 3 or more of the same word in a row or column burst (the word is said), tiles fall, new ones drop in.
// 20 moves, then stars by score.
(function () {
  const CSS = `
.cr-wrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;color:#fff;font-family:system-ui,-apple-system,Segoe UI,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
.cr-top{display:flex;gap:8px;justify-content:center;align-items:stretch;margin:14px 52px 0 12px;width:calc(100% - 64px);max-width:420px}
.cr-stat{flex:1;background:rgba(255,255,255,.07);border:2px solid rgba(52,231,255,.35);border-radius:14px;padding:4px 6px;text-align:center;box-shadow:0 0 12px rgba(52,231,255,.15)}
.cr-stat b{display:block;font-size:22px;line-height:1.1;color:#ffd34d;text-shadow:0 0 10px rgba(255,211,77,.5)}
.cr-stat span{font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.cr-stat.cr-low b{color:#ff4fd8;text-shadow:0 0 10px rgba(255,79,216,.6)}
.cr-bump{animation:cr-bump .3s ease-out}
@keyframes cr-bump{40%{transform:scale(1.25)}}
.cr-title{margin:auto 0 6px;padding-top:8px;font-weight:800;font-size:15px;letter-spacing:.12em;color:#34e7ff;text-shadow:0 0 10px rgba(52,231,255,.6)}
.cr-stage{position:relative;margin-bottom:auto;flex:none}
.cr-board{position:absolute;inset:0;overflow:hidden;border-radius:16px;background:rgba(10,0,40,.55);box-shadow:inset 0 0 0 2px rgba(255,79,216,.35),0 0 24px rgba(255,79,216,.2)}
.cr-tile{position:absolute;left:0;top:0;will-change:transform}
.cr-in{position:absolute;inset:3px;border-radius:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--c);box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 0 8px var(--g);transition:transform .15s}
.cr-in img{width:86%;height:74%;border-radius:8px;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
.cr-in i{font-style:normal;font-size:9px;line-height:1;opacity:.85;max-width:94%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;margin-top:1px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.cr-in u{text-decoration:none;font-weight:800;font-size:13px;text-align:center;padding:2px}
.cr-sel .cr-in{transform:scale(1.1);box-shadow:inset 0 -4px 0 rgba(0,0,0,.25),0 0 0 3px #fff,0 0 16px #fff}
.cr-hint .cr-in{animation:cr-wig .6s ease-in-out 2}
@keyframes cr-wig{25%{transform:rotate(-8deg) scale(1.06)}75%{transform:rotate(8deg) scale(1.06)}}
.cr-pop .cr-in{animation:cr-pop .28s ease-in forwards}
@keyframes cr-pop{30%{transform:scale(1.3);filter:brightness(1.8)}100%{transform:scale(0);opacity:0}}
.cr-fx{position:absolute;inset:0;pointer-events:none;overflow:visible}
.cr-pt{position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);animation:cr-pt .6s ease-out forwards}
@keyframes cr-pt{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
.cr-float{position:absolute;transform:translate(-50%,-50%);font-weight:900;font-size:26px;white-space:nowrap;color:#fff;text-shadow:0 0 6px var(--c),0 0 14px var(--c),0 2px 2px rgba(0,0,0,.6);animation:cr-float 1.1s ease-out forwards;z-index:3}
.cr-float small{display:block;text-align:center;font-size:13px;font-weight:700;color:#ffd34d}
@keyframes cr-float{0%{transform:translate(-50%,-30%) scale(.4);opacity:0}15%{transform:translate(-50%,-50%) scale(1.15);opacity:1}30%{transform:translate(-50%,-55%) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-120%) scale(1);opacity:0}}
.cr-combo{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font-weight:900;font-size:34px;color:#b6ff3c;text-shadow:0 0 12px #b6ff3c,0 3px 0 #2a0a5a;animation:cr-combo .9s ease-out forwards;z-index:4;white-space:nowrap}
@keyframes cr-combo{0%{transform:translate(-50%,-50%) scale(.3) rotate(-10deg);opacity:0}25%{transform:translate(-50%,-50%) scale(1.2) rotate(3deg);opacity:1}75%{opacity:1}100%{transform:translate(-50%,-80%) scale(1);opacity:0}}
.cr-shake{animation:cr-shake .3s}
@keyframes cr-shake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
@media (prefers-reduced-motion:reduce){.cr-pt{display:none}.cr-float,.cr-combo{animation-duration:.8s}}
`;
  const COLORS = ['#ff4fd8', '#34e7ff', '#b6ff3c', '#ffd34d', '#9b6bff'];
  const DARK = ['#a3238a', '#137f96', '#5f8f13', '#a8801a', '#5a32b5'];
  const MOVES = 20;
  const T = window.KW_T || function (s) { return s; };   // the player's language (ui-de.js)
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function start(host) {
    if (!document.getElementById('cr-css')) {
      const st = document.createElement('style'); st.id = 'cr-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    let words = host.words(5, { pic: true }) || [];
    if (words.length < 4) words = words.concat((host.words(5, {}) || []).filter(function (w) { return !words.some(function (v) { return v.id === w.id; }); })).slice(0, 5);
    const K = Math.max(3, words.length);   // kinds of tile

    const root = host.root;
    const W = root.clientWidth || innerWidth, H = root.clientHeight || innerHeight;
    const COLS = W >= 360 ? 6 : 5, ROWS = 6;
    const size = Math.floor(Math.min((W - 20) / COLS, (H - 150) / ROWS, 72));

    const wrap = document.createElement('div'); wrap.className = 'cr-wrap';
    wrap.innerHTML = '<div class="cr-top"><div class="cr-stat cr-sc"><b>0</b><span>' + T('score') + '</span></div><div class="cr-stat cr-mv"><b>' + MOVES + '</b><span>' + T('moves') + '</span></div></div>' +
      '<div class="cr-title">' + T('WORD CRUSH') + '</div><div class="cr-stage"><div class="cr-board"></div><div class="cr-fx"></div></div>';
    root.appendChild(wrap);
    const stage = wrap.querySelector('.cr-stage'), board = wrap.querySelector('.cr-board'), fx = wrap.querySelector('.cr-fx');
    const scEl = wrap.querySelector('.cr-sc b'), mvEl = wrap.querySelector('.cr-mv b');
    stage.style.width = COLS * size + 'px'; stage.style.height = ROWS * size + 'px';

    // grid[r][c] = { k: kind, el }
    const grid = [];
    let score = 0, moves = MOVES, busy = false, over = false, sel = null, hintT = 0;

    function makeTile(k) {
      const el = document.createElement('div'); el.className = 'cr-tile';
      el.style.width = el.style.height = size + 'px';
      const w = words[k];
      const inner = document.createElement('div'); inner.className = 'cr-in';
      inner.style.setProperty('--c', 'radial-gradient(circle at 35% 30%,' + COLORS[k] + ',' + DARK[k] + ')');
      inner.style.setProperty('--g', COLORS[k] + '66');
      if (w && w.pic) inner.innerHTML = '<img src="' + w.pic + '" alt=""><i></i>';
      else inner.innerHTML = '<u></u>';
      const t = inner.querySelector('i,u'); if (t) t.textContent = w ? w.text : '';
      el.appendChild(inner); board.appendChild(el);
      return { k: k, el: el };
    }
    function place(t, r, c, ms) {
      t.el.style.transition = ms ? 'transform ' + ms + 'ms cubic-bezier(.3,1.3,.6,1)' : 'none';
      t.el.style.transform = 'translate(' + c * size + 'px,' + r * size + 'px)';
    }

    // a board without any ready-made match, and with at least one move
    function fill() {
      for (let tries = 0; tries < 50; tries++) {
        const g = [];
        for (let r = 0; r < ROWS; r++) {
          g.push([]);
          for (let c = 0; c < COLS; c++) {
            let k, n = 0;
            do { k = Math.floor(Math.random() * K); n++; }
            while (n < 30 && ((c >= 2 && g[r][c - 1] === k && g[r][c - 2] === k) || (r >= 2 && g[r - 1][c] === k && g[r - 2][c] === k)));
            g[r].push(k);
          }
        }
        if (findMove(g)) return g;
      }
    }
    function kinds() { return grid.map(function (row) { return row.map(function (t) { return t.k; }); }); }
    // runs of 3+: list of { cells: [[r,c]...], k }
    function runs(g) {
      const out = [];
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS;) {
        let e = c; while (e + 1 < COLS && g[r][e + 1] === g[r][c]) e++;
        if (e - c >= 2) { const cells = []; for (let i = c; i <= e; i++) cells.push([r, i]); out.push({ cells: cells, k: g[r][c] }); }
        c = e + 1;
      }
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS;) {
        let e = r; while (e + 1 < ROWS && g[e + 1][c] === g[r][c]) e++;
        if (e - r >= 2) { const cells = []; for (let i = r; i <= e; i++) cells.push([i, c]); out.push({ cells: cells, k: g[r][c] }); }
        r = e + 1;
      }
      return out;
    }
    function findMove(g) {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const nb = [[r, c + 1], [r + 1, c]];
        for (let i = 0; i < 2; i++) {
          const r2 = nb[i][0], c2 = nb[i][1];
          if (r2 >= ROWS || c2 >= COLS) continue;
          const t = g[r][c]; g[r][c] = g[r2][c2]; g[r2][c2] = t;
          const ok = runs(g).length > 0;
          g[r2][c2] = g[r][c]; g[r][c] = t;
          if (ok) return [[r, c], [r2, c2]];
        }
      }
      return null;
    }

    function build(drop) {
      const g = fill();
      board.innerHTML = ''; grid.length = 0;
      for (let r = 0; r < ROWS; r++) {
        grid.push([]);
        for (let c = 0; c < COLS; c++) {
          const t = makeTile(g[r][c]); grid[r].push(t);
          if (drop) { place(t, r - ROWS - 1, c, 0); }
          else place(t, r, c, 0);
        }
      }
      if (drop) {
        void board.offsetWidth;
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const t = grid[r][c];
          setTimeout(function () { place(t, r, c, 420); }, (ROWS - r) * 45 + c * 15);
        }
      }
    }

    function bump(el) { el.classList.remove('cr-bump'); void el.offsetWidth; el.classList.add('cr-bump'); }
    function setScore(v) { score = v; scEl.textContent = score; bump(scEl.parentNode); }
    function setMoves(v) { moves = v; mvEl.textContent = moves; bump(mvEl.parentNode); mvEl.parentNode.classList.toggle('cr-low', moves <= 5); }

    function particles(x, y, k) {
      if (RM) return;
      for (let i = 0; i < 7; i++) {
        const p = document.createElement('div'); p.className = 'cr-pt';
        const a = Math.random() * Math.PI * 2, d = size * (0.5 + Math.random() * 0.8);
        p.style.left = x + 'px'; p.style.top = y + 'px';
        p.style.setProperty('--c', i % 3 ? COLORS[k] : '#fff');
        p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
        fx.appendChild(p); setTimeout(function () { p.remove(); }, 650);
      }
    }
    function floatText(x, y, k, pts) {
      const f = document.createElement('div'); f.className = 'cr-float';
      f.style.setProperty('--c', COLORS[k]);
      f.textContent = words[k] ? words[k].text : '';
      const s = document.createElement('small'); s.textContent = '+' + pts; f.appendChild(s);
      f.style.left = Math.max(70, Math.min(COLS * size - 70, x)) + 'px'; f.style.top = Math.max(30, y) + 'px';
      fx.appendChild(f); setTimeout(function () { f.remove(); }, 1150);
    }
    function comboText(n) {
      const f = document.createElement('div'); f.className = 'cr-combo';
      f.textContent = T(['', '', 'Combo x2!', 'Combo x3!!', 'WOW x4!!!'][n] || ('MEGA x' + n + '!!!'));
      fx.appendChild(f); setTimeout(function () { f.remove(); }, 950);
    }

    // burst, fall, refill until the board is calm
    async function resolve() {
      let combo = 0;
      for (;;) {
        const rs = runs(kinds());
        if (!rs.length) break;
        combo++;
        const hit = {};
        rs.forEach(function (run) { run.cells.forEach(function (rc) { hit[rc[0] + ',' + rc[1]] = run.k; }); });
        let pts = 0;
        rs.forEach(function (run) { pts += run.cells.length * 10 + (run.cells.length >= 5 ? 50 : run.cells.length === 4 ? 20 : 0); });
        pts *= combo;
        // the biggest run is the one we say and label
        const big = rs.slice().sort(function (a, b) { return b.cells.length - a.cells.length; })[0];
        let cx = 0, cy = 0;
        big.cells.forEach(function (rc) { cx += (rc[1] + 0.5) * size; cy += (rc[0] + 0.5) * size; });
        cx /= big.cells.length; cy /= big.cells.length;
        host.sfx('pop');
        const said = {};
        rs.forEach(function (run) { const w = words[run.k]; if (w && !said[w.id]) { said[w.id] = 1; host.credit(w.id, true); } });
        if (words[big.k]) host.say(words[big.k].id);
        if (combo >= 2) comboText(combo);
        floatText(cx, cy, big.k, pts);
        Object.keys(hit).forEach(function (key) {
          const rc = key.split(',').map(Number), t = grid[rc[0]][rc[1]];
          t.el.classList.add('cr-pop');
          particles((rc[1] + 0.5) * size, (rc[0] + 0.5) * size, t.k);
        });
        setScore(score + pts);
        await wait(RM ? 120 : 290);
        Object.keys(hit).forEach(function (key) {
          const rc = key.split(',').map(Number);
          grid[rc[0]][rc[1]].el.remove(); grid[rc[0]][rc[1]] = null;
        });
        // gravity: each column falls, new tiles come from above
        let longest = 0;
        for (let c = 0; c < COLS; c++) {
          let write = ROWS - 1;
          for (let r = ROWS - 1; r >= 0; r--) {
            const t = grid[r][c];
            if (t) {
              if (write !== r) { grid[write][c] = t; grid[r][c] = null; const d = write - r; place(t, write, c, 180 + d * 60); longest = Math.max(longest, d); }
              write--;
            }
          }
          const missing = write + 1;
          for (let r = write; r >= 0; r--) {
            const t = makeTile(Math.floor(Math.random() * K));
            grid[r][c] = t;
            place(t, r - missing, c, 0);
          }
          if (missing) {
            void board.offsetWidth;
            for (let r = 0; r < missing; r++) place(grid[r][c], r, c, 180 + missing * 60);
            longest = Math.max(longest, missing);
          }
        }
        await wait(RM ? 150 : 220 + longest * 60);
      }
      return combo;
    }

    function at(r, c) { return grid[r] && grid[r][c]; }
    function adj(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; }
    function unselect() { if (sel) { const t = at(sel[0], sel[1]); if (t) t.el.classList.remove('cr-sel'); sel = null; } }

    async function trySwap(a, b) {
      if (busy || over || !adj(a, b)) return false;
      busy = true; unselect(); clearHint();
      const ta = at(a[0], a[1]), tb = at(b[0], b[1]);
      grid[a[0]][a[1]] = tb; grid[b[0]][b[1]] = ta;
      place(ta, b[0], b[1], 170); place(tb, a[0], a[1], 170);
      await wait(180);
      if (!runs(kinds()).length) {
        host.sfx('wrong');
        grid[a[0]][a[1]] = ta; grid[b[0]][b[1]] = tb;
        place(ta, a[0], a[1], 220); place(tb, b[0], b[1], 220);
        await wait(230);
        busy = false; armHint();
        return false;
      }
      setMoves(moves - 1);
      await resolve();
      if (moves <= 0) { finish(); return true; }
      if (!findMove(kinds())) { // stuck: new board drops in
        await wait(200);
        build(true); await wait(900);
      }
      busy = false; armHint();
      return true;
    }

    function finish() {
      over = true;
      const stars = score >= 1500 ? 3 : score >= 1000 ? 2 : score >= 500 ? 1 : 0;
      setTimeout(function () { host.end({ score: score, stars: stars }); }, 600);
    }

    // a gentle hint after a few idle seconds
    function clearHint() { clearTimeout(hintT); board.querySelectorAll('.cr-hint').forEach(function (e) { e.classList.remove('cr-hint'); }); }
    function armHint() {
      clearHint();
      hintT = setTimeout(function () {
        if (busy || over || !wrap.isConnected) return;
        const m = findMove(kinds()); if (!m) return;
        m.forEach(function (rc) { at(rc[0], rc[1]).el.classList.add('cr-hint'); });
      }, 6000);
    }

    // input: drag a tile toward a neighbour, or tap one then a neighbour
    let down = null;
    function cellAt(e) {
      const b = board.getBoundingClientRect();
      const c = Math.floor((e.clientX - b.left) / size), r = Math.floor((e.clientY - b.top) / size);
      return r >= 0 && r < ROWS && c >= 0 && c < COLS ? [r, c] : null;
    }
    board.addEventListener('pointerdown', function (e) {
      if (busy || over) return;
      const rc = cellAt(e); if (!rc) return;
      down = { rc: rc, x: e.clientX, y: e.clientY, moved: false };
      try { board.setPointerCapture(e.pointerId); } catch (_) {}
    });
    board.addEventListener('pointermove', function (e) {
      if (!down || down.moved) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < size * 0.3) return;
      down.moved = true;
      const r = down.rc[0] + (Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0);
      const c = down.rc[1] + (Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) trySwap(down.rc, [r, c]);
    });
    board.addEventListener('pointerup', function () {
      if (!down) return;
      const d = down; down = null;
      if (d.moved || busy || over) return;
      if (sel && adj(sel, d.rc)) { trySwap(sel, d.rc); return; }
      if (sel && sel[0] === d.rc[0] && sel[1] === d.rc[1]) { unselect(); return; }
      unselect(); sel = d.rc; at(sel[0], sel[1]).el.classList.add('cr-sel'); host.sfx('tick');
    });
    board.addEventListener('pointercancel', function () { down = null; });

    build(true);
    armHint();
    // test hook (dev page): find a move and play it
    wrap.crush = { hint: function () { return findMove(kinds()); }, swap: trySwap, state: function () { return { score: score, moves: moves, busy: busy, over: over, cols: COLS, size: size }; } };
  }

  (window.KW_GAMES = window.KW_GAMES || {}).crush = { name: T('Word Crush'), icon: '🍬', start: start };
})();
