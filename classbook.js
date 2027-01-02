// KeyWord: the class book (the owner: "a class tab in the menu, students study a chapter before or after the lesson"). make(D): what a book's data
// (class-he.js, written by tools/book/build.js) says: its pages' words, and the two rules, both testable: pack, lesson. page(): the Class tab of the passport
// (passport.js calls it). A word is its id, or id#n: a verb as it stands in the book (the owner: "it should be taught in this specific form").
// A page, and each part of a lesson, has a station's three steps (the owner): Match (matchlab.js, these words only: all 16 met, none a friend), Build
// (Which form fits?: six sentences, three forms each) and Write (a ride with these words, rides.js 'cls'; it can be skipped, friends come only from
// it). What they ask of the game: app.js KW_PATHV.cls. Only Hebrew has its book so far: elsewhere the tab is gray.
(function (root) {
  const idOf = k => String(k).split('#')[0], PACK = 30;   // (the owner: "I would say 30 is good for now")
  function make(D) {
    const P = {}, n = {}; Object.keys(D.P).forEach(p => { P[p] = D.P[p].split(' ').map(i => D.W[+i]); P[p].forEach(k => { const i = idOf(k); n[i] = (n[i] || 0) + 1; }); });
    const pages = Object.keys(P).map(Number).sort((a, b) => a - b), near = p => pages.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a), pages[0]);
    // (the owner) the class's page first, then a page back, a page on, and so on, until there are 30 words that are no friends yet. ok(k): can be played; fr(id)
    function pack(p, ok, fr) {
      const g = [], u = [], has = {}, max = pages[pages.length - 1] - pages[0]; p = near(p);
      for (let d = 0; d <= max && g.length < PACK; d++) (d ? [p - d, p + d] : [p]).forEach(q => {
        if (g.length >= PACK || !P[q]) return; const l = P[q].filter(k => !has[idOf(k)] && ok(k) && !fr(idOf(k))).map((k, i) => [n[idOf(k)], i, k]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); if (!l.length) return;
        u.push(q); l.forEach(x => { if (g.length < PACK) { has[idOf(x[2])] = 1; g.push(x[2]); } });
      });
      return { ids: g, from: Math.min.apply(null, u.concat(u.length ? [] : [p])), to: Math.max.apply(null, u.concat(u.length ? [] : [p])), pages: u };
    }
    // a lesson in parts of about 30, in the order of its pages. basic(id): a word of the very first stations: in no lesson (the owner), all of the book's
    // together are its Basics (i: 'b'), to be played or not
    function lesson(i, ok, basic) {
      const l = i === 'b' ? ['', pages[0], pages[pages.length - 1]] : D.L[i], has = {}, all = [], parts = []; if (!l) return null;
      pages.filter(p => p >= l[1] && p <= l[2]).forEach(p => P[p].forEach(k => { if (!has[idOf(k)] && ok(k)) { has[idOf(k)] = 1; if (!!(basic && basic(idOf(k))) === (i === 'b')) all.push(k); } })); const q = all;
      for (let j = 0; j < q.length; j += PACK) parts.push(q.slice(j, j + PACK)); if (parts.length > 1 && parts[parts.length - 1].length < 16) { const z = parts.pop(); parts[parts.length - 1] = parts[parts.length - 1].concat(z); }   // (16: what Match the words takes)
      return { n: l[0], from: l[1], to: l[2], all: all, parts: parts };
    }
    // n sentences for after class: of the page's words first, those not played for longest, no word more than twice. age(key)
    function forms(m, p, age, rnd, ids) {   // ids: these words' sentences first, wherever they stand in the book
      const R = rnd || Math.random, at = {}, c = {}, out = []; pages.forEach(q => P[q].forEach(k => { const i = idOf(k), d = Math.abs(q - p); at[i] = at[i] === undefined ? d : Math.min(at[i], d); })); if (ids) { const on = {}; ids.forEach(k => { on[idOf(k)] = 1; }); Object.keys(at).forEach(i => { at[i] = on[i] ? 0 : 50; }); }
      const Q = D.S.map(s => [age('=' + s[0]), Math.min(at[s[2]] === undefined ? 99 : at[s[2]], 99) + (s[4] ? 0 : .5) + R() * 2, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      Q.forEach(x => { const s = x[2]; if (out.length < m && (c[s[2]] || 0) < 2) { c[s[2]] = (c[s[2]] || 0) + 1; out.push(s); } });
      if (out.length < m) Q.forEach(x => { if (out.length < m && out.indexOf(x[2]) < 0) out.push(x[2]); });
      return out.map(s => { const w = s[0].split(/\s+/), t = w[s[1]], a = (/^["'„“”¿¡(…–-]+/.exec(t) || [''])[0], z = (/[.,!?;:)"“”…–-]+$/.exec(t) || [''])[0], o = s[3].slice(); while (o.length > 2) o.splice(Math.floor(R() * o.length), 1); return { t: s[0], e: s[4] || '', w: w, at: s[1], a: a, f: t.slice(a.length, t.length - z.length), z: z, o: o, id: s[2] }; });
    }
    return { name: D.name, full: !!D.full, pages: pages, near: near, of: p => P[p] || [], pack: pack, lesson: lesson, lessons: D.L.map((l, i) => i).filter(i => pages.some(p => p >= D.L[i][1] && p <= D.L[i][2])), forms: forms };
  }

  // ---- the tab. c: its page (an element); o: { B: the book for this player (KW_PATHV.cls), face, hit, ring: (friends, met, total) -> svg, tone, chime, wait, clamp, still, count: () -> the head's numbers }
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PLAY = '<b class="pp-go" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5.2v13.6a1.2 1.2 0 0 0 1.8 1l10.6-6.8a1.2 1.2 0 0 0 0-2L9.800 4.200A1.200 1.200 0 0 0 8 5.200Z" fill="currentColor"/></svg></b>';
  function page(c, o) {
    css(); const B = o.B, $ = (s, e) => (e || c).querySelector(s), $$ = (s, e) => Array.from((e || c).querySelectorAll(s)), P0 = B.pages[0], P1 = B.pages[B.pages.length - 1], X = p => (P1 > P0 ? (p - P0) / (P1 - P0) * 100 : 50);
    const at0 = o.at || {}; let tab = at0.tab || 0, les = at0.les === undefined ? -1 : at0.les, part = at0.part === undefined ? -1 : at0.part, pg = B.page(), busy = false;   // part: a lesson's part, open
    const here = () => ({ tab: tab, les: les, part: part }), mine = () => (tab ? { ids: B.lesson(les).parts[part], key: les + '.' + part } : { ids: B.pack(pg).ids, key: 'p' + pg });
    const sum = l => { const w = l.map(B.word); return { f: w.filter(x => x.s === 'f').length, m: w.filter(x => x.s !== 'n').length, t: Math.max(1, l.length) }; };
    const disc = l => { const s = sum(l), k = l.find(x => o.face(idOf(x)).indexOf('<img') >= 0) || l[0]; return '<span class="pp-di">' + o.ring(s.f, s.m, s.t) + '<s class="cl-im">' + o.face(idOf(k)) + '</s></span>'; };
    const line = (l, name, small, a, on) => '<div class="pp-rw' + (on ? ' next' : '') + '"><button type="button" class="pp-rm" ' + a + '>' + (typeof l === 'string' ? l : disc(l)) + '<span class="pp-nm"><b>' + esc(name) + '</b><span class="pp-no">' + esc(small) + '</span></span>' + PLAY + '</button></div>';
    const grid = l => '<div class="pp-wg">' + l.map(k => { const w = B.word(k); return o.btn(w, o.face(idOf(k))); }).join('') + '</div>', mets = l => { const s = sum(l); return T('{a} of {b} words', { a: s.m, b: l.length }); };
    const src = k => (k.from < k.to ? T('{n} words from pages {a} to {b}', { n: k.ids.length, a: k.from, b: k.to }) : T('{n} words from this page', { n: k.ids.length }));
    const near = p => { const z = []; for (let i = p - 5; i <= p + 5; i++) z.push(i); return z; }, bars = (p, k) => near(p).map(q => '<i class="' + (q === p ? 'c' : k.pages.indexOf(q) >= 0 ? 'u' : q < P0 || q > P1 ? 'x' : '') + '"></i>').join('');
    const body = () => { const x = mine(); return '<div class="cl-wd"><div class="pp-fd cl-fd">' + o.menu(B.steps(x.key, x.ids)) + '</div>' + grid(x.ids) + '</div>'; };
    function draw(top) {
      let h = '<div class="cl-sg">' + ['Our page', 'Lessons'].map((n, i) => '<button type="button" data-t="' + i + '" aria-pressed="' + (i === tab) + '">' + esc(T(n)) + '</button>').join('') + '</div>';
      if (!tab) {
        const k = B.pack(pg); h += '<div class="cl-pk"><p>' + esc(T('The class is on page')) + '</p><div class="cl-pn" dir="ltr"><button type="button" data-p="-1" aria-label="' + esc(T('A page back')) + '"' + (pg <= P0 ? ' disabled' : '') + '>−</button><b>' + pg + '</b><button type="button" data-p="1" aria-label="' + esc(T('A page on')) + '"' + (pg >= P1 ? ' disabled' : '') + '>+</button></div>' +
          '<div class="cl-br" dir="ltr" aria-hidden="true">' + bars(pg, k) + '</div><p class="cl-nt">' + esc(src(k)) + '</p><div class="cl-sl" dir="ltr" role="slider" tabindex="0" aria-label="' + esc(T('Page')) + '" aria-valuemin="' + P0 + '" aria-valuemax="' + P1 + '" aria-valuenow="' + pg + '"><i></i><i class="th" style="left:' + X(pg) + '%"></i></div><div class="cl-ls" dir="ltr"><span>' + P0 + '</span><span>' + P1 + '</span></div></div>' + body();
      } else if (les < 0) { const cur = B.lessons.filter(i => B.lesson(i).from <= pg).pop(); const z = B.lesson('b').all; h += '<h2>' + esc(B.name) + '</h2>' + (z.length ? line(z, T('Basics'), T('{n} words', { n: z.length }), 'data-l="b"') : '') + B.lessons.map((i, j) => { const l = B.lesson(i); return line(l.all, T('Lesson {n}', { n: l.n }), T('{n} words', { n: l.all.length }), 'data-l="' + i + '"', cur === undefined ? !j : i === cur); }).join('') + (B.full ? '' : '<p class="cl-mr">' + esc(T('Pages {a} to {b} are in so far.', { a: P0, b: P1 })) + '</p>'); }
      else if (part < 0) { const l = B.lesson(les), q = l.parts.findIndex((p, j) => B.steps(les + '.' + j, p).some(x => !x.done && !x.opt)); h += '<button type="button" class="cl-bk" data-t="1"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>' + esc(T('Lessons')) + '</button><h2>' + esc(les === 'b' ? T('Basics') : T('Lesson {n}', { n: l.n })) + '</h2>' + l.parts.map((p, j) => line(p, T('Part {n}', { n: j + 1 }), mets(p), 'data-pt="' + j + '"', j === q)).join('') + '<h2>' + esc(T('All its words')) + '</h2>' + grid(l.all); }
      else { const l = B.lesson(les), n = les === 'b' ? T('Basics') : T('Lesson {n}', { n: l.n }); h += '<button type="button" class="cl-bk" data-l="' + les + '"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>' + esc(n) + '</button><h2>' + esc(T('Part {n}', { n: part + 1 })) + '</h2>' + body(); }
      const y = c.scrollTop; c.innerHTML = h; c.scrollTop = top ? 0 : y; slide();
      if (top && tab && les < 0) { const e = $('.pp-rw.next'); if (e) c.scrollTop = Math.max(0, e.offsetTop - c.clientHeight * .3); }   // (a whole book: the list opens at the class's own lesson)
    }
    // the page changes: its number at once, the words under it in one soft change, nothing jumps
    function turn(p) { p = o.clamp(p, P0, P1); if (p === pg) { draw(); return; } pg = p; B.setPage(p); o.tone(523.25, .08, .03, 'triangle'); draw(); const e = $('.cl-wd'); if (e && e.animate && !o.still) e.animate([{ opacity: .15, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' }); }
    // (the owner: "pages should be also a slider below the numbers") the number follows the finger; the words change once it lets go
    function slide() {
      const e = $('.cl-sl'); if (!e) return; const th = $('.th', e), num = $('.cl-pn b'), br = $('.cl-br'), nt = $('.cl-nt'); let p = pg;
      const at = x => { const r = e.getBoundingClientRect(); return o.clamp(Math.round(P0 + (x - r.left) / r.width * (P1 - P0)), P0, P1); }, put = q => { if (q !== p) o.tone(880, .03, .012, 'sine'); p = q; th.style.left = X(q) + '%'; num.textContent = q; const k = B.pack(q); br.innerHTML = bars(q, k); nt.textContent = src(k); };
      e.onpointerdown = v => { if (busy) return; e.setPointerCapture(v.pointerId); e.classList.add('on'); put(at(v.clientX)); e.onpointermove = m => put(at(m.clientX)); e.onpointerup = e.onpointercancel = () => { e.onpointermove = e.onpointerup = e.onpointercancel = null; e.classList.remove('on'); turn(p); }; };
      ['touchstart', 'touchend'].forEach(t => e.addEventListener(t, v => v.stopPropagation(), { passive: true }));   // (no swipe to the next tab from here)
      e.onkeydown = v => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[v.key]; if (!d) return; v.preventDefault(); turn(pg + d); $('.cl-sl').focus(); };
    }
    // back from Match: each word just met takes its ring, one after another, the numbers on top going up with them
    async function won(was, head) {
      busy = true; const now = o.count(), nw = []; $$('.pp-wd').forEach(b => { const k = b.dataset.id, s = B.word(k).s; if (was[k] && s !== was[k]) nw.push([b, s, B.word(k).h]); });
      head.forEach((x, i) => { if (now[i]) now[i].e.textContent = x.n; }); const r = $$('.pp-br'), L = nw.length;
      await o.wait(420); rings();
      const t0 = performance.now(), D = Math.max(900, L * 90); if (!o.still) (function f() { const q = o.clamp((performance.now() - t0) / D, 0, 1); head.forEach((x, i) => { if (now[i]) now[i].e.textContent = Math.round(x.n + (now[i].n - x.n) * q); }); if (q < 1 && c.isConnected) requestAnimationFrame(f); })(); else now.forEach(x => { x.e.textContent = x.n; });
      const N = [0, 2, 4, 7, 9, 12, 14, 16]; for (let j = 0; j < L; j++) { const b = nw[j][0]; b.classList.remove('n', 'm'); b.classList.add(nw[j][1]); b.classList.toggle('h', !!nw[j][2]); o.hit(b.firstChild); o.tone(523.25 * Math.pow(2, N[j % 8] / 12), .3, .03, 'sine'); await o.wait(90); }
      if (L) o.chime(.03); now.forEach(x => { x.e.textContent = x.n; }); await o.wait(350); steps(); busy = false; if (o.goal) o.goal(here());
      function rings() { const l = tab ? les === 'b' || les >= 0 ? B.lesson(les).parts : [B.lesson('b').all].filter(x => x.length).concat(B.lessons.map(i => B.lesson(i).all)) : [B.pack(pg).ids]; $$('.pp-rw').forEach((e, i) => { const g = $('.pp-br', e); if (!g || !l[i]) return; const s = sum(l[i]); g.style.setProperty('--f', s.f / s.t * 100); g.style.setProperty('--m', s.m / s.t * 100); if (!tab || les === 'b' || les >= 0) $('.pp-no', e).textContent = mets(l[i]); }); }
    }
    // a step done: its circle turns gold, the next one is on
    function steps() { const e = $('.cl-fd'); if (!e) return; const d = $$('.pp-pa.done', e).length; const z = mine(); e.innerHTML = o.menu(B.steps(z.key, z.ids)); const g = $$('.pp-pa.done', e); if (g.length > d && o.sparks) { const q = $('i', g[g.length - 1]); o.hit(q); o.sparks(q); } }
    function play(l, own, key) { const was = {}, head = o.count().map(x => ({ n: x.n })); $$('.pp-wd').forEach(b => { was[b.dataset.id] = B.word(b.dataset.id).s; }); B.before(l, own ? pg : 0, (n, ended) => { if (ended && key) B.mark(key, 'm'); if (c.isConnected) { o.changed(); won(was, head); } }); }
    function go(k) {
      const x = mine(); if (k === 'match') play(x.ids, !tab, x.key); else if (k === 'mystery') B.after(pg, (n, ended) => { if (ended) B.mark(x.key, 'b'); if (c.isConnected) { steps(); if (ended) o.chime(.03); } }, tab ? x.ids : null);
      else if (o.write) { busy = true; o.write(x.ids.map(idOf).filter((v, i, a) => a.indexOf(v) === i), x.key, here()); }
    }
    c.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b || b.disabled || busy) return; const d = b.dataset;
      if (d.t !== undefined) { tab = +d.t; les = part = -1; o.tone(440, .08, .03, 'triangle'); draw(true); } else if (d.p) turn(pg + +d.p); else if (b.classList.contains('pp-wd')) { o.hit(b.firstChild); B.say(d.id); }
      else if (d.k) { if (b.classList.contains('lock')) o.shut(b, d.k, mine().ids.filter(k => B.word(k).s === 'n').length); else go(d.k); } else if (d.l !== undefined) { les = d.l === 'b' ? 'b' : +d.l; part = -1; o.tone(440, .08, .03, 'triangle'); draw(true); } else if (d.pt !== undefined) { part = +d.pt; o.tone(440, .08, .03, 'triangle'); draw(true); }
    });
    draw(true); return { draw: draw };
  }
  const css = () => { if (document.getElementById('clCss')) return; const s = document.createElement('style'); s.id = 'clCss'; s.textContent = CSS; document.head.appendChild(s); };
  const CSS = `
.pp-cl{top:0;padding-top:14px}.pp-cl .pp-rw .pp-no{white-space:normal;line-height:1.25}.pp-cl .pp-wg{margin-top:20px}.pp-cl .pp-rw+.pp-rw{margin-top:6px}.pp-cl .pp-rw:not(.next) .pp-go{background:#efeafc;color:var(--nx);animation:none}.pp-cl .pp-rw{padding-inline-end:12px}.pp-cl .pp-br circle{transition:stroke-dasharray 1.3s cubic-bezier(.22,1,.36,1)}.pp-cl h2{font-size:22px;margin:16px 6px 14px}
.cl-im{position:absolute;inset:9%;border-radius:50%;overflow:hidden;background:#fff4de;text-decoration:none}.cl-im .kr-im{display:block;width:100%;height:100%;object-fit:cover}.cl-im .kr-lt{font-size:22px;width:100%;height:100%}.cl-q s{position:absolute;inset:3%;border-radius:50%;overflow:hidden;text-decoration:none}.cl-q svg{display:block;width:100%;height:100%}
.cl-sg{display:flex;padding:4px;margin-bottom:12px;border-radius:25px;background:#1c184012}.pp .cl-sg button{flex:1;min-height:44px;border-radius:22px;font-weight:700;color:var(--dm);transition:background .3s,color .3s}.pp .cl-sg [aria-pressed=true]{background:#fff;color:var(--tx);box-shadow:0 2px 8px #2b186620}
.cl-pk{padding:16px 16px 12px;margin-bottom:14px;border-radius:28px;background:#fff;box-shadow:0 8px 24px #2b186624;text-align:center}.cl-pk p{margin:0;color:var(--dm);font-weight:600}.cl-pn{display:flex;align-items:center;justify-content:center;gap:14px;margin:4px 0 8px}.cl-pn b{min-width:122px;font-size:54px;line-height:1.05;font-weight:800;font-variant-numeric:tabular-nums}.pp .cl-pn button{width:52px;height:52px;border-radius:50%;background:#efeafc;color:var(--nx);font-size:28px;font-weight:700;line-height:1;transition:opacity .2s,scale .15s}.pp .cl-pn button:active{scale:.93}.cl-pn button:disabled{opacity:.35}
.cl-br{display:flex;gap:4px;height:34px;align-items:flex-end;justify-content:center}.cl-br i{width:20px;height:16px;border-radius:5px;background:#e9e5f5}.cl-br .u{background:#c9b9fb;height:24px}.cl-br .c{background:var(--nx);height:34px}.cl-br .x{opacity:0}.pp .cl-nt{min-height:22px;margin-top:8px;font-variant-numeric:tabular-nums}
.cl-sl{position:relative;height:48px;margin:6px 18px 0;touch-action:none;cursor:pointer}.cl-sl:focus-visible{outline:3px solid var(--nx);outline-offset:3px;border-radius:20px}.cl-sl i{position:absolute;top:19px;left:-14px;right:-14px;height:10px;border-radius:9px;background:#e9e5f5}.cl-sl .th{top:6px;right:auto;width:36px;height:36px;margin-left:-18px;border-radius:50%;background:var(--nx);border:4px solid #fff;box-shadow:0 3px 12px #2b186655;transition:scale .25s cubic-bezier(.22,1,.36,1)}.cl-sl.on .th{scale:1.2}.cl-ls{display:flex;justify-content:space-between;font-size:14.5px;font-weight:600;color:var(--gy);font-variant-numeric:tabular-nums}
.pp .cl-bk{display:flex;align-items:center;gap:6px;min-height:44px;padding-inline:4px 12px;font-weight:700;color:var(--nx)}[dir=rtl] .cl-bk svg{scale:-1 1}.cl-mr{margin:18px 8px;color:var(--dm);font-weight:500}
@media(max-width:350px){.pp-cl .pp-rw .pp-no{font-size:15.5px}.cl-pn b{font-size:48px;min-width:104px}.cl-br i{width:17px}}`;
  root.KW_CLASSBOOK = { make: make, page: page, css: css, idOf: idOf, PACK: PACK }; if (typeof module !== 'undefined' && module.exports) module.exports = root.KW_CLASSBOOK;
})(typeof self !== 'undefined' ? self : this);
