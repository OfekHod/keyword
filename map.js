// KeyWord: the map of the course. Every word topic is a country (map-<course>.js, made by tools/map/gen.py),
// coloured by how much of it you know: grey not started, greener with progress, gold when every word is a friend.
// Drag to move, pinch or wheel to zoom, tap a country for its card: its words, its groups, and a button to practice the next group.
// Arcade Isles: an islet per mini-game (games/<key>.js), in neon, with its best stars; its card opens the game.
// The game's side is window.KW_MAP_API (app.js).
(function (root) {
  'use strict';
  const doc = document, NS = 'http://www.w3.org/2000/svg';
  const T = root.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  const VER = ((doc.currentScript && doc.currentScript.src || '').match(/\?v=[^&#]*/) || [''])[0];   // the data file comes with the same version
  const SEA = '#14283d', GREY = '#2b313b', GOLD = '#c9a74a', EDGE = '#11151b', NOW = '#4a8f5c';
  // shorter names on the map itself (the card has the whole name)
  const SHORT = { 'Jewish life & holidays': 'Jewish life', 'Fruit & vegetables': 'Fruit & veg', 'Technology & media': 'Tech & media', 'Weather & nature': 'Weather',
    'Shopping & money': 'Shopping', 'Transport & travel': 'Transport', 'City & places': 'City', 'Kitchen & table': 'Kitchen', 'Thinking & feeling verbs': 'Thinking verbs',
    'Modal & state verbs': 'Modal verbs', 'Communication verbs': 'Talking verbs', 'Movement verbs': 'Moving verbs', 'Question words': 'Questions',
    'Question & linking words': 'Questions & links', 'Function words · pronouns': 'Pronoun bits', 'Function words · with the': 'With the' };
  function full(t) { const f = String(t).replace(/ and /g, ' & '), m = /^A2 · (.*)$/.exec(f); return m ? T(m[1]) + ' (A2)' : T(f); }
  function short(t) { const a2 = /^A2 · /.test(t), f = String(t).replace(/ and /g, ' & ').replace(/^A2 · /, ''); return T(SHORT[f] || f) + (a2 ? ' A2' : ''); }
  // a step's own name, without "Step 4 · " or "Warm-up · " (in either language)
  function stepSub(name) { return T(name).replace(/^(Step|Schritt|שלב) \d+ · |^(Warm-up|Aufwärmen|חימום) · /, ''); }
  function fill(p) {
    if (p >= 0.999) return GOLD;
    if (p <= 0) return GREY;
    const t = 0.25 + 0.75 * p, mix = function (a, b) { return Math.round(a + (b - a) * t); };
    return 'rgb(' + mix(48, 78) + ',' + mix(62, 160) + ',' + mix(70, 92) + ')';
  }
  // the arcade's neon, one colour per game
  const NEON = { memory: '#ff4fd8', crush: '#34e7ff', lazy: '#b6ff3c' }, NEON_GOLD = '#ffd34d';
  function neon(id) { return NEON[id] || NEON_GOLD; }
  function starsText(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(n); }
  function pct(p) { return Math.floor(p * 100 + 1e-9) + '%'; }
  function h(tag, cls, text) { const e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function s(tag, attrs) { const e = doc.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }

  const css = doc.createElement('style');
  css.textContent =
    '.kwm { position: fixed; inset: 0; z-index: 45; background: ' + SEA + '; color: #e9ecef; overflow: hidden; touch-action: none; user-select: none; -webkit-user-select: none; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }' +
    '.kwm svg.kwm-svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; cursor: grab; }' +
    '.kwm svg.kwm-svg.drag { cursor: grabbing; }' +
    '.kwm-top { position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; gap: 10px; padding: max(10px, env(safe-area-inset-top)) 12px 10px 16px; background: linear-gradient(rgba(14,24,38,.92), rgba(14,24,38,0)); pointer-events: none; }' +
    '.kwm-top > * { pointer-events: auto; }' +
    '.kwm-head { flex: 1; min-width: 0; }' +   /* the title, the counts under it (they may take two lines on a narrow phone) */
    '.kwm-title { display: block; font-weight: 800; font-size: 17px; letter-spacing: .02em; }' +
    '.kwm-sum { display: block; color: #aab6c8; font-size: 13px; line-height: 1.25; }' +
    '.kwm button { font: inherit; color: inherit; cursor: pointer; }' +
    '.kwm-x, .kwm-zoom button { width: 40px; height: 40px; flex: none; border-radius: 10px; border: 1px solid #36506d; background: rgba(27,40,58,.92); font-size: 22px; line-height: 1; padding: 0; }' +
    '.kwm-zoom { position: absolute; right: 12px; top: 64px; display: flex; flex-direction: column; gap: 8px; }' +
    '.kwm-zoom button { font-size: 20px; }' +
    '.kwm-card { position: absolute; left: 50%; bottom: 0; width: min(560px, 100%); max-height: min(64%, 520px); display: flex; flex-direction: column; box-sizing: border-box; padding: 14px 16px max(14px, env(safe-area-inset-bottom)); background: #1b2230; border: 1px solid #33415a; border-bottom: 0; border-radius: 18px 18px 0 0; box-shadow: 0 -10px 30px rgba(0,0,0,.35); transform: translate(-50%, 105%); transition: transform .28s ease; }' +
    '.kwm-card.up { transform: translate(-50%, 0); }' +
    '.kwm-card h2 { margin: 0 44px 2px 0; font-size: 21px; line-height: 1.2; }' +
    '.kwm-cx { position: absolute; right: 10px; top: 10px; width: 36px; height: 36px; border-radius: 9px; border: 1px solid #36506d; background: #222b3b; font-size: 20px; line-height: 1; padding: 0; }' +
    '.kwm-sub { margin: 0 0 10px; color: #9aa6b8; font-size: 14px; }' +
    '.kwm-prog { display: flex; align-items: center; gap: 10px; }' +
    '.kwm-bar { flex: 1; height: 10px; border-radius: 5px; background: #2b313b; overflow: hidden; }' +
    '.kwm-bar i { display: block; height: 100%; border-radius: 5px; }' +
    '.kwm-pct { font-weight: 700; font-size: 15px; min-width: 42px; text-align: right; }' +
    '.kwm-next { margin: 8px 0 10px; font-size: 14px; color: #cfd8e6; }' +
    '.kwm-chips { flex: 1 1 auto; min-height: 44px; overflow-y: auto; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 6px; padding: 2px 0 10px; touch-action: pan-y; }' +
    '.kwm-chip { padding: 4px 9px; border-radius: 999px; font-size: 15px; line-height: 1.3; background: #2b313b; color: #aeb7c4; border: 1px solid transparent; }' +
    '.kwm-chip.met { border-color: #4a8f5c; color: #d7e9dc; }' +
    '.kwm-chip.friend { background: #3f8a55; color: #fff; }' +
    '.kwm-chip.close { background: ' + GOLD + '; color: #1d1a10; }' +
    // der, die, das on the dark map: lighter shades of the game's colours; a friend (green) or close (gold) chip keeps its own text colour
    '.kwm-chip.new.g-der, .kwm-chip.met.g-der { color: #8fb6ff; } .kwm-chip.new.g-die, .kwm-chip.met.g-die { color: #ff8cc2; } .kwm-chip.new.g-das, .kwm-chip.met.g-das { color: #4fd6c4; }' +
    '.kwm-go { flex: none; padding: 13px 14px; border-radius: 12px; border: 0; background: #3b5bdb; color: #fff; font-weight: 700; font-size: 16px; }' +
    '.kwm-go[disabled] { background: #2b313b; color: #9aa6b8; cursor: default; }' +
    '.kwm-msg { position: absolute; left: 0; right: 0; top: 45%; text-align: center; color: #aab6c8; }' +
    // the arcade: lights running round each islet, a soft neon breath, its card in neon too
    '.kwm-bulbs { animation: kwmBulbs 1.6s linear infinite; }' +
    '.kwm-glow { animation: kwmGlow 2.4s ease-in-out infinite; }' +
    '.kwm-arcade-name { animation: kwmFlicker 4s steps(1) infinite; }' +
    '@keyframes kwmBulbs { to { stroke-dashoffset: -24; } }' +
    '@keyframes kwmGlow { 50% { opacity: .45; } }' +
    '@keyframes kwmFlicker { 0%, 46%, 50%, 100% { opacity: 1; } 47%, 49% { opacity: .55; } }' +
    '.kwm-card.arcade { background: linear-gradient(165deg, #2c1061, #160935); border-color: #ff4fd8; box-shadow: 0 -6px 26px rgba(255,79,216,.35); }' +
    '.kwm-card.arcade h2 { color: #fff; text-shadow: 0 0 12px rgba(255,79,216,.6); }' +
    '.kwm-card.arcade .kwm-sub { color: #b9a8e8; }' +
    '.kwm-about { margin: 0 0 6px; font-size: 16px; line-height: 1.35; color: #e8defc; }' +
    '.kwm-gstars { margin: 4px 0 2px; font-size: 38px; letter-spacing: 4px; color: #ffd34d; text-shadow: 0 0 14px rgba(255,211,77,.75); }' +
    '.kwm-gstars span { color: rgba(255,255,255,.2); text-shadow: none; }' +
    '.kwm-gnote { margin: 0 0 12px; font-size: 14px; color: #b9a8e8; }' +
    '.kwm-go.kwm-play { font-size: 20px; font-weight: 800; padding: 15px 14px; border-radius: 16px; color: #1a0a3a; background: linear-gradient(90deg, #ffd34d, #ff4fd8); box-shadow: 0 4px 0 #8a2a86, 0 0 20px rgba(255,79,216,.55); }' +
    '.kwm-go.kwm-play:active { transform: translateY(3px); box-shadow: 0 1px 0 #8a2a86; }' +
    '.kwm-go.kwm-play[disabled] { background: #3a2a5e; color: #b9a8e8; box-shadow: none; }' +
    '@media (prefers-reduced-motion: reduce) { .kwm-bulbs, .kwm-glow, .kwm-arcade-name { animation: none; } }' +
    // the sticker book's button (a dot: stickers collected in the cards since the last look) and a country's sticker page on its card
    '.kwm-book { position: relative; }' +
    '.kwm-book i { position: absolute; right: -4px; top: -4px; width: 12px; height: 12px; border-radius: 50%; background: #ff4f6d; border: 2px solid #14283d; display: none; }' +
    '.kwm-book.dot i { display: block; }' +
    '.kwm-card .kws-page { flex: 1 1 auto; min-height: 70px; overflow-y: auto; overflow-x: hidden; margin-bottom: 10px; touch-action: pan-y; }' +
    '.kwm text { pointer-events: none; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }';
  doc.head.appendChild(css);

  let api = null, M = null, box = null, svg = null, world = null, selPath = null, card = null, sum = null;
  let bridge = null, mist = null, mistText = null, frames = null, bookBtn = null, bk = null;
  let items = [], conts = [], view = { s: 1, x: 0, y: 0 }, sel = null, vw = 0, vh = 0;

  // ---- the data file of the course, once
  function load(done) {
    const all = root.KW_MAP || {};
    if (all[api.course]) { done(all[api.course]); return; }
    const sc = doc.createElement('script');
    sc.src = 'map-' + api.course + '.js' + VER;
    sc.onload = function () { done((root.KW_MAP || {})[api.course] || null); };
    sc.onerror = function () { done(null); };
    doc.head.appendChild(sc);
  }

  // ---- the drawing: coast glow, land, the countries, their names
  function build() {
    box = h('div', 'kwm');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T('Map of your {l}', { l: T(api.name) }));
    svg = s('svg', { class: 'kwm-svg' });
    world = s('g');
    svg.appendChild(world);
    world.appendChild(s('path', { d: M.coast, fill: 'none', stroke: '#1b3d5f', 'stroke-width': 28, 'stroke-linejoin': 'round', opacity: 0.6 }));
    world.appendChild(s('path', { d: M.coast, fill: 'none', stroke: '#21486e', 'stroke-width': 14, 'stroke-linejoin': 'round' }));
    world.appendChild(s('path', { d: M.coast, fill: EDGE }));
    items = [];
    M.countries.forEach(function (c) { items.push({ kind: 'topic', t: c.t, c: c, name: short(c.t) }); });
    const steps = {};
    api.steps().forEach(function (x) { steps[x.id] = x; });
    M.steps.forEach(function (c) {
      const st = steps[c.id];
      if (!st) return;   // a step this course does not have
      const m = st.name.match(/^(?:Step|Schritt) (\d+)/);
      items.push({ kind: 'step', id: c.id, c: c, name: m ? m[1] : st.warm ? (c.id === 'starterA2' ? 'A2' : 'A1') : '', sub: stepSub(st.name) });
    });
    const tenses = api.tenses ? api.tenses() : [];
    (M.tenses || []).forEach(function (c) {
      const p = +String(c.id).split(':')[1], x = tenses[p];
      if (x) items.push({ kind: 'tense', id: c.id, p: p, c: c, name: x.name, sub: x.native });
    });
    (M.games || []).forEach(function (c) {
      const x = api.game ? api.game(c.id) : null;
      if (x) items.push({ kind: 'game', id: c.id, c: c, name: x.name, icon: x.icon });
    });
    // the bridge from Doing & describing to Grammar: dashed while it is closed, land once it is open
    if (M.bridge && tenses.length) {
      const b = M.bridge, at = { x1: b[0], y1: b[1], x2: b[2], y2: b[3], 'stroke-linecap': 'round' };
      bridge = [s('line', Object.assign({ stroke: EDGE, 'stroke-width': 13 }, at)), s('line', Object.assign({ stroke: GREY, 'stroke-width': 9 }, at)), s('line', Object.assign({ stroke: '#7f93ad', 'stroke-width': 3, 'stroke-dasharray': '7 7' }, at))];
      bridge.forEach(function (l) { world.appendChild(l); });
    }
    const labels = s('g');
    if (M.games && M.games.length) arcadeDefs();
    items.forEach(function (it, i) {
      if (it.kind === 'game') {   // under the islet: its neon glow
        it.glow = s('path', { d: it.c.d, fill: 'none', stroke: neon(it.id), 'stroke-width': 10, 'stroke-linejoin': 'round', filter: 'url(#kwmBlur)', class: 'kwm-glow', 'pointer-events': 'none' });
        world.appendChild(it.glow);
      }
      it.path = s('path', { d: it.c.d, fill: GREY, stroke: EDGE, 'stroke-width': 1.4, 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke', 'data-i': i });
      world.appendChild(it.path);
      if (it.kind === 'game') {   // a neon rim with lights running round it, and the game's icon
        it.path.setAttribute('fill', 'url(#kwmFill-' + it.id + ')');
        it.path.setAttribute('stroke', neon(it.id));
        it.path.setAttribute('stroke-width', 2.2);
        world.appendChild(s('path', { d: it.c.d, fill: 'none', stroke: NEON_GOLD, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-dasharray': '0.1 12', 'vector-effect': 'non-scaling-stroke', class: 'kwm-bulbs', 'pointer-events': 'none' }));
      }
      const r = it.c.r, len = Math.max(4, it.name.length);
      it.fs = it.kind === 'game' ? Math.max(6, Math.min(13, it.c.r * 0.3, it.c.r * 3.2 / len)) : it.kind === 'step' ? Math.min(16, r * 0.85) : it.kind === 'tense' ? Math.max(6, Math.min(18, r * 0.42, r * 3.4 / len)) : Math.max(4, Math.min(15, r * 0.4, r * 3.4 / len));
      it.label = s('text', { x: it.c.x, y: it.c.y, 'text-anchor': 'middle', 'font-size': it.fs.toFixed(1), 'font-weight': 700, fill: '#fff', 'paint-order': 'stroke', stroke: 'rgba(10,14,20,.6)', 'stroke-width': Math.max(1, it.fs * 0.2).toFixed(1), 'stroke-linejoin': 'round' });
      it.label.textContent = it.name;
      it.small = s('text', { x: it.c.x, y: (it.c.y + it.fs * 1.1).toFixed(1), 'text-anchor': 'middle', 'font-size': (it.fs * (it.kind === 'step' ? 0.42 : 0.72)).toFixed(1), fill: '#cfe6d4', opacity: 0.85 });
      labels.appendChild(it.label);
      labels.appendChild(it.small);
      if (it.kind === 'game') {
        it.label.setAttribute('stroke', 'rgba(26,8,58,.85)');
        it.small.setAttribute('font-size', (it.fs * 1.05).toFixed(1));
        it.small.setAttribute('letter-spacing', (it.fs * 0.12).toFixed(1));
        it.iconT = s('text', { x: it.c.x, y: (it.c.y - it.fs * 1.15).toFixed(1), 'text-anchor': 'middle', 'font-size': (it.fs * 2).toFixed(1) });
        it.iconT.textContent = it.icon;
        labels.appendChild(it.iconT);
      }
    });
    // a gold frame round a country whose sticker page is full
    frames = s('g', { 'pointer-events': 'none' });
    items.forEach(function (it) {
      if (it.kind !== 'topic') return;
      it.frame = s('g', { display: 'none' });
      it.frame.appendChild(s('path', { d: it.c.d, fill: 'none', stroke: '#ffd34d', 'stroke-width': 7, opacity: 0.35, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
      it.frame.appendChild(s('path', { d: it.c.d, fill: 'none', stroke: '#ffe27a', 'stroke-width': 2.6, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
      frames.appendChild(it.frame);
    });
    world.appendChild(frames);
    selPath = s('g', { display: 'none' });
    selPath.appendChild(s('path', { fill: 'none', stroke: '#8fa2ff', 'stroke-width': 7, opacity: 0.35, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
    selPath.appendChild(s('path', { fill: 'none', stroke: '#b3c0ff', 'stroke-width': 2.4, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
    world.appendChild(selPath);
    world.appendChild(labels);
    // mist over Grammar while it is closed (taps go through it to the countries, whose card says why)
    mist = s('g', { 'pointer-events': 'none' });
    items.forEach(function (it) { if (it.kind === 'tense') mist.appendChild(s('path', { d: it.c.d, fill: '#b9c7d8', opacity: 0.32 })); });
    const gk = M.conts.find(function (k) { return k.name === 'Grammar'; });
    if (gk) {
      mistText = s('text', { x: gk.x, y: gk.b + 22, 'text-anchor': 'middle', 'font-weight': 700, fill: '#e8eef6', 'paint-order': 'stroke', stroke: 'rgba(20,40,61,.7)', 'stroke-linejoin': 'round' });
      mist.appendChild(mistText);
    }
    world.appendChild(mist);
    conts = M.conts.map(function (k, i) {
      const home = i === 0;   // home's name goes under it: First steps lies along its top
      const arc = k.name === 'Arcade Isles';
      const t = s('text', { x: k.x, y: home ? k.b + 26 : k.y - 12, 'text-anchor': 'middle', 'font-weight': 800, 'letter-spacing': 3, fill: arc ? '#ff8fe6' : '#cfd8ff', 'paint-order': 'stroke', stroke: arc ? '#3a0f5c' : SEA, 'stroke-linejoin': 'round' });
      if (arc) { t.setAttribute('class', 'kwm-arcade-name'); t.setAttribute('filter', 'url(#kwmNeonText)'); }
      t.textContent = T(k.name).toUpperCase();
      world.appendChild(t);
      return t;
    });
    box.appendChild(svg);
    const top = h('div', 'kwm-top');
    const head = h('div', 'kwm-head');
    head.appendChild(h('span', 'kwm-title', T('{l} map', { l: T(api.name) })));
    sum = h('span', 'kwm-sum');
    head.appendChild(sum);
    top.appendChild(head);
    if (api.stickers) {   // the sticker book
      bookBtn = h('button', 'kwm-x kwm-book', '📒');
      bookBtn.type = 'button';
      bookBtn.setAttribute('aria-label', T('Open the sticker book'));
      bookBtn.appendChild(h('i'));
      bookBtn.addEventListener('click', function () { openBook(); });
      top.appendChild(bookBtn);
    }
    const x = h('button', 'kwm-x', '×');
    x.type = 'button';
    x.setAttribute('aria-label', T('Close the map'));
    x.addEventListener('click', close);
    top.appendChild(x);
    box.appendChild(top);
    const zoom = h('div', 'kwm-zoom');
    [['+', 'Zoom in', function () { zoomAt(1.5, vw / 2, vh / 2); }], ['−', 'Zoom out', function () { zoomAt(1 / 1.5, vw / 2, vh / 2); }], ['⌂', 'Back home', function () { homeView(); }]].forEach(function (z) {
      const b = h('button', '', z[0]);
      b.type = 'button';
      b.setAttribute('aria-label', T(z[1]));
      b.addEventListener('click', z[2]);
      zoom.appendChild(b);
    });
    box.appendChild(zoom);
    card = h('div', 'kwm-card');
    card.setAttribute('aria-hidden', 'true');
    box.appendChild(card);
    gestures();
  }
  // the arcade's gradients and glows
  function arcadeDefs() {
    const defs = s('defs');
    const blur = s('filter', { id: 'kwmBlur', x: '-30%', y: '-30%', width: '160%', height: '160%' });
    blur.appendChild(s('feGaussianBlur', { stdDeviation: 5 }));
    defs.appendChild(blur);
    const nt = s('filter', { id: 'kwmNeonText', x: '-20%', y: '-60%', width: '140%', height: '220%' });
    nt.appendChild(s('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 2.2, result: 'b' }));
    const mg = s('feMerge');
    mg.appendChild(s('feMergeNode', { in: 'b' }));
    mg.appendChild(s('feMergeNode', { in: 'SourceGraphic' }));
    nt.appendChild(mg);
    defs.appendChild(nt);
    M.games.forEach(function (c) {
      const g = s('radialGradient', { id: 'kwmFill-' + c.id, cx: '50%', cy: '35%', r: '75%' });
      g.appendChild(s('stop', { offset: '0%', 'stop-color': neon(c.id), 'stop-opacity': 0.55 }));
      g.appendChild(s('stop', { offset: '55%', 'stop-color': '#3b1683' }));
      g.appendChild(s('stop', { offset: '100%', 'stop-color': '#1b0a45' }));
      defs.appendChild(g);
    });
    world.appendChild(defs);
  }
  // colours and numbers from the game, as they are now
  function paint() {
    const st = {}, steps = {};
    api.topics().forEach(function (x) { st[x.t] = x; });
    api.steps().forEach(function (x) { steps[x.id] = x; });
    let n = 0, got = 0, gold = 0, open = true, have = 0, need = 0;
    const known = {};   // the words counted known, over every country (a word counted once)
    const sk = api.stickers ? api.stickers() : null;
    if (bookBtn) bookBtn.classList.toggle('dot', !!(sk && sk.fresh));
    items.forEach(function (it) {
      if (it.kind === 'topic') {
        const x = st[it.t] || { progress: 0, n: it.c.n };
        it.state = x;
        n += x.n; got += x.progress * x.n; if (x.progress >= 0.999) gold++;
        (x.known || []).forEach(function (id) { known[id] = true; });
        it.path.setAttribute('fill', fill(x.progress));
        if (it.frame) it.frame.setAttribute('display', sk && sk.full[it.t] ? 'inline' : 'none');
        it.label.setAttribute('fill', x.progress > 0 ? '#fff' : '#9aa3b2');
        it.small.textContent = x.progress > 0 ? pct(x.progress) : T('{n} words', { n: x.n });
        it.small.setAttribute('fill', x.progress > 0 ? '#cfe6d4' : '#7e8796');
      } else if (it.kind === 'game') {   // its best stars under its name
        const x = api.game(it.id);
        it.state = x;
        it.label.setAttribute('fill', '#fff');
        it.small.textContent = x.ready ? starsText(x.best) : T('soon');
        it.small.setAttribute('fill', x.ready ? NEON_GOLD : '#b9a8e8');
      } else if (it.kind === 'tense') {
        const x = api.tense(it.p);
        it.state = x;
        const p = x.open && x.n ? x.progress : 0;
        it.path.setAttribute('fill', fill(p));
        it.label.setAttribute('fill', p > 0 ? '#fff' : '#9aa3b2');
        it.small.textContent = x.open ? (x.n ? pct(x.progress) + ' · ' + x.done + '/' + x.n : it.sub) : it.sub;
        it.small.setAttribute('fill', p > 0 ? '#cfe6d4' : '#9aa3b2');
        open = x.open; have = x.have; need = x.need;
      } else {
        const x = steps[it.id] || {};
        it.state = x;
        it.path.setAttribute('fill', x.done ? GOLD : x.current ? NOW : GREY);
        it.label.setAttribute('fill', x.done ? '#2a2310' : x.current ? '#fff' : '#9aa3b2');
        it.label.setAttribute('stroke', x.done ? 'rgba(255,240,200,.35)' : 'rgba(10,14,20,.6)');
        it.small.textContent = it.sub;
        it.small.setAttribute('fill', x.done ? '#2a2310' : '#cfd8e6');
      }
    });
    if (mist) mist.setAttribute('display', open ? 'none' : 'inline');
    if (mistText) mistText.textContent = T('opens with {n} verbs · {h} so far', { n: need, h: have });
    if (bridge) { bridge[1].setAttribute('stroke', open ? '#3a4352' : 'none'); bridge[0].setAttribute('stroke', open ? EDGE : 'none'); bridge[2].setAttribute('stroke', open ? '#6d7a8c' : '#7f93ad'); bridge[2].setAttribute('stroke-dasharray', open ? '2 9' : '7 7'); }
    // counts, not a percentage: the words known (by the countries' own rule), the gold countries, the stickers collected
    sum.textContent = T('{w} words · {g} of {n} gold', { w: Object.keys(known).length, g: gold, n: M.countries.length }) + (sk ? ' · 📒 ' + sk.got : '');
  }

  // ---- moving around: the world is drawn at scale s, moved by x, y (screen = map × s + x)
  function limits() { return { lo: Math.min(vw / M.w, vh / M.h) * 0.8, hi: 5 }; }
  function apply() {
    const L = limits();
    view.s = Math.max(L.lo, Math.min(L.hi, view.s));
    // some of the world always stays on the screen
    view.x = Math.max(vw * 0.5 - M.w * view.s, Math.min(vw * 0.5, view.x));
    view.y = Math.max(vh * 0.5 - M.h * view.s, Math.min(vh * 0.5, view.y));
    world.setAttribute('transform', 'translate(' + view.x.toFixed(1) + ' ' + view.y.toFixed(1) + ') scale(' + view.s.toFixed(4) + ')');
    // zoomed out: the continents' names; zoomed in: the countries', once they are big enough to read
    const ks = view.s;
    conts.forEach(function (t) {
      t.setAttribute('font-size', (17 / ks).toFixed(1));
      t.setAttribute('stroke-width', (5 / ks).toFixed(1));
      t.setAttribute('display', ks < 1.3 ? 'inline' : 'none');
    });
    if (mistText) { mistText.setAttribute('font-size', (14 / ks).toFixed(1)); mistText.setAttribute('stroke-width', (4 / ks).toFixed(1)); }
    items.forEach(function (it) {
      const px = it.fs * ks;
      it.label.setAttribute('display', px >= 8.5 ? 'inline' : 'none');
      it.small.setAttribute('display', px >= 11 && it.small.textContent ? 'inline' : 'none');
      if (it.iconT) it.iconT.setAttribute('display', px >= 5 ? 'inline' : 'none');
    });
  }
  function zoomAt(f, cx, cy) {
    const L = limits(), s2 = Math.max(L.lo, Math.min(L.hi, view.s * f)), k = s2 / view.s;
    view.x = cx - (cx - view.x) * k;
    view.y = cy - (cy - view.y) * k;
    view.s = s2;
    apply();
  }
  // home in the middle, with First steps above it, as big as the screen allows
  function homeView() {
    const hx = M.home[0], hy = M.home[1] - 70;
    view.s = Math.max(0.45, Math.min(1.6, Math.min(vw / 500, (vh - 60) / 600)));
    view.x = vw / 2 - hx * view.s;
    view.y = (vh + 30) / 2 - hy * view.s;
    apply();
  }
  // Opening: the player's country in the middle, close enough that the names with their numbers show
  // for it and its neighbours. Always this zoom (FOCUS_S), not fitted to the country.
  const FOCUS_S = 1.9;
  function focusView() {
    const key = api.focus ? api.focus() : '', it = key && items.find(function (x) { return (x.t || x.id) === key; });
    const at = it ? [it.c.x, it.c.y] : [M.home[0], M.home[1]];
    view.s = FOCUS_S;
    view.x = vw / 2 - at[0] * view.s;
    view.y = (vh + 40) / 2 - at[1] * view.s;
    apply();
  }
  function size() { const r = box.getBoundingClientRect(); vw = r.width || root.innerWidth; vh = r.height || root.innerHeight; }
  function gestures() {
    const pts = {};
    let start = null, pinch = null, moved = 0;
    const list = function () { return Object.keys(pts).map(function (k) { return pts[k]; }); };
    svg.addEventListener('pointerdown', function (e) {
      try { svg.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      const p = list();
      if (p.length === 1) { start = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, at: Date.now(), target: e.target }; moved = 0; pinch = null; }
      if (p.length === 2) {
        const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
        pinch = { d: d, s: view.s, mx: (p[0].x + p[1].x) / 2, my: (p[0].y + p[1].y) / 2, vx: view.x, vy: view.y };
        moved = 99;
      }
      svg.classList.add('drag');
    });
    svg.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      const p = list();
      if (pinch && p.length >= 2) {
        const d = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1, mx = (p[0].x + p[1].x) / 2, my = (p[0].y + p[1].y) / 2;
        const L = limits(), s2 = Math.max(L.lo, Math.min(L.hi, pinch.s * d / pinch.d)), k = s2 / pinch.s;
        view.s = s2;
        view.x = mx - (pinch.mx - pinch.vx) * k;
        view.y = my - (pinch.my - pinch.vy) * k;
        apply();
      } else if (start && p.length === 1) {
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        moved = Math.max(moved, Math.hypot(dx, dy));
        if (moved > 6) { view.x = start.vx + dx; view.y = start.vy + dy; apply(); }
      }
    });
    const up = function (e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      const p = list();
      if (!p.length) {
        svg.classList.remove('drag');
        if (start && moved <= 6 && e.type === 'pointerup') tap(start.target);
        start = null; pinch = null;
      } else if (p.length === 1) {   // one finger left after a pinch: it moves the map on from here
        start = { x: p[0].x, y: p[0].y, vx: view.x, vy: view.y, at: Date.now(), target: null };
        pinch = null;
      }
    };
    svg.addEventListener('pointerup', up);
    svg.addEventListener('pointercancel', up);
    svg.addEventListener('wheel', function (e) {
      e.preventDefault();
      zoomAt(Math.pow(1.0018, -e.deltaY * (e.deltaMode === 1 ? 30 : 1)), e.clientX - box.getBoundingClientRect().left, e.clientY - box.getBoundingClientRect().top);
    }, { passive: false });
  }
  function tap(target) {
    const p = target && target.closest ? target.closest('[data-i]') : null;
    if (!p) { select(null); return; }
    select(items[+p.getAttribute('data-i')]);
  }

  // ---- the card of a country, from below
  function select(it) {
    sel = it;
    if (!it) {
      selPath.setAttribute('display', 'none');
      card.classList.remove('up');
      card.setAttribute('aria-hidden', 'true');
      return;
    }
    selPath.childNodes.forEach(function (p) { p.setAttribute('d', it.c.d); });
    selPath.setAttribute('display', 'inline');
    fillCard(it);
    card.classList.add('up');
    card.setAttribute('aria-hidden', 'false');
    // the country stays in sight above the card
    const ch = Math.min(card.offsetHeight || vh * 0.6, vh * 0.64), sy = it.c.y * view.s + view.y, sx = it.c.x * view.s + view.x;
    const room = vh - ch - 20, s2 = Math.min(2.5, Math.max(view.s, 10 / it.fs));   // close enough to read its name
    if (s2 > view.s * 1.01 || sy > room - 20 || sy < 70 || sx < 20 || sx > vw - 20) {
      view.s = s2;
      view.x = vw / 2 - it.c.x * view.s;
      view.y = Math.max(70, (room + 60) / 2) - it.c.y * view.s;
      apply();
    }
  }
  function fillCard(it) {
    card.textContent = '';
    card.classList.toggle('arcade', it.kind === 'game');
    const cx = h('button', 'kwm-cx', '×');
    cx.type = 'button';
    cx.setAttribute('aria-label', T('Close the card'));
    cx.addEventListener('click', function () { select(null); });
    card.appendChild(cx);
    const chips = h('div', 'kwm-chips'), go = h('button', 'kwm-go');
    go.type = 'button';
    const chip = function (w) {
      const c = h('span', 'kwm-chip ' + (w.state || 'new') + (w.g ? ' ' + w.g : ''), w.text);   // a German noun: its article's colour
      c.dir = 'auto';
      c.title = w.en || '';
      chips.appendChild(c);
    };
    if (it.kind === 'game') {
      const x = api.game(it.id);
      card.appendChild(h('h2', '', x.icon + ' ' + x.name));
      card.appendChild(h('p', 'kwm-sub', T('Arcade Isles · a mini-game')));
      card.appendChild(h('p', 'kwm-about', x.about));
      const st = h('div', 'kwm-gstars', '★★★'.slice(0, x.best));
      st.appendChild(h('span', '', '★★★'.slice(x.best)));
      st.setAttribute('aria-label', T('{n} of 3 stars', { n: x.best }));
      card.appendChild(st);
      card.appendChild(h('p', 'kwm-gnote', !x.ready ? T('Coming soon') : x.plays ? T(x.plays === 1 ? 'Your best · played {n} time' : 'Your best · played {n} times', { n: x.plays }) : T('Not played yet')));
      go.className = 'kwm-go kwm-play';
      if (x.ready) {
        go.textContent = T('Play ▶');
        go.addEventListener('click', function () { close(); api.gameGo(it.id); });
      } else { go.textContent = T('Coming soon'); go.disabled = true; }
      card.appendChild(go);
    } else if (it.kind === 'topic') {
      const x = api.topic(it.t);
      if (!x) return;
      const contName = (M.conts[it.c.k] || {}).name || '';
      card.appendChild(h('h2', '', full(it.t)));
      card.appendChild(h('p', 'kwm-sub', T(contName) + ' · ' + T('{n} words', { n: x.n }) + ' · ' + T(x.groups === 1 ? '{n} group' : '{n} groups', { n: x.groups })));
      const prog = h('div', 'kwm-prog'), bar = h('div', 'kwm-bar'), fillBar = h('i');
      fillBar.style.width = (x.progress * 100).toFixed(1) + '%';
      fillBar.style.background = fill(Math.max(0.05, x.progress));
      // the words known (a finished group counts all its words), apart from the stickers below (each word known well on its own)
      bar.appendChild(fillBar); prog.appendChild(bar); prog.appendChild(h('span', 'kwm-pct', T('{p} known', { p: pct(x.progress) })));
      card.appendChild(prog);
      const done = x.lastDone ? T('Group {n} done', { n: x.lastDone }) : x.done ? T('{n} done', { n: x.done }) : '';
      const nx = x.next ? T('next: group {n} (+{p}%)', { n: x.next.n, p: Math.max(1, Math.floor((x.progress + x.next.gain) * 100 + 1e-9) - Math.floor(x.progress * 100 + 1e-9)) }) : T('every group done ✓');
      card.appendChild(h('p', 'kwm-next', done ? done + ' · ' + nx : nx.charAt(0).toUpperCase() + nx.slice(1)));
      const sp = api.stickerPage && root.KW_STICKERS ? api.stickerPage(it.t) : null;
      if (sp) {   // its sticker page: collected in colour, the rest as grey slots
        card.appendChild(root.KW_STICKERS.countLine(sp));
        card.appendChild(root.KW_STICKERS.page(sp));
      } else {
        x.words.forEach(chip);
        card.appendChild(chips);
      }
      if (x.next) {
        go.textContent = T('Practice {t} · group {n}', { t: short(it.t), n: x.next.n });
        go.addEventListener('click', function () { close(); api.practice(it.t); });
      } else { go.textContent = T('All done here ✓'); go.disabled = true; }
      card.appendChild(go);
    } else if (it.kind === 'tense') {
      const x = api.tense(it.p);
      card.appendChild(h('h2', '', x.name + (x.native ? ' · ' + x.native : '')));
      card.appendChild(h('p', 'kwm-sub', T('Grammar') + ' · ' + (x.open ? T('{a} of {b} verbs done', { a: x.done, b: x.n }) : T('closed for now'))));
      if (x.open) {
        const prog = h('div', 'kwm-prog'), bar = h('div', 'kwm-bar'), fillBar = h('i');
        fillBar.style.width = (x.progress * 100).toFixed(1) + '%';
        fillBar.style.background = fill(Math.max(0.05, x.progress));
        bar.appendChild(fillBar); prog.appendChild(bar); prog.appendChild(h('span', 'kwm-pct', pct(x.progress)));
        card.appendChild(prog);
        card.appendChild(h('p', 'kwm-next', T('The {t} of your verbs in play: done in gold', { t: T.on && T.on() ? x.name : x.name.toLowerCase() })));
        x.verbs.forEach(chip);
      } else {
        card.appendChild(h('p', 'kwm-next', T('The bridge to Grammar opens with {n} verbs in play. You have {h}. Meet more verbs (Doing & describing) and the tenses open up.', { n: x.need, h: x.have })));
      }
      card.appendChild(chips);
      if (x.open && x.next) {
        go.textContent = T('Practice {t} · {w}', { t: x.name, w: x.next.text });
        go.addEventListener('click', function () { close(); api.tenseGo(it.p); });
      } else { go.textContent = x.open ? T('All done here ✓') : T('Opens with {n} verbs', { n: x.need }); go.disabled = true; }
      card.appendChild(go);
    } else {
      const st = api.steps().find(function (y) { return y.id === it.id; }) || {};
      card.appendChild(h('h2', '', T(st.name || '')));
      card.appendChild(h('p', 'kwm-sub', T('First steps') + ' · ' + T('{n} words', { n: (st.words || []).length }) + (st.about ? ' · ' + T(st.about) : '')));
      card.appendChild(h('p', 'kwm-next', T(st.done ? 'Done ✓ · you can play it again' : st.playing ? 'Playing now' : st.warm ? 'A warm-up round: ten words at your level' : st.next ? 'Your next step' : 'Not played yet · you can play it now')));
      (st.words || []).forEach(function (id) { const w = api.word(id); if (w) chip(w); });
      card.appendChild(chips);
      if (st.can) {
        go.textContent = st.done ? (st.warm ? T('Play the warm-up again') : T('Play step {n} again', { n: it.name })) : st.warm ? T('Start the warm-up') : T('Start step {n}', { n: it.name });
        go.addEventListener('click', function () { close(); api.startStep(it.id); });
      } else { go.textContent = T('Playing now'); go.disabled = true; }
      card.appendChild(go);
    }
  }

  // ---- open and close
  function keys(e) {
    if (!box || !box.isConnected) return;
    e.stopPropagation();
    if (bk && bk.open()) { if (bk.key(e)) e.preventDefault(); return; }
    if (e.key === 'Escape') { e.preventDefault(); if (sel) select(null); else close(); }
    else if (e.key === '+' || e.key === '=') zoomAt(1.5, vw / 2, vh / 2);
    else if (e.key === '-') zoomAt(1 / 1.5, vw / 2, vh / 2);
  }
  function resize() { if (!box || !box.isConnected) return; const cx = (vw / 2 - view.x) / view.s, cy = (vh / 2 - view.y) / view.s; size(); view.x = vw / 2 - cx * view.s; view.y = vh / 2 - cy * view.s; apply(); }
  // ---- the sticker book: one page per country (the continents in their order), opened at the country of the card if one is up
  function openBook() {
    if (!root.KW_STICKERS || !api.stickerPage || (bk && bk.open())) return;
    const tops = items.filter(function (it) { return it.kind === 'topic'; }).sort(function (a, b) { return a.c.k - b.c.k; });
    const sk = api.stickers(), key = sel && sel.kind === 'topic' ? sel.t : api.focus ? api.focus() : '';
    let start = tops.findIndex(function (it) { return it.t === key; });
    if (start < 0) start = Math.max(0, tops.findIndex(function (it) { const p = api.stickerPage(it.t); return p && p.words.some(function (w) { return w.fresh; }); }));
    if (root.KW_STICKERS.allBook) {   // the whole collection in one book (a country's own page is on its card)
      const secs = [];
      tops.forEach(function (it) {
        const name = T((M.conts[it.c.k] || {}).name || '');
        let sec = secs[secs.length - 1];
        if (!sec || sec.k !== it.c.k) secs.push(sec = { k: it.c.k, title: name, countries: [] });
        sec.countries.push({ title: full(it.t), info: api.stickerPage(it.t) });
      });
      bk = root.KW_STICKERS.allBook(box, {
        sections: secs,
        sum: T('{a} / {b} stickers', { a: sk.got, b: sk.n }),
        onClose: function () { bk = null; if (api.stickersSeen) api.stickersSeen(); if (box && box.isConnected) { paint(); if (sel) fillCard(sel); } }
      });
      return;
    }
    bk = root.KW_STICKERS.book(box, {
      pages: tops.map(function (it) { return { t: it.t, title: full(it.t), sub: T((M.conts[it.c.k] || {}).name || '') }; }),
      get: function (i) { return api.stickerPage(tops[i].t); },
      start: start,
      sum: T('{a} / {b} stickers', { a: sk.got, b: sk.n }),
      onClose: function () { bk = null; if (api.stickersSeen) api.stickersSeen(); if (box && box.isConnected) { paint(); if (sel) fillCard(sel); } }
    });
  }
  function close() {
    if (!box) return;
    if (bk) bk.close();
    select(null);
    box.remove();
    root.removeEventListener('keydown', keys, true);
    root.removeEventListener('resize', resize);
  }
  root.KW_MAP_OPEN = function (then) {
    api = root.KW_MAP_API;
    if (!api) return false;
    if (box && box.isConnected) return true;
    if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
    const wait = h('div', 'kwm');
    wait.appendChild(h('div', 'kwm-msg', T('Drawing the map…')));
    doc.body.appendChild(wait);
    load(function (m) {
      wait.remove();
      if (!m) { root.alert && root.alert(T('The map could not be loaded.')); return; }
      if (M !== m || !box) { M = m; build(); }
      doc.body.appendChild(box);
      root.addEventListener('keydown', keys, true);
      root.addEventListener('resize', resize);
      size();
      paint();
      focusView();
      if (typeof then === 'function') then();
    });
    return true;
  };
  root.KW_MAP_CLOSE = close;
  root.kwMap = function () { return { open: !!(box && box.isConnected), view: view, sel: sel ? (sel.t || sel.id) : '', items: items.map(function (it) { return { t: it.t || it.id, kind: it.kind, fill: it.path.getAttribute('fill') }; }) }; };   // for tests
  root.kwMapBook = function () { openBook(); return bk; };   // for tests
  root.kwMapTap = function (key) { const it = items.find(function (x) { return (x.t || x.id) === key; }); if (it) select(it); return !!it; };   // for tests
})(typeof self !== 'undefined' ? self : this);
