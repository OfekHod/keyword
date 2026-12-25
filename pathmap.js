// KeyWord: the path's map (the owner's pick: D, a metro map). One view for everything: the player's own look (from the
// station's name on the tickets), where a new game starts (start) and the next stop at a ride's end (next). A line's stations
// in rows of four that snake; each station its own small picture (stationpics.js: the owner), dark until the train has been
// there, in full colour once passed; its state in its rim (gold ✓ all friends, purple ✓ passed, thin: skipped, glowing: here); the station you are at: its friends as 6 small dots. A tap on a station:
// its words (gold friends, purple met, gray not yet). No riding another station (the owner: only the progression for now).
// Data: app.js KW_PATHV.
(function (root) {
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  const still = function () { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  const CSS = `
.kp-ov{position:fixed;inset:0;z-index:9000;background:#121320;color:#f1eefb;display:flex;flex-direction:column;font-family:inherit;animation:kpIn .35s ease both}
@keyframes kpIn{from{opacity:0}}
.kp-ov.kp-now{animation:none}.kp-ov.kp-out{animation:kpOut .35s ease both}@keyframes kpOut{to{opacity:0}}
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
.kp-map>svg{position:absolute;left:0;top:0;overflow:visible}
.kp-st{position:absolute;width:54px;height:54px;margin:-27px 0 0 -27px;border:0;padding:0;border-radius:50%;background:#22223a;box-shadow:0 0 0 3px #3a3560,0 0 0 6px #121320;color:#fff;font:900 12px system-ui,sans-serif;cursor:pointer;transition:background .4s,box-shadow .6s,transform .3s}
.kp-st>span{position:absolute;inset:0;border-radius:50%;overflow:hidden}
.kp-st img{width:100%;height:100%;object-fit:cover;filter:grayscale(1) brightness(.42) contrast(.9);transition:filter .9s ease}
.kp-st>span::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 2px 2px rgba(255,255,255,.25),inset 0 -4px 8px rgba(0,0,0,.3)}
.kp-st>em{position:absolute;z-index:1;right:-5px;bottom:-4px;min-width:20px;height:20px;padding:0 4px;box-sizing:border-box;border-radius:10px;font:900 12px/20px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 3px #121320}
.kp-st>em:empty{display:none}
.kp-st.kp-gold img,.kp-st.kp-pass img,.kp-st.kp-cur img{filter:none}
.kp-st.kp-skip img{filter:grayscale(.55) brightness(.62)}
.kp-st.kp-gold{box-shadow:0 0 0 3.5px #ffd34d,0 0 18px 3px rgba(255,211,77,.45)}
.kp-st.kp-gold>em{background:linear-gradient(180deg,#ffe27a,#ffc533);color:#3d2a00}
.kp-st.kp-pass{box-shadow:0 0 0 3.5px #9775fa,0 0 16px 2px rgba(151,117,250,.4)}
.kp-st.kp-pass>em{background:#7c5cf0;color:#fff}
.kp-st.kp-skip{box-shadow:0 0 0 2px #6f66a8,0 0 0 6px #121320}
.kp-st.kp-n>em{background:#2a2440;color:#ffd34d}
.kp-st.kp-cur{box-shadow:0 0 0 4px #b197fc,0 0 22px rgba(177,151,252,.75);transform:scale(1.16);animation:kpCur 1.6s ease-in-out infinite alternate}
@keyframes kpCur{to{box-shadow:0 0 0 4px #cbb8ff,0 0 0 10px rgba(177,151,252,.2),0 0 32px rgba(177,151,252,.95)}}
.kp-st.kp-pop{animation:kpPop .6s cubic-bezier(.3,1.6,.5,1)}@keyframes kpPop{from{transform:scale(.4)}}
.kp-nm{position:absolute;width:84px;margin-left:-42px;text-align:center;font-size:13px;line-height:1.2;font-weight:600;color:#f1eefb;pointer-events:none}
.kp-nm.kp-dim{color:#8f8aa8}
.kp-nm.kp-me{font-weight:800;color:#d9ccff}
.kp-dots{display:flex;justify-content:center;gap:3px;margin-top:4px}
.kp-dots i{width:7px;height:7px;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,211,77,.7)}
.kp-dots i.on{background:linear-gradient(180deg,#ffe27a,#ffc533);box-shadow:none}
.kp-train{position:absolute;left:0;top:0;width:30px;height:30px;border-radius:9px;background:#ffd34d;box-shadow:0 4px 14px rgba(255,211,77,.55);display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:2}
.kp-fin{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,#4a3a86 0,#231d42 42%,#0e0d1a 82%);overflow:hidden;animation:kpIn .4s ease both}
.kp-fin.kp-off{background:transparent;transition:background .5s}.kp-fin.kp-off>*:not(.kp-fp){opacity:0;transition:opacity .3s}
.kp-fr{position:absolute;left:50%;top:42%;width:170vmax;height:170vmax;margin:-85vmax;background:repeating-conic-gradient(rgba(255,211,77,.2) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 46%);mask:radial-gradient(circle,#000 8%,transparent 46%);animation:kpRays 24s linear infinite,kpIn 1s .3s both}
@keyframes kpRays{to{transform:rotate(1turn)}}
.kp-fp{position:relative;flex:none;width:206px;height:206px;margin:62px 0 58px}
.kp-fp>span{position:absolute;inset:13px;border-radius:50%;overflow:hidden;background:#fbe3bd;box-shadow:0 0 70px 10px rgba(255,211,77,.4),0 20px 40px -10px #000;animation:kpFpic .8s .15s cubic-bezier(.25,1.5,.4,1) both}
.kp-fp img{width:100%;height:100%;object-fit:cover;display:block}
@keyframes kpFpic{0%{transform:scale(0) rotate(-14deg)}100%{transform:none}}
.kp-fp svg{position:absolute;inset:0;transform:rotate(-90deg);overflow:visible}
.kp-fp circle{fill:none;stroke:#ffd34d;stroke-width:7;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;filter:drop-shadow(0 0 8px rgba(255,211,77,.8));transition:stroke-dashoffset .24s ease-out}
.kp-ff{position:absolute;left:0;top:0;width:52px;height:52px;margin:-26px;border-radius:50%;overflow:hidden;background:#231d38;box-shadow:0 0 0 3px #ffd34d,0 6px 16px rgba(0,0,0,.5);transform:scale(0);transition:transform .5s cubic-bezier(.3,1.8,.5,1)}
.kp-ff.on{transform:none}
.kp-orb,.kp-fu{animation:kpOrb 40s linear infinite}.kp-orb{position:absolute;inset:0;will-change:transform}.kp-fu{position:absolute;left:50%;top:50%;animation-direction:reverse}.kp-fa{position:absolute;inset:0;transform:translate(var(--x),var(--y));pointer-events:none}@keyframes kpOrb{to{transform:rotate(360deg)}}   /* (the owner) the friends float slowly round the picture, each staying upright */
.kp-ff .kr-im{width:100%;height:100%;object-fit:cover;border-radius:50%}.kp-ff .kr-em{object-fit:contain}.kp-ff .kr-lt{width:100%;height:100%;font-size:26px}.kp-ff .kr-lt3,.kp-ff .kr-lt4{font-size:14px!important}
.kp-ftag{position:relative;font-size:13px;font-weight:900;letter-spacing:.2em;color:#ffd34d;animation:kpUp .5s .5s cubic-bezier(.2,1,.3,1) both}
.kp-fnm{position:relative;margin-top:6px;padding:0 20px;text-align:center;font-family:var(--kr-serif,Georgia,serif);font-size:38px;line-height:1.1;font-weight:700;animation:kpUp .5s .6s cubic-bezier(.2,1,.3,1) both}
body.ui-rtl .kp-ftag{letter-spacing:0;font-size:15px}
.kp-card{position:absolute;left:14px;right:14px;bottom:calc(18px + env(safe-area-inset-bottom,0px));padding:16px 18px;border-radius:20px;background:rgba(29,27,51,.97);box-shadow:inset 0 0 0 1.5px #3a3460,0 20px 40px -10px #000;animation:kpUp .5s cubic-bezier(.2,1,.3,1) both;z-index:3}
@keyframes kpUp{from{transform:translateY(30px);opacity:0}}
.kp-tag{font-size:12px;font-weight:800;letter-spacing:.12em;color:#b197fc}
.kp-big{font-family:var(--kr-serif,Georgia,serif);font-size:28px;font-weight:600;margin-top:2px}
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
.kp-st.kp-land{animation:kpLand .8s cubic-bezier(.3,1.7,.5,1)}@keyframes kpLand{0%{transform:scale(.7)}45%{transform:scale(1.42)}100%{transform:scale(1.16)}}
.kp-ov.kp-slide .kp-map{animation:kpSlide .6s cubic-bezier(.2,1,.3,1) both}@keyframes kpSlide{from{transform:translateX(70%);opacity:0}}
.kp-ov.kp-slide.kp-back .kp-map,body.ui-rtl .kp-ov.kp-slide .kp-map{animation-name:kpSlideB}@keyframes kpSlideB{from{transform:translateX(-70%);opacity:0}}
body.ui-rtl .kp-ov.kp-slide.kp-back .kp-map{animation-name:kpSlide}
.kp-ov.kp-slide .kp-hd.kp-keep .kp-tt{animation:none}
.kp-ov.kp-slide .kp-tt{animation:kpUp .5s cubic-bezier(.2,1,.3,1) both}
@media (prefers-reduced-motion:reduce){.kp-burst,.kp-ov.kp-slide .kp-map,.kp-ov.kp-slide .kp-tt,.kp-st.kp-land{animation:none}.kp-burst{display:none}}
@media (prefers-reduced-motion:reduce){.kp-ov,.kp-ov.kp-out,.kp-st,.kp-st.kp-cur,.kp-st.kp-pop,.kp-card,.kp-sh{animation:none;transition:none}}
`;
  let ov = null, timers = [];
  const later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  function close(done, under) {
    timers.forEach(clearTimeout); timers = [];
    const o = ov; ov = null;
    if (!o) { if (done) done(); return; }
    if (still()) { o.remove(); if (done) done(); return; }
    o.classList.add('kp-out');
    if (under && done) done();   // (the next page up under it first: the map fades onto it, never onto an empty card)
    setTimeout(function () { o.remove(); if (!under && done) done(); }, 330);
  }
  function styleOnce() { if (document.getElementById('kpCss')) return; const s = document.createElement('style'); s.id = 'kpCss'; s.textContent = CSS; document.head.appendChild(s); }
  const TRAIN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3d2a00" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M8 21l2-4M16 21l-2-4M5 11h14"/></svg>';
  const offsetOk = function () { try { return !!(root.CSS && CSS.supports && CSS.supports('offset-path', 'path("M0 0 L1 1")')); } catch (e) { return false; } };
  const picOf = function (V, i, big) { const P = root.KW_STATION_PICS, p = P && V.st[i] ? P.of(V.st[i].id)[0] : ''; return p ? '<img src="' + esc(p) + '" alt=""' + (big ? '' : ' loading="lazy"') + ' onerror="this.remove()">' : ''; };
  // a station's state on the map
  function stateOf(V, i) {
    if (i === V.at) return 'cur';
    const p = root.KW_PATHV.prog(i);
    if (p.tot && p.fr >= p.tot) return 'gold';
    if (root.KW_PATHV.passed(i)) return 'pass';   // (ahead of the train too: done before the stations were made anew)
    return i < V.at ? 'skip' : 'next';   // (behind the train and not done: the start, or a ride elsewhere, "Ride here")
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
    const W = Math.min(440, sc.clientWidth || 390), cols = [.16, .385, .61, .835].map(function (f) { return Math.round(W * f); }), RH = 132, TOP = 74;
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
      html += '<button type="button" class="kp-st" data-i="' + gi + '" style="left:' + p[0] + 'px;top:' + p[1] + 'px" aria-label="' + esc(V.st[gi].name) + '"><span>' + picOf(V, gi) + '</span><em></em></button>' +
        '<div class="kp-nm" data-n="' + gi + '" style="left:' + p[0] + 'px;top:' + (p[1] + 35) + 'px">' + esc(V.st[gi].name) + '</div>';
    });
    html += '<div class="kp-train">' + TRAIN + '</div>';
    map.innerHTML = html;
    const train = map.querySelector('.kp-train'), donePath = map.querySelector('.kp-done'), useOff = offsetOk() && d;
    if (useOff) { train.style.offsetPath = 'path("' + d + '")'; train.style.offsetRotate = '0deg'; train.style.offsetAnchor = '50% 205%'; }
    const K = function (gi) { return idx.indexOf(gi); };
    const api = {
      el: el, sc: sc, map: map, idx: idx,
      setSt: function (gi, s, pop) {
        const b = map.querySelector('.kp-st[data-i="' + gi + '"]'), n = map.querySelector('.kp-nm[data-n="' + gi + '"]');
        if (!b) return;
        b.className = 'kp-st kp-' + s + (pop ? ' kp-pop' : '');
        const nf = s === 'next' || s === 'skip' ? root.KW_PATHV.prog(gi).fr : 0;   // (the owner) a station's friends so far, in gold
        b.querySelector('em').textContent = s === 'gold' || s === 'pass' ? '✓' : nf > 0 ? String(nf) : '';
        b.classList.toggle('kp-n', nf > 0);
        n.className = 'kp-nm' + (s === 'next' || s === 'skip' ? ' kp-dim' : '') + (s === 'cur' ? ' kp-me' : '');
        const old = n.querySelector('.kp-dots'); if (old) old.remove();
        if (s === 'cur' && o.dots !== false) { const p = root.KW_PATHV.prog(gi), f = Math.min(p.fr, p.need); n.insertAdjacentHTML('beforeend', '<div class="kp-dots">' + Array.from({ length: p.need }, function (x, q) { return '<i' + (q < f ? ' class="on"' : '') + '></i>'; }).join('') + '</div>'); }
      },
      train: function (gi, ms) {
        const k = Math.max(0, K(gi)), p = pts[k] || [0, 0];
        train.style.transition = ms ? (useOff ? 'offset-distance ' : 'left ' + ms + 'ms cubic-bezier(.45,0,.25,1), top ') + ms + 'ms cubic-bezier(.45,0,.25,1)' : 'none';
        if (useOff) train.style.offsetDistance = pct[k] + '%';
        else { train.style.left = (p[0] - 15) + 'px'; train.style.top = (p[1] - 63) + 'px'; }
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
        b.className = 'kp-st kp-cur kp-land'; b.querySelector('em').textContent = '';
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
    sh.innerHTML = '<div class="kp-tag">' + esc(tag) + '</div><div class="kp-big">' + esc(V.st[gi].goal) + '</div>' +
      '<div class="kp-ws">' + ws.map(function (w) { return '<span class="kp-w ' + w.s + '">' + esc(w.t) + '</span>'; }).join('') + '</div>' +
      (canGo ? '<button type="button" class="kp-go">🚂 ' + esc(T('Ride here')) + '</button>' : root.KW_PATHV.talk && root.KW_PATHV.talk(V.st[gi].id) && root.KW_PATHV.passed(gi) ? '<button type="button" class="kp-go kp-talk">🎭 ' + esc(T('The talk')) + '</button>' : '');   // (a station passed: its talk again)
    const gone = function () { bd.remove(); sh.remove(); };
    bd.onclick = gone; sh.onclick = gone;
    const gb = sh.querySelector('.kp-go');
    if (gb) gb.onclick = function (e) { e.stopPropagation(); if (gb.classList.contains('kp-talk')) { gone(); root.KW_APP.talkAgain(V.st[gi].id); return; } const mv = root.KW_PATHV.go(gi); if (mv) rideTo(mv, V.moved); else gone(); };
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
      later(500 * Q, function () { M.card('<div class="kp-tag">' + esc(T('You are here')) + ' · ' + esc(V.st[b].sub) + '</div><div class="kp-big">' + esc(V.st[b].goal) + '</div>'); });
    });
    scene(M, (500 + run) * Q + 3400, done);
  }
  // a scene: on by itself (ms), a tap ends it sooner
  function scene(M, ms, done, under) {
    let over = false;
    const end = function () { if (over) return; over = true; close(done, under); };
    later(ms, end);
    later(900, function () { if (M.el === ov) M.el.addEventListener('click', end); });
  }
  // where a new game starts (the owner): the page of the player's own level, the train coming in at their station; never a
  // ride through the levels or the stations before it. "Start here", then on by itself; short: the first word waits for it
  function start(done) {
    const V = root.KW_PATHV && root.KW_PATHV.view();
    if (!V || !V.st[V.at]) { if (done) done(); return false; }
    const to = V.at, M = draw(V, V.st[to].line, { browse: false }), from = Math.max(M.idx[0], to - 1), Q = still() ? 0 : 1, run = from < to ? 600 : 0;
    M.el.classList.add('kp-now');   // (at once, no fade: the card made ready under it never shows through)
    M.idx.forEach(function (gi) { M.setSt(gi, gi === to ? 'next' : stateOf(V, gi)); });
    M.train(from, 0); M.cam(from, 0);
    if (run) later(300 * Q, function () { M.train(to, run * Q); M.cam(to, run * Q); });
    later((400 + run) * Q, function () {
      M.arrive(to);
      later(300 * Q, function () { M.card('<div class="kp-tag">' + esc(T('Start here')) + ' · ' + esc(V.st[to].sub) + '</div><div class="kp-big">' + esc(V.st[to].goal) + '</div>'); });
    });
    scene(M, (400 + run) * Q + 2900, done, true);
    return true;
  }
  // (the owner: three sizes of reward) the big one, a station finished: its picture springs up over the whole screen, its
  // friends come and sit around it one by one, a gold ring closing with each; the last one: fireworks and a fanfare. Then the
  // picture flies to its place on the map, which lights up. A tap goes on at once.
  function snd(list, type, vol, len) {   // [[hz, at, share]] on the game's shared sound
    try {
      const S = root.KW_SND, c = S && S.live && S.live(); if (!c) return;
      if (root.KW_APP && root.KW_APP.data && root.KW_APP.data().muted) return;
      list.forEach(function (n) {
        const o2 = c.createOscillator(), g = c.createGain(), t = c.currentTime + (n[1] || 0);
        o2.type = type || 'sine'; o2.frequency.value = n[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((vol || .05) * (n[2] || 1), t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + (len || .7));
        o2.connect(g); g.connect(S.out(c)); o2.start(t); o2.stop(t + (len || .7) + .05);
      });
    } catch (e) { /* no sound */ }
  }
  function finish(M, V, gi, then) {
    const F = root.KW_APP && root.KW_APP.face, all = root.KW_PATHV.friends ? root.KW_PATHV.friends(gi) : [], noPic = function (id) { return F && /kr-lt/.test(F(id)) ? 1 : 0; };
    const fr = all.slice().sort(function (a, b) { return noPic(a) - noPic(b); }).slice(0, 6), n = fr.length, fin = document.createElement('div');   // (the words with a picture first)
    fin.className = 'kp-fin';
    fin.innerHTML = '<i class="kp-fr"></i><div class="kp-ftag">' + esc(T('STATION COMPLETE')) + '</div><div class="kp-fnm">' + esc(T('You can now:')) + '<br>' + esc(V.st[gi].goal) + '</div><div class="kp-fp"><span>' + picOf(V, gi, true) + '</span><div class="kp-orb"><svg viewBox="0 0 206 206" aria-hidden="true"><circle cx="103" cy="103" r="99" pathLength="100"/></svg>' +
      fr.map(function (id, q) { const a = -Math.PI / 2 + q * 2 * Math.PI / Math.max(1, n); return '<div class="kp-fa" style="--x:' + Math.round(Math.cos(a) * 118) + 'px;--y:' + Math.round(Math.sin(a) * 118) + 'px"><div class="kp-fu"><div class="kp-ff">' + (F ? F(id) : '') + '</div></div></div>'; }).join('') + '</div></div>';
    M.el.appendChild(fin);
    snd([[98, 0], [196, .02, .6], [392, .05, .5]], 'triangle', .11, 1);
    const ring = fin.querySelector('circle'), T0 = 850, GAP = 170;
    fin.querySelectorAll('.kp-ff').forEach(function (f, q) {
      later(T0 + q * GAP, function () { f.classList.add('on'); ring.style.strokeDashoffset = 100 - 100 * (q + 1) / n; snd([[523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12][q] / 12), 0], [1046.5 * Math.pow(2, [0, 2, 4, 7, 9, 12][q] / 12), .02, .3]], 'sine', .08, .45); });
    });
    const t1 = T0 + n * GAP + 150;
    later(t1, function () {
      ring.style.strokeDashoffset = 0;
      const live = root.KW_FIREWORKS ? root.KW_FIREWORKS(fin, { z: 1, station: true }) : null;
      if (live) live.forEach(function (g) { snd(g[0], g[1], g[2], g[3]); });   // the fanfare (on a phone: in the fireworks' recording)
    });
    let gone = false;
    const off = function () {
      if (gone || ov !== M.el) return; gone = true;
      if (root.KW_FIREWORKS_OFF) root.KW_FIREWORKS_OFF();   // (nothing of it sounds on over the map)
      const p = fin.querySelector('.kp-fp'), to = M.map.querySelector('.kp-st[data-i="' + gi + '"]');
      fin.classList.add('kp-off');
      if (p && to && p.animate) {
        const a = p.getBoundingClientRect(), b = to.getBoundingClientRect(), k = b.width / a.width;
        p.querySelectorAll('.kp-ff,svg').forEach(function (x) { x.style.transition = 'opacity .2s'; x.style.opacity = '0'; });
        p.animate([{ transform: 'none' }, { transform: 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(' + k + ')' }], { duration: 560, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
      }
      later(560, function () { fin.remove(); snd([[783.99, 0], [1567.98, .05, .5]], 'sine', .07, .5); then(); });
    };
    later(700, function () { fin.addEventListener('click', function (e) { e.stopPropagation(); off(); }); });
    later(t1 + 2700, off);   // (its fireworks and fanfare over)
  }
  // the next stop (the owner): the station finished (above), it turns passed (✓), the train rides on to the next one
  function next(mv, done) {
    const V = root.KW_PATHV && root.KW_PATHV.view();
    if (!V || !mv || !V.st[mv.from] || !V.st[mv.to]) { if (done) done(); return false; }
    const a = mv.from, b = mv.to, same = V.st[a].line === V.st[b].line;
    const M = draw(V, V.st[b].line, { browse: false, dots: false }), Q = still() ? 0 : 1;
    M.idx.forEach(function (gi) { M.setSt(gi, gi === b ? 'next' : gi >= (same ? a : b) && gi < b ? 'cur' : stateOf(V, gi)); });
    const from = same ? a : M.idx[0];
    if (same) M.idx.forEach(function (gi) { if (gi > a && gi < b) M.setSt(gi, 'next'); });
    M.train(from, 0); M.cam(from, 0);
    const go = function () {
      for (let gi = from; gi < b; gi++) if (M.idx.indexOf(gi) >= 0) M.setSt(gi, stateOf(V, gi) === 'cur' ? 'pass' : stateOf(V, gi), gi === a);
      const run = Math.min(3000, 1400 + (b - from - 1) * 200);
      later(450 * Q, function () { M.train(b, run * Q); M.cam(b, run * Q); });
      later((450 + run) * Q + 100, function () {
        M.arrive(b);
        later(500 * Q, function () { M.card('<div class="kp-tag">' + esc(T('Next stop')) + '</div><div class="kp-big">' + esc(V.st[b].goal) + '</div>'); });
      });
      scene(M, (450 + run) * Q + 2900, done);
    };
    if (Q) finish(M, V, a, go); else go();
    return true;
  }
  root.KW_PATHMAP = { open: open, start: start, next: next, close: close, on: function () { return !!ov; } };
})(typeof self !== 'undefined' ? self : this);
