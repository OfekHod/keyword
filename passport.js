// KeyWord: the main screen, the passport (the owner's pick: Paper), three pages side by side (a tap on the bar below, or a swipe).
// Stations (the owner's pick: "calm rows is perfect, but the grayed ones really pale gray"): every station of the path a row: its picture in a ring (gold
// friends, violet the words met) and its name, nothing more; the one the train is at on a white card with its count and a play button; its own
// game at the end of a row once all its words are met. Pale gray until its Match and Build are done, a full gold ring once its Write is too (path.js
// steps); any of them can be opened at any time.
// A tap: the picture slides to the top, the page falls back, the station's steps come in under it, the next one filled; closed, it slides back.
// Verbs: every verb a round picture with a ring in three parts, past, now and future, each lit by its Time Traveller ride.
// Class (the owner): the class book, which page the class is at, before and after the lesson (classbook.js); gray where the course has no book yet.
// Library: every story of the course by level, its first picture its cover, a check once read.
// Words: every circle is a word in both languages; Explore deals 15 words of the level never met. On top: All my words and the side trips, never
// pushed. Drawn by rides.js mapPick, the same options as the map before it (stationmap.js, kept: rides.js MAPS); data: app.js KW_PATHV. A station
// finished: pathmap.js first, its picture flies here, then the next one gets its colour.
(function (root) {
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), still = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const ART = () => (root.KW_STATIONMAP && root.KW_STATIONMAP.art) || { IC: {}, PLACES: {} };
  // the three steps: two cards that go together, blocks put on each other, a pencil
  const STEP = {
    match: '<rect x="2.500" y="3.500" width="10" height="10" rx="3" fill="currentColor"/><rect x="11.500" y="10.500" width="10" height="10" rx="3" fill="currentColor" opacity=".55"/><path d="M15.500 4.500h2a2.500 2.500 0 0 1 2.500 2.500v1M8.500 19.500h-2A2.500 2.500 0 0 1 4 17v-1" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>',
    mystery: '<rect x="7" y="3" width="10" height="7.500" rx="2" fill="currentColor" opacity=".55"/><rect x="2" y="12.500" width="9.500" height="8" rx="2" fill="currentColor"/><rect x="12.800" y="12.500" width="9.200" height="8" rx="2" fill="currentColor"/>',
    friends: '<path d="M4 20l1.100-5L15.300 4.800a2.400 2.400 0 0 1 3.400 0l.5.5a2.400 2.400 0 0 1 0 3.400L9 18.900z" fill="currentColor"/><path d="M14 20.500h6.500" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'
  };
  const ic = (k, n) => '<svg viewBox="0 0 24 24" width="' + (n || 26) + '" height="' + (n || 26) + '" aria-hidden="true">' + (STEP[k] || ART().IC[k]) + '</svg>';
  const PLAY = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.2v13.6a1.2 1.2 0 0 0 1.8 1l10.6-6.8a1.2 1.2 0 0 0 0-2L9.8 4.2A1.2 1.2 0 0 0 8 5.2Z" fill="currentColor"/></svg>', DOWN = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/></svg>';
  // the games' pictures: the map's for the market and the detective, its own for Speed Dating (a heart on a card swiped up or down) and the tales (a book at night)
  const GART = {
    swipe: '<g transform="translate(-9 -9) scale(1.19)"><path d="M34 20l14-13 14 13M34 76l14 13 14-13" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="21" y="25" width="54" height="46" rx="13" fill="#b93a68" opacity=".35" transform="rotate(7 48 48)"/><rect x="21" y="24" width="54" height="46" rx="13" fill="#fff" transform="rotate(-5 48 47)"/><path d="M48 63C34 53 31 46 33.500 40.500c2.500-5.500 10.500-5.500 14.500 1 4-6.500 12-6.500 14.500-1C65 46 62 53 48 63z" fill="#f0346f"/><path d="M38.500 42.500c1-2 3-2.600 4.600-1.800" fill="none" stroke="#ffc2d6" stroke-width="3" stroke-linecap="round"/></g>',
    tales: '<path d="M60 11a13 13 0 1 0 9 22 15 15 0 0 1-9-22z" fill="#ffe08a"/><path d="M29 15l1.800 4.700 4.700 1.800-4.700 1.800L29 28l-1.800-4.700-4.700-1.800 4.700-1.800zM43 31l1.300 3.200 3.200 1.300-3.200 1.300L43 40l-1.300-3.200-3.200-1.300 3.200-1.300z" fill="#fff"/><path d="M8 46c14-5 29-4 40 4 11-8 26-9 40-4v35c-14-4-29-3-40 5-11-8-26-9-40-5z" fill="#3a2a8c"/><path d="M13 43c12-4 25-2 35 6v31c-10-7-23-9-35-6z" fill="#fff"/><path d="M83 43c-12-4-25-2-35 6v31c10-7 23-9 35-6z" fill="#efeaff"/><path d="M20 52c7-1 14 0 20 3M20 60c7-1 14 0 20 3M76 52c-7-1-14 0-20 3M76 60c-7-1-14 0-20 3" fill="none" stroke="#b3a4ee" stroke-width="3" stroke-linecap="round"/>'
  };
  const gart = k => '<svg viewBox="0 0 96 96" width="66" height="66" aria-hidden="true">' + (GART[k] || ART().PLACES[k] || '') + '</svg>';
  const TRAIN = '<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="23" fill="#5b34d6" stroke="#fff" stroke-width="3"/><path d="M15 17a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v13a5 5 0 0 1-5 5H20a5 5 0 0 1-5-5z" fill="#fff"/><rect x="18.5" y="15.5" width="13" height="8.5" rx="2.5" fill="#2b1a86"/><path d="M20 21l3-5.500h3.500l-3 5.500z" fill="#8fd0ff"/><circle cx="20" cy="29.5" r="2" fill="#ffb52e"/><circle cx="30" cy="29.5" r="2" fill="#ffb52e"/><path d="M19.500 35.500l-3 4.500M30.500 35.500l3 4.500M18 38h14" stroke="#fff" stroke-width="2.3" stroke-linecap="round"/></svg>', TICK = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let live = null;
  // host: the screen; o: as stationmap.js show, and: opened(i): opened before, open(i): it is now, say(id), face(id), lang
  function show(host, o) {
    css();
    const V = o.V, ST = V.st, P = o.P, AU = o.AU, CALM = still(); let at = V.at;
    const box = document.createElement('div'); box.className = DARK ? 'pp dk' : 'pp'; host.appendChild(box);
    const $ = (s, r) => (r || box).querySelector(s), $$ = (s, r) => Array.from((r || box).querySelectorAll(s));
    const wait = ms => new Promise(r => o.later(CALM ? Math.min(ms, 40) : ms, r)), tap = () => AU.tone(392, .1, .05, 'triangle');
    // ---- a station's numbers and steps (over: as they were before the ride, until the change is played)
    const over = {}, num = i => { const p = P.prog(i), z = over[i] && over[i].num; return { f: z ? z[0] : p.fr, m: z ? z[0] + z[1] : p.met, t: Math.max(1, p.tot) }; };   // (the owner) met: the friends among them too
    const steps = i => { const l = P.steps(i), z = over[i]; return l.map(x => ({ k: x.k, done: z && z.steps ? z.steps.indexOf(x.k) >= 0 : x.done })); };   // (over.steps: the ones done before)
    const colour = i => (i === at || P.passed(i)) && !(over[i] && over[i].gray), gold = i => { const l = steps(i); return l.length > 0 && l.every(x => x.done); };   // (the owner) in colour once Match and Build are done; gold: Write too
    const game = i => (o.game ? o.game(i) : null), full = i => { const c = num(i), g = c.m < c.t && game(i); return c.m >= c.t || !!(g && g.gift); };
    const lineOf = l => ST.map((s, i) => i).filter(i => ST[i].line === l), does = k => T({ match: 'Match', mystery: 'Build', friends: 'Write' }[k]);
    // where the train stands: at the stamp it was last seen at, until it has driven on
    const S0 = o.seen, i0 = S0 ? ST.findIndex(s => s.id === S0.id) : -1, moved = i0 >= 0 && i0 !== at; let tr = moved ? i0 : at;
    // ---- the page
    const VB = o.verbs ? o.verbs() : null, BK = o.books ? o.books() : null, CL = o.cls ? o.cls() : null, SOON = CL === 'soon', CP = CL ? 1 + !!VB : -1, TABS = ['Stations'].concat(VB ? ['Verbs'] : [], CL ? ['Class'] : [], BK ? ['Library'] : [], ['Words']), WP = TABS.length - 1; box.style.setProperty('--n', TABS.length); box.style.setProperty('--on', 0);
    // words: what each number is, said with it (a stamp open)
    const nums = i => { const c = num(i), q = (k, n) => '<q class="' + k + '">' + n + '</q>'; return '<i class="f">' + q('f', c.f) + '&nbsp;' + esc(T('friends')) + '</i><i class="m">' + q('m', c.m) + '&nbsp;' + esc(T('met')) + '</i><i class="t">' + c.t + '&nbsp;' + esc(T('total')) + '</i>'; };
    const count = i => { const c = num(i); return '<span class="pp-no">' + (c.m || over[i] ? '<i class="m"><q>' + c.m + '</q></i>' + esc(T('of {n} words', { n: c.t })) : esc(T('{n} words', { n: c.t }))) + '</span>'; };
    const ring = i => { const c = num(i); return '<svg class="pp-br' + (gold(i) ? ' gold' : '') + '" viewBox="0 0 100 100" aria-hidden="true" style="--f:' + (c.f / c.t * 100).toFixed(2) + ';--m:' + (c.m / c.t * 100).toFixed(2) + '"><circle cx="50" cy="50" r="46"/><circle class="m" cx="50" cy="50" r="46" pathLength="100"/><circle class="f" cx="50" cy="50" r="46" pathLength="100"/></svg>'; };
    const square = i => { const g = game(i); return !g || !full(i) ? '' : '<button type="button" class="pp-gq ' + g.k + (g.fresh ? ' new' : '') + '" aria-label="' + esc(g.name) + '">' + gart(g.k) + '</button>'; };
    const go = '<b class="pp-go" aria-hidden="true">' + PLAY + '</b>';
    const row = i => '<div class="pp-rw' + (colour(i) ? '' : ' gray') + (i === tr ? ' next' : '') + '" data-i="' + i + '"><button type="button" class="pp-rm"' + (i === tr ? ' aria-current="step"' : '') + '><span class="pp-di">' + ring(i) + o.pic(i) + '</span><span class="pp-nm"><b>' + esc(ST[i].name) + '</b>' + (i === tr ? count(i) : '') + '</span></button>' + (i === tr ? go : square(i)) + '</div>';
    box.innerHTML = '<div class="pp-pg pp-sts">' + V.lines.map((n, l) => (lineOf(l).length ? '<h2>' + esc(T(n)) + '</h2><div class="pp-rws">' + lineOf(l).map(row).join('') + '</div>' : '')).join('') + '</div>' + (VB ? '<div class="pp-pg pp-vs"></div>' : '') + (CL ? '<div class="pp-pg pp-cl"></div>' : '') + (BK ? '<div class="pp-pg pp-lb"></div>' : '') + '<div class="pp-pg pp-wo"></div>' +
      '<div class="pp-top"><div class="pp-hd">' + (o.all ? '<button type="button" class="pp-aw">' + ic('mix', 27) + esc(T('All my words')) + '</button>' : '') + (o.trips.length ? '<button type="button" class="pp-bag" aria-label="' + esc(T('Side trips')) + '">' + ic('ticket', 28) + (o.trips.some(t => t.fresh) ? '<em>' + esc(T('NEW')) + '</em>' : '') + '</button>' : '') + '</div>' +
      (VB ? '<div class="pp-hd pp-lg" hidden><i style="--c:var(--P)">' + esc(T('Past')) + '</i><i style="--c:var(--N)">' + esc(T('Now')) + '</i><i style="--c:var(--U)">' + esc(T('Future')) + '</i></div>' : '') +
      (CL ? '<div class="pp-hd" hidden></div>' : '') + (BK ? '<div class="pp-hd" hidden></div>' : '') + '<div class="pp-hd" hidden>' + (o.explore && o.fresh ? '<button type="button" class="pp-ex"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16.4 7.6l-2.7 6.1-6.1 2.7 2.7-6.1z" fill="currentColor"/></svg>' + esc(T('Explore new words')) + '</button>' : '') + '</div></div>' +
      '<button type="button" class="pp-me off">' + TRAIN + esc(T('Back to me')) + DOWN + '</button><div class="pp-vw">' + TABS.map((n, k) => '<button type="button" data-w="' + k + '"' + (SOON && k === CP ? ' class="soon" aria-disabled="true"' : '') + ' aria-pressed="' + !k + '">' + esc(T(n)) + '</button>').join('') + '</div>';
    const pg = $('.pp-sts'), wo = $('.pp-wo'), vs = $('.pp-vs'), lb = $('.pp-lb'), cl = $('.pp-cl'), pages = [pg].concat(VB ? [vs] : [], CL ? [cl] : [], BK ? [lb] : [], [wo]), heads = $$('.pp-hd'); pages.forEach((p, k) => p.style.setProperty('--p', k)); const el = i => $('.pp-rw[data-i="' + i + '"]', pg), disc = i => $('.pp-di', el(i));
    let open = -1, vopen = -1, busy = true;
    const redo = i => { const e = el(i), h = document.createElement('div'); h.innerHTML = row(i); const n = h.firstChild, a = $('.pp-di img', e), b = $('.pp-di img', n); if (a && b) b.replaceWith(a); e.replaceWith(n); return n; };   // (its picture kept: no flash)
    const see = (i, ms) => { const e = el(i), a = pg.scrollTop, b = clamp(e.offsetTop - pg.clientHeight * .4, 0, Math.max(0, pg.scrollHeight - pg.clientHeight)); if (!ms || CALM || Math.abs(b - a) < 4) { pg.scrollTop = b; return Promise.resolve(); } return new Promise(res => { const t0 = performance.now(), g = t => { if (!box.isConnected) return; const x = clamp((t - t0) / ms, 0, 1); pg.scrollTop = a + (b - a) * (.5 - .5 * Math.cos(Math.PI * x)); if (x < 1) requestAnimationFrame(g); else res(); }; requestAnimationFrame(g); }); };
    // (the owner: "smoother, now it's like jumping") on to the next station: its white card glides there in one long soft move, the page moving with it
    // as one. Nothing is drawn anew and every row has the same height. stand: what only the row it is at has (its count, its play button) comes or goes
    function stand(i, yes) {
      const e = el(i), nm = $('.pp-nm', e), b = nm.firstChild, y = b.getBoundingClientRect().top; ['.pp-no', '.pp-go', '.pp-gq'].forEach(q => { const x = $(q, e); if (x) x.remove(); });
      if (yes) nm.insertAdjacentHTML('beforeend', count(i)); e.insertAdjacentHTML('beforeend', yes ? go : square(i)); [$('.pp-no', e), $('.pp-go', e), $('.pp-gq', e)].forEach(x => { if (x) x.classList.add('in'); });
      e.classList.remove('lv'); e.classList.toggle('gray', !colour(i)); const d = y - b.getBoundingClientRect().top; if (d && b.animate && !CALM) b.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    let riding = false;
    async function drive() {
      riding = true; const a = tr, ea = el(a), eb = el(at), ya = ea.offsetTop, yb = eb.offsetTop, s0 = pg.scrollTop, s1 = clamp(eb.offsetTop - pg.clientHeight * .4, 0, Math.max(0, pg.scrollHeight - pg.clientHeight)), mv = document.createElement('div');
      mv.className = 'pp-mv'; mv.style.top = ya + 'px'; mv.style.height = ea.offsetHeight + 'px'; pg.appendChild(mv); ea.classList.remove('next'); ea.classList.add('lv'); AU.tone(196, .5, .03, 'sine'); AU.tone(293.66, .5, .022, 'sine', .12); await wait(200); stand(a, false);
      const T1 = CALM ? 1 : clamp(1100 + 260 * (Math.abs(at - a) - 1), 1100, 2800);
      await new Promise(res => { let z = 0; const g = t => { if (!box.isConnected) return; z = z || t; const x = clamp((t - z) / T1, 0, 1), k = x * x * x * (x * (x * 6 - 15) + 10); mv.style.transform = 'translate3d(0,' + (yb - ya) * k + 'px,0)'; pg.scrollTop = s0 + (s1 - s0) * k; if (x < 1) requestAnimationFrame(g); else res(); }; requestAnimationFrame(g); });
      tr = at; delete over[at]; o.open(at); stand(at, true); eb.classList.add('next'); mv.remove(); riding = false; far(); await wait(260);
    }
    // ---- small rewards
    const hit = e => { if (!e) return; e.classList.remove('pp-hit'); void e.offsetWidth; e.classList.add('pp-hit'); };
    function sparks(e0, n) {
      if (CALM || !e0) return; const r = e0.getBoundingClientRect(), b = box.getBoundingClientRect(), R = r.width / 2, C = ['#f2a900', '#7a55ee', '#ee4e8f', '#2f9bf0'];
      for (let k = 0; k < n; k++) { const e = document.createElement('i'), a = k / n * 6.283 + Math.random() * .3, d = R + 22 + Math.random() * 46; e.className = 'pp-spk'; e.style.cssText = 'left:' + (r.left + R - b.left) + 'px;top:' + (r.top + r.height / 2 - b.top) + 'px;background:' + C[k % 4]; box.appendChild(e); e.animate([{ transform: 'translate(-50%,-50%) translate(' + Math.cos(a) * R + 'px,' + Math.sin(a) * R + 'px)', opacity: 1 }, { transform: 'translate(-50%,-50%) translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 18) + 'px) scale(.3)', opacity: 0 }], { duration: 800 + Math.random() * 350, easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => e.remove(); }
    }
    const chime = (vol, up) => [523.25, 659.25, 783.99, 1046.5].forEach((h, i) => { AU.tone(h * (up || 1), .5, vol, 'sine', i * .08); AU.tone(h * 2 * (up || 1), .3, vol * .3, 'triangle', i * .08 + .02); });
    // its ring and numbers run up to what they are now (the owner: half a second later, slow, smooth, shiny, so it is seen): the words met first, then
    // the friends, each number rolling like a counter's wheel; the ring's tip leaves sparks, every word that comes in has its note. Full: the station's
    // game opens. e: where they are (the row, or the station open)
    const dust = (b, x) => { const r = b.getBoundingClientRect(), q = box.getBoundingClientRect(), e = document.createElement('i'), s = 4 + Math.random() * 6, w = x * 6.2832, X = .5 + .46 * Math.sin(w), Y = .5 - .46 * Math.cos(w); e.className = 'pp-spk'; e.style.cssText = 'left:' + (r.left - q.left + r.width * X) + 'px;top:' + (r.top - q.top + r.height * Y) + 'px;width:' + s + 'px;height:' + s + 'px;background:' + ['#fff', '#ffd45e', '#b79bff', '#ff9ac4'][Math.random() * 4 | 0]; box.appendChild(e); e.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(' + ((X - .5) * 70 + (Math.random() - .5) * 30) + 'px,' + ((Y - .5) * 70 + (Math.random() - .5) * 30) + 'px) scale(.2)', opacity: 0 }], { duration: 600 + Math.random() * 400, easing: 'cubic-bezier(.1,.7,.4,1)' }).onfinish = () => e.remove(); };
    function grow(i, e) {
      const z = over[i] && over[i].num; if (!z || !e) return Promise.resolve();
      const p = P.prog(i), a = [z[0], z[0] + z[1]], b = [p.fr, p.met], up = [b[0] - a[0], b[1] - a[1]], big = Math.max(1, p.tot), d = $('.pp-br', e), opens = a[1] < big && b[1] >= big && !!game(i) && !game(i).gift;
      const end = () => { if (over[i]) delete over[i].num; d.classList.remove('go'); d.style.setProperty('--f', b[0] / big * 100); d.style.setProperty('--m', b[1] / big * 100); };
      if (CALM || up[0] < 0 || up[1] < 0 || !up[0] && !up[1]) { end(); ['.f', '.m'].forEach((c, k) => { const n = $('.pp-no ' + c + ' q', e); if (n) n.textContent = b[k]; }); return opens ? unlock(i, e) : Promise.resolve(); }
      const dm = up[1] ? clamp(900 + 110 * up[1], 1100, 2100) : 0, df = up[0] ? clamp(1000 + 220 * up[0], 1300, 2300) : 0, t1 = up[1] ? dm * .8 : 0, all = Math.max(dm, t1 + df);
      const roll = ['.f', '.m'].map((c, k) => { const n = $('.pp-no ' + c + ' q', e); if (!n || !up[k]) return null; n.classList.add('pp-roll'); n.innerHTML = '<u>' + b[k] + '</u><s>' + Array.from({ length: up[k] + 1 }, (_, q) => '<span>' + (a[k] + q) + '</span>').join('') + '</s>'; return n; });
      const seen = a.slice(), soft = x => .5 - .5 * Math.cos(Math.PI * clamp(x, 0, 1)), NOTE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; let tone = 0, puff = 0;
      const step = (k, val) => {
        const r = roll[k]; if (r) { const n0 = Math.floor(val - a[k] + .5), fr = val - a[k] + .5 - n0, y = n0 - 1 + soft(fr / .45); r.lastChild.style.transform = 'translateY(' + (-Math.max(0, y) / (up[k] + 1) * 100).toFixed(2) + '%)'; }
        const q = Math.round(val); if (q === seen[k]) return; seen[k] = q; const t = performance.now(); if (t - tone < 60) return; tone = t;
        const h = (k ? 392 : 659.25) * Math.pow(2, NOTE[clamp(q - a[k] - 1, 0, 10)] / 12); AU.tone(h, .38, k ? .034 : .045, 'sine'); AU.tone(h * 2, .25, .012, 'triangle', .02);
      };
      d.classList.add('go');
      return new Promise(res => {
        const t0 = performance.now(), g = t => {
          if (!box.isConnected) return; const ms = t - t0, m = a[1] + up[1] * (dm ? soft(ms / dm) : 0), f = a[0] + up[0] * (df ? soft((ms - t1) / df) : 0), tip = (ms < dm && ms < t1 + 60 || !df ? m : f) / big;
          if (roll[1]) roll[1].classList.toggle('on', ms < dm); if (roll[0]) roll[0].classList.toggle('on', ms > t1 && ms < t1 + df);
          step(1, m); step(0, f); d.style.setProperty('--f', (f / big * 100).toFixed(2)); d.style.setProperty('--m', (Math.max(m, f) / big * 100).toFixed(2));
          if (ms < all && t - puff > 34) { puff = t; dust(d, tip); }
          if (ms < all + 260) { requestAnimationFrame(g); return; }
          end(); roll.forEach((r, k) => { if (r) { r.classList.remove('pp-roll', 'on'); r.textContent = b[k]; } }); if (opens) { unlock(i, e).then(res); return; } if (up[0]) chime(.03); else AU.tone(1046.5, .6, .03, 'sine'); res();
        };
        requestAnimationFrame(g);
      });
    }
    // all its words met: its game comes in with a pop, rays and sparks, then breathes: at the end of its row, or under the steps of the station open
    async function unlock(i, e) {
      const b = $('.pp-br', e), UP = [0, 2, 4, 7, 9, 12]; b.classList.add('full'); UP.forEach((n, j) => AU.tone(523.25 * Math.pow(2, n / 12), .18, .028, 'triangle', j * .07)); await wait(470);
      if (o.gameOpened) o.gameOpened(i); const h = document.createElement('div'), old = $('.pp-gq', e) || $('.pp-go', e); h.innerHTML = e.classList.contains('pp-op') ? gameRow(i) : square(i); const q = h.firstChild; if (!q) return;
      if (old) old.replaceWith(q); else e.appendChild(q); q.classList.remove('new'); q.classList.add('pop'); const ray = document.createElement('s'), c = $('i', q) || q, u = c.getBoundingClientRect(), v = q.parentNode.getBoundingClientRect(); ray.className = 'pp-ray'; q.before(ray); ray.style.left = u.left - v.left + u.width / 2 + 'px'; ray.style.top = u.top - v.top + u.height / 2 + 'px';
      AU.tone(130.81, .7, .08, 'sine'); [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, j) => { AU.tone(f, 1.4, .042, 'sine', .03 + j * .05); AU.tone(f * 2.01, 1, .011, 'sine', .06 + j * .05); }); [2093, 2637, 3136].forEach((f, j) => AU.tone(f, .6, .011, 'sine', .4 + j * .11));
      sparks(c, 26); await wait(900); q.classList.remove('pop'); q.classList.add('new'); b.classList.remove('full'); setTimeout(() => ray.remove(), 900);
    }
    // back from its game with no new word: the ring lights up all the same
    async function shine(e) { const b = e && $('.pp-br', e); if (!b || CALM) return; b.classList.add('full'); [0, 4, 7, 12].forEach((n, j) => AU.tone(523.25 * Math.pow(2, n / 12), .4, .03, 'sine', j * .09)); await wait(900); b.classList.remove('full'); }
    // (the owner) the tutorial: a box under what to tap next says what it is. x: the element it stands under, k: a tap on it is this step's
    const NOTE = { match: 'Find each word’s meaning. That’s how you meet new words.', mystery: 'Your new words in real sentences. Listen, then put them together.', friends: 'Type your words until they become friends. You can also skip this and come back any time.' };
    async function note(x, head, text, k, skip) {
      if (!x || !x.isConnected) return; $$('.pp-xb').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'pp-xb'; e.innerHTML = '<div><p' + (k ? ' data-k="' + k + '"' : '') + '><b>' + esc(head) + '</b>' + esc(text) + '</p>' + (skip ? '<button type="button" class="pp-sk">' + esc(T('Skip for now')) + '</button>' : '') + '</div>'; x.after(e); if (skip) $('.pp-sk', e).onclick = v => { v.stopPropagation(); if (!busy) { busy = true; tap(); o.skip(); } }; void e.offsetWidth; e.classList.add('on');
      AU.tone(783.99, .25, .03, 'sine'); AU.tone(1174.66, .35, .022, 'sine', .09); await wait(480); const p = e.closest('.pp-op,.pp-pg'), d = p ? e.getBoundingClientRect().bottom + 14 - p.getBoundingClientRect().bottom + (p === pg ? 96 : 0) : 0; if (d > 0) p.scrollBy({ top: d, behavior: CALM ? 'auto' : 'smooth' });
    }
    function guide(i) {
      if (!o.tut || i !== at || open !== i) return; const l = steps(i), n = l.findIndex(x => !x.done), e = $('.pp-op'); if (n < 0 || !e) return;
      const k = l[n].k; note($('.pp-pa.now', e), T('Step {a} of {b}', { a: n + 1, b: l.length }), T(NOTE[k]), k, k === 'friends' && o.skip);
    }
    // (the owner) the tutorial's reward: its stamp's game opens, a present; the box says how the others open
    async function gift(i) {
      const e = el(i); if (!game(i) || full(i)) { o.gifted(); return; }
      o.gifted(); await unlock(i, e); await note(e, T('Your reward: your first game!'), T('Every station has one. It opens once you have met all of its words.')); await wait(900);
    }
    // a game tapped: open, it plays; gray, it says what it waits for
    function play(i, q) {
      if (busy) return; if (!q.classList.contains('lock')) { busy = true; tap(); o.gameGo(i); return; }
      const c = num(i), n = c.t - c.m, was = $('.pp-tip', box), t = document.createElement('div'); q.classList.remove('shk'); void q.offsetWidth; q.classList.add('shk'); AU.tone(196, .12, .05, 'triangle'); if (was) was.remove();
      t.className = 'pp-tip'; t.textContent = n === 1 ? T('1 more word to meet') : T('{n} more words to meet', { n: n }); q.appendChild(t); setTimeout(() => t.remove(), 2000);
    }
    // ---- a station open: its picture on top, its steps under it, then its game.
    const gameRow = i => { const g = game(i), ok = full(i); return !g ? '' : '<button type="button" class="pp-pa pp-gq gr ' + g.k + (ok ? g.fresh ? ' new' : '' : ' lock') + '" style="--k:3"><i>' + gart(g.k) + '</i><span>' + esc(g.name) + '</span><em>' + (ok ? '' : LOCK) + '</em></button>'; };
    // The page itself never moves
    const menu3 = l => { const n = l.findIndex(x => !x.done); return l.map((x, k) => '<button type="button" class="pp-pa' + (k === n ? ' now' : x.done ? ' done' : '') + '" data-k="' + x.k + '" style="--k:' + k + '"><i>' + (x.done ? ic('check', 27) : ic(x.k, 27)) + '</i><span>' + esc(does(x.k)) + '</span><em>' + (k === n ? PLAY : '') + '</em></button>').join(''); }, menu = i => menu3(steps(i)) + gameRow(i);
    const fly = (d, from, back) => {
      const a = from.getBoundingClientRect(), b = d.getBoundingClientRect(), r = getComputedStyle(from).getPropertyValue('--r').trim() || '0deg';
      const A = { transform: 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + from.offsetWidth / d.offsetWidth + ') rotate(' + r + ')' }, B = { transform: 'none' };
      return d.animate ? d.animate(back ? [B, A] : [A, B], { duration: CALM ? 1 : back ? 460 : 620, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }).finished.catch(() => {}) : Promise.resolve();
    };
    async function card(i, quick) {   // quick: it was open when the ride began: there at once
      if (open >= 0) return; busy = true; const src = disc(i), cold = !colour(i), e = document.createElement('div'), b = document.createElement('button'); open = i;
      e.className = 'pp-op' + (quick ? ' quick' : ''); e.innerHTML = '<span class="pp-di fly' + (cold ? ' cold' : '') + '">' + ring(i) + o.pic(i).replace(' loading="lazy"', '') + '</span><h1>' + esc(ST[i].name) + '</h1><button type="button" class="pp-no lab" aria-label="' + esc(T('Words')) + '">' + nums(i) + '</button><div class="pp-fd">' + menu(i) + '</div><div class="pp-wg pp-sw">' + P.words(i).map(w => wordHTML(w)).join('') + '</div>'; $$('.pp-wd', e).forEach(x => { x.firstChild.innerHTML = o.face(x.dataset.id).replace('<img ', '<img decoding="async" '); });   // (the owner) under the steps all its words, as in Words; a tap says one
      b.type = 'button'; b.className = 'pp-bk'; b.setAttribute('aria-label', T('Close')); b.innerHTML = DOWN; b.onclick = () => hide(); box.appendChild(e); box.appendChild(b);
      const d = $('.fly', e); o.open(i); if (cold) requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('cold')));
      e.onclick = x => { if (busy) return; const k = x.target.closest('[data-k]'), q = x.target.closest('.pp-gq'), w = x.target.closest('.pp-wd'); if (w) { hit(w.firstChild); o.say(w.dataset.id); } else if (k) ride(i, k.dataset.k); else if (q) play(i, q); else if (x.target.closest('.pp-no')) hide().then(() => side(WP, i)); else if (x.target.closest('.fly')) hide(); };
      let y0 = null; e.addEventListener('touchstart', x => { y0 = e.scrollTop <= 0 ? x.touches[0].clientY : null; }, { passive: true }); e.addEventListener('touchend', x => { if (y0 !== null && x.changedTouches[0].clientY - y0 > 80) hide(); }, { passive: true });
      src.style.visibility = 'hidden'; if (quick) { box.classList.add('away', 'snap'); void box.offsetWidth; box.classList.remove('snap'); return; }
      const f = fly(d, src); box.classList.add('away'); AU.tone(392, .12, .05, 'sine'); AU.tone(587.33, .2, .04, 'sine', .12); await f; busy = false; guide(i);
    }
    async function hide() {
      if (busy || open < 0) return; busy = true; const i = open, e = $('.pp-op'), src = $('.pp-di', redo(i)), b = $('.pp-bk'); src.style.visibility = 'hidden'; e.classList.remove('quick'); e.classList.add('shut'); if (b) b.remove(); AU.tone(493.88, .1, .035, 'sine'); await wait(170);
      box.classList.remove('away'); await fly($('.fly', e), src, true); src.style.visibility = ''; e.remove(); open = -1; busy = false;
    }
    // (the owner) any station at any time: one it is not at becomes the one it is at with its first ride from here
    function ride(i, k) { if (busy) return; if (i !== at && !P.passed(i) && !o.go(i)) return; busy = true; o.ride(i, k); }
    // ---- the words (the owner): every circle a word, both languages under it; friends gold, met purple, the rest gray. The pictures are there
    // only near the view (their places are kept: nothing moves)
    let on = 0;
    const wordHTML = (w, c) => wordBtn(w, o.lang, c);
    const justHTML = (l, c) => (l.length ? '<section class="pp-jm"><h2>' + esc(T('Just met')) + '</h2><div class="pp-wg">' + l.map(w => wordHTML(w, (w.k ? ' k' : '') + (c || ''))).join('') + '</div></section>' : '');
    function lazy(page, sel, pic) {   // the pictures of a page's sections, only near the view
      const fill = (s, yes) => { if (!!s._on === yes) return; s._on = yes; $$(sel, s).forEach(b => { (b.querySelector('s') || b.firstChild).innerHTML = yes ? (pic || o.face)(b.dataset.id).replace('<img ', '<img decoding="async" ') : ''; }); };
      if (!root.IntersectionObserver) { $$('section', page).forEach(s => fill(s, true)); return; }
      const IO = new IntersectionObserver(l => l.forEach(x => fill(x.target, x.isIntersecting)), { root: page, rootMargin: '900px 0px' }); $$('section', page).forEach(s => IO.observe(s));
    }
    function words() {
      wo.innerHTML = (o.just ? justHTML(o.just()) : '') + ST.map((s, i) => '<section data-s="' + i + '"><h2>' + esc(s.name) + '</h2><div class="pp-wg">' + P.words(i).map(w => wordHTML(w)).join('') + '</div></section>').join('');
      lazy(wo, '.pp-wd');
    }
    // (the owner) the library: every story of the course, by level, its first picture as its cover; a check once it was read, the one to read next breathes
    const BN = ['Beginner', 'A1', 'A2', 'B1', 'B2'], book = b => '<button type="button" class="pp-bo' + (b.read ? ' read' : '') + (b.next ? ' next' : '') + '" data-id="' + esc(b.id) + '"><span><s></s>' + (b.read ? '<u>' + TICK + '</u>' : '') + '</span><b lang="' + esc(o.lang || '') + '" dir="auto">' + esc(b.t) + '</b><em dir="auto">' + esc(b.en) + '</em></button>';
    function books() {
      const L = BK.map(b => b.lvl).filter((x, i, a) => a.indexOf(x) === i).sort(); lb.innerHTML = L.map(l => { const a = BK.filter(b => b.lvl === l); return '<section><h2>' + esc(T(BN[l])) + '<small>' + esc(T('{a} of {b} read', { a: a.filter(b => b.read).length, b: a.length })) + '</small></h2><div class="pp-bg">' + a.map(book).join('') + '</div></section>'; }).join('');
      lazy(lb, '.pp-bo', o.cover); const n = $('.pp-bo.next', lb); if (n) lb.scrollTop = Math.max(0, n.offsetTop - lb.clientHeight * .36);
    }
    const bel = id => $$('.pp-bo', lb).find(e => e.dataset.id === id);
    async function bback(w) {   // back from a story: its check lands on it
      const b = BK.find(x => x.id === w.b), was = b && b.read; if (b) b.read = w.r; side(TABS.indexOf('Library')); const e = b && bel(w.b); if (!e) { busy = false; return; }
      lb.scrollTop = Math.max(0, e.offsetTop - lb.clientHeight * .36); await wait(o.wait + 400); b.read = was;
      if (was && !w.r) { e.classList.add('read'); $('span', e).insertAdjacentHTML('beforeend', '<u class="in">' + TICK + '</u>'); const a = BK.filter(x => x.lvl === b.lvl); $('small', e.closest('section')).textContent = T('{a} of {b} read', { a: a.filter(x => x.read).length, b: a.length }); sparks($('u', e), 12); chime(.04); } else hit(e);
      busy = false;
    }
    // (the owner) Explore: 15 words of the level never met, swiped as before a ride. Each one is met from then on: they land here one after another,
    // both languages under them, the number on top going up with each
    function explore() {
      if (busy) return; busy = true; AU.tone(523.25, .12, .05, 'sine'); AU.tone(783.99, .2, .04, 'sine', .1); const hd = document.querySelector('#stats .s-met b'), n0 = hd ? +hd.textContent || 0 : 0;
      o.explore(async res => {
        if (!box.isConnected) return; if (!res.length) { busy = false; return; }
        if (hd) hd.textContent = n0; words(); wo.scrollTop = 0; const l = $$('.pp-jm .pp-wd'); l.forEach(b => b.classList.add('wait')); await wait(620);
        const N = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33];
        for (let j = 0; j < l.length; j++) { l[j].classList.remove('wait'); l[j].classList.add('in'); if (hd) { hd.textContent = n0 + j + 1; if (hd.animate && !CALM) hd.animate([{ transform: 'none' }, { transform: 'scale(1.28)' }, { transform: 'none' }], { duration: 300 }); } AU.tone(392 * Math.pow(2, N[j % 15] / 12), .3, .035, 'sine'); await wait(130); }
        chime(.035); ST.forEach((s, i) => redo(i)); if (VB) { VB.splice(0, VB.length, ...o.verbs()); vs.textContent = ''; } busy = false; if (o.goal) setTimeout(() => { if (box.isConnected) o.goal(); }, 900);
      });
    }
    // ---- the verbs (the owner): each with a ring in three parts, past at the left, now on top, future at the right; one is lit once its ride was
    // ridden. Gray: not met yet; any tense of any verb at any time all the same
    const TN = ['Now', 'Past', 'Future'], TC = ['--N', '--P', '--U'], TI = ['M12 5v14M5 12h14', 'M14 5l-7 7 7 7', 'M10 5l7 7-7 7'].map(d => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'), vo = {};
    const vring = d => '--a1:' + d[0] * 114 + 'deg;--a2:' + (120 + d[2] * 114) + 'deg;--a3:' + (240 + d[1] * 114) + 'deg', vgray = v => v.s === 'n' && !v.d.some(Boolean) && !vo[v.id];
    const vnext = () => { const t = ST[at].line, on1 = v => v.d.some(Boolean) && !v.d.every(Boolean), no = v => !v.d.some(Boolean), L = [v => on1(v) && v.line === t, on1, v => no(v) && v.s === 'f' && v.line === t, v => no(v) && v.s === 'f', v => no(v) && v.s === 'm', no]; for (const f of L) { const n = VB.findIndex(f); if (n >= 0) return n; } return -1; };
    let vat = -1; const verb = n => { const v = VB[n]; return '<button type="button" class="pp-vb' + (vgray(v) ? ' gray' : '') + (n === vat ? ' next' : '') + '" data-v="' + n + '" data-id="' + esc(v.id) + '"><span class="pp-vd" style="' + vring(v.d) + '"><s></s></span><b lang="' + esc(o.lang || '') + '" dir="auto">' + esc(v.t) + '</b><span dir="auto">' + esc(v.en) + '</span></button>'; };
    const vel = n => $('.pp-vb[data-v="' + n + '"]', vs), vmid = n => { const e = vel(n); if (e) vs.scrollTop = e.offsetTop - vs.clientHeight * .4; };
    function verbs() { vat = vnext(); vs.innerHTML = V.lines.map((n, l) => { const a = VB.map((v, j) => j).filter(j => VB[j].line === l); return a.length ? '<section><h2>' + esc(T(n)) + '</h2><div class="pp-vg">' + a.map(verb).join('') + '</div></section>' : ''; }).join(''); lazy(vs, '.pp-vb'); vmid(vat); }
    const vmenu = n => { const v = VB[n], nx = v.d.indexOf(0), F = o.forms(v.id); return [0, 1, 2].map(k => '<button type="button" class="pp-pa t ' + (v.d[k] ? 'done' : k === nx ? 'now' : 'wait') + '" data-k="' + k + '" style="--k:' + k + ';--c:var(' + TC[k] + ')"><i>' + TI[k] + '</i><span>' + esc(T(TN[k])) + (v.d[k] && F[k] ? '<small lang="' + esc(o.lang || '') + '" dir="auto">' + esc(F[k]) + '</small>' : '') + '</span><em>' + (k === nx ? PLAY : v.d[k] ? esc(T('Again')) : '') + '</em></button>').join(''); };
    async function vcard(n, quick, was) {
      if (open >= 0 || vopen >= 0) return; busy = true; vopen = n; const v = VB[n], cold = vgray(v), src = $('.pp-vd', vel(n)), e = document.createElement('div'), b = document.createElement('button');
      e.className = 'pp-op' + (quick ? ' quick' : ''); e.innerHTML = '<span class="pp-vd fly' + (cold ? ' cold' : '') + '" style="' + vring(was || v.d) + '"><s>' + o.face(v.id) + '</s></span><h1 lang="' + esc(o.lang || '') + '" dir="auto">' + esc(v.t) + '</h1><div class="pp-en" dir="auto">' + esc(v.en) + '</div><div class="pp-fd">' + vmenu(n) + '</div>';
      b.type = 'button'; b.className = 'pp-bk'; b.setAttribute('aria-label', T('Close')); b.innerHTML = DOWN; b.onclick = () => vhide(); box.appendChild(e); box.appendChild(b);
      const d = $('.fly', e); vo[v.id] = 1; if (cold) requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('cold')));
      e.onclick = x => { if (busy) return; const k = x.target.closest('[data-k]'); if (k) { busy = true; o.verb(v, +k.dataset.k); } else if (x.target.closest('.fly')) { hit(d); o.say(v.id); } };
      let y0 = null; e.addEventListener('touchstart', x => { y0 = e.scrollTop <= 0 ? x.touches[0].clientY : null; }, { passive: true }); e.addEventListener('touchend', x => { if (y0 !== null && x.changedTouches[0].clientY - y0 > 80) vhide(); }, { passive: true });
      src.style.visibility = 'hidden'; if (quick) { box.classList.add('away', 'snap'); void box.offsetWidth; box.classList.remove('snap'); return; }
      const f = fly(d, src); box.classList.add('away'); AU.tone(392, .12, .05, 'sine'); AU.tone(587.33, .2, .04, 'sine', .12); await f; o.say(v.id); busy = false;
    }
    async function vhide() {
      if (busy || vopen < 0) return; busy = true; const n = vopen, e = $('.pp-op'), b = $('.pp-bk'), old = vel(n), h = document.createElement('div'); h.innerHTML = verb(n); $('s', h).innerHTML = $('s', e).innerHTML; old.replaceWith(h.firstChild); const src = $('.pp-vd', vel(n)); src.style.visibility = 'hidden';
      e.classList.remove('quick'); e.classList.add('shut'); if (b) b.remove(); AU.tone(493.88, .1, .035, 'sine'); await wait(170); box.classList.remove('away'); await fly($('.fly', e), src, true); src.style.visibility = ''; e.remove(); vopen = -1; busy = false;
    }
    // back from a verb's ride: its tense fills in the ring, its form said
    async function vback(n, w) {
      const v = VB[n], up = [0, 1, 2].filter(k => v.d[k] && !w.d[k]), now = v.d.slice(); v.d = w.d.slice(); verbs(); vmid(n); side(1); vcard(n, true); await wait(o.wait + 300); const e = $('.pp-op'), d = $('.fly', e); v.d = now;
      for (const k of up) {
        const A = ['--a1', '--a3', '--a2'][k], b0 = [0, 240, 120][k]; [0, 1, 2, 3].forEach(j => AU.tone(523.25 * Math.pow(2, j * 2 / 12), .3, .03, 'sine', j * .22));
        await new Promise(res => { const t0 = performance.now(), g = t => { if (!box.isConnected) return; const x = CALM ? 1 : clamp((t - t0) / 1100, 0, 1); d.style.setProperty(A, b0 + 114 * (.5 - .5 * Math.cos(Math.PI * x)) + 'deg'); if (x < 1) requestAnimationFrame(g); else res(); }; requestAnimationFrame(g); });
        hit(d); sparks(d, 16); chime(.04);
      }
      $('.pp-fd', e).innerHTML = vmenu(n); const k = up.length ? up[up.length - 1] : -1; if (k >= 0) { hit($$('.pp-pa>i', e)[k]); o.verbSay(v.id, k); } const x = vat; vat = vnext(); [x, vat].forEach(j => { if (j >= 0 && j !== n && vel(j)) vel(j).classList.toggle('next', j === vat); }); busy = false;
    }
    // scrolled away from the train: a button back to it
    const me = $('.pp-me'), far = () => { const e = el(tr), y = e.offsetTop - pg.scrollTop, off = !on && !riding && (y < -e.offsetHeight * .6 || y > pg.clientHeight - 90); me.classList.toggle('off', !off); me.classList.toggle('up', y < 0); };
    pg.addEventListener('scroll', far, { passive: true }); me.onclick = () => { if (busy) return; tap(); see(tr, 600); };
    // (the owner: "other languages for now will have the class tab grayed out") it says so, nothing opens; a swipe goes past it
    const soon = b => { const was = $('.pp-tip', box), t = document.createElement('div'); if (was) was.remove(); AU.tone(196, .12, .05, 'triangle'); t.className = 'pp-tip cl'; t.textContent = T('Your class book, coming later'); b.parentNode.appendChild(t); setTimeout(() => t.remove(), 2000); };
    const clsPage = () => root.KW_CLASSBOOK.page(cl, {
      B: CL, at: o.was && o.was.c, menu: menu3, write: o.clsWrite, goal: o.goal, sparks: sparks, face: id => o.face(id).replace('<img ', '<img decoding="async" '), btn: (w, pic) => wordBtn(w, o.lang, '', pic), ring: (f, m, t) => '<svg class="pp-br" viewBox="0 0 100 100" aria-hidden="true" style="--f:' + f / t * 100 + ';--m:' + m / t * 100 + '"><circle cx="50" cy="50" r="46"/><circle class="m" cx="50" cy="50" r="46" pathLength="100"/><circle class="f" cx="50" cy="50" r="46" pathLength="100"/></svg>',
      hit: hit, tone: (...a) => AU.tone(...a), chime: chime, wait: wait, clamp: clamp, still: CALM, count: () => ['.s-met b', '.s-friends b'].map(s => document.querySelector('#stats ' + s)).filter(Boolean).map(e => ({ e: e, n: +e.textContent || 0 })),
      changed: () => { if (wo.firstChild) words(); ST.forEach((x, i) => redo(i)); }   // (met and friends outside the stations' rides: every number anew)
    });
    function side(w, i) {
      if (SOON && w === CP) w += w > on ? 1 : -1; if (w < 0 || w >= pages.length) return; if (CL && !SOON && w === CP && !cl.firstChild) clsPage(); if (pages[w] === wo && !wo.firstChild) words(); if (pages[w] === vs && !vs.firstChild) verbs(); if (pages[w] === lb && !lb.firstChild) books(); if (w !== on) AU.tone([440, 493.88, 523.25, 587.33, 659.25][w], .09, .035, 'triangle'); on = w; box.style.setProperty('--on', w); heads.forEach((h, k) => { h.hidden = k !== w; }); far(); $$('.pp-vw button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.w === w)));
      const s = w && i != null && $('[data-s="' + i + '"]', wo); if (s) wo.scrollTop = s.offsetTop - 46;
    }
    $$('.pp-vw button').forEach(b => { b.onclick = () => { if (busy) return; if (b.classList.contains('soon')) soon(b); else side(+b.dataset.w); }; });
    { const x = $('.pp-ex'); if (x) x.onclick = explore; }
    if (VB) vs.addEventListener('click', ev => { const b = ev.target.closest('.pp-vb'); if (b && !busy) vcard(+b.dataset.v); });
    if (BK) lb.addEventListener('click', ev => { const b = ev.target.closest('.pp-bo'), x = b && !busy && BK.find(y => y.id === b.dataset.id); if (!x) return; busy = true; tap(); hit(b); o.book(x); });
    wo.addEventListener('click', ev => { const b = ev.target.closest('.pp-wd'); if (!b) return; hit(b.firstChild); o.say(b.dataset.id); });
    let X = null; box.addEventListener('touchstart', e => { X = e.touches.length === 1 && open < 0 && vopen < 0 && !$('.pp-sheet') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    box.addEventListener('touchend', e => { if (!X || busy) return; const t = e.changedTouches[0], dx = t.clientX - X[0]; if (Math.abs(dx) > 60 && Math.abs(dx) > 2.2 * Math.abs(t.clientY - X[1])) side(on + (dx < 0 ? 1 : -1)); }, { passive: true });
    // a word game over this page brought new words: every number anew
    const fresh1 = () => { if (!box.isConnected) return; if (o.goal) setTimeout(() => { if (box.isConnected) o.goal(); }, 700); if (wo.firstChild) words(); ST.forEach((x, i) => { if (i !== open) redo(i); }); };
    // ---- the side trips
    function close() { const s = $('.pp-sheet:not(.out)'), w = $('.pp-veil:not(.out)'); if (!s) return; s.classList.add('out'); w.classList.add('out'); setTimeout(() => { s.remove(); w.remove(); }, 260); }
    function sides() {
      tap(); const w = document.createElement('button'), e = document.createElement('div'), PL = ART().PLACES; w.type = 'button'; w.className = 'pp-veil'; w.setAttribute('aria-label', T('Close')); w.onclick = close;
      e.className = 'pp-sheet'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', T('Side trips'));
      e.innerHTML = '<u></u><h2>' + esc(T('Side trips')) + '</h2><div class="pp-sds">' + o.trips.map((t, j) => '<button type="button" data-t="' + j + '" data-id="' + esc(t.kind) + '"' + (t.off ? ' disabled' : '') + '>' + (t.isNew ? '<em>' + esc(T('NEW')) + '</em>' : '') + '<svg viewBox="0 0 96 96" width="80" height="80" aria-hidden="true">' + (PL[t.kind] || root.KW_LAB && root.KW_LAB.ART[t.kind] || PL.tales) + '</svg><b>' + esc(t.name) + '</b><small>' + esc(t.off || t.hint) + '</small></button>').join('') + '</div>'; box.appendChild(w); box.appendChild(e);
      $$('[data-t]', e).forEach(b => { b.onclick = () => { if (busy) return; busy = !o.trips[+b.dataset.t].lab; o.trip(+b.dataset.t, fresh1); }; });   // (a game brought new words: every number anew)
      let y0 = null;
      e.addEventListener('touchstart', x => { y0 = e.scrollTop <= 0 ? x.touches[0].clientY : null; }, { passive: true }); e.addEventListener('touchmove', x => { const d = y0 === null ? 0 : x.touches[0].clientY - y0; if (d > 0) e.style.transform = 'translateY(' + d + 'px)'; }, { passive: true }); e.addEventListener('touchend', x => { if (y0 === null) return; e.style.transform = ''; if (x.changedTouches[0].clientY - y0 > 90) close(); });
      const n = $('.pp-bag em'); if (n) n.remove(); if (o.sidesSeen) o.sidesSeen();
    }
    const aw = $('.pp-aw'), bag = $('.pp-bag'); if (aw) aw.onclick = () => { if (!busy) o.all(fresh1); }; if (bag) bag.onclick = () => { if (!busy) sides(); };
    pg.addEventListener('click', ev => { const b = ev.target.closest('.pp-rw'), q = b && ev.target.closest('.pp-gq'); if (!b || busy) return; if (q) play(+b.dataset.i, q); else card(+b.dataset.i); });
    // ---- first as it was left, then what the ride changed
    const w0 = o.was ? ST.findIndex(s => s.id === o.was.id) : -1, done1 = P.steps(at).filter(x => x.done).map(x => x.k), nNow = done1.length, was1 = i0 === at && S0.l || null, new1 = was1 ? done1.filter(k => was1.indexOf(k) < 0) : [];
    const stepped = new1.length > 0, back = w0 >= 0 && !!o.was.ride && !moved;   // back: from a ride of a station still open
    if (w0 >= 0) { const p = P.prog(w0); if (p.fr !== o.was.f || p.met - p.fr !== o.was.m) over[w0] = { num: [o.was.f, o.was.m] }; }
    if (stepped) (over[at] || (over[at] = {})).steps = was1;
    if (w0 >= 0 && w0 !== at && o.was.l && o.was.l.length < P.steps(w0).filter(x => x.done).length) (over[w0] || (over[w0] = {})).steps = o.was.l;   // (a station the train has left: its Write done now)
    if (moved && !P.passed(at)) (over[at] || (over[at] = {})).gray = 1;
    [w0, at].forEach(i => { if (i >= 0 && over[i]) redo(i); });
    see(moved ? i0 : back || w0 >= 0 && o.was.g ? w0 : at); if (i0 < 0 && w0 < 0) $$('.pp-rw').forEach((e, n) => { const d = e.offsetTop - pg.scrollTop; if (d > -200 && d < pg.clientHeight) { e.classList.add('come'); e.style.setProperty('--w', Math.round(Math.max(0, d) / 95)); } });
    live = { host: host, busy: () => busy, disc: id => { const i = ST.findIndex(s => s.id === id); return i >= 0 ? disc(i) : null; } };
    const wv = o.was && o.was.v && VB ? VB.findIndex(v => v.id === o.was.v) : -1;
    (async () => {
      if (wv >= 0) { await vback(wv, o.was); return; }
      if (o.was && o.was.b && BK) { await bback(o.was); return; }
      if (o.was && o.was.c && CL && !SOON) { side(CP); busy = false; return; }   // (the Class tab's Write: back where it was)
      if (back) {
        card(w0, true); await wait(o.wait + (over[w0] && over[w0].num ? 400 : 100)); const e = $('.pp-op');
        await grow(w0, e); if (o.was.g && !over[w0]) await shine(e);
        if (over[w0] && over[w0].steps) {
          const old = over[w0].steps, l = P.steps(w0); await wait(200); delete over[w0]; $('.pp-fd', e).innerHTML = menu(w0); l.forEach((y, j) => { if (!y.done || old.indexOf(y.k) >= 0) return; const x = $$('.pp-pa i', e)[j]; hit(x); sparks(x, 14); }); chime(.045);
          if (gold(w0) && !$('.pp-br', e).classList.contains('gold')) { await wait(420); $('.pp-br', e).classList.add('gold'); hit($('.fly', e)); sparks($('.fly', e), 26); chime(.05, 1.12); }   // (the owner) Write done: the whole ring gold
          if (o.tut) await wait(450);
        }
        delete over[w0]; busy = false; guide(w0); return;
      }
      if (moved) {
        await wait(o.wait + 400); if (over[w0] && over[w0].num) await grow(w0, el(w0)); if (o.gift === i0) { await see(i0, 300); await gift(i0); } hit(disc(i0)); sparks(disc(i0), 18); await wait(450);
        await drive(); sparks(disc(at), 20); chime(.05, 1.06);   // (the owner) the next one opens by itself: its colours, breathing
      } else { o.open(at); if (stepped) redo(at); if (over[w0]) { await wait(500); await grow(w0, el(w0)); } else if (w0 >= 0 && o.was.g) { await wait(o.wait + 200); await shine(el(w0)); } if (o.gift >= 0) { await see(o.gift, 300); await gift(o.gift); } }
      Object.keys(over).forEach(i => { delete over[i]; redo(+i); }); busy = false; if (o.unlocked && bag) { hit(bag); sparks(bag, 12); o.unlocked(); }
      if (o.tut && !nNow) { await wait(900); while (box.isConnected && o.under()) await wait(250); if (open < 0) note(el(at), T('Your passport'), T('Every station is a place with words of its own. Tap this one to start.')); }
    })();
    return live;
  }
  // A word's circle with both languages under it: the words' page, an open station, the day's goal (rides.js goalScene). pic: its picture's HTML
  function css() { if (!document.getElementById('ppCss')) { const s = document.createElement('style'); s.id = 'ppCss'; s.textContent = CSS; document.head.appendChild(s); } }
  function wordBtn(w, lang, c, pic) { css(); return '<button type="button" class="pp-wd ' + w.s + (w.h ? ' h' : '') + (c || '') + '" data-id="' + esc(w.id) + '"><i>' + (pic || '') + '</i><b lang="' + esc(lang || '') + '" dir="auto">' + esc(w.t) + '</b><span dir="auto">' + esc(w.en) + '</span>' + (w.f ? '<small dir="auto">' + esc(w.f) + '</small>' : '') + '</button>'; }
  root.KW_PASSPORT = { wordBtn: wordBtn, show: show, busy: function () { return !!(live && live.host.isConnected && live.busy()); }, disc: function (id) { return live && live.host.isConnected ? live.disc(id) : null; } };
  const DARK = true;   // (the owner, 2027: "dark mode looking good, switch to it") the violet night; false: the paper look of before, kept
  const CSS = `
.pp{--tx:#1c1840;--dm:#565080;--gy:#77738f;--fr:#e79a00;--mt:#7a55ee;--tr:#1c184022;--pn:#ffffffd6;--nx:#5b34d6;position:absolute;inset:0;z-index:0;isolation:isolate;overflow:hidden;color:var(--tx);background:linear-gradient(165deg,#dcebff,#ebe2ff 38%,#ffe1ee 70%,#dcf7ee);font:500 16px/1.3 ui-rounded,"SF Pro Rounded",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none}
.pp *{box-sizing:border-box}.pp button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.pp button:focus-visible{outline:3px solid var(--nx);outline-offset:3px}.pp q{quotes:none}.pp i{font-style:normal}
.pp-pg{position:absolute;left:0;right:0;top:40px;bottom:0;overflow:hidden auto;scrollbar-width:none;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:52px 14px calc(env(safe-area-inset-bottom,0px) + 104px);transition:opacity .34s,transform .46s cubic-bezier(.22,1,.36,1);transform-origin:50% 40%;transform:translateX(calc((var(--p) - var(--on))*102%))}.pp-pg::-webkit-scrollbar{display:none}.pp.away .pp-pg{opacity:0;transform:translateX(calc((var(--p) - var(--on))*102%)) scale(.9);pointer-events:none}.pp.snap *{transition:none!important}
.pp h2{display:flex;align-items:baseline;gap:10px;margin:14px 6px 16px;font-size:24px;line-height:1.2;font-weight:800;color:var(--tx)}.pp-sts h2:first-child{margin-top:0}.pp h2 small{font-size:15.5px;font-weight:600;color:var(--dm)}
/* a station's row: its picture in its ring, its name; where the train is: a white card, its count, its play button */
.pp-sts h2{margin:8px 8px 8px}.pp-rws{display:grid;gap:4px;margin-bottom:20px}.pp-rw{position:relative;z-index:1;display:flex;align-items:center;min-height:88px;padding-inline:10px 16px;border-radius:28px}.pp .pp-rm{flex:1;min-width:0;min-height:88px;display:flex;align-items:center;gap:14px;text-align:start}.pp-nm{flex:1;min-width:0;display:block}.pp-nm>b{display:block;font-size:19px;line-height:1.15;font-weight:700;text-wrap:balance;transition:color .7s}
.pp-rw.next,.pp-mv{background:#fff;box-shadow:0 8px 24px #2b186624}.pp-rw.next .pp-nm>b{font-weight:800}.pp-mv{position:absolute;z-index:0;left:14px;right:14px;border-radius:28px;will-change:transform;pointer-events:none}.pp-rw.lv .pp-no,.pp-rw.lv .pp-go{opacity:0;transition:opacity .2s}
.pp-no{font-variant-numeric:tabular-nums}.pp-rw .pp-no{display:flex;align-items:center;gap:5px;margin-top:3px;font-size:16.5px;font-weight:500;color:var(--dm);white-space:nowrap}.pp-no q{display:inline-block;font-weight:800;color:var(--tx)}
.pp-go{flex:none;width:50px;height:50px;border-radius:50%;background:var(--nx);color:#fff;display:grid;place-items:center;pointer-events:none;animation:ppBr 1.3s ease-in-out infinite alternate}@keyframes ppBr{to{scale:1.07}}.pp-no.in,.pp-gq.in{animation:ppFo .5s reverse}.pp-go.in{animation:ppLg .5s cubic-bezier(.2,1.5,.4,1),ppBr 1.3s .5s ease-in-out infinite alternate}@keyframes ppLg{from{opacity:0;transform:scale(.3)}}@keyframes ppRi{from{opacity:.9;transform:scale(.96)}to{opacity:0;transform:scale(1.24)}}
.pp-di{position:relative;display:block;flex:none;width:var(--sz);height:var(--sz);border-radius:50%}.pp-rw .pp-di{--sz:68px}.pp-rm:active .pp-di{scale:.95}.pp-di img{position:absolute;inset:9%;display:block;width:82%;height:82%;border-radius:50%;object-fit:cover;pointer-events:none;background:#fff4de;transition:filter .9s,opacity .9s}
.pp-br{position:absolute;inset:0;width:100%;height:100%;rotate:-90deg;overflow:visible;transition:filter .3s}.pp-br circle{fill:none;stroke:#1c184017;stroke-width:7;stroke-linecap:round;transition:stroke .7s}.pp-br .m{stroke:var(--mt);stroke-width:calc(min(var(--m)*20,7)*1px);stroke-dasharray:calc(var(--m)*1px) 300px}.pp-br .f{stroke:#f5a300;stroke-width:calc(min(var(--f)*20,7)*1px);stroke-dasharray:calc(var(--f)*1px) 300px}.fly .pp-br circle{stroke-width:5.5}.fly .pp-br .m{stroke-width:calc(min(var(--m)*20,5.5)*1px)}.fly .pp-br .f{stroke-width:calc(min(var(--f)*20,5.5)*1px)}.pp-br.go,.pp-br.full{filter:brightness(1.12) drop-shadow(0 0 5px #ffc63acc)}
/* not opened yet (the owner: "really pale gray") */
.pp-br.gold circle:first-child{stroke:#f5a300}.pp-br.gold .m,.pp-br.gold .f{opacity:0}.pp-br.gold{filter:drop-shadow(0 0 5px #f5a30073)}
.pp-rw.gray img,.cold img{filter:grayscale(1) contrast(.3) brightness(1.5);opacity:.6}.pp-rw.gray .pp-nm>b{color:#a7a4b6;font-weight:600}.pp-rw.gray .pp-br circle{stroke:#1c18400b}.pp-rw.gray .pp-br .m,.pp-rw.gray .pp-br .f{stroke:#c3c0cf}
.pp .pp-gq{position:relative;flex:none;width:50px;height:50px;border-radius:17px;display:grid;place-items:center;background:var(--g)}.pp-gq svg{width:37px;height:37px}.pp-gq.market{--g:#ffd45e;--h:#dba520}.pp-gq.detective{--g:#8fc7ff;--h:#4f93d6}.pp-gq.swipe{--g:#ffa9c9;--h:#dd6f9a}.pp-gq.tales{--g:#a594ff;--h:#7462dc}.pp .pp-gq:active{scale:.95}
.pp-gq.shk{animation:ppShk .46s linear}@keyframes ppShk{12%{transform:translateX(-5px)}32%{transform:translateX(5px)}52%{transform:translateX(-3px)}72%{transform:translateX(2px)}}.pp-gq.pop:not(.gr),.pop>i{animation:ppPop .9s cubic-bezier(.2,1.4,.4,1)}@keyframes ppPop{0%{scale:.4;opacity:0}35%{scale:1.24;rotate:-5deg;opacity:1}60%{scale:.97;rotate:3deg}}.pp-gq.new:not(.gr),.new>i{animation:ppBr 1.3s ease-in-out infinite alternate}
.pp-ray{position:absolute;z-index:1;width:250px;height:250px;margin:-125px;border-radius:50%;pointer-events:none;background:repeating-conic-gradient(#ffd45ecc 0 11deg,#ffd45e00 11deg 30deg);-webkit-mask:radial-gradient(#000 20%,#0000 68%);mask:radial-gradient(#000 20%,#0000 68%);animation:ppRay 1.8s ease-out both}@keyframes ppRay{0%{opacity:0;transform:scale(.3)}25%{opacity:1}100%{opacity:0;transform:scale(1.15) rotate(70deg)}}.pp-tip{position:absolute;z-index:8;inset-inline-end:6px;top:-26px;padding:6px 12px;border-radius:13px;background:#1c1840;color:#fff;font-size:15px;font-weight:700;white-space:nowrap;animation:ppFu .25s}
.pp-tip.cl{top:-46px;left:50%;right:auto;inset-inline-end:auto;translate:-50% 0}
.pp-rw.come{animation:ppIn .55s calc(var(--w)*70ms) cubic-bezier(.2,1.3,.4,1) backwards}@keyframes ppIn{from{opacity:0;transform:translateY(40px) scale(.94)}}.pp-hit{animation:ppHit .6s cubic-bezier(.2,1.5,.4,1)!important}@keyframes ppHit{35%{scale:1.13}}
.pp-top{position:absolute;left:14px;right:14px;top:10px;z-index:4;display:flex;gap:10px;justify-content:flex-end;transition:opacity .3s,transform .5s cubic-bezier(.22,1,.36,1)}.pp.away .pp-top{opacity:0;transform:translateY(-30px);pointer-events:none}.pp .pp-top button{position:relative;height:56px;border-radius:20px;background:var(--nx);color:#fff;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center;gap:12px;box-shadow:0 6px 18px #2b186640}.pp .pp-top button:active{transform:translateY(2px)}.pp-top .pp-aw{flex:1}.pp-top .pp-bag{width:56px}.pp-hd{flex:1;display:flex;gap:10px;justify-content:flex-end}.pp-hd[hidden]{display:none}.pp .pp-top .pp-ex{flex:1;background:#0c8a7b;box-shadow:0 6px 18px #06433c55}.pp-lg{height:56px;align-items:center;justify-content:center;gap:22px;border-radius:20px;background:#fdfcff;box-shadow:0 6px 18px #2b186622;font-weight:700;font-size:17px}.pp-lg i{display:flex;align-items:center;gap:8px}.pp-lg i::before{content:"";width:13px;height:13px;border-radius:50%;background:var(--c)}.pp em{font-style:normal}.pp-bag em,.pp-sds em{position:absolute;top:-7px;right:-5px;padding:3px 8px;border-radius:10px;background:#ff922b;color:#2c1600;font-size:12px;font-weight:800;line-height:1.2}
.pp-vw{--tw:calc((min(100vw,430px) - 30px)/var(--n));max-width:none;direction:ltr;position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);translate:-50% 0;z-index:6;display:flex;padding:5px;border-radius:30px;background:#1a1538f0;box-shadow:0 8px 24px #1a153850;transition:transform .4s cubic-bezier(.3,.9,.3,1)}.pp .pp-vw button{position:relative;z-index:1;width:var(--tw);height:46px;border-radius:23px;font-weight:800;font-size:clamp(12px,min(4vw,17.5vw/var(--n)),16px);letter-spacing:-.01em;white-space:nowrap;color:#cdc9ea;transition:color .3s}.pp .pp-vw button[aria-pressed=true]{color:#1c1840}.pp .pp-vw .soon{opacity:.38}.pp-vw::before{content:"";position:absolute;left:5px;top:5px;width:var(--tw);height:46px;border-radius:23px;background:#fff;transition:transform .42s cubic-bezier(.3,1.2,.4,1)}.pp .pp-vw::before{transform:translateX(calc(var(--on)*var(--tw)))}.pp.away .pp-vw{transform:translateY(140px)}
.pp .pp-me{position:absolute;z-index:6;inset-inline-end:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);height:52px;padding-inline:8px 15px;border-radius:26px;background:var(--nx);color:#fff;font-weight:800;font-size:16px;display:flex;align-items:center;gap:9px;box-shadow:0 8px 22px #2b186666;transition:opacity .25s,transform .35s cubic-bezier(.3,1.3,.5,1)}.pp-me svg:first-child{width:38px;height:38px}.pp-me svg:last-child{transition:rotate .3s}.pp-me.up svg:last-child{rotate:180deg}.pp .pp-me.off,.pp.away .pp-me{opacity:0;transform:translateY(30px) scale(.9);pointer-events:none}
/* the library: a story's first picture is its cover */
.pp-lb{padding-top:0}.pp-lb section:first-child h2{margin-top:0}.pp-bg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 12px;margin-bottom:30px}.pp .pp-bo{position:relative;display:flex;flex-direction:column;justify-content:flex-start;text-align:center;min-width:0;transition:scale .15s}.pp .pp-bo:active{scale:.97}.pp-bo>span{position:relative;display:block;aspect-ratio:4/3;border-radius:18px;background:#fff4de;box-shadow:0 4px 12px #2b186626;margin-bottom:8px}.pp-bo s{display:block;width:100%;height:100%;border-radius:18px;overflow:hidden;text-decoration:none}.pp-bo img{display:block;width:100%;height:100%;object-fit:cover;pointer-events:none}.pp-bo>b{display:block;font-size:16.5px;line-height:1.2;font-weight:800;padding-inline:4px;text-wrap:balance}.pp .pp-bo>em{display:block;font-size:14.5px;line-height:1.25;font-weight:600;color:var(--dm);padding-inline:4px;margin-top:2px}
.pp-bo u{position:absolute;inset-inline-end:8px;top:8px;width:30px;height:30px;border-radius:50%;background:#ffb52e;border:3px solid #fff;color:#3a2600;display:grid;place-items:center;text-decoration:none;box-shadow:0 2px 6px #2b186640}.pp-bo u.in{animation:ppLd .6s cubic-bezier(.2,1.5,.4,1)}.pp-bo.next>span{box-shadow:0 0 0 3.5px var(--mt),0 8px 20px #2b186640;animation:ppBk 1.4s ease-in-out infinite alternate}@keyframes ppBk{to{scale:1.025}}
.pp-op{position:absolute;inset:0;z-index:5;overflow:hidden auto;scrollbar-width:none;display:grid;justify-items:center;align-content:start;padding:clamp(14px,3.6vh,36px) 18px calc(env(safe-area-inset-bottom,0px) + 24px)}.pp-op::-webkit-scrollbar{display:none}.pp-op .fly{--sz:clamp(132px,25vh,196px);z-index:2;will-change:transform}
.pp-op h1{margin:12px 0 0;font-size:30px;line-height:1.15;font-weight:800;text-align:center;z-index:1;color:var(--tx);text-wrap:balance}.pp-en{font-size:18px;font-weight:600;color:var(--dm);margin:2px 0 16px;z-index:1}@keyframes ppFu{from{opacity:0;transform:translateY(18px)}}
.pp .pp-no.lab{display:flex;align-items:center;justify-content:center;gap:16px;min-height:34px;margin:4px 0 16px;font-size:17.5px;font-weight:500;color:var(--dm)}.pp-no.lab i{display:flex;align-items:center;white-space:nowrap}.pp-no.lab i::before{content:"";width:11px;height:11px;border-radius:50%;background:#f5a300;margin-inline-end:6px}.pp-no.lab i.m::before{background:var(--mt)}.pp-no.lab i.t::before{background:none;box-shadow:inset 0 0 0 2.5px #b9b4cf}.pp-op h1,.pp-no.lab,.pp-en{animation:ppFu .42s .12s cubic-bezier(.22,1,.36,1) backwards}
.pp-fd{position:relative;width:100%;max-width:380px;display:grid;gap:4px;z-index:1}.pp .pp-pa{position:relative;display:flex;align-items:center;gap:14px;width:100%;min-height:62px;padding:6px 14px;border-radius:32px;font-size:19px;font-weight:500;color:#625d88;text-align:start;background:none;transition:background .35s,color .35s}.pp .pp-pa.done{color:var(--tx);font-weight:600}
.pp-pa,.pp-fd>.pp-xb{animation:ppFu .46s calc(.16s + var(--k,0)*60ms) cubic-bezier(.22,1,.36,1) backwards}.pp-op.quick h1,.pp-op.quick .pp-no.lab,.pp-op.quick .pp-en,.pp-op.quick .pp-pa{animation:none}.pp-op.shut h1,.pp-op.shut .pp-no.lab,.pp-op.shut .pp-en,.pp-op.shut .pp-pa{animation:ppFo .17s forwards}@keyframes ppFo{to{opacity:0}}
.pp-pa>i{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;--on:#efe6ff}.pp-pa span{flex:1;min-width:0}.pp-pa em{font-size:16px}.pp-pa.done>i{background:#f5a300;color:#3a2600}
.pp .pp-pa.now{background:var(--nx);color:#fff;font-weight:800;min-height:70px;border-radius:36px;z-index:2;box-shadow:0 8px 22px #2b186640}.pp-pa.now>i{--on:var(--nx)}.pp-pa.now em{display:grid;place-items:center;width:30px}.pp-pa:active{filter:brightness(.95)}
.pp .pp-pa.gr{display:flex;height:auto;background:none;color:var(--tx);font-weight:600}.gr>i{background:var(--g)}.gr>i svg{width:32px;height:32px}.pp .pp-pa.gr.lock{color:#8b88a0;font-weight:500}.gr.lock>i{background:#1c184010}.gr.lock>i svg{filter:grayscale(1) contrast(.4) brightness(1.3);opacity:.7}.gr em{display:grid;place-items:center;width:30px;color:#a7a4b6}.gr em svg{width:20px;height:20px}
.pp .pp-bk{position:absolute;inset-inline-start:12px;top:12px;z-index:7;width:46px;height:46px;border-radius:50%;background:var(--pn);display:grid;place-items:center;animation:ppFu .3s backwards}
.pp-roll{position:relative;display:inline-block;text-align:center;transition:scale .3s cubic-bezier(.3,1.5,.5,1);-webkit-mask:linear-gradient(transparent 4%,#000 24% 76%,transparent 96%);mask:linear-gradient(transparent 4%,#000 24% 76%,transparent 96%)}.pp-roll.on{scale:1.32}.pp-roll u{visibility:hidden;text-decoration:none}.pp-roll s{position:absolute;left:-4px;right:-4px;top:0;text-decoration:none;will-change:transform}.pp-roll s span{display:block}
.pp-wo h2{font-size:21px;margin:24px 6px 14px}.pp-sw{width:100%;max-width:400px;margin:30px 0 70px;z-index:1;animation:ppFu .5s .62s cubic-bezier(.22,1,.36,1) backwards}.pp-op.quick .pp-sw{animation:none}.pp-op.shut .pp-sw{animation:ppFo .15s forwards}
.pp-xb{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .45s cubic-bezier(.22,1,.36,1),opacity .35s;position:relative;z-index:3}.pp-xb.on{grid-template-rows:1fr;opacity:1}.pp-xb>div{overflow:hidden;min-height:0}.pp-xb p{position:relative;margin:13px 0 12px;padding:12px 16px 13px;border-radius:20px;background:#fff0b8;color:#3a2c00;font-size:17px;line-height:1.35;font-weight:500;text-align:start;text-wrap:pretty;cursor:pointer}.pp-xb p::before{content:"";position:absolute;inset-inline-start:30px;top:-9px;width:20px;height:20px;rotate:45deg;border-radius:4px;background:#fff0b8}.pp .pp-sk{display:block;min-height:44px;margin:-4px 0 8px;margin-inline-start:16px;padding:0 4px;font-size:17px;font-weight:700;color:var(--nx)}.pp-xb b{display:block;position:relative;font-size:18px;font-weight:800;margin-bottom:2px}.pp-rws .pp-xb p{margin:10px 0 4px}
/* a verb: its ring in three parts, past left, now on top, future right */
.pp{--P:#2b8ff0;--N:#f0447f;--U:#10a37f}.pp-vg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px 4px;margin-bottom:30px}.pp .pp-vb{display:grid;justify-items:center;align-content:start;gap:3px;text-align:center;min-width:0;--sz:96px}.pp-vd{position:relative;display:block;flex:none;width:var(--sz);height:var(--sz);border-radius:50%;padding:calc(var(--sz)*.085);background:conic-gradient(from -57deg,var(--N) var(--a1),var(--tr) 0 114deg,#0000 0 120deg,var(--U) 0 var(--a2),var(--tr) 0 234deg,#0000 0 240deg,var(--P) 0 var(--a3),var(--tr) 0 354deg,#0000 0);margin-bottom:5px}.pp-vb .pp-vd{content-visibility:visible}
.pp-vd s{display:block;width:100%;height:100%;border-radius:50%;background:#fff4de;overflow:hidden;text-decoration:none;transition:filter .9s}.pp-vd .kr-im{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}.pp-vd .kr-em{object-fit:contain}.pp-vd .kr-lt{width:100%;height:100%;font-size:30px}.pp-vb.gray s,.pp-vd.cold s{filter:grayscale(1) contrast(.42) brightness(1.28)}.pp-vb b{font-size:16px;line-height:1.15;font-weight:800;max-width:100%;overflow-wrap:anywhere;-webkit-hyphens:auto;hyphens:auto}.pp-vb>span:last-child{font-size:14.5px;line-height:1.2;color:var(--dm);font-weight:600;max-width:100%}.pp-vb.gray b{color:var(--gy);font-weight:500}.pp-vb.gray>span:last-child{color:var(--gy);font-weight:400}.pp-vb:active .pp-vd{scale:.95}
.pp-vb.next .pp-vd{animation:ppBr 1.5s ease-in-out infinite alternate}.pp-vb.next .pp-vd::after{content:"";position:absolute;inset:-5px;border-radius:50%;border:3px solid var(--N);animation:ppRi 1.5s ease-out infinite}.pp-op .pp-vd{--sz:clamp(132px,25vh,196px);z-index:2;margin:0}.pp-pa.t>i{color:#fff;background:var(--c)}.pp .pp-pa.t.now>i{color:var(--c);background:#fff}.pp-pa.t.wait>i{background:var(--tr);color:var(--gy)}.pp-pa small{display:block;width:fit-content;font-size:16px;font-weight:600;color:var(--dm)}
.pp-jm{padding-bottom:10px}.pp-wd{position:relative}.pp-wd.k::after{content:"✓";position:absolute;right:calc(50% - 36px);top:-2px;width:23px;height:23px;border-radius:50%;background:#23854a;color:#fff;font-size:14px;font-weight:800;line-height:23px}.pp-wd.wait{opacity:0}.pp-wd.in{animation:ppLd .5s cubic-bezier(.2,1.5,.4,1) backwards}@keyframes ppLd{from{opacity:0;transform:scale(.3) translateY(-30px)}}

.pp-wg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px 4px}.pp .pp-wd,.kr-gl .pp-wd{display:grid;justify-items:center;align-content:start;gap:2px;text-align:center;min-width:0;--c:var(--tr);--sz:70px}.pp-wd>i{display:block;width:var(--sz);height:var(--sz);border-radius:50%;border:4px solid var(--c);background:#fff4de;background-clip:padding-box;margin-bottom:6px;overflow:hidden}.pp-wd .kr-im{display:block;width:100%;height:100%;object-fit:cover;border-radius:50%}.pp-wd.h>i{border-color:transparent;background:linear-gradient(#fff4de,#fff4de) padding-box,conic-gradient(from 180deg,var(--c) 50%,#7a55ee30 0) border-box}.pp-wd .kr-em{object-fit:contain}.pp-wd .kr-lt{width:100%;height:100%;font-size:24px}.pp-wd b{font-size:15px;line-height:1.18;font-weight:800;max-width:100%;-webkit-hyphens:auto;hyphens:auto;overflow-wrap:anywhere}.pp-wd span{font-size:14px;line-height:1.2;color:var(--dm);font-weight:600;max-width:100%;overflow-wrap:anywhere}.pp-wd.n>small{opacity:.75}.pp-wd>small{font-size:12.5px;line-height:1.15;color:var(--gy);font-weight:500;max-width:100%;overflow-wrap:anywhere;text-wrap:balance}.pp-wd.f{--c:var(--fr)}.pp-wd.m{--c:var(--mt)}.pp-wd.n>i{filter:grayscale(1) brightness(1.12) contrast(.6);opacity:.75}.pp-wd.n b{color:var(--gy);font-weight:500}.pp-wd.n span{color:var(--gy);font-weight:400}
.pp .pp-veil{position:absolute;inset:0;z-index:40;width:100%;background:#1c184080;animation:ppFo .2s reverse}.pp-veil.out{opacity:0;transition:.25s}.pp-sheet{position:absolute;z-index:41;left:0;right:0;bottom:0;max-height:90%;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;padding:10px 18px calc(env(safe-area-inset-bottom,0px) + 20px);border-radius:26px 26px 0 0;background:#fbf9ff;animation:ppUp .34s cubic-bezier(.2,.9,.3,1)}.pp-sheet.out{translate:0 100%;transition:.26s}@keyframes ppUp{from{translate:0 100%}}.pp-sheet>u{display:block;width:42px;height:5px;border-radius:3px;margin:0 auto 12px;background:#cfc9e6}.pp-sheet h2{margin:0}
.pp-sds{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.pp .pp-sds button{position:relative;display:grid;justify-items:center;align-content:start;text-align:center;padding:12px 10px 14px;border-radius:20px;background:#ece7fb}.pp-sds button:active{transform:scale(.97)}.pp-sds button[disabled]{opacity:.6;cursor:default}.pp-sds button[disabled] svg{filter:saturate(.25)}.pp-sds b{font-size:17px;line-height:1.2;margin-top:4px}.pp-sds small{font-size:15px;color:var(--dm);line-height:1.25;margin-top:2px}.pp-sds em{top:8px;right:8px}
.pp-spk{position:absolute;z-index:30;width:10px;height:10px;border-radius:50%;pointer-events:none}
/* the dark look (DARK): only colours, over the ones above */
.pp.dk{--tx:#f5f3ff;--dm:#aaa5c4;--gy:#8f8aa8;--mt:#9b7bff;--tr:#ffffff1c;--fr:#f5a300;--pn:#2b2a39}
.dk .pp-br circle{stroke:#ffffff17}.dk .pp-br .m{stroke:var(--mt)}.dk .pp-br .f{stroke:#ffb020}.dk .pp-br.gold circle:first-child{stroke:#ffb020}.dk .pp-br.gold{filter:drop-shadow(0 0 7px #ffb02059)}
.dk .pp-rw.next,.dk .pp-mv{background:var(--cd);box-shadow:var(--sh)}
.dk .pp-rw.gray img,.dk .cold img{filter:grayscale(1) brightness(.62) contrast(.85);opacity:.5}.dk .pp-rw.gray .pp-nm>b{color:#6d6985}.dk .pp-rw.gray .pp-br circle{stroke:#ffffff0d}.dk .pp-rw.gray .pp-br .m,.dk .pp-rw.gray .pp-br .f{stroke:#5b5673}
.pp.dk .pp-pa{color:#b4afcd}.pp.dk .pp-pa.done{color:var(--tx)}.dk .pp-pa>i{--on:#34314a}.dk .pp-pa.done>i{background:#ffb020}.pp.dk .pp-pa.now{color:#fff;box-shadow:var(--sh)}.dk .pp-pa.now>i{--on:var(--nx)}
.pp.dk .pp-pa.gr.lock{color:#77728f}.dk .gr.lock>i{background:#ffffff12}.dk .gr.lock>i svg{filter:grayscale(1) brightness(.8);opacity:.5}.dk .gr em{color:#6d6985}
.pp.dk .pp-vw{background:var(--nv);box-shadow:0 8px 28px #0009,inset 0 0 0 1px #ffffff12}.pp.dk .pp-vw button{color:#a6a1bf}.pp.dk .pp-vw::before{background:var(--pl)}.pp.dk .pp-vw button[aria-pressed=true]{color:var(--pt)}
.pp.dk .pp-top button{box-shadow:0 6px 20px #0007}.dk .pp-wd.h>i{background:linear-gradient(#fff4de,#fff4de) padding-box,conic-gradient(from 180deg,var(--c) 50%,#ffffff1f 0) border-box}.dk .pp-wd.n>i{filter:grayscale(1) brightness(.6);opacity:.55}.dk .pp-lg{background:var(--cd);box-shadow:0 6px 20px #0006}
.dk .pp-no.lab i.t::before{box-shadow:inset 0 0 0 2.5px #6d6985}.dk .pp-sheet{background:var(--cd)}.pp.dk .pp-sds button{background:#ffffff12}.dk .pp-vb.gray s,.dk .pp-vd.cold s{filter:grayscale(1) brightness(.6)}.dk .pp-vb.gray b{color:#8f8aa8}.dk .pp-pa.t.wait>i{background:#ffffff14}.dk .pp-bo>span{box-shadow:0 4px 14px #0006}.pp.dk .pp-veil{background:#0009}
.pp.dk{--nx:#7350f2;--cd:#262338;--sh:0 10px 30px #0006,inset 0 0 0 1px #ffffff0f;--nv:#221f33f2;--pl:#7350f2;--pt:#fff;background:radial-gradient(120% 46% at 50% -6%,#3b2c7a 0,#3b2c7a00 100%),linear-gradient(180deg,#1b1830,#15141f 60%)}
.pp.dk .pp-sk,.pp.dk .cl-bk{color:#b9a5ff}
.pp.dk .cl-sg{background:#ffffff12}.pp.dk .cl-sg [aria-pressed=true]{background:#4a4370;box-shadow:none}.pp.dk .cl-pk{background:var(--cd);box-shadow:var(--sh)}.pp.dk .cl-pn button,.pp.dk.dk .pp-cl .pp-rw:not(.next) .pp-go{background:#3b3654;color:#d3c6ff}.pp.dk .cl-br i{background:#ffffff1a}.pp.dk .cl-br .u{background:#6a57b8}.pp.dk .cl-br .c{background:#a68cff}.pp.dk .cl-sl i{background:#ffffff1f}.pp.dk .cl-sl .th{background:var(--nx);border-color:#f5f3ff;box-shadow:0 3px 12px #0008}
@media(max-width:350px){.pp-rw .pp-di{--sz:60px}.pp-rw,.pp .pp-rm{min-height:80px}.pp-nm>b{font-size:17.5px}.pp .pp-rm{gap:11px}.pp .pp-no.lab{gap:11px;font-size:16px}.pp .pp-vb{--sz:88px}.pp .pp-wd{--sz:62px}.pp .pp-pa{font-size:17.5px}.pp-op h1{font-size:26px}}
@media(prefers-reduced-motion:reduce){.pp *{animation:none!important;transition:none!important}}
`;
})(typeof self !== 'undefined' ? self : this);
