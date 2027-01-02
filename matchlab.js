// KeyWord: the word games without a keyboard, among the side trips (the owner: "add them as POCs, we develop them later"). Six: Match the words (tap or
// drag a word to its meaning: 16 of them, then eight by ear, from the player's language among look-alikes, and put together from
// parts), One word (harder each time, to letter by letter), Five words at once, Non-stop, One part, many words, and a Sentence from parts. They only
// play: nothing is counted for a word (no step, no friend, no goal). Words met are asked; a player with too few gets new ones of the level in between,
// written small under their meaning, met once the game is played to its end (the owner: "so you can always play it"). Opened over the passport
// by rides.js (labTrips), closed by its X or by itself at the end. What they need of the game: app.js KW_APP.lab. Styles: css() below.
(function (root) {
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0, x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
  const still = () => !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // ---- a word in parts: [{ s, g }] (g: a gap before it)
  const units = t => String(t).match(/[^\s][׳'’]?/gu) || [];
  function even(u, n) { const out = [], b = Math.floor(u.length / n), x = u.length % n; for (let i = 0, at = 0; i < n; i++) { const k = b + (i < x ? 1 : 0); if (k) out.push(u.slice(at, at + k).join('')); at += k; } return out; }
  function split(t, n) {   // n parts (0: letter by letter), a word of several words never cut across its gaps
    const w = String(t).split(/\s+/).filter(Boolean), out = []; let big = 0; w.forEach((x, i) => { if (units(x).length > units(w[big]).length) big = i; });
    w.forEach((x, i) => { const u = units(x), k = n ? i === big ? Math.max(1, Math.min(n - w.length + 1, u.length)) : 1 : u.length; even(u, k).forEach((s, j) => out.push({ s: s, g: i > 0 && j === 0 })); });
    return out;
  }
  // (the owner: "der/die/das for nouns as first word") a noun's article stands before its parts, all of them to choose from: [the right one, all in their order]
  const ARTS = [['der', 'die', 'das'], ['el', 'la'], ['los', 'las']];
  const artOf = x => { const a = String(x.d).split(' ')[0], l = ARTS.find(q => q.indexOf(a) >= 0); return l && x.d === a + ' ' + x.t && ARTS.some(q => q.indexOf(x.t.split(' ')[0]) >= 0) === false ? [a, l] : null; };
  const two = c => [{ s: c.a, g: false }, { s: c.b, g: !!c.gap }];
  const LIKE = { 'ק': 'כ', 'כ': 'ק', 'ט': 'ת', 'ת': 'ט', 'ס': 'ש', 'ש': 'ס', 'א': 'ע', 'ע': 'א', 'ח': 'ה', 'ה': 'ח', 'ו': 'ב', 'ב': 'ו', 'ר': 'ד', 'ד': 'ר', 'ז': 'צ', 'צ': 'ז', 'ג': 'נ', 'נ': 'ג', 'מ': 'נ', 'פ': 'ב', 'ל': 'ר', 'י': 'ו', 'ם': 'ן', 'ן': 'ם', 'ף': 'ך', 'ך': 'ף',
    a: 'e', e: 'i', i: 'e', o: 'u', u: 'o', 'ä': 'a', 'ö': 'o', 'ü': 'u', 'ß': 's', b: 'p', p: 'b', d: 't', t: 'd', g: 'k', k: 'g', v: 'f', f: 'v', w: 'v', s: 'z', z: 's', m: 'n', n: 'm', r: 'l', l: 'r', c: 'k', h: 'n', 'é': 'e', 'á': 'a', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ñ': 'n' };
  function alike(s, not) {   // a part that looks or sounds like this one
    const u = Array.from(s), at = mix(u.map((_, i) => i));
    for (const i of at) { const c = u[i], l = c.toLowerCase(), r = LIKE[l]; if (!r) continue; const x = u.slice(); x[i] = c === l ? r : r.toUpperCase(); const y = x.join(''); if (not.indexOf(y) < 0) return y; }
    return '';
  }
  // n parts that do not belong, for the word x in parts p (the owner saw "vie" beside "wie", "viel"): only real parts of other words (W: [[word, its two
  // parts]]), never a made-up spelling; none that begins a right one or is begun by it ("vie", "viel"). like: those nearest to the right ones. Single letters: one that looks alike
  function near(x, p, n, like, W) {
    const P = p.map(y => y.s), out = [], lo = y => y.toLowerCase(), cap = y => y !== lo(y), len = y => units(y).length, set = {};
    const fine = y => y && !/\s/.test(y) && P.concat(out).every(q => { const a = lo(y), b = lo(q); return a.indexOf(b) && b.indexOf(a); });
    if (P.every(y => len(y) < 2)) { for (let i = 0; i < 12 && out.length < n; i++) { const y = alike(P[i % P.length], P.concat(out)); if (fine(y)) out.push(y); } return out; }
    W.forEach(o => { o[1].concat(len(o[0]) > 5 && P.length > 2 ? split(o[0], 3).map(y => y.s) : []).forEach(y => { if (len(y) > 1) set[y] = 1; }); });
    const A = mix(Object.keys(set)), same = (a, b) => { const u = Array.from(lo(a)), v = Array.from(lo(b)); let k = 0; u.forEach((c, i) => { if (v[i] === c) k += 1; else if (v.indexOf(c) >= 0) k += .5; }); if (u[u.length - 1] === v[v.length - 1]) k += .5; return k / Math.max(u.length, v.length) - (cap(a) !== cap(b) ? .6 : 0); };
    for (let i = 0; i < 12 && out.length < n; i++) { const q = P[i % P.length], c = A.filter(y => fine(y) && Math.abs(len(y) - len(q)) < 2); if (!c.length) continue; out.push(like ? c.map(y => [same(y, q), y]).sort((a, b) => b[0] - a[0])[Math.random() * Math.min(3, c.length) | 0][1] : (c.filter(y => cap(y) === cap(q))[0] || c[0])); }
    return out;
  }
  // (the owner: "there is certainly repetition of some words from the last game") n words of a round: those not played here for longest (age: the round
  // it was last in, 0 never; by chance among equals), three in four not friends yet, the rest (fs of them) friends; too few of one kind: more of the other
  function pick(W, n, age, fs) {
    const by = f => mix(W.filter(x => !!x.f === f)).sort((a, b) => age(a.id) - age(b.id)), N = by(false), F = by(true), f = Math.min(F.length, Math.max(fs == null ? Math.round(n / 4) : fs, n - N.length));
    return mix(N.slice(0, n - f).concat(F.slice(0, f)));
  }
  // ---- their pictures in the side trips' sheet
  const sh = '<rect x="5" y="5" width="86" height="86" rx="24" fill="#241f3d"/>', bx = (x, y, w, h, f) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + f + '"/>', VI = '#8f74f6', DK = '#4b3f86', GO_ = '#f3c14b', WH = '#f4f1ff';
  const ART = {
    'lab-match': sh + bx(16, 22, 24, 20, WH) + bx(56, 22, 24, 20, GO_) + bx(16, 54, 24, 20, GO_) + bx(56, 54, 24, 20, WH) + '<path d="M40 32C50 32 46 64 56 64M40 64C50 64 46 32 56 32" fill="none" stroke="' + VI + '" stroke-width="4" stroke-linecap="round"/>',
    'lab-one': sh + '<path d="M22 31h20v7a6 6 0 1 1 0 12v16H22a6 6 0 0 1-6-6V37a6 6 0 0 1 6-6z" fill="' + VI + '"/><path d="M50 31h24a6 6 0 0 1 6 6v23a6 6 0 0 1-6 6H50V51a7 7 0 1 0 0-13z" fill="' + GO_ + '"/>',
    'lab-five': sh + [[17, GO_, GO_], [30, GO_, GO_], [43, WH, VI], [56, DK, DK], [69, DK, DK]].map(r => bx(17, r[0], 38, 10, r[1]) + bx(59, r[0], 20, 10, r[2])).join(''),
    'lab-flow': sh + bx(24, 17, 48, 11, DK) + bx(24, 32, 48, 11, VI) + bx(18, 47, 60, 15, WH) + '<path d="M37 69l11 9 11-9" fill="none" stroke="' + GO_ + '" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"/>',
    'lab-hub': sh + '<path d="M36 48L62 26M36 48H62M36 48L62 70" stroke="' + DK + '" stroke-width="4" stroke-linecap="round"/>' + bx(15, 37, 30, 22, VI) + bx(57, 18, 24, 16, GO_) + bx(57, 40, 24, 16, WH) + bx(57, 62, 24, 16, WH),
    'lab-sent': sh + '<path d="M25 20h46a9 9 0 0 1 9 9v25a9 9 0 0 1-9 9H47L34 75V63h-9a9 9 0 0 1-9-9V29a9 9 0 0 1 9-9z" fill="' + DK + '"/>' + bx(24, 28, 15, 10, WH) + bx(43, 28, 28, 10, GO_) + bx(24, 44, 26, 10, WH) + bx(54, 44, 17, 10, VI)
  };
  const KINDS = [
    { k: 'match', name: 'Match the words', hint: 'Tap or drag a word to its meaning' }, { k: 'one', name: 'Word puzzle', hint: 'One word, harder each time' },
    { k: 'five', name: 'Five at once', hint: 'Every part finds its word' }, { k: 'flow', name: 'Non-stop', hint: 'Words that keep coming' },
    { k: 'hub', name: 'One part, many words', hint: 'What comes with it?' }, { k: 'sent', name: 'Sentence puzzle', hint: 'A sentence from parts' }
  ];
  const CLS = [{ k: 'form', name: 'Which form fits?', hint: 'Choose the word that fits the sentence' }];   // (the Class tab's own, no ticket: after class)
  const A = () => root.KW_APP && root.KW_APP.lab;
  // which can be played now: { k: true }
  function ready() {
    const L = A(), out = {}; if (!L) return out; Object.keys(NEED).forEach(k => { out[k] = L.can(NEED[k]); });
    out.hub = out.hub && !!L.family(); out.sent = out.sent && L.sents(2).length > 1; return out;
  }
  const NEED = { match: 8, one: 6, five: 5, flow: 10, hub: 6, sent: 6 };   // the words each needs
  // ---- sound: the game's one sound clock (sound.js), silent when the game is
  function tone(hz, len, vol, at) {
    const S = root.KW_SND, D = root.KW_APP && root.KW_APP.data(); if (!S || D && D.muted || document.hidden) return; const a = S.ctx(); if (!a || !S.live()) return;
    const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.frequency.value = hz; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + len + .05);
  }
  const NOTE = [0, 2, 4, 7, 9, 12, 14, 16], note = k => tone(523.25 * Math.pow(2, NOTE[k % 8] / 12), .3, .07), chime = k => { const f = 523.25 * Math.pow(2, NOTE[k < 8 ? k : 4 + k % 4] / 12); tone(f, .5, .055); tone(f * 1.5, .6, .028, .1); }, land = k => tone(1046.5 * Math.pow(2, NOTE[k < 8 ? k : 4 + k % 4] / 12), .3, .016), nope = () => tone(185, .2, .06), fan = () => [523, 659, 784, 1047].forEach((h, i) => tone(h, .6, .06, i * .09));
  const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>';

  let box = null;
  function open(k, done) {
    const L = A(); if (!L || box) return false; css(); L.round(NEED[k]);
    const DIR = L.rtl ? 'rtl' : 'ltr', KD = KINDS.concat(CLS).filter(x => x.k === k)[0], from = document.activeElement;
    const me = box = document.createElement('div'); me.className = 'ml ml-' + k; me.setAttribute('role', 'dialog'); me.setAttribute('aria-label', T(KD.name)); me.tabIndex = -1;
    me.innerHTML = '<div class="ml-in"><header><button type="button" class="ml-x" aria-label="' + esc(T('Close')) + '">✕</button><div class="ml-pg"><i></i></div><b class="ml-n"></b></header><h3>' + esc(L.title && L.title() || T(KD.name)) + '</h3><p class="ml-s">' + esc(T(KD.hint)) + '</p><div class="ml-w"></div><div class="ml-t" dir="' + DIR + '"></div></div>';
    document.body.appendChild(me); me.focus({ preventScroll: true });
    const $ = (s, e) => (e || me).querySelector(s), $$ = (s, e) => Array.from((e || me).querySelectorAll(s)), w = $('.ml-w'), t = $('.ml-t');
    let over = false, st = {}, fresh = 0, ended = false; const EAR = L.ear();   // (muted, or "Can't listen": the word written where it would only be heard)
    // ---- motion: one soft curve for all of it. glide(f): what f moves on the screen slides to its new place; scene(f): what is there leaves, f's comes
    const E1 = 'cubic-bezier(.22,1,.36,1)', an = (e, k, ms, o) => e && e.animate && !still() ? e.animate(k, Object.assign({ duration: ms, easing: E1, fill: 'backwards' }, o || {})) : null;
    const glide = (els, f) => { const a = els.map(e => [e, e.getBoundingClientRect()]); f(); a.forEach(x => { if (!x[0].isConnected) return; const b = x[0].getBoundingClientRect(), dx = x[1].left - b.left, dy = x[1].top - b.top; if (Math.abs(dx) + Math.abs(dy) > 1) an(x[0], [{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], 460); }); };
    const scene = f => {
      const old = Array.from(w.children).filter(e => e.tagName !== 'svg'), ti = Array.from(t.children), go = () => { f(); Array.from(w.children).forEach((e, i) => an(e, [{ opacity: 0, transform: 'translateX(34px) scale(.98)' }, { opacity: 1, transform: 'none' }], 480, { delay: i * 45 })); };
      st.tap = null; if (!old.length || still()) { go(); return; }
      old.forEach(e => { e.style.opacity = 0; an(e, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-30px) scale(.98)' }], 200, { easing: 'ease-in' }); }); ti.forEach(e => { e.style.opacity = 0; an(e, [{ opacity: 1 }, { opacity: 0 }], 150); }); later(go, 200);
    };
    const later = (f, d) => setTimeout(() => { if (!over) f(); }, d);
    const head = (a, n) => { $('.ml-pg i').style.width = a / n * 100 + '%'; $('.ml-n').textContent = n - a || ''; }, sub = s => { const e = $('.ml-s'), x = T(s); if (e.textContent === x) return; e.textContent = x; an(e, [{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], 380); };
    // (the owner: golden matches "more rewarding and smooth but still elegant") a word got right: a small light leaves it and flies to the bar, which grows
    // as it lands. els: what was right; a of n: where the bar goes; wait: ms before it leaves; k: how many in a row (only the sound climbs with it)
    function gain(els, a, n, wait, k) {
      const done = () => { head(a, n); const g = $('.ml-pg'); an(g, [{ transform: 'none' }, { transform: 'scaleY(1.7)', offset: .3 }, { transform: 'none' }], 620); an($('i', g), [{ filter: 'brightness(1)' }, { filter: 'brightness(1.45)', offset: .25 }, { filter: 'brightness(1)' }], 700); if (k != null) land(k); };
      if (still()) { head(a, n); return; }
      later(() => {
        const q = me.getBoundingClientRect(), r = els.map(e => e.getBoundingClientRect()), b = $('.ml-pg').getBoundingClientRect(), x = r.reduce((o, e) => o + e.left + e.width / 2, 0) / r.length, y = r.reduce((o, e) => o + e.top + e.height / 2, 0) / r.length, f = a / n * b.width;
        const X = (getComputedStyle(me).direction === 'rtl' ? b.right - f : b.left + f) - x, Y = b.top + b.height / 2 - y;
        for (let i = 0; i < 5; i++) {   // one light and its tail: across evenly, up faster and faster, so it flies a curve
          const o = document.createElement('i'), c = document.createElement('i'), z = 13 - i * 2; o.className = 'ml-li'; o.setAttribute('aria-hidden', 'true'); Object.assign(o.style, { left: x - q.left + 'px', top: y - q.top + 'px', opacity: 1 - i * .18 }); c.style.cssText = 'width:' + z + 'px;height:' + z + 'px;margin:' + -z / 2 + 'px'; o.appendChild(c); me.appendChild(o);
          const T0 = { duration: 520, delay: i * 26, fill: 'both' }; o.animate([{ transform: 'none' }, { transform: 'translateX(' + X + 'px)' }], Object.assign({ easing: 'cubic-bezier(.3,.1,.5,1)' }, T0));
          c.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'translateY(' + Y * .06 + 'px) scale(1.15)', opacity: 1, offset: .22 }, { transform: 'translateY(' + Y + 'px) scale(.7)', opacity: 1 }], Object.assign({ easing: 'cubic-bezier(.55,.05,.6,.95)' }, T0)).onfinish = () => { o.remove(); if (!i && me.isConnected) done(); };
        }
      }, wait);
    }
    function shut() { if (over === 'shut') return; over = 'shut'; L.hush(); me.classList.add('out'); setTimeout(() => { me.remove(); if (box === me) box = null; if (from && from.isConnected && from.focus) from.focus({ preventScroll: true }); if (done) done(fresh, ended); }, 380); }
    $('.ml-x').onclick = shut;
    ['keydown', 'keyup', 'keypress'].forEach(v => me.addEventListener(v, e => { e.stopPropagation(); if (v === 'keydown' && e.key === 'Escape') { e.preventDefault(); shut(); } }));
    // (the owner: "we don't need this ending, remove the scene entirely") the last word right: its moment, then back by itself. MET: a station's
    // Match (matching): its words are met now
    let MET = null, DEEP = null;   // DEEP: the words that go through every stage of the matching game
    function end() { if (ended) return; ended = true; if (DEEP && L.learnt) L.learnt(DEEP); fresh = (MET ? MET() : 0) + L.done(); later(fan, 350); later(shut, 1150); }
    // ---- tiles and slots
    const size = s => { const n = String(s).length; return n > 26 ? ' xs' : n > 15 ? ' sm' : ''; };
    // what a word means; a new one: how it is written, small under it (nothing to guess before it was ever seen)
    const ghost = (s, r) => '<small class="ml-nw"><span dir="' + DIR + '">' + esc(s) + '</span>' + (r ? ' <span dir="ltr">' + esc(r) + '</span>' : '') + '</small>';
    const fm = x => x.fm ? '<small class="ml-fm">' + esc(x.fm) + '</small>' : '';   // which form is meant (whichform.js)
    const means = x => '<b dir="auto" class="' + size(x.e) + '">' + esc(x.e) + fm(x) + (x.nw ? ghost(x.t, x.r) : '') + '</b>';
    const slots = (p, k) => '<span class="ml-sl' + (p.length > 3 ? ' lt' : '') + '" dir="' + DIR + '">' + p.map((x, i) => (x.g ? '<u></u>' : '') + '<i' + (i === k ? ' class="nx"' : '') + '></i>').join('') + '</span>';
    const tile = (s, d) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ml-ti'; b.textContent = s; b._p = s; b.style.animationDelay = d + 'ms'; return b; };
    // (the owner: "das Einkaufszentrum" ran out of its tile) a long word is never cut: its letters get smaller until it is inside (e: a tile of a fixed size)
    const fit = e => {
      e.style.overflowWrap = 'normal'; const g = document.createRange(); g.selectNodeContents(e); let z = parseFloat(getComputedStyle(e).fontSize);
      for (; z > 11; z -= 1) { const r = e.getBoundingClientRect(), k = r.width / (e.offsetWidth || 1) || 1, q = g.getBoundingClientRect(); if (q.width / k <= e.clientWidth - 12 && q.height / k <= e.clientHeight - 6) break; e.style.fontSize = z - 1 + 'px'; }
    };
    const tiles = a => { t.innerHTML = ''; a.forEach((s, i) => t.appendChild(tile(s, i * 35))); if (/ml-[34]/.test(t.className)) $$('.ml-ti', t).forEach(fit); };
    function fly(b, sl, cb) {   // a part flies from its tile into its place
      const a = b.getBoundingClientRect(), z = sl.getBoundingClientRect(), q = me.getBoundingClientRect(), c = b.cloneNode(true); c.className = 'ml-ti ml-fl'; c.setAttribute('aria-hidden', 'true');
      Object.assign(c.style, { left: a.left - q.left + 'px', top: a.top - q.top + 'px', width: a.width + 'px', height: a.height + 'px' }); me.appendChild(c); b.classList.add('off'); sl.classList.remove('nx');
      const go = () => { c.remove(); const w0 = sl.offsetWidth; sl.textContent = b._p; sl.classList.add('in'); const w1 = sl.offsetWidth; if (w0 !== w1) an(sl, [{ width: w0 + 'px' }, { width: w1 + 'px' }], 320); an(sl, [{ scale: 1.14 }, { scale: 1 }], 360); if (cb) cb(); };
      const dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height / 2 - a.top - a.height / 2, m = an(c, [{ transform: 'none' }, { transform: 'translate(' + dx * .55 + 'px,' + (dy * .6 - 10) + 'px) scale(1.06)', offset: .5 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.9)' }], 260, { easing: 'cubic-bezier(.35,.1,.25,1)' });
      if (m) m.onfinish = go; else go();
    }
    const bad = b => { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); nope(); st.bad = (st.bad || 0) + 1; if (st.bad > 1 && st.need) { const s = st.need(), g = $$('.ml-ti:not(.off)', t).filter(e => e._p === s)[0]; if (g) g.classList.add('hi'); } };   // (two wrong: the right one is ringed)
    const good = () => { st.bad = 0; $$('.hi', t).forEach(e => e.classList.remove('hi')); };
    const tap = e => { const b = e.target.closest('.ml-ti'); if (b && !b.classList.contains('off') && st.tap && !over) { e.preventDefault(); st.tap(b); } };
    t.addEventListener('pointerdown', tap); t.addEventListener('click', e => { if (e.detail === 0) tap(e); });
    w.addEventListener('click', e => { const b = e.target.closest('[data-say]'), r = e.target.closest('[data-r]'); if (b) L.say(b.dataset.say); else if (r && st.row) st.row(+r.dataset.r); });
    me._need = () => st.tap && st.need ? st.need() : null;   // (for the tests)
    // words: the ones that are no friends yet first
    const words = (n, fs, first) => { const h = first || [], o = h.concat(pick(L.words().filter(x => h.indexOf(x) < 0), n - h.length, L.age, fs));   // first: in any case
      L.load(o.map(x => x.id)); return o; };   // (their recordings fetched now: a tap is heard at once)
    const parts2 = x => two(x.cut), S = p => p.map(x => x.s);

    // one word on a big card: its parts tapped in order. ear: heard, not shown
    function build(x, p, extra, ear, k0, after, art) {   // art: artOf, its article first
      if (art) p = [{ s: art[0], g: false }].concat(p.map((y, j) => (j ? y : { s: y.s, g: true })));
      let k = 0; ear = ear && EAR && !x.nw; w.style.justifyContent = 'center';
      w.innerHTML = '<div class="ml-ro ac big">' + (ear ? '<button type="button" class="ml-sp" aria-label="' + esc(T('Hear it again')) + '" data-say="' + esc(x.id) + '">' + SPK + '</button>' : !x.seen ? means(x) : '<b dir="auto" class="' + size(x.e) + '">' + esc(x.e) + fm(x) + '</b>') + slots(p, 0) + '</div>';
      tiles((art ? art[1] : []).concat(mix(S(art ? p.slice(1) : p).concat(extra)))); const A = art ? $$('.ml-ti', t).slice(0, art[1].length) : []; A.forEach(b => { b._a = 1; b.classList.add('at'); }); if (art) A[A.length - 1].insertAdjacentHTML('afterend', '<u class="ml-br"></u>');
      if (art) { const l = units(x.t).length, z = $('.ml-sl', w); if (l > 9) z.style.fontSize = (l > 15 ? 21 : l > 12 ? 24 : 29) + 'px'; }   // (a long word with its article stays on one line)
      if (ear) later(() => L.say(x.id), 250); st.bad = 0; st.need = () => (p[k] || {}).s;
      st.tap = b => {
        if (b._p !== p[k].s || art && !b._a !== !!k) { bad(b); return; } good(); note(k0 + k); if (b._a) A.forEach(q => { if (q !== b) an(q, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], 260, { fill: 'both' }).onfinish = () => q.classList.add('off'); }); const s = $$('.ml-sl i', w), c = k; k++; fly(b, s[c], () => { if (s[k]) s[k].classList.add('nx'); });
        if (k === p.length) { st.tap = null; later(() => { const r = $('.ml-ro', w), q = $('.ml-sp', r); r.classList.add('ok'); if (q) q.outerHTML = '<b dir="auto" class="' + size(x.e) + '">' + esc(x.e) + fm(x) + '</b>'; L.say(x.id); note(5); after(); }, 330); }
      };
    }
    const extras = (x, p, n, like) => near(x, p, n, like, L.words().filter(o => o.id !== x.id && o.cut).map(o => [o.t, parts2(o).map(y => y.s)]));

    const GO = {
      one: function () {   // six words: two parts and one of another word; by ear; look-alikes; three parts; by ear; letter by letter
        const all = mix(L.words()).sort((a, b) => L.age(a.id) - L.age(b.id)), q = [], take = f => { const fr = q.length === 1 || q.length === 4, i = [x => f(x) && !!x.f === fr, f, () => true].map(t => all.findIndex(t)).filter(i => i >= 0)[0]; return i >= 0 ? all.splice(i, 1)[0] : null; }, n = x => units(x.t).length;
        [[x => n(x) <= 6, 2, 1, 0, 0, 'Two parts, one extra'], [x => n(x) <= 6, 2, 1, 0, 1, 'Now by ear'], [x => n(x) >= 4, 2, 2, 1, 0, 'Extras that look alike'], [x => n(x) >= 6, 3, 2, 1, 0, 'Three parts'], [x => n(x) >= 6, 3, 2, 1, 1, 'Three parts, by ear'], [x => n(x) >= 3 && n(x) <= 6 && !/\s/.test(x.t), 0, 2, 1, 0, 'Letter by letter']].forEach(d => { const x = take(d[0]); if (x) q.push([x].concat(d.slice(1))); });
        L.load(q.map(d => d[0].id)); let i = 0; const next = () => scene(() => { const d = q[i], x = d[0]; L.played(x.id); const p = d[1] === 2 ? parts2(x) : n(x) < 3 ? split(x.t, 0) : split(x.t, d[1]); head(i, q.length); sub(d[5]); build(x, p, extras(x, p, d[2], d[3]), d[4], 0, () => { gain([$('.ml-ro', w)], ++i, q.length, 120, 7); if (i === q.length) end(); else later(next, 1250); }); });
        next();
      },
      five: function () {   // five rows, any order: a part goes to the lit row, or finds its own
        const X = words(5); X.forEach(x => L.played(x.id)); const P = X.map(parts2), K = X.map(() => 0), N = X.length; let a = 0, d = 0; head(0, N);
        w.innerHTML = X.map((x, i) => '<button type="button" class="ml-ro" data-r="' + i + '">' + means(x) + slots(P[i], -1) + '</button>').join(''); const R = $$('.ml-ro', w), full = i => K[i] === P[i].length; R.forEach((e, i) => an(e, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 520, { delay: 60 + i * 50 }));
        const act = i => { a = i; R.forEach((r, j) => { r.classList.toggle('ac', j === a && !full(j)); $$('.ml-sl i', r).forEach((s, q) => s.classList.toggle('nx', j === a && q === K[j] && !s.textContent)); }); };
        act(0); tiles(mix(P.reduce((o, p) => o.concat(S(p)), []))); st.row = i => { if (!full(i)) act(i); }; st.need = () => (P[a][K[a]] || {}).s;
        st.tap = b => {
          const fit = i => !full(i) && P[i][K[i]].s === b._p, i = fit(a) ? a : X.findIndex((x, j) => fit(j)); if (i < 0) { bad(b); return; }
          good(); if (i !== a) act(i); const s = $$('.ml-sl i', R[i])[K[i]]; note(K[i] + d); K[i]++; const f = full(i);
          fly(b, s, () => { if (f) { R[i].classList.remove('ac'); R[i].classList.add('ok'); L.say(X[i].id); } });
          if (f) { gain([R[i]], ++d, N, 260, d - 1); if (d === N) { st.tap = null; end(); } else later(() => { if (full(a)) act(K.findIndex((q, j) => !full(j))); }, 300); } else later(() => { if (a === i && !full(i)) act(i); }, 280);
        };
      },
      flow: function () {   // three rows come down, the lowest is built; the parts of the next ones are already there
        const X = words(10); X.forEach(x => L.played(x.id)); const P = X.map(parts2), N = X.length; let i = 0, k = 0, nx = 3; head(0, N); w.style.justifyContent = 'flex-end';
        const row = j => '<div class="ml-ro' + (j === i ? ' ac' : '') + '" data-j="' + j + '">' + means(X[j]) + slots(P[j], j === i ? 0 : -1) + '</div>';
        w.innerHTML = [2, 1, 0].map(row).join(''); $$('.ml-ro', w).forEach((e, q) => an(e, [{ opacity: 0, transform: 'translateY(-30px)' }, { opacity: 1, transform: 'none' }], 560, { delay: 60 + (2 - q) * 70 })); tiles(mix([0, 1, 2].reduce((o, j) => o.concat(S(P[j])), []))); st.need = () => (P[i][k] || {}).s;
        st.tap = b => {
          if (b._p !== P[i][k].s) { bad(b); return; } good(); note(i + k); const me1 = i, r = $('[data-j="' + i + '"]', w), s = $$('.ml-sl i', r), c = k; k++; const f = k === P[i].length;
          fly(b, s[c], () => { if (!f) { if (s[c + 1] && !s[c + 1].textContent) s[c + 1].classList.add('nx'); return; } r.classList.add('ok'); L.say(X[me1].id); }); if (!f) return;
          i++; k = 0; gain([r], i, N, 260, i - 1); if (i === N) { st.tap = null; end(); return; }
          if (nx < N) { const gone = $$('.ml-ti.off', t); mix(S(P[nx])).forEach((p, q) => { const e = tile(p, 260); if (gone[q]) gone[q].replaceWith(e); else t.appendChild(e); }); }
          const add = nx < N ? nx++ : -1, cur = i;
          later(() => {
            const all = $$('.ml-ro', w).filter(e => e !== r), z = r.offsetTop; Object.assign(r.style, { top: z + 'px', height: r.offsetHeight + 'px' });
            glide(all, () => { r.style.position = 'absolute'; if (add >= 0) w.insertAdjacentHTML('afterbegin', row(add)); });
            r.style.opacity = 0; an(r, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(46px) scale(.96)' }], 360, { easing: 'ease-in' }); setTimeout(() => r.remove(), 370); if (add >= 0) an($('[data-j="' + add + '"]', w), [{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 1, transform: 'none' }], 460);
            const q = $('[data-j="' + cur + '"]', w); if (q && cur === i) { q.classList.add('ac'); const e = $$('.ml-sl i', q)[k]; if (e && !e.textContent) e.classList.add('nx'); }
          }, 480);
        };
      },
      hub: function () {   // a part that stands in many words (בית: café, school; -zeit): what goes with it
        const F = L.family(), X = F.words; L.load(X.map(x => x.id)); L.played('+' + F.hub); X.forEach(x => L.played(x.id)); const N = X.length, D = []; let d = 0, a = 0; head(0, N);
        w.innerHTML = '<div class="ml-hu" dir="' + DIR + '">' + esc(F.hub) + '</div>' + X.map((x, i) => { const h = '<i class="fx">' + esc(F.hub) + '</i>', g = F.gap ? '<u></u>' : ''; return '<button type="button" class="ml-ro" data-r="' + i + '">' + means(x) + '<span class="ml-sl" dir="' + DIR + '">' + (F.first ? h + g + '<i class="wd"></i>' : '<i class="wd"></i>' + g + h) + '</span></button>'; }).join('');
        const R = $$('.ml-ro', w), act = i => { a = i; R.forEach((r, j) => { r.classList.toggle('ac', j === a); $('.wd', r).classList.toggle('nx', j === a && !D[j]); }); }; act(0); Array.from(w.children).forEach((e, i) => an(e, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], 520, { delay: 60 + i * 55 })); tiles(mix(X.map(x => x.rest))); st.row = i => { if (!D[i]) act(i); }; st.need = () => D[a] ? '' : X[a].rest;
        st.tap = b => { if (D[a]) return; if (b._p !== X[a].rest) { bad(b); return; } good(); note(d * 2); const i = a; D[i] = 1; fly(b, $('.wd', R[i]), () => { R[i].classList.add('ok'); R[i].classList.remove('ac'); L.say(X[i].id); }); gain([R[i]], ++d, N, 260, d - 1); if (d === N) { st.tap = null; end(); } else later(() => act(X.findIndex((x, j) => !D[j])), 420); };
      },
      sent: function () {   // a sentence: its words in parts, two that are not in it; the word to build marked in the meaning where it is found there
        const Q = L.sents(3), N = Q.length; Q.forEach(x => L.played('=' + x.t)); let i = 0;
        const next = () => scene(() => {
          const x = Q[i], F = []; x.w.forEach((q, n) => q.p.forEach(s => F.push([s, n]))); let k = 0; head(i, N); w.style.justifyContent = 'center';
          w.innerHTML = '<div class="ml-ro ac se"><b dir="auto">' + esc(x.e) + '</b>' + (x.nw ? ghost(x.t) : '') + '<div class="ml-sl" dir="' + DIR + '">' + x.w.map(q => '<span>' + q.p.map(() => '<i></i>').join('') + '</span>').join('') + '</div></div>';
          const s = $$('.ml-sl i', w), m = $('b', w), mark = n => { const r = x.w[n] && x.w[n].at; m.innerHTML = r ? esc(x.e.slice(0, r[0])) + '<em>' + esc(x.e.slice(r[0], r[1])) + '</em>' + esc(x.e.slice(r[1])) : esc(x.e); };
          s[0].classList.add('nx'); mark(0); const need = F.map(f => f[0]), ex = []; mix(L.words()).some(o => { const p = units(o.t).length < 5 ? o.t : parts2(o)[0].s; if (need.indexOf(p) < 0 && ex.indexOf(p) < 0 && !/\s/.test(p)) ex.push(p); return ex.length > 1; });
          tiles(mix(need.concat(ex))); st.bad = 0; st.need = () => (F[k] || [])[0];
          st.tap = b => {
            if (b._p !== F[k][0]) { bad(b); return; } good(); note(k); const c = k; k++; fly(b, s[c], () => { if (s[k] && c === k - 1) { s[k].classList.add('nx'); mark(F[k][1]); } }); if (k < F.length) return;
            st.tap = null; later(() => { $('.ml-ro', w).classList.add('ok'); mark(-1); $('.ml-sl', w).innerHTML = '<span class="ml-all">' + esc(x.t) + '</span>'; gain([$('.ml-ro', w)], ++i, N, 120, 7); const go = () => { if (i === N) end(); else next(); }; let on = false; const on1 = () => { if (on || over) return; on = true; later(go, 700); }; setTimeout(on1, 5500); Promise.all([L.saySent(x.t), new Promise(r => setTimeout(r, 1300))]).then(on1, on1); }, 330);
          };
        });
        next();
      },
      match: function () { matching(); },
      // after class (the owner: "the simple choice from options is amazing, keep it as simple as this"): a sentence, one word of it gone, three forms of it
      form: function () {
        const Q = L.forms(6), N = Q.length; let i = 0, run = 0; if (!N) { shut(); return; }
        const next = () => scene(() => {
          const q = Q[i]; head(i, N); L.played('=' + q.t); w.style.justifyContent = 'center'; t.classList.add('ml-3'); t.dir = DIR;
          w.innerHTML = '<div class="ml-sf"><p dir="auto">' + esc(q.e) + '</p><b dir="' + DIR + '">' + q.w.map((x, j) => (j === q.at ? esc(q.a) + '<u>' + esc(q.f) + '</u>' + esc(q.z) : esc(x))).join(' ') + '</b></div>';
          tiles(mix([q.f].concat(q.o))); st.bad = 0; st.need = () => q.f; const u = $('.ml-sf u', w);
          st.tap = b => { if (b._p !== q.f) { bad(b); run = 0; return; } good(); st.tap = null; b.classList.add('ok'); u.classList.add('in'); an(u, [{ scale: .8 }, { scale: 1.12, offset: .45 }, { scale: 1 }], 460); chime(run++); gain([u], ++i, N, 200, run - 1); const t0 = Date.now(); Promise.resolve(L.saySent(q.t)).catch(() => 0).then(() => later(() => (i === N ? end() : next()), Math.max(0, 1500 - Date.now() + t0))); };
        });
        next();
      }
    };

    // ---- Match the words (the owner: more words in a game of the same length): 16 words found by their meaning, eight met and eight friends; only the
    // eight met go on: by ear, from the player's language, built from parts. 40 answers. (Too few friends, or none: more of the others, the same eight go on)
    // As a station's first step, or the class book's (L.fixed): its own words, the first half of them go on
    function matching() {
      const FX = L.fixed && L.fixed(), H = !FX && L.hard ? L.hard(8) : [], X = FX ? FX.filter(x => x.cut).concat(FX.filter(x => !x.cut)) : words(16, 8, H).sort((a, b) => (H.indexOf(b) >= 0) - (H.indexOf(a) >= 0) || !!a.f - !!b.f), G = X.filter(x => x.cut).slice(0, FX ? Math.min(8, Math.max(4, Math.ceil(X.length / 2))) : 8), M = X.length + G.length, Q = mix(X.map((_, i) => [i, 1])).concat(mix(G.map((_, i) => [i, EAR ? 2 : 1])));
      const N = M + 2 * G.length; let n = 0, run = 0, sel = null, drag = null, off = false; me.classList.add('ml-two'); DEEP = G.map(x => x.id); if (FX) { L.load(X.map(x => x.id)); MET = () => L.matched(X.map(x => x.id), G.map(x => x.id)); }
      w.innerHTML = '<svg class="ml-ln" aria-hidden="true"><g class="ml-str"><path class="gl"/><path class="co"/><path class="fl"/><circle r="5"/><circle class="e" r="7"/></g></svg>'; const Lf = Array(4).fill(null), Rt = Array(4).fill(null);
      const say = () => { sub(Lf.some(a => a && a.s !== 2) || !EAR ? 'Tap or drag a word to its meaning' : 'Listen and match'); };
      const put = (side, k, it) => { const b = document.createElement('button'), x = X[it.w]; if (!side) L.played(x.id); b.type = 'button'; b.className = 'ml-tl' + (side || it.s === 2 ? size(x.e) : ' fo' + size(x.d + '   ')); b.style.gridColumn = side + 1; b.style.gridRow = k + 1; if (side) { b.innerHTML = '<span dir="auto">' + esc(x.e) + '</span>' + fm(x); b.dir = 'auto'; } else if (it.s === 2) { b.innerHTML = SPK; b.setAttribute('aria-label', T('Hear it again')); } else { b.innerHTML = '<span dir="' + DIR + '">' + esc(x.d) + '</span>' + (x.r ? '<small dir="ltr">' + esc(x.r) + '</small>' : ''); } it.el = b; it.side = side; b._i = it; w.appendChild(b); if (!b.querySelector('svg')) fit(b); an(b, [{ opacity: 0, transform: 'translateY(14px) scale(.96)' }, { opacity: 1, transform: 'none' }], 480, { delay: k * 50 + side * 25 }); };
      const fill = () => { const fl = Lf.map((a, i) => a ? -1 : i).filter(i => i >= 0), fr = mix(Rt.map((a, i) => a ? -1 : i).filter(i => i >= 0)); fl.forEach((i, k) => { const j = Q.findIndex(q => !Lf.some(a => a && a.w === q[0])); if (j < 0) return; const q = Q.splice(j, 1)[0]; Lf[i] = { w: q[0], s: q[1] }; Rt[fr[k]] = { w: q[0], s: q[1] }; put(0, i, Lf[i]); put(1, fr[k], Rt[fr[k]]); }); say(); };
      const pick = it => { if (sel) sel.el.classList.remove('se'); $$('.gw', w).forEach(b => b.classList.remove('gw')); sel = it; if (!it) return; it.el.classList.add('se'); if (it.s === 0) { const p = (it.side ? Lf : Rt).filter(a => a && a.w === it.w)[0]; if (p) p.el.classList.add('gw'); } };
      // the line runs from one to the other and on into it; gold comes in where it leaves and where it arrives
      // (the owner: "make the line nicer and more satisfying") the line drawn by the finger is a string: its end runs to the finger on a spring, its middle
      // swings after it, small lights run along it; over a word it snaps to that word's edge. Let go: back into its word; wrong: red, and back; right: green (join)
      const G0 = $('.ml-str', w), PS = $$('path', G0), CS = $$('circle', G0), str = { on: false };
      const strDraw = () => { const s = str, x = 2 * s.m[0] - (s.a[0] + s.e[0]) / 2, y = 2 * s.m[1] - (s.a[1] + s.e[1]) / 2, d = 'M' + s.a[0] + ' ' + s.a[1] + 'Q' + x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + s.e[0].toFixed(1) + ' ' + s.e[1].toFixed(1); PS.forEach(q => q.setAttribute('d', d)); [s.a, s.e].forEach((q, i) => { CS[i].setAttribute('cx', q[0]); CS[i].setAttribute('cy', q[1]); }); };
      const strStep = now => {
        const s = str; if (!s.on || !G0.isConnected) return; let dt = Math.min(.05, (now - s.t) / 1000); s.t = now;
        for (; dt > 0; dt -= .008) { const h = Math.min(dt, .008), M = [(s.a[0] + s.e[0]) / 2, (s.a[1] + s.e[1]) / 2]; [[s.e, s.ve, s.to, s.back ? 420 : s.snap ? 900 : 2600, s.back ? 34 : s.snap ? 38 : 92], [s.m, s.vm, M, 300, 15]].forEach(q => { for (let i = 0; i < 2; i++) { q[1][i] += ((q[2][i] - q[0][i]) * q[3] - q[1][i] * q[4]) * h; q[0][i] += q[1][i] * h; } }); }
        strDraw(); if (s.back && Math.hypot(s.e[0] - s.a[0], s.e[1] - s.a[1]) < 7) { strOff(); return; } requestAnimationFrame(strStep);
      };
      const strOn = (x, y) => { Object.assign(str, { on: true, back: false, snap: false, a: [x, y], e: [x, y], m: [x, y], ve: [0, 0], vm: [0, 0], to: [x, y], t: performance.now() }); G0.setAttribute('class', 'ml-str on'); strDraw(); requestAnimationFrame(strStep); };
      const strOff = () => { str.on = false; G0.setAttribute('class', 'ml-str'); };
      const strTo = (x, y, el) => { const s = str; if (el) { const l = el.offsetLeft, r1 = l + el.offsetWidth; x = s.a[0] < l ? l + 2 : r1 - 2; y = el.offsetTop + el.offsetHeight / 2; } if (!!el !== s.snap) { s.snap = !!el; G0.setAttribute('class', 'ml-str on' + (el ? ' sn' : '')); } s.to = [x, y]; if (still()) { s.e = [x, y]; s.m = [(s.a[0] + x) / 2, (s.a[1] + y) / 2]; } };
      const strBack = bad => { if (!str.on) return; if (still()) { strOff(); return; } str.to = str.a; str.back = true; G0.setAttribute('class', 'ml-str on' + (bad ? ' bd' : '')); };
      const join = (a, b, drawn) => {
        const z = [a.el, b.el].sort((p, q) => p.offsetLeft - q.offsetLeft), l = z[0], r = z[1], g = $('.ml-ln', w); l.classList.add('pl'); r.classList.add('pr'); b.el.style.setProperty('--d', '.13s'); if (!g || still()) return;
        const x = l.offsetLeft + l.offsetWidth - 4, y = l.offsetTop + l.offsetHeight / 2, X2 = r.offsetLeft + 4, Y = r.offsetTop + r.offsetHeight / 2, c = (X2 - x) / 2, q = document.createElementNS('http://www.w3.org/2000/svg', 'path'), back = a.el === r ? -1 : 1;
        q.setAttribute('pathLength', 100); q.setAttribute('d', 'M' + x + ' ' + y + 'C' + (x + c) + ' ' + y + ' ' + (X2 - c) + ' ' + Y + ' ' + X2 + ' ' + Y); g.appendChild(q);
        an(q, [{ strokeDashoffset: drawn ? 0 : 100 * back, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: .42 }, { strokeDashoffset: 0, opacity: 1, offset: .6 }, { strokeDashoffset: -100 * back, opacity: 0 }], 620, { easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => q.remove();
      };
      // (the owner) a word is said the moment the finger is on it, to tap or to drag, also while it is gold; never again when it is matched, right or
      // wrong. Only a meaning dragged onto a word (pulled): that one was not touched yet
      const heard = it => { if (!it.side) L.say(X[it.w].id); };
      // (the owner) heard and matched right: the speaker turns into the word as it is written, while it glows
      const written = it => {
        const e = it.el, x = X[it.w], s = $('svg', e), t1 = document.createElement('span'); if (!s) return; s.style.cssText = 'position:absolute;inset:0;margin:auto'; an(s, [{ opacity: 1, scale: 1 }, { opacity: 0, scale: .6 }], 240, { fill: 'both' }); setTimeout(() => s.remove(), still() ? 0 : 240);
        t1.dir = DIR; t1.textContent = x.d; e.className += ' fo' + size(x.d + '   '); e.appendChild(t1); if (x.r) { const r = document.createElement('small'); r.dir = 'ltr'; r.textContent = x.r; e.appendChild(r); } e.removeAttribute('aria-label'); fit(e);
        Array.from(e.children).slice(1).forEach(c => an(c, [{ opacity: 0, filter: 'blur(5px)', transform: 'scale(.86)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], 380, { delay: 130 }));
      };
      const tryIt = (a, b, pulled, drawn) => {   // drawn: by a line
        if (pulled) heard(b);
        if (a.w === b.w) {
          pick(null); strOff(); join(a, b, drawn); const ear = (a.side ? b : a).s === 2; [a, b].forEach(q => { q.el.classList.add('ok'); q.off = 1; }); if (ear) written(a.side ? b : a); chime(run++); n++; say(); gain([a.el, b.el], n, N, 430, run - 1);
          later(() => { [a, b].forEach(q => q.el.classList.add('go')); later(() => { [a, b].forEach(q => { q.el.remove(); const Z = q.side ? Rt : Lf; Z[Z.indexOf(q)] = null; }); if (n === M) { if (!off) { off = true; flip(); } } else if (Lf.filter(Boolean).length <= 2 || !Q.length) fill(); }, 340); }, ear ? 1150 : 470);   // (a word just uncovered: time to read it)
        } else {
          [a, b].forEach(q => { q.el.classList.remove('no'); void q.el.offsetWidth; q.el.classList.add('no'); }); nope(); strBack(true); run = 0; const l = a.side ? b : a; if (L.miss) L.miss(X[l.w].id); pick(null); l.s = l.s === 2 ? 2 : 0; const p = Rt.filter(q => q && q.w === l.w)[0]; if (p) { p.s = l.s; if (l.s === 2) { p.el.classList.add('gw'); setTimeout(() => p.el.classList.remove('gw'), 1200); } }
        }
      };
      const hit = e => { const b = document.elementFromPoint(e.clientX, e.clientY), q = b && b.closest('.ml-tl'); return q && q._i && !q._i.off ? q._i : null; };
      const down = e => { if (off || over) return; const it = hit(e); if (!it) { const g = e.target.closest('.ml-tl.ok'); if (g && g._i && !g._i.side) L.say(X[g._i.w].id); return; } e.preventDefault(); heard(it); if (sel && sel.side !== it.side) { tryIt(sel, it); return; } pick(it); const r = it.el.getBoundingClientRect(), q = w.getBoundingClientRect(); drag = { it: it, x: (it.side ? r.left : r.right) - q.left, y: r.top + r.height / 2 - q.top, mv: 0 }; try { w.setPointerCapture(e.pointerId); } catch (z) {} };
      const move = e => {
        if (!drag) return; const q = w.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top; if (!drag.mv && (Math.hypot(x - drag.x, y - drag.y) < 14 || hit(e) === drag.it)) return;
        if (!drag.mv) { drag.mv = 1; strOn(drag.x, drag.y); } const o = hit(e), h = o && o.side !== drag.it.side ? o.el : null; $$('.hv', w).forEach(b => { if (b !== h) b.classList.remove('hv'); });
        if (h && !h.classList.contains('hv')) { h.classList.add('hv'); tone(659.25, .08, .018); } strTo(x, y, h);
      };
      const up = e => { if (!drag) return; const d = drag; drag = null; $$('.hv', w).forEach(b => b.classList.remove('hv')); if (!d.mv) return; const q = hit(e); if (q && q.side !== d.it.side) tryIt(d.it, q, !!d.it.side, true); else strBack(); };
      w.addEventListener('pointerdown', down); w.addEventListener('pointermove', move); w.addEventListener('pointerup', up); w.addEventListener('pointercancel', () => { drag = null; $$('.hv', w).forEach(b => b.classList.remove('hv')); strBack(); });
      w.addEventListener('click', e => { if (e.detail === 0 && !off) { const b = e.target.closest('.ml-tl'); if (b && b._i && !b._i.off) { heard(b._i); if (sel && sel.side !== b._i.side) tryIt(sel, b._i); else pick(b._i); } } });   // (a keyboard's press)
      me._pair = () => { const a = Lf.filter(x => x && !x.off)[0]; return a && !off ? [a.el, Rt.filter(x => x && x.w === a.w)[0].el] : null; };
      // then the player's language first, four words that look alike; said only once it is found
      function flip() {
        const O = mix(G); let i = 0;
        const next = () => scene(() => {
          const x = O[i]; head(n, N); sub('Now the other way'); me.classList.remove('ml-two'); t.classList.add('ml-4'); w.style.justifyContent = 'center'; w.innerHTML = '<div class="ml-ro ac big ml-q"><b dir="auto" class="' + size(x.e) + '">' + esc(x.e) + fm(x) + '</b></div>';
          tiles(mix([x.d].concat(L.alike(x.id, 3)))); st.bad = 0; st.need = () => x.d;
          st.tap = b => { if (b._p !== x.d) { bad(b); run = 0; if (L.miss) L.miss(x.id); return; } good(); st.tap = null; b.classList.add('ok'); $('.ml-ro', w).classList.add('ok'); L.say(x.id); chime(run++); n++; gain([b], n, N, 160, run - 1); i++; later(i === O.length ? last : next, 950); };
        });
        next();
      }
      // and put together from its parts
      function last() {
        const O = mix(G); let i = 0; O.forEach(x => { x.seen = 1; });   // (matched twice by now: no help under a new one)
        const next = () => scene(() => { const x = O[i], u = units(x.t).length, p = u >= 6 ? split(x.t, 3) : parts2(x); sub('Put it together'); t.classList.remove('ml-4'); build(x, p, extras(x, p, 2, true), false, i, () => { n++; gain([$('.ml-ro', w)], n, N, 120, 7); i++; if (i === O.length) end(); else later(next, 1100); }, artOf(x)); });
        next();
      }
      head(0, N); fill();
    }
    GO[k](); return true;
  }
  // a wrong one (the owner: "the square shake is not smooth enough"): one swing that dies away, drawn from a wave, not from stop to stop; by translate, so
  // it adds to the press (transform) instead of jumping out of it
  const SWING = '@keyframes mlNo{' + Array.from({ length: 29 }, (_, i) => { const t = i / 28; return (t * 100).toFixed(2) + '%{translate:' + (-7 * Math.sin(t * Math.PI * 5) * Math.pow(1 - t, 1.5)).toFixed(2) + 'px 0}'; }).join('') + '}';
  let styled = false;
  function css() {
    if (styled) return; styled = true; const e = document.createElement('style');
    // (the owner: "instead of gold make correct feedback green and bad as red") --go: right, green; --hn: a help or a friend, gold; mlRd: wrong, red
    e.textContent = '.ml{--e:cubic-bezier(.22,1,.36,1);--ink:#f2f0f8;--dm:#a9a5ba;--tl:#25262e;--ln:#ffffff14;--vi:#a48cff;--go:#4fd58c;--hn:#F3C65A;position:fixed;inset:0;z-index:9000;overflow:hidden;color:var(--ink);outline:0;color-scheme:dark;background:radial-gradient(130% 62% at 50% -12%,#332a5c 0,#1d1b2a 52%,#15161b 100%);animation:mlIn .5s var(--e);touch-action:none;user-select:none;-webkit-user-select:none}' +
      '@keyframes mlIn{from{opacity:0;transform:translateY(5%)}}.ml.out{opacity:0;transform:translateY(4%);transition:opacity .3s ease-in,transform .36s ease-in}' +
      '.ml-in{height:100%;max-width:460px;margin:0 auto;display:flex;flex-direction:column;font-size:17px;font-weight:600;line-height:1.25;padding:calc(env(safe-area-inset-top,0px) + 10px) 16px calc(env(safe-area-inset-bottom,0px) + 18px)}' +
      '.ml *{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}.ml button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;touch-action:none}.ml button:focus-visible{outline:2px solid var(--vi);outline-offset:3px}' +
      '.ml header{display:flex;align-items:center;gap:10px;flex:none}.ml .ml-x{width:44px;height:44px;margin-inline-start:-10px;font-size:18px;color:var(--dm);flex:none;transition:transform .2s var(--e)}.ml .ml-x:active{transform:scale(.88)}' +
      '.ml-pg{flex:1;height:6px;border-radius:3px;background:#ffffff1a}.ml-pg i{display:block;height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#8a6ff0,var(--go));box-shadow:0 0 12px #4fd58c40;transition:width .7s var(--e)}.ml-n{width:34px;text-align:end;color:var(--dm);font-weight:700;font-variant-numeric:tabular-nums}' +
      '.ml h3{margin:12px 2px 0;font-size:25px;line-height:1.15;font-weight:750;letter-spacing:-.015em}.ml .ml-s{margin:4px 2px 16px;min-height:22px;font-weight:500;color:var(--dm)}' +
      '.ml-w{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;gap:9px;justify-content:center}' +
      '.ml-ro{position:relative;display:flex!important;align-items:center;gap:10px;width:100%;flex:0 1 64px;min-height:44px;padding:0 16px!important;border-radius:18px;background:#ffffff0b!important;box-shadow:inset 0 0 0 1px #ffffff0d;color:#cfcbdc!important;text-align:start;transition:background .35s var(--e),box-shadow .35s var(--e),color .35s}' +
      '.ml-ro.ac{background:#322c4e!important;color:var(--ink)!important;box-shadow:inset 0 0 0 1.5px #8d75ef,0 10px 30px #0000003d}.ml-ro.ok{background:#4fd58c1c!important;color:var(--go)!important;box-shadow:inset 0 0 0 1.5px #4fd58c8c,0 0 34px #4fd58c1f}' +
      '.ml-fm{display:block;margin-top:2px;font-size:13.5px;line-height:1.2;font-weight:500;color:var(--dm);text-wrap:balance}.ml-nw{display:block;margin-top:3px;font-size:14px;line-height:1.2;font-weight:500;color:#a79fc9}.big .ml-nw{font-size:19px;margin-top:10px}.se .ml-nw{font-size:16px;margin:-14px 0 20px}.ml-fn .ml-fr{font-size:16px;color:var(--hn);margin-top:6px}'+
      '.ml-ro b{flex:1;font-size:18px;line-height:1.15;font-weight:600;overflow-wrap:anywhere}.ml-ro b.sm{font-size:16px}.ml-ro b.xs{font-size:14px}' +
      '.ml-sl{display:flex;gap:4px;font-size:22px;line-height:1;font-weight:650;flex:none}.ml-sl i{font-style:normal;display:grid;place-items:center;min-width:46px;height:42px;padding:0 5px;border-radius:11px;background:#ffffff12;white-space:nowrap;transition:background .3s,box-shadow .3s}' +
      '.ac .ml-sl i.nx{background:#a48cff33;box-shadow:inset 0 0 0 1.5px var(--vi)}.ml-sl i.in{background:none!important;box-shadow:none!important;min-width:0!important;padding:0!important}.ml-sl i.in+i.in{margin-inline-start:-4px}.ml-sl u{width:6px}.ml-sl i.fx{background:none!important;min-width:0;padding:0}.ml-sl i.wd{min-width:78px}.ml-hub .ml-sl{gap:0}' +
      '.ml-ro.big{flex:none;flex-direction:column;justify-content:center;gap:24px;padding:40px 16px 36px!important;border-radius:28px;text-align:center}.ml-ro.big.ac,.ml-ro.se.ac{background:#24242e!important;box-shadow:inset 0 0 0 1px #ffffff14,0 18px 50px #00000052}.ml-ro.big.ok,.ml-ro.se.ok{background:#1c2a24!important;box-shadow:inset 0 0 0 1.5px #4fd58c8c,0 0 60px #4fd58c26}' +
      '.big b{flex:none!important;font-size:32px!important;font-weight:700!important;letter-spacing:-.01em}.big b.sm{font-size:26px!important}.big b.xs{font-size:21px!important}.big .ml-sl{font-size:40px;gap:6px}.big .ml-sl i{min-width:66px;height:72px;border-radius:16px}.big .ml-sl.lt{font-size:34px}.big .ml-sl.lt i{min-width:42px;height:60px}.big .ml-sl i.in+i.in{margin-inline-start:-6px}.big .ml-sl u{width:10px}.ml-q{padding:58px 16px!important}' +
      '.ml .ml-sp{width:76px;height:76px;border-radius:50%;background:#a48cff26;box-shadow:inset 0 0 0 1.5px #a48cff80;color:#cdbfff;display:grid;place-items:center;transition:transform .2s var(--e)}.ml .ml-sp:active{transform:scale(.93)}.ml-sp svg{width:34px}' +
      '.ml-ro.se{display:block!important;flex:none;padding:28px 16px!important;border-radius:26px;text-align:center}.se b{display:block;font-size:21px!important;color:#cfcbdc;margin-bottom:22px}.se em{font-style:normal;color:var(--hn);text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px;text-decoration-color:#F3C65A80}' +
      '.se .ml-sl{flex-wrap:wrap;justify-content:center;gap:10px 14px;font-size:26px;line-height:1.25}.se .ml-sl span{display:flex;gap:4px}.se .ml-sl i{height:46px;min-width:44px}.se .ml-sl .ml-all{display:block}' +
      '.ml-t{flex:none;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:10px;padding:18px 0 4px;min-height:158px}.ml-five .ml-t,.ml-sent .ml-t{min-height:224px}' +
      '.ml .ml-ti{min-width:68px;height:56px;padding:0 15px;border-radius:16px;background:var(--tl);color:var(--ink);font-weight:650;font-size:23px;line-height:1;box-shadow:inset 0 0 0 1px var(--ln),inset 0 1px 0 #ffffff12,0 6px 16px #00000040;transition:transform .22s var(--e),background .25s,box-shadow .25s;animation:mlPop .46s var(--e) both}@keyframes mlPop{from{transform:translateY(14px) scale(.94);opacity:0}}' +
      '.ml-br{flex-basis:100%;height:0}.ml .ml-ti.at{min-width:84px;background:#322c4e}' +
      '.ml-ti:active{transform:scale(.94);background:#34323f}.ml-ti.off{visibility:hidden}.ml .ml-ti.no,.ml .ml-tl.no{animation:mlNo .56s linear,mlRd .9s ease-in-out}' + SWING + '@keyframes mlRd{12%,55%{background:#a8323f;color:#fff;box-shadow:inset 0 0 0 1.5px #ff7480,0 0 26px #ff5a6a4d}}' +
      '.ml .ml-ti.hi{box-shadow:inset 0 0 0 1.5px var(--hn),0 0 22px #F3C65A33}.ml .ml-ti.ok{background:var(--go);color:#03230f;animation:mlUp .56s linear,mlRi .7s ease-out}.ml .ml-fl{position:absolute;z-index:9;display:grid;place-items:center;pointer-events:none;animation:none;background:#3a3654}' +
      '.ml-4{display:grid!important;grid-template-columns:1fr 1fr;min-height:190px}.ml .ml-4 .ml-ti{width:100%;height:78px;padding:0 8px;font-size:25px;overflow-wrap:anywhere}' +
      '.ml-sf{text-align:center;display:grid;gap:26px}.ml-sf p{margin:0;font-size:20px;line-height:1.35;font-weight:500;color:#c9c5da;text-wrap:balance}.ml-sf b{font-size:32px;line-height:1.5;font-weight:700;text-wrap:balance}.ml-sf u{display:inline-block;min-width:64px;padding:0 4px;margin-inline-end:3px;text-align:center;text-decoration:none;color:#0000;border-bottom:3px solid var(--vi);line-height:1.25;transition:color .3s,border-color .3s}.ml-sf u.in{color:var(--go);border-color:#4fd58c80}.ml-3{flex-wrap:nowrap!important}.ml .ml-3 .ml-ti{flex:1;max-width:136px;min-width:0;height:68px;padding:0 4px;font-size:24px}' +
      '.ml-hu{align-self:center;display:grid;place-items:center;flex:0 1 80px;min-height:50px;padding:0 32px;border-radius:24px;background:#a48cff24;box-shadow:inset 0 0 0 1.5px #a48cff80;color:#e4dcff;font-size:34px;font-weight:700;line-height:1;margin-bottom:10px}' +
      '.ml-two .ml-t{display:none}.ml-two .ml-w{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr);gap:12px 36px;max-height:620px}' +
      '.ml-ln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible;z-index:4}.ml-str{--c:#a48cff;opacity:0;transition:opacity .16s}.ml-str.on{opacity:1}.ml-str.sn{--c:#c3b2ff}.ml-str.bd{--c:#ff6b78}.ml-ln .ml-str path{fill:none;stroke:var(--c);stroke-width:5;stroke-linecap:round;stroke-dasharray:none;stroke-dashoffset:0;opacity:1;filter:none;transition:stroke .18s}.ml-ln .ml-str .gl{stroke-width:16;opacity:.2}.ml-ln .ml-str .fl{stroke:#fff;stroke-width:2.5;stroke-dasharray:1 21;opacity:.75;animation:mlFl .5s linear infinite}.ml-str circle{fill:var(--c);transition:r .22s cubic-bezier(.3,1.8,.5,1),fill .18s}.ml-str .e{fill:#fff;stroke:var(--c);stroke-width:4}.ml-str.sn .e{r:10px}@keyframes mlFl{to{stroke-dashoffset:-22}}@media (prefers-reduced-motion:reduce){.ml-ln .ml-str .fl{animation:none}}.ml-ln path{fill:none;stroke:var(--go);stroke-width:4;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;opacity:0;filter:drop-shadow(0 0 6px #4fd58c80)}' +
      '.ml .ml-tl{position:relative;border-radius:20px;background:var(--tl);color:var(--ink);box-shadow:inset 0 0 0 1px var(--ln),inset 0 1px 0 #ffffff12,0 8px 20px #00000038;display:grid;place-content:center;justify-items:center;text-align:center;padding:4px 8px;font-size:18px;line-height:1.2;font-weight:600;overflow-wrap:anywhere;transition:transform .3s var(--e),background .28s,box-shadow .28s,color .28s,opacity .3s}' +
      '.ml .ml-tl.sm{font-size:16px}.ml .ml-tl.xs{font-size:14px}.ml .ml-tl.fo{font-size:25px}.ml .ml-tl.fo.sm{font-size:19px}.ml .ml-tl.fo.xs{font-size:16px}.ml-tl small{font-size:14px;font-weight:500;color:var(--dm);margin-top:4px;transition:color .28s}.ml .ml-tl:active{transform:scale(.97)}' +
      '.ml .ml-tl.se{display:grid!important;background:#3d3464;box-shadow:inset 0 0 0 1.5px var(--vi),0 10px 28px #0000004d}.ml-tl.se small{color:#cdbfff}.ml .ml-tl.hv{box-shadow:inset 0 0 0 1.5px var(--vi)}' +
      '.ml .ml-tl.gw{color:var(--hn);box-shadow:inset 0 0 0 1.5px var(--hn),0 0 26px #F3C65A2e;animation:mlBr 1s ease-in-out infinite alternate}@keyframes mlBr{to{background:#3a3326;box-shadow:inset 0 0 0 1.5px var(--hn),0 0 38px #F3C65A4d}}' +
      '.ml .ml-tl.ok{--d:0s;background:var(--tl) no-repeat 100% 0/145% 100% linear-gradient(90deg,#4fd58c00,#4fd58c 30%);color:#03230f;transition:transform .34s cubic-bezier(.5,0,.75,.4),opacity .34s ease-in,color .16s calc(var(--d) + .07s);box-shadow:inset 0 1px 0 #c9f8dd,0 0 34px #4fd58c47;animation:mlGl .34s cubic-bezier(.15,.55,.3,1) var(--d) backwards,mlUp .56s linear var(--d),mlRi .7s ease-out var(--d) backwards}' +
      '.ml .ml-tl.ok.pr{background-image:linear-gradient(90deg,#4fd58c 70%,#4fd58c00);background-position:0 0;animation-name:mlGr,mlUp,mlRi}@keyframes mlGl{from{background-position:-222% 0}}@keyframes mlGr{from{background-position:322% 0}}@keyframes mlUp{0%,100%{scale:1;animation-timing-function:cubic-bezier(.37,0,.63,1)}40%{scale:1.04;animation-timing-function:cubic-bezier(.37,0,.63,1)}}@keyframes mlRi{from{box-shadow:inset 0 1px 0 #c9f8dd,0 0 0 0 #4fd58c8c,0 0 0 #4fd58c00}to{box-shadow:inset 0 1px 0 #c9f8dd,0 0 0 11px #4fd58c00,0 0 34px #4fd58c47}}' +
      '.ml-tl.ok small{color:#5b4300}.ml .ml-tl.go{opacity:0;transform:scale(.9)}.ml .ml-tl.pl.go{transform:translateX(18px) scale(.9)}.ml .ml-tl.pr.go{transform:translateX(-18px) scale(.9)}.ml-li{position:absolute;z-index:12;width:0;height:0;pointer-events:none}.ml-li i{display:block;border-radius:50%;background:#b9f6d3;box-shadow:0 0 10px 2px #4fd58cb0}.ml-tl svg{width:34px;height:34px}' +
      '@media(max-height:690px){.ml h3{font-size:22px;margin-top:4px}.ml .ml-s{margin-bottom:9px}.ml-t{min-height:126px;gap:8px;padding-top:10px}.ml-five .ml-t,.ml-sent .ml-t{min-height:166px}.ml .ml-ti{height:46px;min-width:60px;font-size:20px;border-radius:14px}.ml-w{gap:6px}.ml-sl i{height:36px}.ml-ro.big{padding:24px 12px!important;gap:16px}.ml-ro.se{padding:18px 10px!important}.se b{font-size:19px!important;margin-bottom:12px}.se .ml-sl i{height:42px}.ml-4{min-height:150px}.ml .ml-4 .ml-ti{height:62px}.ml-hu{font-size:28px;margin-bottom:4px}}' +
      '@media(prefers-reduced-motion:reduce){.ml,.ml *{animation:none!important;transition:none!important}}';
    document.head.appendChild(e);
  }
  const api = { KINDS: KINDS, ART: ART, ready: ready, open: open, on: () => !!box, split: split, alike: alike, near: near, pick: pick, artOf: artOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KW_LAB = api;
})(typeof self !== 'undefined' ? self : this);
