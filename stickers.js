// KeyWord: the sticker book. Every word of a map country is a picture sticker (its lagoon picture; no picture: a neat
// word-only sticker). A word is collected when it passed its lagoon word check, or when it is well known in the regular
// cards (a friend or close: what makes a country gold). Collected stickers are kept for good (data.stickers: id -> day).
// The pure part (clean, sweep, count) runs in node too (test.js); the rest draws: a country's sticker page (the map's
// card), the whole book (one page per country, swiped), the lagoon's end-of-round showcase and the small sticker that flies
// to the corner book during play. Only transform and opacity move, on the browser's own animations (WAAPI) or rAF.
(function (root) {
  'use strict';

  // ---- the collection (pure)
  function obj(o) { return o && typeof o === 'object' && !Array.isArray(o) ? o : null; }
  // A saved collection, cleaned. None saved: an empty one; old: the save is from before the stickers, so the first sweep
  // fills it from what the player knows already, quietly (no "new" dot for those).
  function clean(x, old) {
    x = obj(x);
    if (!x) return { v: 1, got: {}, fresh: {}, back: !!old };
    const got = {}, fresh = {}, g = obj(x.got) || {}, f = obj(x.fresh) || {};
    Object.keys(g).forEach(function (id) {
      const d = g[id];
      if (typeof d === 'string') got[id] = d.slice(0, 10);
      else if (typeof d === 'number' || d === true) got[id] = '';   // collected, day unknown
    });
    Object.keys(f).forEach(function (id) { if (got[id] !== undefined && f[id]) fresh[id] = 1; });
    const st = { v: 1, got: got, fresh: fresh };
    if (x.back === true) st.back = true;
    return st;
  }
  // known(id): a friend (or more) in the regular cards; checked: the lagoon's passed word checks (data.lazy.checked)
  function qualifies(id, known, checked) { return !!(checked && checked[id]) || !!(known && known(id)); }
  function has(st, id) { return !!st && st.got[id] !== undefined; }
  // One sticker in (the lagoon: shown at the end of the round, so no dot). True when it is new.
  function add(st, id, day, fresh) {
    if (!st || has(st, id)) return false;
    st.got[id] = day || '';
    if (fresh) st.fresh[id] = 1;
    return true;
  }
  // Every word that qualifies now and is not in the book yet goes in: with a "new" dot (collected in the regular cards,
  // no showcase), or quietly the first time after an old save. Returns the ids added.
  function sweep(st, ids, known, checked, day) {
    if (!st) return [];
    const quiet = !!st.back, out = [];
    ids.forEach(function (id) { if (!has(st, id) && qualifies(id, known, checked)) { add(st, id, day, !quiet); out.push(id); } });
    delete st.back;
    return out;
  }
  // A page (a country's words): how many stickers, how many collected, full when every one is
  function count(st, ids) {
    let got = 0;
    ids.forEach(function (id) { if (has(st, id)) got++; });
    return { n: ids.length, got: got, full: ids.length > 0 && got === ids.length };
  }
  function total(st) { return st ? Object.keys(st.got).length : 0; }
  function freshN(st) { return st ? Object.keys(st.fresh).length : 0; }
  function seen(st) { if (st) st.fresh = {}; }
  function day(d) {
    d = d || new Date();
    const p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  // A page's order: the stickers collected first (the new ones first of those), then the empty slots; else as listed
  function order(ws) {
    return (ws || []).map(function (w, i) { return { w: w, i: i, k: w.got ? (w.fresh ? 0 : 1) : 2 }; })
      .sort(function (a, b) { return a.k - b.k || a.i - b.i; }).map(function (x) { return x.w; });
  }
  const API = { order: order, clean: clean, qualifies: qualifies, has: has, add: add, sweep: sweep, count: count, total: total, freshN: freshN, seen: seen, day: day };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.KW_STICKERS = API;
  if (typeof document === 'undefined') return;

  // ---- drawing
  const doc = document;
  // the German texts (the course for German speakers; ui-de.js)
  if (root.KW_UI_DE) Object.assign(root.KW_UI_DE, {
    'Sticker book': 'Stickeralbum', '{a} / {b} stickers': '{a} / {b} Sticker', 'New sticker!': 'Neuer Sticker!', 'New sticker {i} of {n}': 'Neuer Sticker {i} von {n}',
    'Skip ›': 'Weiter ›', 'Page full!': 'Seite voll!', 'Open the sticker book': 'Stickeralbum öffnen', 'Close the book': 'Album schließen',
    'Previous page': 'Vorige Seite', 'Next page': 'Nächste Seite', 'Collect a sticker: know a word well, or pass its word check in Speed Dating.': 'Sammle Sticker: Kenne ein Wort gut oder bestehe seinen Wortcheck beim Speed-Dating.'
  });
  function T(s, v) { const t = root.KW_T; if (t) return t(s, v); return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; }
  function h(tag, cls, text) { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  const CSS =
    // a sticker: a white die-cut edge and a soft shadow, a little tilt of its own; not collected yet: a faded grey slot
    '.kws-st { position: relative; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; transform: rotate(var(--r, 0deg)); }' +
    '.kws-face { position: relative; width: 100%; aspect-ratio: 1; box-sizing: border-box; border-radius: 13px; overflow: hidden; background: #fff; border: 3px solid #fff; box-shadow: 0 2px 5px rgba(60,40,10,.35), 0 0 0 1px rgba(60,40,10,.08); font-size: 16px; }' +
    '.kws-face img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; -webkit-user-drag: none; }' +
    '.kws-face.kws-wo { display: flex; align-items: center; justify-content: center; padding: 4px; color: #fff; background: linear-gradient(150deg, #7b5cff, #3a2a9e); }' +
    '.kws-face.kws-wo b { display: block; max-width: 100%; text-align: center; line-height: 1.1; font-weight: 900; overflow-wrap: break-word; hyphens: auto; -webkit-hyphens: auto; text-shadow: 0 1px 0 rgba(0,0,0,.3); }' +
    '.kws-face.kws-g-der { background: linear-gradient(150deg, #5d8dff, #2747b8); } .kws-face.kws-g-die { background: linear-gradient(150deg, #ff7fb8, #c02a72); } .kws-face.kws-g-das { background: linear-gradient(150deg, #3fd3bf, #127a6e); }' +
    '.kws-cap { max-width: 100%; font-size: 12px; line-height: 1.2; font-weight: 700; color: #3b2f1a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
    '.kws-cap.kws-g-der { color: #2747b8; } .kws-cap.kws-g-die { color: #b0246a; } .kws-cap.kws-g-das { color: #0f7166; }' +
    '.kws-st.off { transform: none; }' +
    '.kws-st.off .kws-face { background: #e6dfcf; border: 2px dashed #bdb197; box-shadow: none; }' +
    '.kws-st.off .kws-face img { filter: grayscale(1) contrast(.55) brightness(1.12); opacity: .38; }' +
    '.kws-st.off .kws-face.kws-wo { background: #e6dfcf; color: #b3a78d; } .kws-st.off .kws-face.kws-wo b { text-shadow: none; }' +
    '.kws-st.off .kws-cap { color: #a59a82; font-weight: 600; }' +
    '.kws-st.fresh::after { content: ""; position: absolute; right: -3px; top: -3px; width: 12px; height: 12px; border-radius: 50%; background: #ff4f6d; border: 2px solid #fff; box-shadow: 0 1px 3px rgba(0,0,0,.3); }' +
    // a page: cream paper, the stickers in a grid
    '.kws-page { box-sizing: border-box; border-radius: 14px; padding: 10px 10px 12px; background: #f6f0e1; background-image: radial-gradient(rgba(150,120,60,.08) 1px, transparent 1px); background-size: 14px 14px; color: #3b2f1a; box-shadow: inset 0 0 0 1px rgba(120,90,40,.18); }' +
    '.kws-page.full { box-shadow: inset 0 0 0 3px #e0b43c, 0 0 16px rgba(255,211,77,.35); }' +
    '.kws-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(70px, 1fr)); gap: 12px 9px; }' +
    '@media (max-width: 340px) { .kws-grid { grid-template-columns: repeat(auto-fill, minmax(62px, 1fr)); gap: 10px 7px; } }' +
    '.kws-count { display: flex; align-items: center; gap: 8px; margin: 2px 0 8px; font-size: 14px; font-weight: 700; color: #f3dfa2; }' +
    '.kws-count .kws-cbar { flex: 1; height: 6px; border-radius: 3px; background: rgba(255,255,255,.12); overflow: hidden; }' +
    '.kws-count .kws-cbar i { display: block; height: 100%; width: 100%; border-radius: 3px; background: linear-gradient(90deg, #e0b43c, #ffd34d); transform-origin: 0 50%; }' +
    '.kws-count .kws-full { color: #ffd34d; }' +
    // the book
    '.kws-book { position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; color: #f5ecd6; touch-action: pan-y; user-select: none; -webkit-user-select: none;' +
    ' background: radial-gradient(130% 90% at 50% 0%, #4a2f1f 0%, #2a1a12 55%, #150d09 100%); }' +
    '.kws-bk-top { flex: none; display: flex; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) 12px 6px 16px; }' +
    '.kws-bk-title { font-weight: 800; font-size: 18px; white-space: nowrap; }' +
    '.kws-bk-sum { flex: 1; min-width: 0; font-size: 13px; color: #d9c49a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }' +
    '.kws-bk-x, .kws-bk-nav button { flex: none; width: 40px; height: 40px; border-radius: 10px; border: 1px solid #7a5a36; background: rgba(60,38,24,.9); color: #f5ecd6; font: 22px/1 system-ui, sans-serif; padding: 0; cursor: pointer; }' +
    '.kws-bk-nav button[disabled] { opacity: .35; cursor: default; }' +
    '.kws-bk-view { position: relative; flex: 1; min-height: 0; overflow: hidden; }' +
    '.kws-bk-track { position: absolute; inset: 0; will-change: transform; }' +
    '.kws-bk-slot { position: absolute; top: 0; bottom: 0; left: 0; width: 100%; box-sizing: border-box; padding: 4px 12px 6px; }' +
    '.kws-leaf { height: 100%; display: flex; flex-direction: column; box-shadow: 0 10px 28px rgba(0,0,0,.5), inset 0 0 0 1px rgba(120,90,40,.18); }' +
    '.kws-leaf h3 { margin: 2px 4px 0; font-size: 20px; line-height: 1.2; color: #3b2f1a; }' +
    '.kws-leaf .kws-lsub { margin: 2px 4px 8px; font-size: 13px; color: #7d6c4c; display: flex; gap: 8px; align-items: center; }' +
    '.kws-leaf .kws-lsub b { color: #3b2f1a; } .kws-leaf .kws-lsub .kws-full { color: #b08419; font-weight: 800; }' +
    '.kws-leaf .kws-grid { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 4px 4px 10px; align-content: start; touch-action: pan-y; -webkit-overflow-scrolling: touch; }' +
    '.kws-bk-nav { flex: none; display: flex; align-items: center; justify-content: center; gap: 18px; padding: 6px 12px max(10px, env(safe-area-inset-bottom)); }' +
    '.kws-bk-n { min-width: 70px; text-align: center; font-size: 14px; font-weight: 700; color: #d9c49a; font-variant-numeric: tabular-nums; }' +
    '.kws-bk-hint { margin: 0 4px 6px; font-size: 13px; color: #7d6c4c; }' +
    '.kws-all { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 4px 12px 16px; touch-action: pan-y; -webkit-overflow-scrolling: touch; }' +
    '.kws-all .kws-page { box-shadow: 0 10px 28px rgba(0,0,0,.5), inset 0 0 0 1px rgba(120,90,40,.18); }' +
    '.kws-all h3 { margin: 14px 4px 6px; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: #e9c46a; }' +
    '.kws-all h3:first-child { margin-top: 4px; }' +
    '.kws-all h4 { margin: 10px 2px 6px; font-size: 15px; color: #3b2f1a; display: flex; gap: 8px; align-items: baseline; }' +
    '.kws-all h4:first-child { margin-top: 0; } .kws-all h4 small { font-weight: 600; font-size: 12px; color: #7d6c4c; }' +
    // the lagoon's showcase
    '.kws-show { position: absolute; inset: 0; z-index: 85; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(8,3,24,.66); cursor: pointer; }' +
    '.kws-rays { position: absolute; left: 50%; top: 46%; width: 520px; height: 520px; margin: -260px 0 0 -260px; border-radius: 50%; pointer-events: none; opacity: .5; will-change: transform;' +
    ' background: repeating-conic-gradient(from 0deg, rgba(255,211,77,.22) 0deg 9deg, rgba(255,211,77,0) 9deg 24deg); -webkit-mask-image: radial-gradient(closest-side, #000 20%, transparent); mask-image: radial-gradient(closest-side, #000 20%, transparent); animation: kws-spin 14s linear infinite; }' +
    '@keyframes kws-spin { to { transform: rotate(360deg); } }' +
    '.kws-shead { position: absolute; left: 0; right: 0; top: max(64px, 11%); text-align: center; font-weight: 900; font-size: 26px; color: #ffd34d; text-shadow: 0 0 14px rgba(255,211,77,.7), 0 2px 0 #7a3aa8; pointer-events: none; }' +
    '.kws-sstage { position: relative; width: 100%; height: min(62%, 390px); }' +
    '.kws-one { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; pointer-events: none; }' +
    '.kws-one .kws-st { width: min(54vw, 210px, 33vh); will-change: transform, opacity; }' +
    '.kws-one .kws-face { border-width: 6px; border-radius: 24px; font-size: 38px; box-shadow: 0 8px 26px rgba(0,0,0,.5), 0 0 30px rgba(255,211,77,.35); }' +
    '.kws-shine { position: absolute; inset: -20%; pointer-events: none; opacity: 0; background: linear-gradient(105deg, transparent 38%, rgba(255,255,255,.85) 50%, transparent 62%); will-change: transform, opacity; }' +
    '.kws-stext { text-align: center; max-width: 88%; will-change: transform, opacity; }' +
    '.kws-stext b { display: block; font-size: 28px; font-weight: 900; color: #fff; line-height: 1.15; text-shadow: 0 2px 0 rgba(0,0,0,.35); overflow-wrap: anywhere; }' +
    '.kws-stext b.g-der { color: #8fb6ff; } .kws-stext b.g-die { color: #ff8cc2; } .kws-stext b.g-das { color: #4fd6c4; }' +
    '.kws-stext span { display: block; margin-top: 3px; font-size: 17px; color: #d7ccff; }' +
    '.kws-spark { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; color: #ffd34d; font-size: 14px; line-height: 14px; text-align: center; opacity: 0; pointer-events: none; will-change: transform, opacity; }' +
    '.kws-sbook, .kws-mini { position: absolute; display: flex; align-items: center; justify-content: center; pointer-events: none; will-change: transform; }' +
    '.kws-sbook { right: max(18px, env(safe-area-inset-right)); bottom: max(22px, env(safe-area-inset-bottom)); width: 72px; height: 72px; border-radius: 20px; font-size: 44px; background: rgba(255,211,77,.14); border: 2px solid rgba(255,211,77,.6); box-shadow: 0 0 18px rgba(255,211,77,.35); }' +
    '.kws-mini { z-index: 6; right: 10px; bottom: 10px; width: 44px; height: 44px; border-radius: 13px; font-size: 26px; background: rgba(20,8,48,.7); border: 2px solid rgba(255,211,77,.55); opacity: 0; }' +
    '.kws-bn { position: absolute; right: -8px; top: -9px; min-width: 22px; height: 22px; padding: 0 5px; box-sizing: border-box; border-radius: 11px; font: 800 13px/22px system-ui, sans-serif; text-align: center; color: #1a0a3a; background: #ffd34d; box-shadow: 0 0 10px rgba(255,211,77,.8); font-variant-numeric: tabular-nums; }' +
    '.kws-mini .kws-bn { min-width: 18px; height: 18px; font-size: 11px; line-height: 18px; right: -7px; top: -8px; border-radius: 9px; }' +
    '.kws-skip { position: absolute; z-index: 2; left: max(10px, env(safe-area-inset-left)); top: max(10px, env(safe-area-inset-top)); height: 40px; padding: 0 14px; border-radius: 12px; border: 2px solid rgba(52,231,255,.6); background: rgba(20,8,48,.8); color: #dff9ff; font: 700 16px/1 system-ui, sans-serif; cursor: pointer; }' +
    '.kws-flyer { position: absolute; left: 0; top: 0; z-index: 7; width: 64px; pointer-events: none; will-change: transform, opacity; opacity: 0; }' +
    '.kws-flyer .kws-face { border-width: 3px; border-radius: 12px; font-size: 13px; box-shadow: 0 4px 12px rgba(0,0,0,.5); }' +
    '@media (prefers-reduced-motion: reduce) { .kws-rays { animation: none; } }';
  function addCss() {
    if (doc.getElementById('kws-css')) return;
    const st = h('style');
    st.id = 'kws-css';
    st.textContent = CSS;
    doc.head.appendChild(st);
  }
  // each sticker leans a little, always the same way (from its id)
  function tilt(id) { let n = 0; const s = String(id); for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 997; return ((n % 9) - 4) * 0.7; }
  // A sticker: w = { id, text, en, pic, cls, got, fresh }. o.big: the showcase's; o.bare: no caption; o.eager: the picture now
  function tile(w, o) {
    addCss();
    o = o || {};
    const t = h('div', 'kws-st' + (w.got ? '' : ' off') + (w.fresh ? ' fresh' : ''));
    if (w.got && !o.flat) t.style.setProperty('--r', tilt(w.id).toFixed(1) + 'deg');
    const face = h('div', 'kws-face');
    const wordOnly = function () {
      face.textContent = '';
      face.className = 'kws-face kws-wo' + (w.cls ? ' kws-' + w.cls : '');
      const b = h('b', '', w.text);
      b.dir = 'auto';
      const n = String(w.text || '').length;
      b.style.fontSize = (n <= 4 ? 1.3 : n <= 6 ? 1.02 : n <= 8 ? 0.8 : n <= 12 ? 0.7 : 0.6) + 'em';
      face.appendChild(b);
    };
    if (w.pic) {
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      if (!o.eager) img.loading = 'lazy';
      img.onerror = wordOnly;   // the picture is missing: the word instead
      img.src = w.pic;
      face.appendChild(img);
    } else wordOnly();
    t.appendChild(face);
    if (!o.bare) {
      const cap = h('span', 'kws-cap' + (w.got && w.cls ? ' kws-' + w.cls : ''), w.text);
      cap.dir = 'auto';
      t.appendChild(cap);
    }
    if (w.got) t.title = w.text + (w.en ? ' · ' + w.en : '');
    return t;
  }
  // A country's page: info = { words: [...], full }. Returns the cream page with its grid of stickers.
  function page(info, cls) {
    addCss();
    const p = h('div', 'kws-page' + (info.full ? ' full' : '') + (cls ? ' ' + cls : '')), grid = h('div', 'kws-grid');
    order(info.words).forEach(function (w) { grid.appendChild(tile(w)); });   // collected first, the new ones first of all
    p.appendChild(grid);
    return p;
  }
  // "📒 12 / 40 stickers" with a slim gold bar (the map's card)
  function countLine(info) {
    addCss();
    const row = h('div', 'kws-count'), bar = h('div', 'kws-cbar'), f = h('i');
    row.appendChild(h('span', '', '📒 ' + T('{a} / {b} stickers', { a: info.got, b: info.n })));
    f.style.transform = 'scaleX(' + (info.n ? info.got / info.n : 0).toFixed(3) + ')';
    bar.appendChild(f);
    row.appendChild(bar);
    if (info.full) row.appendChild(h('span', 'kws-full', '★ ' + T('Page full!')));
    return row;
  }

  // ---- the whole book: one page per country, swiped (or the arrows / arrow keys) from one to the next.
  // o = { pages: [{ title, sub }], get(i) -> { words, n, got, full }, start, sum: text at the top, onClose }
  function book(parent, o) {
    addCss();
    const box = h('div', 'kws-book'), top = h('div', 'kws-bk-top'), view = h('div', 'kws-bk-view'), track = h('div', 'kws-bk-track'), nav = h('div', 'kws-bk-nav');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T('Sticker book'));
    top.appendChild(h('span', 'kws-bk-title', '📒 ' + T('Sticker book')));
    top.appendChild(h('span', 'kws-bk-sum', o.sum || ''));
    const x = h('button', 'kws-bk-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', T('Close the book'));
    top.appendChild(x);
    const prev = h('button', '', '‹'), next = h('button', '', '›'), num = h('span', 'kws-bk-n');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', T('Previous page'));
    next.setAttribute('aria-label', T('Next page'));
    nav.appendChild(prev); nav.appendChild(num); nav.appendChild(next);
    view.appendChild(track);
    box.appendChild(top); box.appendChild(view); box.appendChild(nav);
    parent.appendChild(box);
    const N = o.pages.length, GAP = 16;
    let idx = Math.max(0, Math.min(N - 1, o.start || 0)), W = view.clientWidth || 360, off = 0, anim = null, closed = false;
    const still = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const slots = [h('div', 'kws-bk-slot'), h('div', 'kws-bk-slot'), h('div', 'kws-bk-slot')];   // the page before, this one, the next
    slots.forEach(function (s) { track.appendChild(s); });
    function leaf(i) {
      const pg = o.pages[i], info = o.get(i) || { words: [], n: 0, got: 0 }, l = page(info, 'kws-leaf');
      const head = doc.createDocumentFragment();
      head.appendChild(h('h3', '', pg.title));
      const sub = h('div', 'kws-lsub');
      if (pg.sub) sub.appendChild(h('span', '', pg.sub + ' ·'));
      sub.appendChild(h('b', '', '📒 ' + T('{a} / {b} stickers', { a: info.got, b: info.n })));
      if (info.full) sub.appendChild(h('span', 'kws-full', '★ ' + T('Page full!')));
      head.appendChild(sub);
      if (!info.got) head.appendChild(h('p', 'kws-bk-hint', T('Collect a sticker: know a word well, or pass its word check in Speed Dating.')));
      l.insertBefore(head, l.firstChild);
      return l;
    }
    function fillSlot(s, i) {
      s.textContent = '';
      s.kwI = i;
      if (i >= 0 && i < N) s.appendChild(leaf(i));
    }
    function place() {
      slots.forEach(function (s, k) { s.style.transform = 'translate3d(' + ((k - 1) * (W + GAP)) + 'px,0,0)'; });
      track.style.transform = 'translate3d(' + off.toFixed(1) + 'px,0,0)';
    }
    function label() {
      num.textContent = (idx + 1) + ' / ' + N;
      prev.disabled = idx <= 0;
      next.disabled = idx >= N - 1;
    }
    function render() { fillSlot(slots[0], idx - 1); fillSlot(slots[1], idx); fillSlot(slots[2], idx + 1); off = 0; place(); label(); }
    // the track glides to a place (px), then fn: the browser's own animation, ended on a timer (sure to come)
    const tx = function (v) { return 'translate3d(' + v.toFixed(1) + 'px,0,0)'; };
    function halt() {   // a glide stopped where it is (a finger caught the page)
      if (!anim) return;
      clearTimeout(anim.t);
      try { const m = new DOMMatrix(getComputedStyle(track).transform); off = m.m41; } catch (e) { /* keep off */ }
      if (anim.a) anim.a.cancel();
      anim = null;
      track.style.transform = tx(off);
    }
    function glide(to, ms, fn) {
      halt();
      const from = off;
      off = to;
      if (still || ms <= 0 || !track.animate) { place(); if (fn) fn(); return; }
      track.style.transform = tx(to);
      anim = { a: track.animate([{ transform: tx(from) }, { transform: tx(to) }], { duration: ms, easing: 'cubic-bezier(.2,.75,.3,1)' }) };
      anim.t = setTimeout(function () { if (anim && anim.a) anim.a.cancel(); anim = null; if (fn) fn(); }, ms);
    }
    function go(dir, ms) {
      const to = idx + dir;
      if (to < 0 || to >= N) { glide(0, 220); return; }
      glide(-dir * (W + GAP), ms === undefined ? 320 : ms, function () {
        idx = to;
        // the slots move round: the one left behind becomes the page after next (only one page is drawn anew)
        if (dir > 0) { const s = slots.shift(); slots.push(s); fillSlot(s, idx + 1); } else { const s = slots.pop(); slots.unshift(s); fillSlot(s, idx - 1); }
        off = 0;
        place();
        label();
      });
    }
    // a finger: sideways turns the page (it follows 1:1, a flick or half a page is enough), up and down scrolls the page
    let drag = null;
    view.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return;
      halt();
      drag = { x: e.clientX, y: e.clientY, off: off, side: null, id: e.pointerId, pts: [{ t: performance.now(), x: e.clientX }] };
    });
    view.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (drag.side === null && Math.abs(dx) + Math.abs(dy) > 8) {
        drag.side = Math.abs(dx) > Math.abs(dy);
        if (drag.side) try { view.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
      }
      if (!drag.side) return;
      let d = drag.off + dx;
      if ((idx === 0 && d > 0) || (idx === N - 1 && d < 0)) d *= 0.35;   // the first or last page: a soft stretch
      off = d;
      track.style.transform = 'translate3d(' + off.toFixed(1) + 'px,0,0)';
      drag.pts.push({ t: performance.now(), x: e.clientX });
      while (drag.pts.length > 2 && performance.now() - drag.pts[0].t > 100) drag.pts.shift();
    });
    const up = function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      drag = null;
      if (!d.side) { if (off) glide(0, 200); return; }
      const a = d.pts[0], b = d.pts[d.pts.length - 1], v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0;
      const far = Math.abs(off) > W * 0.3 || Math.abs(v) > 0.45;
      if (far && off < 0 && idx < N - 1) go(1, Math.max(160, 300 - Math.abs(v) * 80));
      else if (far && off > 0 && idx > 0) go(-1, Math.max(160, 300 - Math.abs(v) * 80));
      else glide(0, 220);
    };
    view.addEventListener('pointerup', up);
    view.addEventListener('pointercancel', up);
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    function close() {
      if (closed) return;
      closed = true;
      halt();
      root.removeEventListener('resize', size);
      box.remove();
      if (o.onClose) o.onClose();
    }
    x.addEventListener('click', close);
    function size() { W = view.clientWidth || W; off = 0; place(); }
    root.addEventListener('resize', size);
    render();
    if (box.animate && !still) box.animate([{ opacity: 0, transform: 'translate3d(0,24px,0) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    return {
      close: close,
      key: function (e) {   // the map passes its keys here while the book is open
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1); else return false;
        return true;
      },
      go: go,
      at: function () { return idx; },
      open: function () { return !closed; }
    };
  }

  // ---- the lagoon's end of round: each new sticker big in the middle, one by one (a springy pop, a shine, its word and
  // meaning, a soft sound), then it swoops into the book in the corner, which bounces and counts up. A tap: the next one now.
  // box: the game's box; items: the stickers; o = { total (the count before), still, sound(), closed() }; done(): the summary
  const HOLD = 1280, NEXT = 300, FLY = 520;   // each sticker held about 1.3 s before it flies
  function showcase(box, items, o, done) {
    addCss();
    o = o || {};
    const still = !!o.still, ov = h('div', 'kws-show'), head = h('div', 'kws-shead'), stage = h('div', 'kws-sstage');
    const bk = h('div', 'kws-sbook', '📒'), badge = h('span', 'kws-bn'), skip = h('button', 'kws-skip', T('Skip ›'));
    let count = Math.max(0, o.total || 0), i = 0, cur = null, flying = 0, over = false, timer = 0;
    badge.textContent = String(count);
    bk.appendChild(badge);
    skip.type = 'button';
    if (!still) ov.appendChild(h('div', 'kws-rays'));
    ov.appendChild(head); ov.appendChild(stage); ov.appendChild(bk); ov.appendChild(skip);
    box.appendChild(ov);
    Array.prototype.forEach.call(box.querySelectorAll('.kws-mini'), function (m) { m.style.visibility = 'hidden'; });   // the game's corner book: this one takes its place
    const alive = function () { return !over && ov.isConnected && !(o.closed && o.closed()); };
    const a = function (node, frames, opts) { return node.animate ? node.animate(frames, opts) : null; };
    if (!still) a(ov, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    function show() {
      timer = 0;
      if (!alive()) return;
      if (i >= items.length) { if (!flying) end(); return; }
      const w = items[i++], one = h('div', 'kws-one'), st = tile(Object.assign({}, w, { got: true, fresh: false }), { bare: true, eager: true, flat: true });
      const shine = h('i', 'kws-shine'), txt = h('div', 'kws-stext'), b = h('b', w.cls || '', w.text);
      b.dir = 'auto';
      st.querySelector('.kws-face').appendChild(shine);
      txt.appendChild(b);
      if (w.en) txt.appendChild(h('span', '', w.en));
      one.appendChild(st); one.appendChild(txt);
      stage.appendChild(one);
      head.textContent = items.length > 1 ? T('New sticker {i} of {n}', { i: i, n: items.length }) : T('New sticker!');
      if (o.sound) try { o.sound(); } catch (e) { /* no sound */ }
      if (still) a(one, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'both' });
      else {
        a(st, [{ transform: 'scale(.15) rotate(-16deg)', opacity: 0 }, { transform: 'scale(1.12) rotate(4deg)', opacity: 1, offset: 0.55 }, { transform: 'scale(.96) rotate(-2deg)', offset: 0.8 }, { transform: 'scale(1) rotate(-1deg)', opacity: 1 }],
          { duration: 460, easing: 'cubic-bezier(.25,.9,.35,1)', fill: 'both' });
        a(shine, [{ transform: 'translate3d(-70%,0,0)', opacity: 1 }, { transform: 'translate3d(70%,0,0)', opacity: 1 }], { duration: 520, delay: 280, easing: 'ease-in-out', fill: 'both' });
        a(txt, [{ transform: 'translate3d(0,14px,0)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 140, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' });
        sparkle(one);
      }
      cur = { one: one, st: st, txt: txt, t: setTimeout(function () { away(false); }, still ? 1800 : HOLD) };
    }
    function sparkle(one) {
      const cols = ['#ffd34d', '#fff3b0', '#ff8fe6', '#8ff3ff'];
      for (let k = 0; k < 10; k++) {
        const s = h('i', 'kws-spark', '✦'), an = (k / 10) * Math.PI * 2 + Math.random() * 0.4, d = 110 + Math.random() * 50;
        s.style.color = cols[k % 4];
        one.appendChild(s);
        const to = 'translate3d(' + (Math.cos(an) * d).toFixed(0) + 'px,' + (Math.sin(an) * d - 30).toFixed(0) + 'px,0)';
        const an1 = a(s, [{ transform: 'translate3d(0,-30px,0) scale(.4)', opacity: 0 }, { transform: 'translate3d(0,-30px,0) scale(1.2)', opacity: 1, offset: 0.15 }, { transform: to + ' scale(.5)', opacity: 0 }],
          { duration: 700 + Math.random() * 200, delay: 120, easing: 'cubic-bezier(.15,.7,.35,1)', fill: 'both' });
        if (an1) an1.onfinish = function () { s.remove(); };
      }
    }
    // into the book: a curve (up and over, then down into it), shrinking and turning a little
    function away(fast) {
      const c = cur;
      if (!c || !alive()) return;
      cur = null;
      clearTimeout(c.t);
      timer = setTimeout(show, fast ? 150 : still ? 220 : NEXT);
      if (still || !c.st.animate) {
        a(c.one, [{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' });
        setTimeout(function () { c.one.remove(); bump(); }, 170);
        flying++;
        return;
      }
      a(c.txt, [{ opacity: 1 }, { opacity: 0, transform: 'translate3d(0,8px,0)' }], { duration: 180, fill: 'both' });
      const r0 = c.st.getBoundingClientRect(), r1 = bk.getBoundingClientRect();
      const dx = r1.left + r1.width / 2 - (r0.left + r0.width / 2), dy = r1.top + r1.height / 2 - (r0.top + r0.height / 2);
      const cx = dx * 0.55 + 40, cy = -Math.min(130, Math.abs(dy) * 0.4), end = Math.max(0.12, (r1.width * 0.55) / (r0.width || 1)), frames = [];
      for (let k = 0; k <= 14; k++) {
        const u = k / 14, x = 2 * u * (1 - u) * cx + u * u * dx, y = 2 * u * (1 - u) * cy + u * u * dy;
        frames.push({ transform: 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (-1 + 24 * u).toFixed(1) + 'deg) scale(' + (1 + (end - 1) * u * u * (3 - 2 * u)).toFixed(3) + ')', opacity: u < 0.86 ? 1 : 1 - (u - 0.86) / 0.14 * 0.85, offset: u });
      }
      flying++;
      const ms = fast ? 320 : FLY;
      c.st.animate(frames, { duration: ms, easing: 'cubic-bezier(.45,0,.7,1)', fill: 'forwards' });
      setTimeout(function () { c.one.remove(); bump(); }, ms);
    }
    function bump() {
      flying = Math.max(0, flying - 1);
      if (over) return;
      count++;
      badge.textContent = String(count);
      if (!still) {
        a(bk, [{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(-8deg)', offset: 0.35 }, { transform: 'scale(.92) rotate(3deg)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
        a(badge, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 360, easing: 'cubic-bezier(.3,1.6,.5,1)' });
      }
      if (i >= items.length && !cur && !flying) end();
    }
    let ended = false;
    function end() {
      if (ended) return;
      ended = true;
      setTimeout(finish, still ? 250 : 420);
    }
    function finish(quick) {
      if (over) return;
      over = true;
      clearTimeout(timer);
      if (cur) clearTimeout(cur.t);
      const out = function () { ov.remove(); if (!(o.closed && o.closed())) done(); };
      const fa = still ? null : a(ov, [{ opacity: 1 }, { opacity: 0 }], { duration: quick ? 160 : 260, easing: 'ease-in', fill: 'forwards' });
      if (fa) setTimeout(out, quick ? 160 : 260); else out();
    }
    ov.addEventListener('click', function (e) {
      if (e.target === skip) return;
      if (cur) away(true);
    });
    skip.addEventListener('click', function (e) {
      e.stopPropagation();
      count = Math.max(count, (o.total || 0) + items.length);
      badge.textContent = String(count);
      finish(true);
    });
    show();
    return { skip: function () { skip.click(); }, next: function () { if (cur) away(true); } };   // for tests
  }

  // ---- during play: a word check passed, after its fireworks a small sticker pops up over the card and flies to the
  // book in the corner (it counts up). wrap: the game's area; x, y: where the card was (in wrap); o = { still, delay }
  function fly(wrap, w, x, y, o) {
    addCss();
    o = o || {};
    let mb = wrap.querySelector('.kws-mini');
    if (!mb) {
      mb = h('div', 'kws-mini', '📒');
      mb.appendChild(h('span', 'kws-bn', String(Math.max(0, (w.total || 1) - 1))));
      wrap.appendChild(mb);
      if (mb.animate && !o.still) mb.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'forwards' });
      else mb.style.opacity = '1';
    }
    const badge = mb.querySelector('.kws-bn');
    const tick = function () {
      badge.textContent = String(w.total || (+badge.textContent + 1));
      if (mb.animate && !o.still) mb.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-8deg)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
    };
    setTimeout(function () {
      if (!wrap.isConnected) return;
      if (o.still || !wrap.animate) { tick(); return; }
      const st = tile(Object.assign({}, w, { got: true, fresh: false }), { bare: true, eager: true, flat: true });
      st.classList.add('kws-flyer');
      wrap.appendChild(st);
      const wr = wrap.getBoundingClientRect(), mr = mb.getBoundingClientRect(), half = 32;
      const x0 = x - half, y0 = y - half - 40, x1 = mr.left - wr.left + mr.width / 2 - half, y1 = mr.top - wr.top + mr.height / 2 - half;
      const cx = (x0 + x1) / 2 + 30, cy = Math.min(y0, y1) - 70, frames = [];
      frames.push({ transform: 'translate3d(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px,0) scale(.2)', opacity: 0, offset: 0 });
      frames.push({ transform: 'translate3d(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px,0) scale(1.1) rotate(-6deg)', opacity: 1, offset: 0.2 });
      frames.push({ transform: 'translate3d(' + x0.toFixed(1) + 'px,' + y0.toFixed(1) + 'px,0) scale(1) rotate(-3deg)', opacity: 1, offset: 0.3 });
      for (let k = 1; k <= 10; k++) {
        const q = k / 10, u = q * q * (3 - 2 * q), x2 = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * cx + u * u * x1, y2 = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1;
        frames.push({ transform: 'translate3d(' + x2.toFixed(1) + 'px,' + y2.toFixed(1) + 'px,0) scale(' + (1 - 0.6 * u).toFixed(3) + ') rotate(' + (-3 + 20 * u).toFixed(1) + 'deg)', opacity: u < 0.9 ? 1 : 0.3, offset: 0.3 + 0.7 * u });
      }
      st.animate(frames, { duration: 1100, easing: 'linear', fill: 'forwards' });
      setTimeout(function () { st.remove(); tick(); }, 1100);
    }, o.delay === undefined ? 950 : o.delay);
  }

  // ---- the whole collection in one book: every collected sticker, by continent and country, scrolled.
  // o = { sections: [{ title, countries: [{ title, info: { words, n, got, full } }] }], sum, onClose }
  function allBook(parent, o) {
    addCss();
    const box = h('div', 'kws-book'), top = h('div', 'kws-bk-top'), list = h('div', 'kws-all');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T('Sticker book'));
    top.appendChild(h('span', 'kws-bk-title', '📒 ' + T('Sticker book')));
    top.appendChild(h('span', 'kws-bk-sum', o.sum || ''));
    const x = h('button', 'kws-bk-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', T('Close the book'));
    top.appendChild(x);
    let any = 0;
    (o.sections || []).forEach(function (sec) {
      const cs = sec.countries.filter(function (c) { return c.info && c.info.got > 0; });
      if (!cs.length) return;
      if (sec.title) list.appendChild(h('h3', '', sec.title));
      const pg = h('div', 'kws-page');
      cs.forEach(function (c) {
        const head = h('h4', '', c.title);
        head.appendChild(h('small', '', T('{a} / {b} stickers', { a: c.info.got, b: c.info.n }) + (c.info.full ? ' ★' : '')));
        pg.appendChild(head);
        const grid = h('div', 'kws-grid');
        order(c.info.words).filter(function (w) { return w.got; }).forEach(function (w) { grid.appendChild(tile(w)); any++; });
        pg.appendChild(grid);
      });
      list.appendChild(pg);
    });
    if (!any) list.appendChild(h('p', 'kws-bk-hint', T('Collect a sticker: know a word well, or pass its word check in Speed Dating.')));
    box.appendChild(top); box.appendChild(list);
    parent.appendChild(box);
    const still = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    let closed = false;
    function close() { if (closed) return; closed = true; box.remove(); if (o.onClose) o.onClose(); }
    x.addEventListener('click', close);
    if (box.animate && !still) box.animate([{ opacity: 0, transform: 'translate3d(0,24px,0) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
    return {
      close: close,
      key: function (e) {
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') list.scrollBy({ top: e.key === 'ArrowDown' ? 120 : -120, behavior: still ? 'auto' : 'smooth' });
        else return false;
        return true;
      },
      go: function () {}, at: function () { return 0; },
      open: function () { return !closed; },
      count: function () { return any; }
    };
  }
  Object.assign(API, { tile: tile, page: page, countLine: countLine, book: book, allBook: allBook, showcase: showcase, fly: fly });
})(typeof self !== 'undefined' ? self : this);
