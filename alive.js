// KeyWord: pictures that live (the owner: gently, so the game feels alive). KW_ALIVE.card(img, id): a station's picture on its card
// (pics/live/<id>.webp + .json, cut by tools/stations/live.mjs): people breathe, blink, look about and wave, clouds pass, steam rises. One canvas over
// the picture, drawn only while it is seen; no layers, no network or "reduce motion": the still picture stays as it was. A station with a talk: its scene, drawn by live.js (KW_LIVE.calm).
(function (root) {
  const W = 768, H = 512, sin = Math.sin, cos = Math.cos, PI2 = Math.PI * 2;
  const RM = function () { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  const rnd = function (n) { const x = sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const ease = function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };
  // something that happens now and then: once in every `per` seconds, at a moment of its own; 0..1 through its `len` seconds, else -1
  const now = function (t, per, len, seed) { const c = Math.floor(t / per), at = rnd(c * 7.3 + seed) * (per - len), x = (t - c * per - at) / len; return x >= 0 && x < 1 ? x : -1; };
  const bell = function (x, a) { return x < 0 ? 0 : ease(x / a) * ease((1 - x) / a); };   // up, held, down
  let glow = null, puff = null;   // two soft dots, made once
  function dot(rgb) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); [[0, 1], [.35, .55], [.7, .14], [1, 0]].forEach(function (s) { r.addColorStop(s[0], 'rgba(' + rgb + ',' + s[1] + ')'); }); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; }

  const SLOW = { sad: 1, cry: 1, meh: 1, sleep: 1, sick: 1, think: 1 };
  // what a person does at a moment: the chest's breath, the head's place and turn, the eyes, the arms
  function person(t, f, mood) {
    const s = f * 13.7 + 2, slow = SLOW[mood], per = mood === 'sleep' ? 5 : slow ? 4.4 : 3.5, b = sin(t / per * PI2 + s);
    const look = bell(now(t + s * 3, 6.5, 2.4, s), .22), side = rnd(Math.floor((t + s * 3) / 6.5) + s) < .5 ? -1 : 1;   // a look to the side, now and then
    const joy = mood === 'big' || mood === 'love' ? now(t + s, 5.2, .9, s + 5) : -1, hop = joy < 0 ? 0 : Math.abs(sin(joy * PI2)) * (1 - joy);   // a laugh: two small bounces
    const nod = mood === 'sleep' ? bell(now(t, 7, 2.6, s), .4) * 4 : 0, shiver = mood === 'scared' || mood === 'surp' ? sin(t * 38) * .5 * bell(now(t, 4.6, .8, s), .3) : 0;
    const bl = now(t + s, 3.7, .15, s + 1), bl2 = now(t + s - .24, 7.4, .13, s + 1);
    return { b: b, y: -1.5 * b - hop * 5, x: look * side * 1.6 + shiver, r: (sin(t / 5.3 * PI2 + s) * 1.1 + look * side * (slow ? 2.6 : 3.6) + nod + (mood === 'sad' || mood === 'cry' ? 1.5 : 0)) * Math.PI / 180, shut: bl >= 0 || bl2 >= 0, hop: hop, s: s };
  }
  function draw(g, L, t, o) {
    const M = L.meta, im = L.img, Z = M.z, P = M.parts, who = {};
    const inn = o.still ? 0 : ease(t / 2.4), T = t;
    P.forEach(function (q) { if (q.f !== undefined && q.m) who[q.f] = q.m; });
    const act = {}; const of = function (q) { return act[q.f] || (act[q.f] = person(T, q.f, who[q.f])); };
    // the picture is a hair larger than its frame, and drifts in it like a camera held by hand
    const zoom = 1 + .035 * inn, cx = (W / 2) + sin(T / 23 * PI2) * 9 * inn, cy = (H * .42) + sin(T / 17 * PI2) * 4 * inn;
    g.save(); g.scale(o.k, o.k); g.translate(-o.x, -o.y);
    g.translate(cx, cy); g.scale(zoom, zoom); g.translate(-W / 2, -H * .42);
    g.drawImage(im, 0, 0, M.w, M.h, 0, 0, W, H);
    const put = function (q, fn) { g.save(); if (fn) { g.translate(q.p[0], q.p[1]); fn(); g.translate(-q.p[0], -q.p[1]); } g.drawImage(im, q.a[0], q.a[1], q.b[2], q.b[3], q.b[0] / Z, q.b[1] / Z, q.b[2] / Z, q.b[3] / Z); g.restore(); };
    P.forEach(function (q, i) {
      const z = q.z, s = i * 5.1 + 1;
      switch (q.k) {
        case 'is': put(q); break;
        case 'bd': { const a = of(q); put(q, function () { g.translate(0, -a.hop * 3 * z); g.scale((1 - .004 * a.b), 1 + .011 * a.b * inn); }); break; }
        case 'hb': case 'hd': case 'tp': { const a = of(q); put(q, function () { g.translate(a.x * z * inn, a.y * z * inn); g.rotate(a.r * inn * (q.k === 'hb' ? .8 : 1)); }); break; }
        case 'ld': { const a = of(q); if (a.shut && inn > .5) put(q, function () { g.translate(a.x * z, a.y * z); g.rotate(a.r); }); break; }
        case 'aL': case 'aR': {
          const a = of(q), up = q.h && q.h[1] < q.p[1] - 26 * z, w = q.w && up ? now(T + a.s * 2 + (q.k === 'aL' ? .15 : 0), who[q.f] === 'big' || who[q.f] === 'happy' ? 4.6 : 8, 1.5, a.s + 9) : -1;
          const sw = w < 0 ? 0 : sin(w * PI2 * 3) * bell(w, .2) * 9;
          put(q, function () { g.translate(0, (-1.5 * a.b - a.hop * 4) * z * inn); g.rotate((sin(T / 3.5 * PI2 + a.s + .8) * (q.w ? 1.1 : .35) + sw) * inn * Math.PI / 180); }); break; }
        case 'dh': {   // the dog: it tilts its head, its tongue makes it pant
          const m = q.m, tilt = bell(now(T, 5.5, 1.9, s), .2) * (rnd(Math.floor(T / 5.5) + s) < .5 ? -1 : 1), a = { x: 0, y: (m === 'big' || m === 'happy' ? Math.abs(sin(T * 5.2)) * -1.6 : sin(T / 3 * PI2) * -1.2), r: (tilt * 9 + sin(T / 4 * PI2) * 1.2) * Math.PI / 180 };
          const lid = function () { g.translate(0, a.y * z); g.rotate(a.r); };
          put(q, lid);
          if (/^(happy|sad|woof|tongue)$/.test(m) && now(T, 3.3, .15, s) >= 0) { g.save(); g.translate(q.p[0], q.p[1]); lid(); g.scale(z, z); [-19, 19].forEach(function (x) { g.fillStyle = '#e2b57e'; g.beginPath(); g.arc(x, -42, 10, 0, 7); g.fill(); g.strokeStyle = '#2a1c14'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 8, -41); g.quadraticCurveTo(x, -36, x + 8, -41); g.stroke(); }); g.restore(); }
          break; }
        case 'tl': { const gl = P.some(function (x) { return x.k === 'dh' && x.f === q.f && /big|happy|love|woof|up/.test(x.m); }), e = .35 + .65 * bell((T / 4.2 + .1 * s) % 1, .3); put(q, function () { g.rotate(sin(T * (gl ? 13 : 2)) * (gl ? 13 * e : 4) * Math.PI / 180); }); break; }
        case 'cl': {   // clouds pass: out at one side, in again at the other (a window's: inside its glass)
          const c = q.c || [-30, 0, W + 30, H], w = q.b[2] / Z, span = c[2] - c[0] + w, x0 = q.b[0] / Z, v = 3.2 + z * 2.6, x = ((x0 - c[0] + w + T * v * inn) % span + span) % span + c[0] - w;
          g.save(); if (q.c) { g.beginPath(); g.rect(c[0], c[1], c[2] - c[0], c[3] - c[1]); g.clip(); } g.translate(x - x0, sin(T / 9 * PI2 + s) * 1.5); put(q); g.restore(); break; }
        case 'tr': { const w = sin(T / 4.1 * PI2 + s) * .7 + sin(T / 1.9 * PI2 + s * 2) * .3; put(q, function () { g.transform(1, 0, w * .02 * inn, 1 + w * .004, 0, 0); }); break; }
        case 'bl': put(q, function () { g.rotate((sin(T / 3.8 * PI2 + s) * 3.2 + sin(T / 2.1 * PI2) * .8) * inn * Math.PI / 180); }); break;
        case 'ht': { const h = (T * .95 + s * .13) % 1, b = (h < .16 ? sin(h / .16 * Math.PI) : h > .24 && h < .42 ? sin((h - .24) / .18 * Math.PI) * .6 : 0); put(q, function () { g.scale(1 + b * .09 * inn, 1 + b * .09 * inn); }); break; }
        case 'sy': put(q, function () { g.translate(0, sin(T / 4.4 * PI2 + s) * 2.4 * inn); g.rotate(sin(T / 5.6 * PI2 + s) * .5 * inn * Math.PI / 180); }); break;
        case 'qu': { const j = now(T, 4.2, .8, s), b = j < 0 ? 0 : sin(j * PI2 * 2) * (1 - j); put(q, function () { g.rotate((sin(T / 3.4 * PI2 + s) * 2.5 + b * 9) * inn * Math.PI / 180); g.scale(1 + Math.abs(b) * .07, 1 + Math.abs(b) * .07); }); break; }
        case 'nt': put(q, function () { g.translate(sin(T / 3.1 * PI2 + s) * 3 * inn, sin(T / 1.55 * PI2 + s) * -5 * inn); g.rotate(sin(T / 3.1 * PI2 + s) * 5 * inn * Math.PI / 180); }); break;
        case 'zz': { const u = sin(T / 5 * PI2); put(q, function () { g.translate(u * 3 * inn, -Math.abs(u) * 6 * inn); g.scale(1 + u * .05 * inn, 1 + u * .05 * inn); }); break; }
        case 'sr': { const u = .5 + .5 * sin(T / 2.3 * PI2 + s * 1.7); put(q, function () { g.rotate((u - .5) * 14 * inn * Math.PI / 180); g.scale(1 - .16 * u * inn, 1 - .16 * u * inn); g.globalAlpha = 1 - .3 * u * inn; }); break; }
        case 'wl': put(q, function () { g.rotate(T * 3.4 * inn); }); break;
        case 'vh': put(q, function () { g.translate(0, (sin(T * 21) * .5 + sin(T * 5.3) * 1.1) * inn); g.rotate(sin(T * 4.1) * .16 * Math.PI / 180); }); break;
        case 'sl': { const u = (T * 1.5 + s * .3) % 1; g.save(); g.globalAlpha = inn > .3 ? sin(u * Math.PI) : 1; g.translate((.5 - u) * 34 * inn, 0); put(q); g.restore(); break; }
        case 'fm': put(q, function () { g.scale(1 + sin(T * 17 + s) * .08, 1 + (sin(T * 11 + s) * .1 + sin(T * 23 + s) * .07) * inn); g.transform(1, 0, sin(T * 7 + s) * .12, 1, 0, 0); }); break;
        case 'sn': { const a = .2 + .13 * sin(T / 4.6 * PI2), r = (q.r || 28) * (3.5 + .5 * sin(T / 4.6 * PI2)) * z; g.save(); g.globalAlpha = a * inn; g.drawImage(glow, q.p[0] - r, q.p[1] - r, r * 2, r * 2); g.restore(); break; }
        case 'st': {   // steam: soft wisps that rise, sway and fade
          g.save(); for (let n = 0; n < 7; n++) { const u = (T * .27 + n / 7) % 1, r = (6 + u * 17) * z * 1.25, x = q.p[0] + ((n % 2 ? 9 : -9) * (1 - u * .4) + sin(u * 5 + T * .9 + n * 2) * 9 * u) * z, y = q.p[1] - u * 88 * z; g.globalAlpha = .8 * sin(Math.min(1, u * 1.25) * Math.PI) ; g.drawImage(puff, x - r, y - r * 1.35, r * 2, r * 2.7); } g.restore(); break; }
        case 'rn': g.save(); g.strokeStyle = '#e2f3fd'; g.lineCap = 'round'; for (let n = 0; n < 64; n++) { const d = .55 + rnd(n) * .45, u = (rnd(n + 50) + T * 1.25 * d) % 1, y = u * (H + 60) - 30, x = rnd(n + 9) * (W + 120) - u * 130 * d; g.globalAlpha = .3 + .5 * d; g.lineWidth = 2 + 2.4 * d; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7 * d, y + 25 * d); g.stroke(); } g.restore(); break;
        case 'sw': g.save(); g.fillStyle = '#fff'; for (let n = 0; n < 54; n++) { const d = .4 + rnd(n) * .6, u = (rnd(n + 50) + T * .075 * (.6 + d)) % 1, x = (rnd(n + 9) * W + sin(T * .7 + n) * 14 * d + W) % W, y = u * (H + 20) - 10; g.globalAlpha = .55 + .4 * d; g.beginPath(); g.arc(x, y, 2.4 + 4 * d, 0, 7); g.fill(); } g.restore(); break;
        case 'ns': g.save(); g.fillStyle = '#fff'; (q.d || []).forEach(function (p, n) { g.globalAlpha = .35 + .6 * Math.pow(.5 + .5 * sin(T * (1 + rnd(n)) + n * 2.4), 2); g.beginPath(); g.arc(p[0], p[1], 1.7 + rnd(n + 3), 0, 7); g.fill(); }); g.restore(); break;
      }
    });
    if (!M.day) {   // indoors: a few motes in the light
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let n = 0; n < 9; n++) { const x = (rnd(n) * W + T * (3 + rnd(n + 4) * 4) + sin(T * .3 + n) * 20) % W, y = 60 + rnd(n + 20) * 280 + sin(T * .23 + n * 1.9) * 22, r = 3 + rnd(n + 7) * 4; g.globalAlpha = inn * .3 * (.5 + .5 * sin(T * .6 + n * 2.1)); g.drawImage(glow, x - r, y - r, r * 2, r * 2); }
      g.restore();
    }
    g.restore();
  }

  const got = {};
  const LV = function (id) { return !!(root.KW_LIVE && root.KW_LIVE.has && root.KW_LIVE.has(id)); };   // a talk's scene: live.js draws it itself, no layers
  function load(id) {
    if (LV(id)) return Promise.resolve({ live: id });
    if (got[id]) return got[id];
    const src = root.KW_ALIVE_SRC && root.KW_ALIVE_SRC[id];   // (a page that brings its own: { img, meta })
    return got[id] = Promise.all([src ? src.meta : fetch('pics/live/' + id + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }), new Promise(function (ok, no) { const i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src ? src.img : 'pics/live/' + id + '.webp'; })])
      .then(function (r) { return { meta: r[0], img: r[1] }; });
  }
  function card(img, id, o) {
    if (!img || !id || RM()) return null; o = o || {};
    const box = img.parentNode, foot = box.classList.contains('kr-stn-pic'), c = document.createElement('canvas'); c.className = 'kw-alive'; c.setAttribute('aria-hidden', 'true');
    let raf = 0, L = null, t = 0, last = 0, seen = true, io = null, w = 0, h = 0, dead = false, calm = null, off = null, step = 0;
    const size = function () {
      const r = [img.clientWidth, img.clientHeight], d = Math.min(L && L.live ? 2 : 3, root.devicePixelRatio || 1); if (!r[0] || !r[1]) return false;
      if (r[0] === w && r[1] === h) return true; w = r[0]; h = r[1]; c.width = Math.round(w * d); c.height = Math.round(h * d); return true;
    };
    const frame = function (n) {
      raf = 0; if (dead) return; if (!c.isConnected) return stop();
      const dt = last ? Math.min(.05, (n - last) / 1000) : 0; if (last && n - last < 12) { raf = requestAnimationFrame(frame); return; }   // (60 a second is plenty)
      last = n; t += dt; step = dt; paint(); step = 0; if (seen && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
    };
    const paint = function () {   // as object-fit: cover does it, at the picture's own object-position
      if (!size()) return; const k = Math.max(w / W, h / H), py = o.py === undefined ? .38 : o.py; const g = c.getContext('2d'), o2 = { k: k * c.width / w, x: (W - w / k) / 2, y: (H - h / k) * py }; if (L.live) talk(g, o2); else draw(g, L, t, o2);
      if (foot) { const f = g.createLinearGradient(0, 0, 0, c.height); f.addColorStop(.62, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.globalCompositeOperation = 'destination-in'; g.fillStyle = f; g.fillRect(0, 0, c.width, c.height); g.restore(); }   // the fade at its foot, as rides.css gives the still one
    };
    const talk = function (g, q) {   // the whole scene on a canvas of its own, then its part that shows
      const cw = Math.round(W * q.k), ch = Math.round(H * q.k), u = cw / 780; off = off || document.createElement('canvas'); if (off.width !== cw || off.height !== ch) { off.width = cw; off.height = ch; calm = null; }
      calm = calm || root.KW_LIVE.calm(L.live, u); calm.draw(off.getContext('2d'), step, u); g.drawImage(off, -q.x * q.k, -q.y * q.k);
    };
    const go = function () { if (!raf && L && !dead && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = function () { dead = true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', go); if (io) io.disconnect(); c.remove(); };
    load(id).then(function (x) {
      if (dead || !img.isConnected) return; L = x; glow = glow || dot('255,236,170'); puff = puff || dot('255,255,255');
      box.appendChild(c); paint(); go(); requestAnimationFrame(function () { c.classList.add('on'); });
      document.addEventListener('visibilitychange', go);
      if (root.IntersectionObserver) { io = new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; go(); }); io.observe(c); }
    }, function () { delete got[id]; });
    return { stop: stop, at: function (s) { t = s; if (L) paint(); }, ready: load(id) };
  }

  // ---- the train's platform (rides.js hsScene: the welcome, the departure, the arrival): everything on it lives, and the train's wind moves it all.
  // Two canvases in the scene: the sky (behind the hall) and the front (over the train, under the words). `el`: the scene (.kr-np)
  const SKY = [{ city: '#8f6680', lit: '#ffe2a8', on: .35 }, { city: '#5b97cc', lit: '#dff1ff', on: .5 }, { city: '#161b3d', lit: '#ffd98a', on: .8 }, { city: '#5b2c5c', lit: '#ffd08a', on: .6 }];
  function scene(el) {
    if (!el || el.kwAlive || RM()) return null;
    const q = function (s) { return el.querySelector(s); }, qa = function (s) { return [].slice.call(el.querySelectorAll(s)); };
    const plat = q('.kr-np-plat'), hs = q('.kr-hs'), hall = q('.kr-hall'); if (!plat || !hs) return null;
    const t3 = /kr-np-t(\d)/.exec(el.className), tod = t3 ? +t3[1] : 1, rtl = getComputedStyle(el).direction === 'rtl', D = rtl ? -1 : 1, end = el.classList.contains('kr-end');
    const mk = function (cls, before) { const c = document.createElement('canvas'); c.className = 'kw-av ' + cls; c.setAttribute('aria-hidden', 'true'); if (before) el.insertBefore(c, before); else el.appendChild(c); return c; };
    const sky = mk('kw-av-sky', hall || plat), front = mk('kw-av-front');
    const lamps = qa('.kr-np-lamp'), bulbs = lamps.map(function (l) { return l.querySelector('b'); }), sign = q('.kr-np-sign'), plant = q('.kr-leaf'), bench = q('.kr-front-l');
    let P = null, im = null, raf = 0, last = 0, t = 0, w = 0, h = 0, e = 0, d = 1, hy = 0, lx = [], bx = null, dead = false, slow = 0;
    const seats = folk(hs), gusts = [];   // { t, d, s }: the train's wind
    const dirSeed = rnd(new Date().getMinutes()) * 90;
    const measure = function () {
      const R = el.getBoundingClientRect(); if (!R.width) return false; if (Math.round(R.width) === w && Math.round(R.height) === h) return true;
      w = Math.round(R.width); h = Math.round(R.height); d = Math.min(2, root.devicePixelRatio || 1); e = plat.offsetTop; hy = hall ? hall.offsetTop : e - 200;
      sky.width = Math.round(w * d); sky.height = Math.round((hy + 6) * d); sky.style.width = w + 'px'; sky.style.height = (hy + 6) + 'px';
      front.width = Math.round(w * d); front.height = Math.round(h * d); front.style.width = w + 'px'; front.style.height = h + 'px';
      const box = q('.kr-np-lamps'); lx = lamps.map(function (l) { return (box ? box.offsetLeft : 0) + l.offsetLeft + l.offsetWidth / 2; });
      const b = bench && bench.getBoundingClientRect(); bx = b && b.width && getComputedStyle(bench).display !== 'none' ? [b.left - R.left, b.top - R.top, b.width, b.height] : null;
      return true;
    };
    const wind = function (lag) {   // how a hanging thing swings after the train: -1..1
      let v = 0; gusts.forEach(function (g) { const u = t - g.t - (lag || 0); if (u > 0) v += g.d * g.s * Math.exp(-u * .85) * sin(u * 4.1) * ease(u / .25); }); return v; };
    const push = function (lag) { let v = 0; gusts.forEach(function (g) { const u = t - g.t - (lag || 0); if (u > 0 && u < 4) v += g.d * g.s * ease(u / .2) * Math.exp(-u * 1.5); }); return v; };   // how hard it blows now
    const see = function () {
      const c = hs.classList, st = c.contains('kr-go') ? 2 : c.contains('kr-in') ? 1 : 0; if (st === see.v) return; const was = see.v; see.v = st;
      if (st === 1) { gusts.push({ t: t + .12, d: -D, s: 1 }); see.stop = t + 1.05; } if (st === 2 && was !== undefined) { gusts.push({ t: t + .35, d: -D, s: 1.15 }); see.away = t + .1; }
    };
    const mo = root.MutationObserver ? new MutationObserver(see) : null; if (mo) mo.observe(hs, { attributes: true, attributeFilter: ['class'] });
    const part = function (g, n, x, y, k, fn, flip) { const a = P[n]; if (!a) return; const Z = P._z; g.save(); g.translate(x, y); g.scale(k * (flip ? -1 : 1), k); if (fn) fn(); g.drawImage(im, a.a[0], a.a[1], a.b[2], a.b[3], a.b[0] / Z - a.p[0], a.b[1] / Z - a.p[1], a.b[2] / Z, a.b[3] / Z); g.restore(); };
    // the far town over the hall's roof, its windows going on and off
    const town = (function () { const o = []; let x = -10; for (let i = 0; x < 760; i++) { const bw = 22 + rnd(i) * 34, bh = 14 + rnd(i + 40) * 46; o.push([x, bw, bh, i]); x += bw - 1; } return o; })();
    function drawSky(g) {
      const S = SKY[tod]; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, hy + 6);
      if (tod === 2) {
        for (let n = 0; n < 34; n++) { const x = rnd(n) * w, y = 42 + rnd(n + 60) * (hy - 100); g.globalAlpha = (.3 + .7 * Math.pow(.5 + .5 * sin(t * (.8 + rnd(n + 9) * 1.6) + n), 2)) * (n % 5 ? .6 : 1); g.fillStyle = n % 7 ? '#fff' : '#ffe7b0'; g.beginPath(); g.arc(x, y, .6 + rnd(n + 7) * .8, 0, 7); g.fill(); }
        const f = now(t + dirSeed, 6.5, .75, 4); if (f >= 0) { const c = Math.floor((t + dirSeed) / 6.5), x = w * (.25 + rnd(c) * .6) - f * 150 * D, y = 50 + rnd(c + 5) * 40 + f * 62; const G = g.createLinearGradient(x, y, x + 62 * D, y - 26); G.addColorStop(0, 'rgba(255,255,255,.95)'); G.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = sin(f * Math.PI); g.strokeStyle = G; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 62 * D, y - 26); g.stroke(); }
        const ax = ((t * 11 + dirSeed * 5) % (w + 80)) - 40, ay = 70 - ax * .06; g.globalAlpha = .9; g.fillStyle = '#ff6b5e'; if ((t * 1.1) % 1 < .14) { g.beginPath(); g.arc(ax, ay, 1.6, 0, 7); g.fill(); } g.fillStyle = '#fff'; if ((t * 1.1 + .5) % 1 < .1) { g.beginPath(); g.arc(ax + 5, ay, 1.7, 0, 7); g.fill(); }
      } else {   // the sun's light, breathing
        const r = 105 + 8 * sin(t / 4 * PI2), ox = rtl ? 77 : w - 77; g.globalAlpha = tod === 1 ? .42 : .5; g.drawImage(glow, ox - r, 79 - r, r * 2, r * 2);
      }
      [[.1, 58, .52, 5.2], [.62, 96, .7, 3.6], [.36, 142, .42, 6.6], [.9, 166, .56, 4.4]].forEach(function (c, i) { if (c[1] > hy - 40) return; const cw = 190 * c[2], span = w + cw * 2, x = ((c[0] * w + dirSeed * 3 + t * c[3] + push(.2) * 3) % span + span) % span - cw; g.globalAlpha = tod === 2 ? .8 : .95; part(g, 'cloud' + tod, x, c[1] + 24 + sin(t * .4 + i) * 1.5, c[2]); });
      if (tod !== 2) for (let b = 0; b < 5; b++) {   // a few birds, far away
        const u = ((t * 17 + 60 + dirSeed) % (w + 220)) - 90 - (b % 2 ? b * 8 : -b * 8) - b * 9, x = rtl ? u : w - u, y = 92 + Math.abs(b - 2) * 9 + sin(t * .9) * 5, f = sin(t * 7.5 + b * 1.3) * (sin(t * .8 + b) > -.2 ? 1 : .15); g.globalAlpha = .75; g.strokeStyle = tod === 1 ? '#33507a' : '#4a2a4a'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6, y - 2.6 * f - 1); g.quadraticCurveTo(x - 2.5, y - 2.4 - f, x, y); g.quadraticCurveTo(x + 2.5, y - 2.4 - f, x + 6, y - 2.6 * f - 1); g.stroke(); }
      g.globalAlpha = 1; const y0 = hy - 6;
      town.forEach(function (b) { if (b[0] > w) return; g.globalAlpha = tod === 2 ? .9 : .62; g.fillStyle = S.city; g.fillRect(b[0], y0 - b[2], b[1], b[2] + 12); if (b[3] % 4 === 1) g.fillRect(b[0] + b[1] / 2 - 1, y0 - b[2] - 10, 2, 10);
        for (let r = 0; r * 9 + 6 < b[2] - 2; r++) for (let c = 0; c * 8 + 5 < b[1] - 4; c++) { const s = b[3] * 31 + r * 7 + c * 3, on = rnd(s + Math.floor((t + rnd(s) * 14) / 14)) < .42; if (!on) continue; g.globalAlpha = S.on; g.fillStyle = S.lit; g.fillRect(b[0] + 5 + c * 8, y0 - b[2] + 6 + r * 9, 3.4, 4.2); } });
      g.globalAlpha = 1;
    }
    const LEAF = []; for (let n = 0; n < 11; n++) LEAF.push([rnd(n + 3), rnd(n + 23), rnd(n + 43)]);
    const birds = end ? [] : [[.40, .80, 0], [.53, .87, 1], [.60, .77, 2]];   // the pigeons on the platform
    function pigeon(g, p) {
      const n = p[2], fr = 34 / 80 * Math.min(1.15, h / 640), x0 = p[0] * w, y0 = e + (h - e) * p[1] * .98, hit = gusts[0], u = hit ? t - hit.t - .12 - n * .11 : -1, back = hit ? hit.t + 7 + n * 1.3 : 1e9;
      let x = x0 + sin(t * .24 + n * 2) * 10, y = y0, face = cos(t * .24 + n * 2) * (n % 2 ? 1 : 1) > 0;   // (true: walking to the right)
      if (u > 0 && t < back) {   // up and away from the wind
        const s = [.8, 1.05, .9][n]; if (u > 2.6) return; const dx = (-D) * (30 * u + 46 * u * u) * s + (n - 1) * 16 * u, dy = -(150 * u + 62 * u * u) * s; x += dx; y += dy - 12; if (y < 44) return; const k = fr * (1 - u * .16), f = sin((t + n) * 34);
        g.globalAlpha = Math.min(1, (y - 44) / 60); g.save(); part(g, 'fwing', x, y - 4 * k, k, function () { g.rotate(-.2); g.scale(.92, f * .95); g.globalAlpha *= .75; }, D < 0); part(g, 'fbody', x, y, k, function () { g.rotate(.32); }, D < 0); part(g, 'fwing', x, y - 2 * k, k, function () { g.scale(1, f); }, D < 0); g.restore(); g.globalAlpha = 1; return;
      }
      const wk = Math.abs(cos(t * .24 + n * 2)), pk = now(t + n * 1.7, 2.6, 1.15, n + 2), dip = pk < 0 ? 0 : Math.max(0, sin(pk * PI2 * 1.5)) * bell(pk, .15), hop = Math.abs(sin(t * 6 + n)) * wk * 1.4, nod = sin(t * 6 + n) * 3 * wk * (1 - dip);
      g.globalAlpha = .28; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x + (face ? -6 : 6), y + 1, 15 * fr * 2, 3.4 * fr * 2, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      const dim = tod === 2 ? 'brightness(.72)' : ''; if (dim && g.filter !== undefined) g.filter = dim;
      part(g, 'pbody', x, y - hop, fr, null, face); part(g, 'phead', x + (face ? 14 : -14) * fr, y - hop - 34 * fr, fr, function () { g.translate(nod - dip * 5, dip * 7); g.rotate(-dip * 1.05); }, face); if (dim && g.filter !== undefined) g.filter = 'none';
    }
    function cat(g) {
      if (!bx) return; const k = bx[3] / 92 * .37, x = bx[0] + bx[2] * .34, y = bx[1] + bx[3] * .735, W1 = gusts[0], u = W1 ? t - W1.t : -1, st = u > 0 && u < .5 ? sin(u / .5 * Math.PI) : 0;   // startled: a small stretch up
      const trn = W1 && u > 0 ? (u < 1.4 ? D * (1 - 2 * ease(u / 1.1)) : -D * bell(Math.min(.99, (u - 1.4) / 2 * .5 + .5), .3)) : bell(now(t, 5, 2, 3), .25) * (rnd(Math.floor(t / 5)) < .5 ? -1 : 1);   // its head goes with the train
      const b = sin(t / 3 * PI2), sw = sin(t * 1.7) * 9 + sin(t * .9) * 6 + (st ? sin(t * 40) * 4 : 0) + (u > 0 && u < 2.5 ? sin(t * 11) * 7 : 0), sy = 1 + b * .012 + st * .1, night = tod === 2; if (night && g.filter !== undefined) g.filter = 'brightness(.8)';
      const at = function (n, px, py, fn) { part(g, n, x + px * k, y + (py - 128) * k * sy, k, fn); };
      at('ctail', 34, 108, function () { g.rotate(sw * Math.PI / 180); }); at('cbody', 0, 128, function () { g.scale(1 - st * .04, sy); });
      const hd = function () { g.translate(trn * 5, 0); g.rotate((trn * 9 + sin(t / 4 * PI2) * 2) * Math.PI / 180); }; at('chead', 0, 34, hd);
      const sh = now(t, 3.1, .2, 1) >= 0 || bell(now(t, 7, 1.5, 2), .2) > .6; if (sh && !(u > 0 && u < 2)) at('clid', 0, 34, hd); if (night && g.filter !== undefined) g.filter = 'none';
    }
    function drawFront(g) {
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      // the lamps' light: a cone each, swinging with its lamp, with motes in it; a moth at night
      const A = [.05, 0, .08, .06][tod], len = Math.min(h * .34, 250);
      lx.forEach(function (x, i) { const a = (wind(i * .07) * 9 + sin(t * .9 + i) * .7) * Math.PI / 180; if (lamps[i]) lamps[i].style.transform = 'rotate(' + a.toFixed(4) + 'rad)';
        g.save(); g.translate(x, 36); g.rotate(a); g.translate(0, 38); const G = g.createLinearGradient(0, 0, 0, len); G.addColorStop(0, 'rgba(255,222,150,' + A + ')'); G.addColorStop(1, 'rgba(255,222,150,0)'); g.fillStyle = G; if (A) for (let c = 0; c < 6; c++) { const m = 1 - c * .15; g.beginPath(); g.moveTo(-10 * m, 0); g.lineTo(10 * m, 0); g.lineTo(74 * m, len); g.lineTo(-74 * m, len); g.closePath(); g.fill(); }
        for (let n = 0; n < 5; n++) { const v = (rnd(i * 9 + n) + t * .035 * (.5 + rnd(n + 30))) % 1, y = 20 + v * (len - 40), mx = (rnd(i * 5 + n + 60) - .5) * (20 + y * .4) + sin(t * .7 + n * 2 + i) * 6 + push() * 60; g.globalAlpha = .5 * sin(v * Math.PI) * (.6 + .4 * sin(t * 1.4 + n)); g.fillStyle = '#ffeec2'; g.beginPath(); g.arc(mx, y, 1, 0, 7); g.fill(); } g.restore(); });
      if (tod >= 2 && lx.length > 1) for (let n = 0; n < 2; n++) { const x = lx[1] + sin(t * 2.3 + n * 3) * 17 + sin(t * 5.1 + n) * 6, y = 82 + cos(t * 2.9 + n * 2) * 9; g.save(); g.translate(x, y); g.globalAlpha = .85; g.fillStyle = '#f3e3c0'; const f = Math.abs(sin(t * 30 + n)); g.beginPath(); g.ellipse(-1.7, 0, 2.3 * f + .3, 1.6, .5, 0, 7); g.ellipse(1.7, 0, 2.3 * f + .3, 1.6, -.5, 0, 7); g.fill(); g.restore(); }
      if (sign) sign.style.transform = 'translateX(-50%) rotate(' + (wind(.1) * 2.6 + sin(t * .8) * .22).toFixed(3) + 'deg)';
      if (plant) plant.style.transform = 'skewX(' + (-push(.1) * 17 - wind(.3) * 7 + sin(t * 1.1) * 1.6).toFixed(2) + 'deg)';
      // the brakes' steam as it stops, a little more as it leaves
      [see.stop, see.away].forEach(function (s0) { if (!s0) return; const u0 = t - s0; if (u0 < 0 || u0 > 3) return; for (let n = 0; n < 22; n++) { const u = (u0 - rnd(n) * .55) / 1.9; if (u <= 0 || u >= 1) continue; const r = 8 + u * 34 * (.6 + rnd(n + 5) * .6), x = (rnd(n + 11) * 1.05 + .02) * w - D * u * (26 + rnd(n + 2) * 34), y = e - 8 - u * (16 + rnd(n + 8) * 34); g.globalAlpha = (tod === 1 ? .55 : .3) * sin(Math.min(1, u * 1.6 + .08) * Math.PI * .62 + .2) * (1 - u); g.drawImage(puff, x - r, y - r * .62, r * 2, r * 1.24); } });
      g.globalAlpha = 1;
      const top = bx ? bx[1] : e + (h - e) * .72;
      birds.slice().sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p) { pigeon(g, p); });
      cat(g);
      // leaves: lying here and there, then off with the wind
      gusts.forEach(function (G0, gi) { const u0 = t - G0.t; if (u0 < 0 || u0 > 3.4) return; LEAF.forEach(function (l, n) { const u = u0 - l[0] * .6; if (u < 0) return; const x = (G0.d > 0 ? -30 : w + 30) + G0.d * (330 + l[1] * 320) * (1 - Math.exp(-u * 1.15)) * 1.5, y = e + 26 + l[2] * (h - e - 60) - Math.abs(sin(u * 2.6 + n)) * 46 * Math.exp(-u * .5) + u * 7; g.globalAlpha = Math.min(1, u * 4) * (1 - ease((u - 1.7) / 1)); if (g.globalAlpha > .01) part(g, 'leaf' + (n + gi) % 3, x, y, .42 + l[1] * .26, function () { g.rotate(u * (5 + l[2] * 5) * G0.d + n); g.scale(.35 + .65 * Math.abs(sin(u * 5 + n)), 1); }); }); });
      g.globalAlpha = 1; void top;
    }
    const frame = function (n) {
      raf = 0; if (dead) return; if (!el.isConnected) return stop();
      if (last && n - last < 12) { raf = requestAnimationFrame(frame); return; }
      const dt = last ? Math.min(.05, (n - last) / 1000) : 0; last = n; t += dt; if (dt >= .034) slow++; else if (slow) slow -= .5;
      see(); if (seats) seats(t); if (measure()) { const a = performance.now(); drawSky(sky.getContext('2d')); drawFront(front.getContext('2d')); el.kwAliveMs = performance.now() - a; }
      raf = requestAnimationFrame(frame);
    };
    const stop = function () { if (dead) return; dead = true; cancelAnimationFrame(raf); if (mo) mo.disconnect(); };
    el.kwAlive = { stop: stop, now: function () { return t; } };
    load('platform').then(function (x) { if (dead) return; glow = glow || dot('255,236,170'); puff = puff || dot('255,255,255'); im = x.img; P = { _z: x.meta.z }; x.meta.parts.forEach(function (p) { P[p.k] = p; }); see(); raf = requestAnimationFrame(frame); requestAnimationFrame(function () { sky.classList.add('on'); front.classList.add('on'); }); }, function () { });
    return el.kwAlive;
  }
  // the train's passengers, one a window: a little person who sits down as the window lights up, looks about, and now and then waves
  const FOLK = [['#ffd9b8', '#6b3f22', '#3f8ee6', 0], ['#ffe0c0', '#3a2620', '#ffc53a', 1], ['#c98a5e', '#1f1a18', '#e8574d', 0], ['#ffe0c0', '#c4472f', '#2fb3a3', 1], ['#ffe0c0', '#e9e6e0', '#8f66e8', 1], ['#d99a6c', '#4a2c1a', '#62b645', 1], ['#ffd9b8', '#caa04a', '#ef6fa3', 0]];
  // (drawn on one canvas inside the train, so the train itself is never painted again while it stands: on an iPhone that made it blink)
  function folk(hs) {
    const S = [].slice.call(hs.querySelectorAll('.kr-hs-seat')); if (!S.length || !root.Path2D) return null;
    const c = document.createElement('canvas'), x0 = S[0].offsetLeft, y0 = S[0].offsetTop, wd = S[S.length - 1].offsetLeft + 22 - x0, k = Math.min(3, root.devicePixelRatio || 1) * 1.4, at = [], g = c.getContext('2d');
    c.className = 'kw-seats'; c.setAttribute('aria-hidden', 'true'); c.width = Math.round(wd * k); c.height = Math.round(18 * k); c.style.cssText = 'left:' + x0 + 'px;top:' + y0 + 'px;width:' + wd + 'px;height:18px';
    const p = function (d) { return new Path2D(d); }, HB = p('M5.4 8Q5 2.6 11 2.6T16.6 8L17 15H5z'), BD = p('M3.6 19Q3.8 13 11 13T18.4 19z'), TOP = p('M5.9 8.2Q5.6 2.9 11 2.9T16.1 8.2Q14 5.6 11.5 5.5Q8 5.6 5.9 8.2z'), ARM = p('M17 18L19.2 11.5'), SM = p('M9.2 10.9Q11 12.5 12.8 10.9');
    const dot = function (x, y, r, f) { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    hs.appendChild(c); hs.classList.add('kw-folk');
    return function (t) {
      g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, wd, 18);
      S.forEach(function (s, i) {
        const l = s.classList; if (!l.contains('kr-lit') && !l.contains('kr-on')) { at[i] = undefined; return; } if (at[i] === undefined) at[i] = l.contains('kr-still') ? t - 9 : t;
        const u = Math.min(1, (t - at[i]) / .45), v = u - 1, y = 18 * (1 - (1 + 2.4 * v * v * v + 1.4 * v * v)), o = FOLK[(i * 3 + 1) % FOLK.length], T = t + rnd(i) * 9;   // up into the seat, a little too far, and back
        g.save(); g.translate(s.offsetLeft - x0, 0); g.beginPath(); if (g.roundRect) g.roundRect(1.5, 1.5, 19, 15, 3.5); else g.rect(1.5, 1.5, 19, 15); g.clip(); g.translate(0, y + .25 * sin(T / 2.8 * PI2));
        if (o[3]) { g.fillStyle = o[1]; g.fill(HB); } g.fillStyle = o[2]; g.fill(BD);
        const w = i % 4 === 1 ? now(T, 3.6, 1.7, i) : -1; if (w >= 0) { g.save(); g.translate(17, 18 + 6 * (1 - bell(w, .18))); g.rotate(sin(w * PI2 * 2.5) * .26); g.translate(-17, -18); g.strokeStyle = o[2]; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(ARM); dot(19.4, 10, 1.7, o[0]); g.restore(); }
        g.translate(bell(now(T, 6.4, 2.2, i + 2), .2) * (i % 2 ? 1.1 : -1.1), 0); dot(11, 8.4, 5, o[0]); g.fillStyle = o[1]; g.fill(TOP);
        const sh = now(T, 3.9, .16, i) >= 0; [9.2, 12.8].forEach(function (x) { if (sh) { g.fillStyle = '#3a2a20'; g.fillRect(x - .8, 8.8, 1.6, .35); } else dot(x, 8.9, .75, '#3a2a20'); });
        g.strokeStyle = '#3a2a20'; g.lineWidth = .8; g.lineCap = 'round'; g.stroke(SM); g.restore();
      });
    };
  }

  root.KW_ALIVE = { card: card, scene: scene, draw: draw, load: load, init: function () { glow = glow || dot('255,236,170'); puff = puff || dot('255,255,255'); } };
})(typeof self !== 'undefined' ? self : this);
