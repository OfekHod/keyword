// KeyWord: the path's map (the owner's pick: D, a metro map). One view for everything: the player's own look (from the
// station's name on the tickets), where a new game starts (start) and the next stop at a ride's end (next). A line's stations
// in rows of four that snake; the station's name only, its state in its dot (gold ✓ all friends, purple ✓ passed, ring:
// skipped, glowing: you are here, gray: not yet); the station you are at: its friends as 6 small dots. A tap on a station:
// its words (gold friends, purple met, gray not yet). No riding another station (the owner: only the progression for now).
// Data: app.js KW_PATHV.
(function (root) {
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  const still = function () { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  const CSS = `
.kp-ov{position:fixed;inset:0;z-index:9000;background:#121320;color:#f1eefb;display:flex;flex-direction:column;font-family:inherit;animation:kpIn .35s ease both}
@keyframes kpIn{from{opacity:0}}
.kp-ov.kp-out{animation:kpOut .35s ease both}@keyframes kpOut{to{opacity:0}}
.kp-hd{flex:none;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 10px;background:linear-gradient(180deg,#1c1834,#121320)}
.kp-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
.kp-tt{font-family:var(--kr-serif,Georgia,serif);font-size:24px;font-weight:600}
.kp-x{width:44px;height:44px;border:0;border-radius:12px;background:#1d2024;color:#e9ecef;font-size:20px;cursor:pointer}
.kp-tabs{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
.kp-tab{height:32px;padding:0 12px;border:0;border-radius:999px;background:#22232f;color:#cfcae2;font:700 13px system-ui,sans-serif;cursor:pointer}
.kp-tab.on{background:#748ffc;color:#fff}
.kp-sc{position:relative;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:none}
.kp-sc::-webkit-scrollbar{display:none}
.kp-map{position:relative;margin:0 auto;max-width:440px}
.kp-map svg{position:absolute;left:0;top:0;overflow:visible}
.kp-st{position:absolute;width:32px;height:32px;margin:-16px 0 0 -16px;border:0;padding:0;border-radius:50%;background:#22223a;box-shadow:inset 0 0 0 2.5px #403b62;color:#fff;font:900 13px system-ui,sans-serif;cursor:pointer;transition:background .4s,box-shadow .4s,transform .3s}
.kp-st.kp-gold{background:linear-gradient(180deg,#ffe27a,#ffc533);color:#3d2a00;box-shadow:0 0 0 4px #121320}
.kp-st.kp-pass{background:#5f4bb6;box-shadow:0 0 0 4px #121320}
.kp-st.kp-skip{background:#1b1a2c;box-shadow:inset 0 0 0 2px #8a7fd0}
.kp-st.kp-n{color:#ffd34d;font-size:14px}
.kp-st.kp-cur{background:#748ffc;box-shadow:0 0 0 4px #121320,0 0 18px rgba(177,151,252,.7);transform:scale(1.3);animation:kpCur 1.6s ease-in-out infinite alternate}
@keyframes kpCur{to{box-shadow:0 0 0 4px #121320,0 0 0 9px rgba(177,151,252,.18),0 0 26px rgba(177,151,252,.85)}}
.kp-st.kp-pop{animation:kpPop .6s cubic-bezier(.3,1.6,.5,1)}@keyframes kpPop{from{transform:scale(.4)}}
.kp-nm{position:absolute;width:92px;margin-left:-46px;text-align:center;font-size:13px;line-height:1.2;font-weight:600;color:#f1eefb;pointer-events:none}
.kp-nm.kp-dim{color:#8f8aa8}
.kp-nm.kp-me{font-weight:800;color:#d9ccff}
.kp-dots{display:flex;justify-content:center;gap:3px;margin-top:4px}
.kp-dots i{width:7px;height:7px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,211,77,.7)}
.kp-dots i.on{background:linear-gradient(180deg,#ffe27a,#ffc533);box-shadow:none}
.kp-train{position:absolute;left:0;top:0;width:30px;height:30px;border-radius:9px;background:#ffd34d;box-shadow:0 4px 14px rgba(255,211,77,.55);display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2}
.kp-card{position:absolute;left:14px;right:14px;bottom:calc(18px + env(safe-area-inset-bottom,0px));padding:16px 18px;border-radius:20px;background:rgba(29,27,51,.97);box-shadow:inset 0 0 0 1.5px #3a3460,0 20px 40px -10px #000;animation:kpUp .5s cubic-bezier(.2,1,.3,1) both;z-index:3}
@keyframes kpUp{from{transform:translateY(30px);opacity:0}}
.kp-tag{font-size:12px;font-weight:800;letter-spacing:.12em;color:#b197fc}
.kp-big{font-family:var(--kr-serif,Georgia,serif);font-size:28px;font-weight:600;margin-top:2px}
.kp-pips{display:flex;gap:6px;margin-top:10px}
.kp-pips i{width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 2px #ffd34d;color:#3d2a00;font:normal 900 12px/24px system-ui,sans-serif;text-align:center}
.kp-pips i.on{background:linear-gradient(180deg,#ffe27a,#ffc533)}
.kp-bd{position:absolute;inset:0;border:0;background:rgba(8,8,14,.55);z-index:4;cursor:pointer}
.kp-sh{position:absolute;left:0;right:0;bottom:0;max-height:70%;overflow-y:auto;padding:20px 20px calc(26px + env(safe-area-inset-bottom,0px));border-radius:24px 24px 0 0;background:#1d1c2c;box-shadow:0 -1px 0 #34314c,0 -20px 40px -10px #000;z-index:5;animation:kpSh .35s cubic-bezier(.2,1,.3,1) both}
@keyframes kpSh{from{transform:translateY(100%)}}
.kp-ws{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
.kp-w{padding:6px 11px;border-radius:999px;font-size:15px;font-weight:600;background:#262536;color:#8f8aa8}
.kp-w.f{background:rgba(255,211,77,.16);color:#ffe08a}
.kp-w.m{background:rgba(177,151,252,.18);color:#d9ccff}
.kp-go{display:block;margin:18px auto 0;padding:12px 26px;border:0;border-radius:999px;background:linear-gradient(180deg,#9775fa,#7048e8);color:#fff;font:inherit;font-size:16px;font-weight:700;box-shadow:0 8px 20px -8px rgba(112,72,232,.8);cursor:pointer;-webkit-tap-highlight-color:transparent}
.kp-go:active{transform:scale(.96)}
.kp-burst{position:absolute;width:0;height:0;pointer-events:none;z-index:1}
.kp-burst b{position:absolute;left:-40px;top:-40px;width:80px;height:80px;border-radius:50%;box-shadow:0 0 0 3px #ffd34d,0 0 30px rgba(255,211,77,.8);animation:kpRing .9s cubic-bezier(.2,.8,.3,1) both}
.kp-burst b+b{animation-delay:.18s;box-shadow:0 0 0 2px #b197fc,0 0 24px rgba(177,151,252,.7)}
@keyframes kpRing{from{transform:scale(.3);opacity:1}to{transform:scale(1.9);opacity:0}}
.kp-burst i{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:#ffe27a;box-shadow:0 0 8px #ffd34d;animation:kpSpark .8s cubic-bezier(.2,.8,.3,1) both}
@keyframes kpSpark{from{transform:rotate(var(--a)) translateY(0) scale(1.2)}to{transform:rotate(var(--a)) translateY(-58px) scale(0);opacity:.2}}
.kp-st.kp-land{animation:kpLand .8s cubic-bezier(.3,1.7,.5,1)}@keyframes kpLand{0%{transform:scale(.6)}45%{transform:scale(1.75)}100%{transform:scale(1.3)}}
.kp-ov.kp-slide .kp-map{animation:kpSlide .6s cubic-bezier(.2,1,.3,1) both}@keyframes kpSlide{from{transform:translateX(70%);opacity:0}}
.kp-ov.kp-slide.kp-back .kp-map,body.ui-rtl .kp-ov.kp-slide .kp-map{animation-name:kpSlideB}@keyframes kpSlideB{from{transform:translateX(-70%);opacity:0}}
body.ui-rtl .kp-ov.kp-slide.kp-back .kp-map{animation-name:kpSlide}
.kp-ov.kp-slide .kp-hd.kp-keep .kp-tt{animation:none}
.kp-ov.kp-slide .kp-tt{animation:kpUp .5s cubic-bezier(.2,1,.3,1) both}
@media (prefers-reduced-motion:reduce){.kp-burst,.kp-ov.kp-slide .kp-map,.kp-ov.kp-slide .kp-tt,.kp-st.kp-land{display:none;animation:none}}
@media (prefers-reduced-motion:reduce){.kp-ov,.kp-ov.kp-out,.kp-st,.kp-st.kp-cur,.kp-st.kp-pop,.kp-card,.kp-sh{animation:none;transition:none}}
`;
  let ov = null, timers = [];
  const later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  function close(done) {
    timers.forEach(clearTimeout); timers = [];
    const o = ov; ov = null;
    if (!o) { if (done) done(); return; }
    if (still()) { o.remove(); if (done) done(); return; }
    o.classList.add('kp-out');
    setTimeout(function () { o.remove(); if (done) done(); }, 330);
  }
  function styleOnce() { if (document.getElementById('kpCss')) return; const s = document.createElement('style'); s.id = 'kpCss'; s.textContent = CSS; document.head.appendChild(s); }
  const TRAIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3d2a00" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M8 21l2-4M16 21l-2-4M5 11h14"/></svg>';
  const offsetOk = function () { try { return !!(root.CSS && CSS.supports && CSS.supports('offset-path', 'path("M0 0 L1 1")')); } catch (e) { return false; } };
  // a station's state on the map
  function stateOf(V, i) {
    if (i === V.at) return 'cur';
    const p = root.KW_PATHV.prog(i);
    if (p.tot && p.fr >= p.tot) return 'gold';
    if (i < V.at) return p.tot && p.fr >= p.need && p.met >= p.tot ? 'pass' : 'skip';   // (behind the train and not done: the start, or a ride elsewhere, "Ride here")
    return 'next';
  }
  // the overlay, one line drawn: { el, sc, map, st(i): its button, setSt(i, s), train(i, ms), cam(i, ms), done(i, ms), card(html) }
  function draw(V, line, o) {
    styleOnce();
    if (ov) { timers.forEach(clearTimeout); timers = []; ov.remove(); ov = null; }
    const el = document.createElement('div');
    el.className = 'kp-ov';
    if (o.still) { el.style.animation = 'none'; el.classList.add('kp-slide'); if (o.back) el.classList.add('kp-back'); }
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', T('Your path'));
    const idx = []; V.st.forEach(function (s, i) { if (s.line === line) idx.push(i); });
    el.innerHTML = '<div class="kp-hd' + (o.browse ? ' kp-keep' : '') + '">' + (o.browse ? '<div class="kp-row"><div class="kp-tt">' + esc(T('Your path')) + '</div><button type="button" class="kp-x" aria-label="' + esc(T('Close')) + '">✕</button></div>' +
      '<div class="kp-tabs">' + V.lines.map(function (n, li) { return '<button type="button" class="kp-tab' + (li === line ? ' on' : '') + '" data-l="' + li + '">' + esc(n) + '</button>'; }).join('') + '</div>'
      : '<div class="kp-row"><div class="kp-tt">' + esc(V.lines[line] || '') + '</div></div>') + '</div><div class="kp-sc"><div class="kp-map"></div></div>';
    document.body.appendChild(el);
    ov = el;
    const sc = el.querySelector('.kp-sc'), map = el.querySelector('.kp-map');
    const W = Math.min(440, sc.clientWidth || 390), cols = [.16, .385, .61, .835].map(function (f) { return Math.round(W * f); }), RH = 112, TOP = 54;
    const pts = idx.map(function (gi, k) { const r = Math.floor(k / 4), c = k % 4; return [cols[r % 2 ? 3 - c : c], TOP + r * RH]; });
    const H = TOP + Math.ceil(idx.length / 4) * RH + 40 + (o.browse ? 0 : 150);
    map.style.height = H + 'px';
    // the track: straight along a row, a half circle at its end; sampled, so the train runs it (offset-path) and its length is known
    const poly = [pts[0]], at = [0]; let len = 0;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], seg = [];
      if (a[1] === b[1]) seg.push(b);
      else { const right = a[0] > W / 2, r = (b[1] - a[1]) / 2; for (let q = 1; q <= 16; q++) { const th = -Math.PI / 2 + Math.PI * q / 16; seg.push([a[0] + (right ? 1 : -1) * r * Math.cos(th), a[1] + r + r * Math.sin(th)]); } }
      seg.forEach(function (p) { const l = poly[poly.length - 1]; len += Math.hypot(p[0] - l[0], p[1] - l[1]); poly.push(p); });
      at.push(len);
    }
    const pct = at.map(function (x) { return len ? 100 * x / len : 0; });
    const d = pts.length ? 'M ' + poly.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L ') : '';
    let html = '<svg width="' + W + '" height="' + H + '" aria-hidden="true"><path d="' + d + '" fill="none" stroke="#2f2c48" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path class="kp-done" d="' + d + '" fill="none" stroke="#b197fc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="0 100"/></svg>';
    idx.forEach(function (gi, k) {
      const p = pts[k];
      html += '<button type="button" class="kp-st" data-i="' + gi + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px" aria-label="' + esc(V.st[gi].name) + '"></button>' +
        '<div class="kp-nm" data-n="' + gi + '" style="left:' + p[0] + 'px;top:' + (p[1] + 24) + 'px">' + esc(V.st[gi].name) + '</div>';
    });
    html += '<div class="kp-train">' + TRAIN + '</div>';
    map.innerHTML = html;
    const train = map.querySelector('.kp-train'), donePath = map.querySelector('.kp-done'), useOff = offsetOk() && d;
    if (useOff) { train.style.offsetPath = 'path("' + d + '")'; train.style.offsetRotate = '0deg'; train.style.offsetAnchor = '50% 125%'; }
    const K = function (gi) { return idx.indexOf(gi); };
    const api = {
      el: el, sc: sc, map: map, idx: idx,
      setSt: function (gi, s, pop) {
        const b = map.querySelector('.kp-st[data-i="' + gi + '"]'), n = map.querySelector('.kp-nm[data-n="' + gi + '"]');
        if (!b) return;
        b.className = 'kp-st kp-' + s + (pop ? ' kp-pop' : '');
        const nf = s === 'next' || s === 'skip' ? root.KW_PATHV.prog(gi).fr : 0;   // (the owner) a station's friends so far, in gold
        b.textContent = s === 'gold' || s === 'pass' ? '✓' : nf > 0 ? String(nf) : '';
        b.classList.toggle('kp-n', nf > 0);
        n.className = 'kp-nm' + (s === 'next' || s === 'skip' ? ' kp-dim' : '') + (s === 'cur' ? ' kp-me' : '');
        const old = n.querySelector('.kp-dots'); if (old) old.remove();
        if (s === 'cur' && o.dots !== false) { const p = root.KW_PATHV.prog(gi), f = Math.min(p.fr, p.need); n.insertAdjacentHTML('beforeend', '<div class="kp-dots">' + Array.from({ length: p.need }, function (x, q) { return '<i' + (q < f ? ' class="on"' : '') + '></i>'; }).join('') + '</div>'); }
      },
      train: function (gi, ms) {
        const k = Math.max(0, K(gi)), p = pts[k] || [0, 0];
        train.style.transition = ms ? (useOff ? 'offset-distance ' : 'left ' + ms + 'ms cubic-bezier(.45,0,.25,1), top ') + ms + 'ms cubic-bezier(.45,0,.25,1)' : 'none';
        if (useOff) train.style.offsetDistance = pct[k] + '%';
        else { train.style.left = (p[0] - 15) + 'px'; train.style.top = (p[1] - 42) + 'px'; }
        donePath.style.transition = ms ? 'stroke-dasharray ' + ms + 'ms cubic-bezier(.45,0,.25,1)' : 'none';
        donePath.setAttribute('stroke-dasharray', pct[k] + ' 100');
      },
      cam: function (gi, ms) {   // the station near the middle of the view (a little above it: room for a card under it)
        const k = Math.max(0, K(gi)), y = (pts[k] || [0, 0])[1], to = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, y - sc.clientHeight * 0.4));
        if (!ms || still()) { sc.scrollTop = to; return; }
        const from = sc.scrollTop, t0 = performance.now(), ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
        const step = function (t) { if (ov !== el) return; const x = Math.min(1, (t - t0) / ms); sc.scrollTop = from + (to - from) * ease(x); if (x < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      },
      arrive: function (gi) {
        const b = map.querySelector('.kp-st[data-i="' + gi + '"]'), k = K(gi), p = pts[k];
        if (!b || !p) return;
        b.className = 'kp-st kp-cur kp-land'; b.textContent = '';
        setTimeout(function () { b.classList.remove('kp-land'); }, 900);
        if (!still()) {
          const bu = document.createElement('div'); bu.className = 'kp-burst'; bu.style.left = p[0] + 'px'; bu.style.top = p[1] + 'px';
          bu.innerHTML = '<b></b><b></b>' + Array.from({ length: 12 }, function (x, q) { return '<i style="--a:' + (q * 30) + 'deg;animation-delay:' + (q % 2 ? 80 : 0) + 'ms"></i>'; }).join('');
          map.appendChild(bu); setTimeout(function () { bu.remove(); }, 1400);
        }
        try {   // a chime (sound.js: only while the shared sound runs)
          const S = root.KW_SND, c = S && S.live && S.live();
          if (c) [523.25, 659.25, 783.99, 1046.5].forEach(function (hz, q) {
            const o2 = c.createOscillator(), g = c.createGain(), t = c.currentTime + q * .09;
            o2.type = 'sine'; o2.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .7);
            o2.connect(g); g.connect(S.out(c)); o2.start(t); o2.stop(t + .75);
          });
        } catch (e) {}
        const n = map.querySelector('.kp-nm[data-n="' + gi + '"]');
        if (n) { n.className = 'kp-nm kp-me'; if (o.dots !== false) { const old = n.querySelector('.kp-dots'); if (old) old.remove(); const pr = root.KW_PATHV.prog(gi), f = Math.min(pr.fr, pr.need); n.insertAdjacentHTML('beforeend', '<div class="kp-dots">' + Array.from({ length: pr.need }, function (x, q) { return '<i' + (q < f ? ' class="on"' : '') + '></i>'; }).join('') + '</div>'); } }
      },
      card: function (h) { const old = el.querySelector('.kp-card'); if (old) old.remove(); if (h) el.insertAdjacentHTML('beforeend', '<div class="kp-card">' + h + '</div>'); }
    };
    return api;
  }
  // the player's own look: the line of the station they are at, the view on it; tabs for the other lines; a tap: its words
  function open(done, moved) {
    const V = root.KW_PATHV && root.KW_PATHV.view();
    if (!V) return false;
    V.moved = moved || done;
    let cur = -1;
    const show = function (line) {   // (the owner) a tab: the new line slides in over the old one, never the page under it
      const M = draw(V, line, { browse: true, still: cur >= 0, back: line < cur });
      cur = line;
      M.idx.forEach(function (gi) { M.setSt(gi, stateOf(V, gi)); });
      const here = M.idx.indexOf(V.at) >= 0;
      M.train(here ? V.at : M.idx[0], 0);
      M.map.querySelector('.kp-train').style.display = here ? '' : 'none';
      M.cam(here ? V.at : M.idx[0], 0);
      M.el.querySelector('.kp-x').onclick = function () { close(done); };
      M.el.querySelectorAll('.kp-tab').forEach(function (b) { b.onclick = function () { show(+b.dataset.l); }; });
      M.map.querySelectorAll('.kp-st').forEach(function (b) { b.onclick = function () { sheet(M, V, +b.dataset.i); }; });
    };
    show(V.st[V.at] ? V.st[V.at].line : 0);
    return true;
  }
  function sheet(M, V, gi) {
    const s = stateOf(V, gi), ws = root.KW_PATHV.words(gi);
    const canGo = s !== 'cur' && root.KW_PATHV.go && !root.KW_PATHV.passed(gi);   // (the owner) any station not passed: the train can go there
    const tag = s === 'cur' ? T('You are here') : s === 'gold' ? T('All friends') : s === 'pass' ? T('Passed') : s === 'skip' ? T('Skipped') : T('Coming up');
    const bd = document.createElement('button'); bd.type = 'button'; bd.className = 'kp-bd'; bd.setAttribute('aria-label', T('Close'));
    const sh = document.createElement('div'); sh.className = 'kp-sh';
    sh.innerHTML = '<div class="kp-tag">' + esc(tag) + '</div><div class="kp-big">' + esc(V.st[gi].name) + '</div>' +
      '<div class="kp-ws">' + ws.map(function (w) { return '<span class="kp-w ' + w.s + '">' + esc(w.t) + '</span>'; }).join('') + '</div>' +
      (canGo ? '<button type="button" class="kp-go">🚂 ' + esc(T('Ride here')) + '</button>' : '');
    const gone = function () { bd.remove(); sh.remove(); };
    bd.onclick = gone; sh.onclick = gone;
    const gb = sh.querySelector('.kp-go');
    if (gb) gb.onclick = function (e) { e.stopPropagation(); const mv = root.KW_PATHV.go(gi); if (mv) rideTo(mv, V.moved); else gone(); };
    M.el.appendChild(bd); M.el.appendChild(sh);
  }
  // (the owner) "Ride here": the train rides from where it was to the station picked (another line: from that line's end
  // nearest), arrives with the usual reward, "You are here"
  function rideTo(mv, done) {
    const V = root.KW_PATHV && root.KW_PATHV.view();
    if (!V || !V.st[mv.to]) { close(done); return; }
    const a = mv.from, b = mv.to, same = !!V.st[a] && V.st[a].line === V.st[b].line;
    const M = draw(V, V.st[b].line, { browse: false }), Q = still() ? 0 : 1;
    M.idx.forEach(function (gi) { M.setSt(gi, gi === b ? 'next' : stateOf(V, gi)); });
    const from = same ? a : a < b ? M.idx[0] : M.idx[M.idx.length - 1];
    M.train(from, 0); M.cam(from, 0);
    const run = Math.min(3000, 900 + Math.abs(b - from) * 200);
    later(500 * Q, function () { M.train(b, run * Q); M.cam(b, run * Q); });
    later((500 + run) * Q + 100, function () {
      M.arrive(b);
      later(500 * Q, function () { M.card('<div class="kp-tag">' + esc(T('You are here')) + ' · ' + esc(V.st[b].sub) + '</div><div class="kp-big">' + esc(V.st[b].name) + '</div>'); });
    });
    scene(M, (500 + run) * Q + 3400, done);
  }
  // a scene: on by itself (ms), a tap ends it sooner
  function scene(M, ms, done) {
    let over = false;
    const end = function () { if (over) return; over = true; close(done); };
    later(ms, end);
    later(900, function () { if (M.el === ov) M.el.addEventListener('click', end); });
  }
  // where a new game starts (the owner): the line drawn, the train runs from its first station to the player's; the
  // stations it passes are skipped (a ring); "Start here"
  function start(done) {
    const V = root.KW_PATHV && root.KW_PATHV.view();
    if (!V || !V.st[V.at]) { if (done) done(); return false; }
    const to0 = V.at, line0 = V.st[to0].line, thru = line0 > 0 && V.st[to0 - 1] && V.st[to0 - 1].line !== line0;   // the line's first station: the train rides through the line before
    const to = thru ? to0 - 1 : to0, line = V.st[to].line, M = draw(V, line, { browse: false }), first = M.idx[0];
    M.idx.forEach(function (gi) { M.setSt(gi, gi === to ? 'next' : gi < to ? 'next' : stateOf(V, gi)); });
    M.train(first, 0); M.cam(first, 0);
    const run = Math.min(3200, 600 + (to - first) * 220), Q = still() ? 0 : 1;
    later(700 * Q, function () {
      M.train(to, run * Q); M.cam(to, run * Q);
      M.idx.forEach(function (gi) { if (gi < to) later(run * Q * (gi - first + 1) / Math.max(1, to - first + 1), function () { M.setSt(gi, stateOf(V, gi)); }); });
    });
    const here = function (N) {
      N.arrive(to0);
      later(500 * Q, function () { N.card('<div class="kp-tag">' + esc(T('Start here')) + ' · ' + esc(V.st[to0].sub) + '</div><div class="kp-big">' + esc(V.st[to0].name) + '</div>'); });
    };
    later((700 + run) * Q + 100, function () {
      if (!thru) { here(M); return; }
      M.setSt(to, stateOf(V, to));
      later(400 * Q, function () {   // the next line slides in, the train at its first station: the player's
        const N = draw(V, line0, { browse: false, still: true });
        N.idx.forEach(function (gi) { N.setSt(gi, gi === to0 ? 'next' : stateOf(V, gi)); });
        N.train(to0, 0); N.cam(to0, 0);
        later(650 * Q, function () { here(N); });
        scene(N, 650 * Q + 4800, done);
      });
    });
    if (!thru) scene(M, (700 + run) * Q + 4800, done);
    return true;
  }
  // the next stop (the owner): the station's 6 friends fill, it turns passed (✓), the train rides on to the next one
  function next(mv, done) {
    const V = root.KW_PATHV && root.KW_PATHV.view();
    if (!V || !mv || !V.st[mv.from] || !V.st[mv.to]) { if (done) done(); return false; }
    const a = mv.from, b = mv.to, same = V.st[a].line === V.st[b].line;
    const M = draw(V, V.st[b].line, { browse: false, dots: false }), Q = still() ? 0 : 1;
    M.idx.forEach(function (gi) { M.setSt(gi, gi === b ? 'next' : gi >= (same ? a : b) && gi < b ? 'cur' : stateOf(V, gi)); });
    const from = same ? a : M.idx[0];
    if (same) M.idx.forEach(function (gi) { if (gi > a && gi < b) M.setSt(gi, 'next'); });
    M.train(from, 0); M.cam(from, 0);
    const pa = root.KW_PATHV.prog(a);
    M.card('<div class="kp-tag">' + esc(T('Station passed')) + '</div><div class="kp-big">' + esc(V.st[a].name) + ' ✓</div><div class="kp-pips">' +
      Array.from({ length: pa.need }, function () { return '<i>✓</i>'; }).join('') + '</div>');
    const pips = M.el.querySelectorAll('.kp-pips i');
    pips.forEach(function (p, q) { later((300 + q * 140) * Q, function () { p.classList.add('on'); }); });
    const t1 = (300 + pips.length * 140 + 500) * Q;
    later(t1, function () { for (let gi = from; gi < b; gi++) if (M.idx.indexOf(gi) >= 0) M.setSt(gi, stateOf(V, gi) === 'cur' ? 'pass' : stateOf(V, gi), gi === a); M.card(''); });
    const run = Math.min(3000, 1400 + (b - from - 1) * 200);
    later(t1 + 400 * Q, function () { M.train(b, run * Q); M.cam(b, run * Q); });
    later(t1 + (400 + run) * Q + 100, function () {
      M.arrive(b);
      later(500 * Q, function () { M.card('<div class="kp-tag">' + esc(T('Next stop')) + '</div><div class="kp-big">' + esc(V.st[b].name) + '</div>'); });
    });
    scene(M, t1 + (400 + run) * Q + 3400, done);
    return true;
  }
  root.KW_PATHMAP = { open: open, start: start, next: next, close: close, on: function () { return !!ov; } };
})(typeof self !== 'undefined' ? self : this);
