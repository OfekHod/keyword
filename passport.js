// KeyWord: the main screen, the passport (the owner's pick: Paper). Every station of the path is a round stamp in a fixed grid: its picture, a
// ring for its friends (gold) and the words met (purple), its two numbers. Gray until it is opened (or has six friends), yet any of them can
// be opened at any time. A tap: the picture slides to the top, the page falls back, the station's three steps fold out under it, the next one
// shining; closed, it slides back to its place and nothing on the page has moved. "Words": every circle is a word in both languages. On top:
// All my words and the side trips, never pushed. Drawn by rides.js mapPick, the same options as the map before it (stationmap.js, kept:
// rides.js MAPS); data: app.js KW_PATHV. A station finished: pathmap.js first, its picture flies here, then the next one gets its colour.
(function (root) {
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), still = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const GRAY = 6;   // (the owner) fewer friends than this and never opened: gray, its numbers there all the same
  const ART = () => (root.KW_STATIONMAP && root.KW_STATIONMAP.art) || { IC: {}, PLACES: {} };
  const ic = (k, n) => '<svg viewBox="0 0 24 24" width="' + (n || 26) + '" height="' + (n || 26) + '" aria-hidden="true">' + ART().IC[k] + '</svg>';
  const PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.2v13.6a1.2 1.2 0 0 0 1.8 1l10.6-6.8a1.2 1.2 0 0 0 0-2L9.8 4.2A1.2 1.2 0 0 0 8 5.2Z" fill="currentColor"/></svg>', DOWN = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  // the fine lines of a passport's paper: waves over the page, a rosette behind an open stamp
  let WAVES = '', ROSE = '';
  const waves = () => { if (WAVES) return WAVES; let d = ''; for (let n = -3; n < 62; n++) for (let x = 0; x <= 430; x += 14) d += (x ? 'L' : 'M') + x + ' ' + (n * 13 + 20 * Math.sin(x / 68 + n * .16) + 9 * Math.sin(x / 29 - n * .33)).toFixed(1); return (WAVES = '<svg class="pp-gu" viewBox="0 0 390 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="ppRb" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="390" y2="700"><stop stop-color="#2f7bf0"/><stop offset=".4" stop-color="#8d4bf0"/><stop offset=".7" stop-color="#ee4e8f"/><stop offset="1" stop-color="#12b48a"/></linearGradient></defs><path d="' + d + '"/></svg>'); };
  const rose = () => { if (ROSE) return ROSE; let d = ''; for (let n = 0; n < 9; n++) for (let a = 0; a <= 150; a++) { const t = a / 150 * 6.2832, r = 128 + n * 7 + (16 + n * 2) * Math.sin(t * 12 + n * .5); d += (a ? 'L' : 'M') + (215 + r * Math.cos(t)).toFixed(1) + ' ' + (215 + r * Math.sin(t)).toFixed(1); } return (ROSE = '<div class="pp-ro"><svg viewBox="0 0 430 430" aria-hidden="true"><path d="' + d + '"/></svg></div>'); };
  let live = null;
  // host: the screen; o: as stationmap.js show, and: opened(i): opened before, open(i): it is now, say(id), face(id), lang
  function show(host, o) {
    if (!document.getElementById('ppCss')) { const s = document.createElement('style'); s.id = 'ppCss'; s.textContent = CSS; document.head.appendChild(s); }
    const V = o.V, ST = V.st, P = o.P, AU = o.AU, CALM = still(); let at = V.at;
    const box = document.createElement('div'); box.className = 'pp'; host.appendChild(box);
    const $ = (s, r) => (r || box).querySelector(s), $$ = (s, r) => Array.from((r || box).querySelectorAll(s));
    const wait = ms => new Promise(r => o.later(CALM ? Math.min(ms, 40) : ms, r)), tap = () => AU.tone(392, .1, .05, 'triangle');
    // ---- a station's numbers and steps (over: as they were before the ride, until the change is played)
    const over = {}, num = i => { const p = P.prog(i), z = over[i] && over[i].num; return { f: z ? z[0] : p.fr, m: z ? z[0] + z[1] : p.met, t: Math.max(1, p.tot) }; };   // (the owner) met: the friends among them too
    const steps = i => { const l = P.steps(i), z = over[i]; return l.map((x, k) => ({ k: x.k, done: z && z.steps != null ? k < z.steps : x.done })); };
    const colour = i => i === at && !(over[i] && over[i].gray) || o.opened(i) && !(over[i] && over[i].gray) || num(i).f >= GRAY;
    const ring = (f, m, t) => '--f:' + (f / t * 360).toFixed(1) + 'deg;--m:' + (m / t * 360).toFixed(1) + 'deg';
    const lineOf = l => ST.map((s, i) => i).filter(i => ST[i].line === l), does = (i, k) => (k === 'friends' ? T('Learn the words') : k === 'mystery' ? T('Build sentences') : P.talk(ST[i].id) ? T('Have a talk') : T('Follow a story'));
    const stepIc = (i, k) => (k === 'tales' && P.talk(ST[i].id) ? 'talk' : k);
    // ---- the page
    const stamp = i => { const c = num(i), g = !colour(i); return '<button type="button" class="pp-st' + (g ? ' gray' : '') + (i === at && !(over[i] && over[i].gray) ? ' next' : '') + '" data-i="' + i + '" style="' + ring(c.f, c.m, c.t) + ';--r:' + (i * 47 % 17 - 8) + 'deg" aria-label="' + esc(ST[i].name + ', ' + c.f + ' ' + T('friends') + ', ' + c.m + ' ' + T('met')) + '"><span class="pp-di">' + o.pic(i) + '</span><b>' + esc(ST[i].name) + '</b>' + (c.m ? '<span class="pp-no"><i><q class="f">' + c.f + '</q></i><i><q class="m">' + c.m + '</q></i></span>' : '') + '</button>'; };
    const level = l => T('{a} of {b} complete', { a: lineOf(l).filter(i => P.passed(i)).length, b: lineOf(l).length });
    box.innerHTML = waves() + rose() + '<div class="pp-pg pp-sts">' + V.lines.map((n, l) => (lineOf(l).length ? '<h2>' + esc(n) + '<small data-l="' + l + '">' + esc(level(l)) + '</small></h2><div class="pp-gr">' + lineOf(l).map(stamp).join('') + '</div>' : '')).join('') + '</div><div class="pp-pg pp-wo"></div>' +
      '<div class="pp-top">' + (o.all ? '<button type="button" class="pp-aw">' + ic('mix', 27) + esc(T('All my words')) + '</button>' : '') + (o.trips.length ? '<button type="button" class="pp-bag" aria-label="' + esc(T('Side trips')) + '">' + ic('ticket', 28) + (o.trips.some(t => t.fresh) ? '<em>' + esc(T('NEW')) + '</em>' : '') + '</button>' : '') + '</div>' +
      '<div class="pp-vw"><button type="button" data-w="0" aria-pressed="true">' + esc(T('Stamps')) + '</button><button type="button" data-w="1" aria-pressed="false">' + esc(T('Words')) + '</button></div>';
    const pg = $('.pp-sts'), wo = $('.pp-wo'), el = i => $('.pp-st[data-i="' + i + '"]', pg), disc = i => $('.pp-di', el(i));
    let open = -1, busy = true;
    const redo = i => { const e = el(i), h = document.createElement('div'); h.innerHTML = stamp(i); const n = h.firstChild, a = $('.pp-di', e); $('.pp-di', n).replaceWith(a); e.replaceWith(n); return n; };   // (its picture kept: no flash)
    const see = (i, ms) => { const e = el(i), a = pg.scrollTop, b = clamp(e.offsetTop - pg.clientHeight * .4, 0, Math.max(0, pg.scrollHeight - pg.clientHeight)); if (!ms || CALM || Math.abs(b - a) < 4) { pg.scrollTop = b; return Promise.resolve(); } return new Promise(res => { const t0 = performance.now(), g = t => { if (!box.isConnected) return; const x = clamp((t - t0) / ms, 0, 1); pg.scrollTop = a + (b - a) * (.5 - .5 * Math.cos(Math.PI * x)); if (x < 1) requestAnimationFrame(g); else res(); }; requestAnimationFrame(g); }); };
    // ---- small rewards
    const hit = e => { if (!e) return; e.classList.remove('pp-hit'); void e.offsetWidth; e.classList.add('pp-hit'); };
    function sparks(e0, n) {
      if (CALM || !e0) return; const r = e0.getBoundingClientRect(), b = box.getBoundingClientRect(), R = r.width / 2, C = ['#f2a900', '#7a55ee', '#ee4e8f', '#2f9bf0'];
      for (let k = 0; k < n; k++) { const e = document.createElement('i'), a = k / n * 6.283 + Math.random() * .3, d = R + 22 + Math.random() * 46; e.className = 'pp-spk'; e.style.cssText = 'left:' + (r.left + R - b.left) + 'px;top:' + (r.top + r.height / 2 - b.top) + 'px;background:' + C[k % 4]; box.appendChild(e); e.animate([{ transform: 'translate(-50%,-50%) translate(' + Math.cos(a) * R + 'px,' + Math.sin(a) * R + 'px)', opacity: 1 }, { transform: 'translate(-50%,-50%) translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 18) + 'px) scale(.3)', opacity: 0 }], { duration: 800 + Math.random() * 350, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => e.remove(); }
    }
    const chime = (vol, up) => [523.25, 659.25, 783.99, 1046.5].forEach((h, i) => { AU.tone(h * (up || 1), .5, vol, 'sine', i * .08); AU.tone(h * 2 * (up || 1), .3, vol * .3, 'triangle', i * .08 + .02); });
    // its numbers run up to what they are now (the owner: half a second later, slow, smooth, so it is seen): the words met first, then the
    // friends, each number rolling like a counter's wheel, the ring filling with them; every one that comes in has its note
    function grow(i, d, ct) {
      const z = over[i] && over[i].num; if (!z) return Promise.resolve();
      const p = P.prog(i), a = [z[0], z[0] + z[1]], b = [p.fr, p.met], up = [b[0] - a[0], b[1] - a[1]], big = Math.max(1, p.tot);
      const end = () => { if (over[i]) delete over[i].num; d.style.setProperty('--f', b[0] / big * 360 + 'deg'); d.style.setProperty('--m', b[1] / big * 360 + 'deg'); };
      if (CALM || up[0] < 0 || up[1] < 0 || !up[0] && !up[1]) { end(); return Promise.resolve(); }
      const dm = up[1] ? clamp(900 + 110 * up[1], 1100, 2100) : 0, df = up[0] ? clamp(1000 + 220 * up[0], 1300, 2300) : 0, t1 = up[1] ? dm * .55 : 0, all = Math.max(dm, t1 + df);
      const roll = ['.f', '.m'].map((c, k) => { const n = ct && ct.querySelector(c); if (!n || !up[k]) return null; n.classList.add('pp-roll'); n.innerHTML = '<u>' + b[k] + '</u><s>' + Array.from({ length: up[k] + 1 }, (_, q) => '<span>' + (a[k] + q) + '</span>').join('') + '</s>'; return n; });
      const seen = a.slice(), soft = x => .5 - .5 * Math.cos(Math.PI * clamp(x, 0, 1)), NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; let tone = 0;
      const step = (k, val) => {
        const r = roll[k]; if (r) { const n0 = Math.floor(val - a[k] + .5), fr = val - a[k] + .5 - n0, y = n0 - 1 + soft(fr / .45); r.lastChild.style.transform = 'translateY(' + (-Math.max(0, y) / (up[k] + 1) * 100).toFixed(2) + '%)'; }
        const q = Math.round(val); if (q === seen[k]) return; seen[k] = q; const t = performance.now(); if (t - tone < 60) return; tone = t;
        const h = (k ? 523.25 : 783.99) * Math.pow(2, NOTE[clamp(q - a[k] - 1, 0, 10)] / 12); AU.tone(h, k ? .22 : .45, k ? .022 : .045, 'sine'); if (!k) AU.tone(h * 2, .3, .014, 'triangle', .02);
      };
      return new Promise(res => {
        const t0 = performance.now(), g = t => {
          if (!box.isConnected) return; const ms = t - t0, m = a[1] + up[1] * (dm ? soft(ms / dm) : 0), f = a[0] + up[0] * (df ? soft((ms - t1) / df) : 0);
          if (roll[1]) roll[1].classList.toggle('on', ms < dm); if (roll[0]) roll[0].classList.toggle('on', ms > t1 && ms < t1 + df);
          step(1, m); step(0, f); d.style.setProperty('--f', (f / big * 360).toFixed(1) + 'deg'); d.style.setProperty('--m', (Math.max(m, f) / big * 360).toFixed(1) + 'deg');
          if (ms < all + 260) { requestAnimationFrame(g); return; }
          end(); roll.forEach((r, k) => { if (r) { r.classList.remove('pp-roll', 'on'); r.textContent = b[k]; } }); hit(d); if (up[0]) { sparks(d, 14); chime(.03); } res();
        };
        requestAnimationFrame(g);
      });
    }
    // ---- a station open: its picture on top, its steps folded out under it. The page itself never moves
    const counts = i => { const c = num(i); return c.m ? '<i><q class="f">' + c.f + '</q> ' + esc(T('friends')) + '</i><i><q class="m">' + c.m + '</q> ' + esc(T('of {n} met', { n: c.t })) + '</i>' : esc(T('{n} words to meet', { n: c.t })); };
    const menu = i => { const l = steps(i), n = l.findIndex(x => !x.done); return l.map((x, k) => '<button type="button" class="pp-pa' + (k === n ? ' now' : x.done ? ' done' : '') + '" data-k="' + x.k + '" style="--k:' + k + '"><i>' + (x.done ? ic('check', 27) : ic(stepIc(i, x.k), 27)) + '</i><span>' + esc(does(i, x.k)) + '</span><em>' + (k === n ? PLAY : x.done ? esc(T('Again')) : '') + '</em></button>').join(''); };
    const fly = (d, from, back) => {
      const a = from.getBoundingClientRect(), b = d.getBoundingClientRect(), r = getComputedStyle(from.closest('.pp-st')).getPropertyValue('--r');
      const A = { transform: 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + from.offsetWidth / d.offsetWidth + ') rotate(' + r + ')' }, B = { transform: 'none' };
      return d.animate ? d.animate(back ? [B, A] : [A, B], { duration: CALM ? 1 : back ? 460 : 620, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }).finished.catch(() => {}) : Promise.resolve();
    };
    async function card(i, quick) {   // quick: it was open when the ride began: there at once
      if (open >= 0) return; busy = true; const src = disc(i), cold = !colour(i), c = num(i), e = document.createElement('div'), b = document.createElement('button'); open = i;
      e.className = 'pp-op' + (quick ? ' quick' : ''); e.innerHTML = '<span class="pp-di fly' + (cold ? ' cold' : '') + '" style="' + ring(c.f, c.m, c.t) + '">' + o.pic(i).replace(' loading="lazy"', '') + '</span><h1>' + esc(ST[i].name) + '</h1><button type="button" class="pp-ct" aria-label="' + esc(T('Words')) + '">' + counts(i) + '</button><div class="pp-fd">' + menu(i) + '</div>';
      b.type = 'button'; b.className = 'pp-bk'; b.setAttribute('aria-label', T('Close')); b.innerHTML = DOWN; b.onclick = () => hide(); box.appendChild(e); box.appendChild(b);
      const d = $('.fly', e), R = $('.pp-ro'); R.style.top = d.offsetTop + d.offsetHeight / 2 - 215 + 'px'; o.open(i); if (cold) requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('cold')));
      e.onclick = x => { if (busy) return; const k = x.target.closest('[data-k]'); if (k) ride(i, k.dataset.k); else if (x.target.closest('.pp-ct')) hide().then(() => side(1, i)); else if (x.target.closest('.fly')) hide(); };
      let y0 = null; e.addEventListener('touchstart', x => { y0 = e.scrollTop <= 0 ? x.touches[0].clientY : null; }, { passive: true }); e.addEventListener('touchend', x => { if (y0 !== null && x.changedTouches[0].clientY - y0 > 80) hide(); }, { passive: true });
      src.style.visibility = 'hidden'; if (quick) { box.classList.add('away', 'snap'); void box.offsetWidth; box.classList.remove('snap'); return; }
      const f = fly(d, src); box.classList.add('away'); AU.tone(392, .12, .05, 'sine'); AU.tone(587.33, .2, .04, 'sine', .12); await f; busy = false;
    }
    async function hide() {
      if (busy || open < 0) return; busy = true; const i = open, e = $('.pp-op'), src = $('.pp-di', redo(i)), b = $('.pp-bk'); e.classList.remove('quick'); e.classList.add('shut'); if (b) b.remove(); AU.tone(493.88, .1, .035, 'sine'); await wait(170);
      box.classList.remove('away'); await fly($('.fly', e), src, true); src.style.visibility = ''; e.remove(); open = -1; busy = false;
    }
    // (the owner) any station at any time: one it is not at becomes the one it is at with its first ride from here
    function ride(i, k) { if (busy) return; if (i !== at && !P.passed(i) && !o.go(i)) return; busy = true; o.ride(i, k); }
    // ---- the words (the owner): every circle a word, both languages under it; friends gold, met purple, the rest gray. The pictures are there
    // only near the view (their places are kept: nothing moves)
    let IO = null, on = 0; const total = k => ST.reduce((n, s, i) => n + P.prog(i)[k], 0);
    function words() {
      wo.innerHTML = '<div class="pp-sum"><i>' + total('fr') + ' ' + esc(T('friends')) + '</i><i>' + total('met') + ' ' + esc(T('met')) + '</i></div>' + ST.map((s, i) => '<section data-s="' + i + '"><h2>' + esc(s.name) + '</h2><div class="pp-wg">' + P.words(i).map(w => '<button type="button" class="pp-wd ' + w.s + '" data-id="' + esc(w.id) + '"><i></i><b lang="' + esc(o.lang || '') + '" dir="auto">' + esc(w.t) + '</b><span dir="auto">' + esc(w.en) + '</span></button>').join('') + '</div></section>').join('');
      const fill = (s, yes) => { if (!!s._on === yes) return; s._on = yes; $$('.pp-wd', s).forEach(b => { b.firstChild.innerHTML = yes ? o.face(b.dataset.id).replace('<img ', '<img decoding="async" ') : ''; }); };
      if (!root.IntersectionObserver) { $$('section', wo).forEach(s => fill(s, true)); return; }
      IO = new IntersectionObserver(l => l.forEach(x => fill(x.target, x.isIntersecting)), { root: wo, rootMargin: '900px 0px' }); $$('section', wo).forEach(s => IO.observe(s));
    }
    function side(w, i) {
      if (w && !wo.firstChild) words(); if (w !== on) AU.tone(w ? 523.25 : 440, .09, .035, 'triangle'); on = w; box.classList.toggle('words', !!w); $$('.pp-vw button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.w === w)));
      const s = w && i != null && $('[data-s="' + i + '"]', wo); if (s) wo.scrollTop = s.offsetTop - 46;
    }
    $$('.pp-vw button').forEach(b => { b.onclick = () => { if (!busy) side(+b.dataset.w); }; });
    wo.addEventListener('click', ev => { const b = ev.target.closest('.pp-wd'); if (!b) return; hit(b.firstChild); o.say(b.dataset.id); });
    let X = null; box.addEventListener('touchstart', e => { X = e.touches.length === 1 && open < 0 && !$('.pp-sheet') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    box.addEventListener('touchend', e => { if (!X || busy) return; const t = e.changedTouches[0], dx = t.clientX - X[0]; if (Math.abs(dx) > 60 && Math.abs(dx) > 2.2 * Math.abs(t.clientY - X[1])) side(dx < 0 ? 1 : 0); }, { passive: true });
    // ---- the side trips
    function close() { const s = $('.pp-sheet:not(.out)'), w = $('.pp-veil:not(.out)'); if (!s) return; s.classList.add('out'); w.classList.add('out'); setTimeout(() => { s.remove(); w.remove(); }, 260); }
    function sides() {
      tap(); const w = document.createElement('button'), e = document.createElement('div'), PL = ART().PLACES; w.type = 'button'; w.className = 'pp-veil'; w.setAttribute('aria-label', T('Close')); w.onclick = close;
      e.className = 'pp-sheet'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', T('Side trips'));
      e.innerHTML = '<u></u><h2>' + esc(T('Side trips')) + '</h2><div class="pp-sds">' + o.trips.map((t, j) => '<button type="button" data-t="' + j + '" data-id="' + esc(t.kind) + '"' + (t.off ? ' disabled' : '') + '>' + (t.isNew ? '<em>' + esc(T('NEW')) + '</em>' : '') + '<svg viewBox="0 0 96 96" width="80" height="80" aria-hidden="true">' + (PL[t.kind] || PL.tales) + '</svg><b>' + esc(t.name) + '</b><small>' + esc(t.off || t.hint) + '</small></button>').join('') + '</div>'; box.appendChild(w); box.appendChild(e);
      $$('[data-t]', e).forEach(b => { b.onclick = () => { if (busy) return; busy = true; o.trip(+b.dataset.t); }; }); let y0 = null;
      e.addEventListener('touchstart', x => { y0 = e.scrollTop <= 0 ? x.touches[0].clientY : null; }, { passive: true }); e.addEventListener('touchmove', x => { const d = y0 === null ? 0 : x.touches[0].clientY - y0; if (d > 0) e.style.transform = 'translateY(' + d + 'px)'; }, { passive: true }); e.addEventListener('touchend', x => { if (y0 === null) return; e.style.transform = ''; if (x.changedTouches[0].clientY - y0 > 90) close(); });
      const n = $('.pp-bag em'); if (n) n.remove(); if (o.sidesSeen) o.sidesSeen();
    }
    const aw = $('.pp-aw'), bag = $('.pp-bag'); if (aw) aw.onclick = () => { if (busy) return; busy = true; o.all(); }; if (bag) bag.onclick = () => { if (!busy) sides(); };
    pg.addEventListener('click', ev => { const b = ev.target.closest('.pp-st'); if (b && !busy) card(+b.dataset.i); });
    // ---- first as it was left, then what the ride changed
    const S0 = o.seen, i0 = S0 ? ST.findIndex(s => s.id === S0.id) : -1, w0 = o.was ? ST.findIndex(s => s.id === o.was.id) : -1, nNow = P.steps(at).filter(x => x.done).length;
    const moved = i0 >= 0 && i0 !== at, stepped = i0 === at && S0.n < nNow, back = w0 >= 0 && !!o.was.ride && !moved;   // back: from a ride of a station still open
    if (w0 >= 0) { const p = P.prog(w0); if (p.fr !== o.was.f || p.met - p.fr !== o.was.m) over[w0] = { num: [o.was.f, o.was.m] }; }
    if (stepped) (over[at] || (over[at] = {})).steps = S0.n;
    if (moved && !o.opened(at) && P.prog(at).fr < GRAY) (over[at] || (over[at] = {})).gray = 1;
    [w0, at].forEach(i => { if (i >= 0 && over[i]) redo(i); });
    see(moved ? i0 : back ? w0 : at); if (i0 < 0 && w0 < 0) $$('.pp-st').forEach((e, n) => { const d = e.offsetTop - pg.scrollTop; if (d > -200 && d < pg.clientHeight) { e.classList.add('come'); e.style.setProperty('--w', (n % 2) + Math.round(Math.max(0, d) / 95)); } });
    live = { host: host, disc: id => { const i = ST.findIndex(s => s.id === id); return i >= 0 ? disc(i) : null; } };
    (async () => {
      if (back) {
        card(w0, true); await wait(o.wait + (over[w0] && over[w0].num ? 400 : 100)); const e = $('.pp-op'), d = $('.fly', e);
        await grow(w0, d, $('.pp-ct', e)); $('.pp-ct', e).innerHTML = counts(w0);
        if (stepped && w0 === at) { await wait(200); delete over[at]; $('.pp-fd', e).innerHTML = menu(at); const x = $$('.pp-pa i', e)[nNow - 1]; hit(x); sparks(x, 14); chime(.045); }
        delete over[w0]; busy = false; return;
      }
      if (moved) {
        await wait(o.wait + 400); if (over[w0] && over[w0].num) { const e = el(w0); await grow(w0, e, e); } hit(disc(i0)); sparks(disc(i0), 18); await wait(500);
        await see(at, 900); delete over[at]; o.open(at); redo(at); sparks(disc(at), 20); chime(.05, 1.06);   // (the owner) the next one opens by itself: its colours, breathing
      } else { o.open(at); if (stepped) redo(at); if (over[w0]) { await wait(500); const e = el(w0); await grow(w0, e, e); } }
      Object.keys(over).forEach(i => { delete over[i]; redo(+i); }); busy = false; if (o.unlocked && bag) { hit(bag); sparks(bag, 12); o.unlocked(); }
    })();
    return live;
  }
  root.KW_PASSPORT = { show: show, GRAY: GRAY, disc: function (id) { return live && live.host.isConnected ? live.disc(id) : null; } };
  const CSS = `
.pp{--tx:#1c1840;--dm:#565080;--gy:#77738f;--fr:#e79a00;--mt:#7a55ee;--tr:#1c184022;--pn:#ffffffd6;--nx:#5b34d6;position:absolute;inset:0;z-index:0;isolation:isolate;overflow:hidden;color:var(--tx);background:linear-gradient(165deg,#dcebff,#ebe2ff 38%,#ffe1ee 70%,#dcf7ee);font:500 16px/1.3 ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none}
.pp *{box-sizing:border-box}.pp button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.pp button:focus-visible{outline:3px solid var(--nx);outline-offset:3px}.pp q{quotes:none}.pp i{font-style:normal}
.pp-gu{position:absolute;inset:0;width:100%;height:100%;opacity:.3;pointer-events:none}.pp-gu path,.pp-ro path{fill:none;stroke:url(#ppRb);stroke-width:1}
.pp-pg{position:absolute;left:0;right:0;top:40px;bottom:0;overflow:hidden auto;scrollbar-width:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:52px 14px calc(env(safe-area-inset-bottom,0px) + 104px);transition:opacity .34s,transform .5s cubic-bezier(.22,1,.36,1);transform-origin:50% 40%}.pp-pg::-webkit-scrollbar{display:none}.pp.away .pp-pg{opacity:0;transform:scale(.9);pointer-events:none}.pp.snap *{transition:none!important}
.pp h2{display:flex;align-items:baseline;gap:10px;margin:14px 6px 16px;font-size:24px;line-height:1.2;font-weight:800;color:var(--tx)}.pp-sts h2:first-child{margin-top:0}.pp h2 small{font-size:15.5px;font-weight:600;color:var(--dm)}
.pp-gr{display:grid;grid-template-columns:1fr 1fr;gap:10px 0;padding-bottom:46px;margin-bottom:14px}.pp .pp-st{display:grid;justify-items:center;align-content:start;gap:8px;text-align:center;min-width:0;--sz:128px}.pp-st:nth-child(even){translate:0 34px}.pp-st>b{font-size:17px;line-height:1.2;font-weight:700;text-wrap:balance;padding:0 6px}
.pp-di{position:relative;display:block;flex:none;width:var(--sz);height:var(--sz);border-radius:50%;padding:calc(var(--sz)*.09);background:conic-gradient(var(--fr) var(--f,0deg),var(--mt) 0 var(--m,0deg),var(--tr) 0)}.pp-di img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;pointer-events:none;background:#fff4de;transition:filter .9s,opacity .9s}.pp-st .pp-di{rotate:var(--r,0deg)}.pp-st:active .pp-di{scale:.95}
.pp-st.gray img,.cold img{filter:grayscale(1) contrast(.42) brightness(1.28)}.pp-st.gray>b{color:var(--gy);font-weight:500}
.pp-no{display:flex;gap:12px;font-size:16px;font-weight:800;margin-top:-3px;font-variant-numeric:tabular-nums}.pp-no i,.pp-ct i,.pp-sum i{display:flex;align-items:center;gap:6px}.pp-no i::before,.pp-ct i::before,.pp-sum i::before{content:"";width:10px;height:10px;border-radius:50%;background:var(--fr)}.pp-no i+i::before,.pp-ct i+i::before,.pp-sum i+i::before{background:var(--mt)}.pp-st.gray .pp-no{color:var(--gy);font-weight:500}.pp-st.gray .pp-no i::before{opacity:.5}
.pp-st.next .pp-di{animation:ppBr 1.5s ease-in-out infinite alternate}.pp-st.next .pp-di::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:3px solid var(--fr);animation:ppRi 1.5s ease-out infinite}@keyframes ppBr{to{scale:1.06}}@keyframes ppRi{from{opacity:.9;transform:scale(.96)}to{opacity:0;transform:scale(1.24)}}
.pp-st.come{animation:ppIn .55s calc(var(--w)*70ms) cubic-bezier(.2,1.3,.4,1) backwards}@keyframes ppIn{from{opacity:0;transform:scale(.6)}}.pp-hit{animation:ppHit .6s cubic-bezier(.2,1.5,.4,1)!important}@keyframes ppHit{35%{scale:1.13}}
.pp-top{position:absolute;left:14px;right:14px;top:10px;z-index:4;display:flex;gap:10px;justify-content:flex-end;transition:opacity .3s,transform .5s cubic-bezier(.22,1,.36,1)}.pp.away .pp-top{opacity:0;transform:translateY(-30px);pointer-events:none}.pp .pp-top button{position:relative;height:56px;border-radius:20px;background:var(--nx);color:#fff;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;gap:12px;box-shadow:0 6px 18px #2b186640}.pp .pp-top button:active{transform:translateY(2px)}.pp-top .pp-aw{flex:1}.pp-top .pp-bag{width:56px}.pp em{font-style:normal}.pp-bag em,.pp-sds em{position:absolute;top:-7px;right:-5px;padding:3px 8px;border-radius:10px;background:#ff922b;color:#2c1600;font-size:12px;font-weight:800;line-height:1.2}
.pp-vw{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);translate:-50% 0;z-index:6;display:flex;padding:5px;border-radius:30px;background:#1a1538f0;box-shadow:0 8px 24px #1a153850;transition:transform .4s cubic-bezier(.3,.9,.3,1)}.pp .pp-vw button{position:relative;z-index:1;width:112px;height:46px;border-radius:23px;font-weight:800;font-size:17px;color:#cdc9ea;transition:color .3s}.pp .pp-vw button[aria-pressed=true]{color:#1c1840}.pp-vw::before{content:"";position:absolute;left:5px;top:5px;width:112px;height:46px;border-radius:23px;background:#fff;transition:transform .42s cubic-bezier(.3,1.2,.4,1)}.pp.words .pp-vw::before{transform:translateX(112px)}.pp.away .pp-vw{transform:translateY(140px)}
.pp-op{position:absolute;inset:0;z-index:5;overflow:hidden auto;scrollbar-width:none;display:grid;justify-items:center;align-content:start;padding:clamp(14px,3.6vh,36px) 18px calc(env(safe-area-inset-bottom,0px) + 24px)}.pp-op::-webkit-scrollbar{display:none}.pp-op .fly{--sz:clamp(132px,25vh,196px);z-index:2;will-change:transform}
.pp-ro{position:absolute;left:50%;top:0;width:430px;height:430px;margin-left:-215px;pointer-events:none;opacity:0;transition:opacity .6s .1s}.pp-ro svg{width:100%;height:100%}.pp-ro path{stroke-width:.8}.pp.away .pp-ro{opacity:.5}.pp.away .pp-ro svg{animation:ppSp 90s linear infinite}@keyframes ppSp{to{transform:rotate(360deg)}}
.pp-op h1{margin:12px 0 0;font-size:29px;line-height:1.15;font-weight:800;text-align:center;z-index:1;color:var(--tx);text-wrap:balance}.pp .pp-ct{display:flex;gap:18px;align-items:center;min-height:36px;margin:2px 0 14px;font-weight:700;font-size:17px;z-index:1;font-variant-numeric:tabular-nums}.pp-op h1,.pp .pp-ct{animation:ppFu .42s .12s cubic-bezier(.22,1,.36,1) backwards}@keyframes ppFu{from{opacity:0;transform:translateY(18px)}}
.pp-fd{width:100%;max-width:380px;perspective:900px;z-index:1}.pp .pp-pa{position:relative;display:flex;align-items:center;gap:14px;width:100%;height:clamp(62px,10.4vh,78px);padding:0 14px 0 13px;font-size:18.5px;font-weight:700;text-align:start;background:var(--pn);transform-origin:50% 0;border-bottom:1.5px dashed var(--tr)}.pp .pp-pa:first-child{border-radius:22px 22px 0 0}.pp .pp-pa:last-child{border-radius:0 0 22px 22px;border:0}
.pp-pa{animation:ppUn .46s calc(.16s + var(--k)*.13s) cubic-bezier(.3,1.25,.5,1) backwards}@keyframes ppUn{from{transform:rotateX(-96deg);opacity:0}30%{opacity:1}}.pp-op.quick h1,.pp .pp-op.quick .pp-ct,.pp-op.quick .pp-pa{animation:none}.pp-op.shut .pp-pa{animation:ppCl .2s calc((2 - var(--k))*.07s) ease-in forwards}@keyframes ppCl{to{transform:rotateX(-96deg);opacity:0}}.pp-op.shut h1,.pp .pp-op.shut .pp-ct{animation:ppFo .2s forwards}@keyframes ppFo{to{opacity:0}}
.pp-pa>i{flex:none;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--tr);--on:#e8e6f4}.pp-pa span{flex:1;min-width:0}.pp-pa em{font-size:16px}.pp-pa.done>i{background:#ffc63a;color:#3a2600}
.pp .pp-pa.now{background:var(--nx);color:#fff;font-weight:800;border-radius:22px;border:0;height:clamp(70px,11.6vh,86px);margin:-3px -5px;width:calc(100% + 10px);z-index:2;box-shadow:0 8px 24px #2b186655}.pp-pa.now>i{background:#fff;color:var(--nx);--on:var(--nx)}.pp-pa.now em{position:relative;width:46px;height:46px;border-radius:50%;background:#fff;color:var(--nx);display:grid;place-items:center}.pp-pa.now em::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 0 0 0 #fff;animation:ppPl 1.6s infinite}@keyframes ppPl{to{box-shadow:0 0 0 13px #fff0}}.pp-pa:active{filter:brightness(.93)}
.pp .pp-bk{position:absolute;inset-inline-start:12px;top:12px;z-index:7;width:46px;height:46px;border-radius:50%;background:var(--pn);display:grid;place-items:center;animation:ppFu .3s backwards}
.pp-roll{position:relative;display:inline-block;text-align:center;transition:scale .3s cubic-bezier(.3,1.5,.5,1);-webkit-mask:linear-gradient(transparent 4%,#000 24% 76%,transparent 96%);mask:linear-gradient(transparent 4%,#000 24% 76%,transparent 96%)}.pp-roll.on{scale:1.32}.pp-roll u{visibility:hidden;text-decoration:none}.pp-roll s{position:absolute;left:-4px;right:-4px;top:0;text-decoration:none;will-change:transform}.pp-roll s span{display:block}
.pp-wo{transition:transform .46s cubic-bezier(.22,1,.36,1),opacity .34s;transform:translateX(102%);visibility:hidden}.pp.words .pp-wo{transform:none;visibility:visible}.pp.words .pp-sts{transform:translateX(-102%)}.pp-wo h2{font-size:21px;margin:24px 6px 14px}.pp-sum{display:flex;justify-content:center;gap:20px;font-weight:700;font-size:17px;margin:4px 0}
.pp-wg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px 4px}.pp .pp-wd{display:grid;justify-items:center;align-content:start;gap:2px;text-align:center;min-width:0;--c:var(--tr);--sz:70px}.pp-wd>i{display:block;width:var(--sz);height:var(--sz);border-radius:50%;border:4px solid var(--c);background:#fff4de;background-clip:padding-box;margin-bottom:6px;overflow:hidden}.pp-wd .kr-im{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}.pp-wd .kr-em{object-fit:contain}.pp-wd .kr-lt{width:100%;height:100%;font-size:24px}.pp-wd b{font-size:15px;line-height:1.18;font-weight:800;max-width:100%;-webkit-hyphens:auto;hyphens:auto;overflow-wrap:anywhere}.pp-wd span{font-size:14px;line-height:1.2;color:var(--dm);font-weight:600;max-width:100%;overflow-wrap:anywhere}.pp-wd.f{--c:var(--fr)}.pp-wd.m{--c:var(--mt)}.pp-wd.n>i{filter:grayscale(1) brightness(1.12) contrast(.6);opacity:.75}.pp-wd.n b{color:var(--gy);font-weight:500}.pp-wd.n span{color:var(--gy);font-weight:400}
.pp .pp-veil{position:absolute;inset:0;z-index:40;width:100%;background:#1c184080;animation:ppFo .2s reverse}.pp-veil.out{opacity:0;transition:.25s}.pp-sheet{position:absolute;z-index:41;left:0;right:0;bottom:0;max-height:90%;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:10px 18px calc(env(safe-area-inset-bottom,0px) + 20px);border-radius:26px 26px 0 0;background:#fbf9ff;animation:ppUp .34s cubic-bezier(.2,.9,.3,1)}.pp-sheet.out{translate:0 100%;transition:.26s}@keyframes ppUp{from{translate:0 100%}}.pp-sheet>u{display:block;width:42px;height:5px;border-radius:3px;margin:0 auto 12px;background:#cfc9e6}.pp-sheet h2{margin:0}
.pp-sds{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.pp .pp-sds button{position:relative;display:grid;justify-items:center;align-content:start;text-align:center;padding:12px 10px 14px;border-radius:20px;background:#ece7fb}.pp-sds button:active{transform:scale(.97)}.pp-sds button[disabled]{opacity:.6;cursor:default}.pp-sds button[disabled] svg{filter:saturate(.25)}.pp-sds b{font-size:17px;line-height:1.2;margin-top:4px}.pp-sds small{font-size:15px;color:var(--dm);line-height:1.25;margin-top:2px}.pp-sds em{top:8px;right:8px}
.pp-spk{position:absolute;z-index:30;width:10px;height:10px;border-radius:50%;pointer-events:none}
@media(max-width:350px){.pp .pp-st{--sz:116px}.pp .pp-wd{--sz:62px}.pp .pp-pa{font-size:17px}.pp-op h1{font-size:25px}.pp .pp-ct{font-size:16px;gap:14px}}
@media(prefers-reduced-motion:reduce){.pp *{animation:none!important;transition:none!important}}
`;
})(typeof self !== 'undefined' ? self : this);
