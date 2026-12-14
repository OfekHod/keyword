// Lazy Lagoon: one word at a time, flick it up or down into its picture. Nearly no thinking.
// All motion is drawn by one small animation loop that only changes transform and opacity, so it stays smooth on a phone.
(function () {
  const ROUND_MS = 60000;   // a round lasts one minute: as many swipes as fit in it
  const WARM_MS = 10000;    // the last seconds: the timer turns warm and pulses
  const STARS_3 = 25, STARS_2 = 16, STARS_1 = 8;   // right swipes for 3, 2, 1 stars
  const TWO_AT = 5;         // a combo of 5: two real words on the card (the right one and a look-alike or a word of its topic), until a miss
  const CARDS = 15;         // words asked of the host for a round without the lazy list (the dev page)
  const T = window.KW_T || function (s) { return s; };   // the player's language (ui-de.js)

  const CSS = `
  .lazy-wrap { position: absolute; inset: 0; display: flex; flex-direction: column; overflow: hidden;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #fff; user-select: none; -webkit-user-select: none;
    touch-action: none; -webkit-touch-callout: none;
    background: radial-gradient(120% 70% at 50% 50%, rgba(52,231,255,.13), rgba(0,0,0,0) 70%); }
  .lazy-hud { flex: none; height: 48px; display: flex; align-items: center; gap: 10px; padding: 0 60px 0 14px; }
  .lazy-count { font-weight: 800; font-size: 16px; letter-spacing: .02em; color: #cfc6ff; min-width: 40px; text-align: right; font-variant-numeric: tabular-nums; }
  .lazy-bar { flex: 1; height: 10px; border-radius: 6px; background: rgba(255,255,255,.12); overflow: hidden; }
  .lazy-fill { height: 100%; width: 100%; border-radius: 6px; background: linear-gradient(90deg, #34e7ff, #b6ff3c);
    transform-origin: 0 50%; transform: scaleX(1); will-change: transform; transition: background .6s; }
  .lazy-hud.warm .lazy-fill { background: linear-gradient(90deg, #ff4f6d, #ffb34d); }
  .lazy-hud.warm .lazy-count { color: #ffb34d; animation: lazy-pulse 1s ease-in-out infinite; }
  .lazy-hud.warm .lazy-bar { animation: lazy-glow 1s ease-in-out infinite; }
  .lazy-mid.lazy-two { flex-direction: column; align-items: center; gap: 8px; }
  .lazy-two .lazy-card { padding: 8px 18px; min-width: 52vw; }
  .lazy-two .lazy-word { font-size: 28px; }
  .lazy-card.lazy-fake { cursor: not-allowed; }
  .lazy-toast { position: absolute; left: 50%; top: 58px; z-index: 6; padding: 6px 16px; border-radius: 16px; font-weight: 900; font-size: 18px; color: #1a0a3a;
    background: linear-gradient(90deg, #ffd34d, #b6ff3c); box-shadow: 0 0 18px rgba(255,211,77,.7); pointer-events: none; white-space: nowrap; will-change: transform, opacity; }
  @keyframes lazy-pulse { 50% { transform: scale(1.14); } }
  @keyframes lazy-glow { 50% { box-shadow: 0 0 12px rgba(255,140,77,.7); } }
  .lazy-combo { font-weight: 900; font-size: 15px; padding: 3px 9px; border-radius: 12px; color: #ffd34d;
    border: 2px solid rgba(255,211,77,.55); opacity: 0; transform: scale(.6); transition: opacity .2s, transform .25s cubic-bezier(.3,1.8,.5,1), box-shadow .3s; }
  .lazy-combo.on { opacity: 1; transform: scale(1); }
  .lazy-combo.bump { animation: lazy-bump .3s cubic-bezier(.3,1.8,.5,1); }
  .lazy-stage { position: relative; flex: 1; min-height: 0; }
  .lazy-set { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: space-evenly;
    padding: 4px 0 12px; will-change: transform, opacity; }
  .lazy-pic { position: relative; flex: none; width: min(29vh, 62vw, 250px); height: min(29vh, 62vw, 250px); cursor: pointer;
    will-change: transform, opacity; }
  .lazy-frame { position: absolute; inset: 0; border-radius: 26px; overflow: hidden; background: #fff; border: 4px solid rgba(255,255,255,.85);
    box-shadow: 0 0 0 3px rgba(52,231,255,.25), 0 10px 26px rgba(0,0,0,.45); }
  .lazy-frame img { width: 100%; height: 100%; object-fit: cover; display: block; pointer-events: none; -webkit-user-drag: none; }
  .lazy-halo { position: absolute; inset: -5px; border-radius: 30px; opacity: 0; pointer-events: none; will-change: opacity; }
  .lazy-halo.aim { box-shadow: 0 0 0 4px #34e7ff, 0 0 30px 6px rgba(52,231,255,.7); }
  .lazy-tag { position: absolute; left: 50%; bottom: -14px; z-index: 3; transform: translate(-50%, 6px); opacity: 0; white-space: nowrap; pointer-events: none;
    padding: 5px 12px; border-radius: 14px; font-weight: 800; font-size: 16px; line-height: 1.15; color: #10233a; background: #b6ff3c;
    box-shadow: 0 4px 12px rgba(0,0,0,.4); transition: opacity .22s ease, transform .3s cubic-bezier(.3,1.6,.5,1); max-width: 92vw; overflow: hidden; text-overflow: ellipsis; }
  .lazy-tag.bad { background: #ff9a9a; }
  .lazy-tag.top { bottom: auto; top: 10px; }   /* the lower picture: its label at its top, where it is seen */
  .lazy-tag.on { opacity: 1; transform: translate(-50%, 0); }
  .lazy-tag b { font-weight: 900; } .lazy-tag i { font-style: normal; font-weight: 600; opacity: .8; }
  /* a word check: two English words in place of the pictures, styled like the label after a swipe */
  .lazy-pic.lazy-wt { height: min(13vh, 92px); width: min(66vw, 270px); }
  .lazy-tag.lazy-wtag { position: absolute; inset: 0; top: 0; bottom: 0; transform: none; opacity: 1; display: flex; align-items: center; justify-content: center;
    padding: 6px 12px; border-radius: 22px; font-size: 24px; white-space: normal; text-align: center; max-width: none; border: 4px solid rgba(255,255,255,.85); }
  .lazy-tag.lazy-wtag.on { transform: none; }
  .lazy-wt .lazy-halo { border-radius: 26px; }
  .lazy-halo.gold { box-shadow: 0 0 0 5px #ffd34d, 0 0 38px 8px rgba(255,211,77,.85); }
  .lazy-mid { position: relative; flex: none; width: 100%; display: flex; justify-content: center; z-index: 2; }
  .lazy-card { position: relative; max-width: 88vw; min-width: 58vw; box-sizing: border-box; padding: 16px 22px; border-radius: 24px; text-align: center;
    background: linear-gradient(180deg, #3a1f86, #24125a); border: 3px solid rgba(255,79,216,.75);
    box-shadow: 0 0 22px rgba(255,79,216,.45), 0 12px 28px rgba(0,0,0,.5); cursor: grab; will-change: transform, opacity; }
  .lazy-no { position: absolute; inset: -3px; border-radius: 24px; border: 3px solid #ff7a7a; box-shadow: 0 0 18px rgba(255,110,110,.6);
    opacity: 0; pointer-events: none; }
  .lazy-word { font-weight: 900; font-size: 36px; line-height: 1.1; white-space: nowrap; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,.35); }
  .lazy-word.g-der { color: #7fa8ff; } .lazy-word.g-die { color: #ff7fb8; } .lazy-word.g-das { color: #3cc8b6; }
  .lazy-hint { position: absolute; left: 50%; width: 22px; margin-left: -11px; text-align: center; font-size: 16px; color: rgba(255,255,255,.45); line-height: 1; pointer-events: none; }
  .lazy-hint.up { top: -2px; } .lazy-hint.dn { bottom: -1px; }
  .lazy-spark { position: absolute; left: 0; top: 0; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; pointer-events: none; z-index: 5;
    will-change: transform, opacity; }
  @keyframes lazy-bump { 0% { transform: scale(1); } 40% { transform: scale(1.35); } 100% { transform: scale(1); } }
  @media (prefers-reduced-motion: reduce) {
    .lazy-combo.bump { animation-duration: .01s; }
    .lazy-hud.warm .lazy-count, .lazy-hud.warm .lazy-bar { animation: none; }
    .lazy-spark { display: none; }
  }`;

  function addCss() {
    if (document.getElementById('lazy-css')) return;
    const st = document.createElement('style');
    st.id = 'lazy-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function el(tag, cls, parent) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (parent) parent.appendChild(n);
    return n;
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // Easing curves, the same maths as CSS cubic-bezier().
  function bezier(x1, y1, x2, y2) {
    function b(u, a, c) { return 3 * a * u * (1 - u) * (1 - u) + 3 * c * u * u * (1 - u) + u * u * u; }
    return function (t) {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      let lo = 0, hi = 1, u = t;
      for (let i = 0; i < 22; i++) { u = (lo + hi) / 2; if (b(u, x1, x2) < t) lo = u; else hi = u; }
      return b(u, y1, y2);
    };
  }
  const EASE = {
    line: function (t) { return t; },
    out: bezier(0.22, 1, 0.36, 1),        // fast start, soft landing
    glide: bezier(0.25, 0.8, 0.3, 1),     // the card gliding into its picture
    inOut: bezier(0.55, 0, 0.45, 1),
    spring: bezier(0.34, 1.56, 0.64, 1)   // a little overshoot, then settles
  };
  function mix(a, b, p) { return a + (b - a) * p; }

  // The 15 cards: each a word plus a wrong picture from another word; the right picture goes up or down at random.
  function makeDeck(words) {
    const deck = [];
    let bag = [];
    let last = null;
    while (deck.length < CARDS) {
      if (!bag.length) bag = shuffle(words.slice());
      let w = bag.pop();
      if (last && w.id === last.id && words.length > 1) { bag.unshift(w); w = bag.pop(); }
      const others = words.filter(function (o) { return o.id !== w.id && o.pic !== w.pic; });
      const wrong = others[Math.floor(Math.random() * others.length)];
      deck.push({ w: w, wrong: wrong, up: Math.random() < 0.5 });
      last = w;
    }
    return deck;
  }

  function start(host) {
    addCss();
    const root = host.root;
    // host.lazy (the app's lazy list): its own words one by one (feed.next()), as many as fit in the minute; every swipe counts, right or wrong
    const feed = host.lazy && typeof host.lazy.next === 'function' ? host.lazy : null;
    const words = ((feed ? feed.pool() : host.words(CARDS, { pic: true, level: true })) || []).filter(function (w) { return w && w.pic; });
    const wrap = el('div', 'lazy-wrap', root);
    if (words.length < 2) {
      wrap.innerHTML = '<div style="margin:auto;padding:24px;text-align:center;font-size:18px">' + T('Meet a few more words first, then come back to the lagoon.') + '</div>';
      return;
    }
    words.forEach(function (w) { const im = new Image(); im.src = w.pic; });   // warm the pictures

    // Layout: a slim bar on top, then the stage with one "set" (picture / word / picture) per card.
    const hud = el('div', 'lazy-hud', wrap);
    const fill = el('div', 'lazy-fill', el('div', 'lazy-bar', hud));
    const count = el('div', 'lazy-count', hud);   // seconds left
    const combo = el('div', 'lazy-combo', hud);
    const stage = el('div', 'lazy-stage', wrap);

    const still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = window.lazyClock || function () { return performance.now(); };   // tests may step time by hand
    const nextFrame = window.lazyFrame || function (fn) { return requestAnimationFrame(fn); };
    let deck = feed ? [] : makeDeck(words);
    // a card of the lazy list is made when it is first needed (the word asked next depends on the swipes before it); none left: null
    function cardAt(i) {
      if (!feed) { while (i >= deck.length) deck = deck.concat(makeDeck(words)); return deck[i]; }   // no list: the deck goes on and on
      if (i in deck) return deck[i] || null;
      const w = feed.next({ known: streak + 1 >= TWO_AT });   // two-word cards ahead: a word the player already knows
      if (!w || !w.pic) { deck[i] = null; return null; }
      if (w.check) { deck[i] = { w: w, check: w.check, up: Math.random() < 0.5 }; return deck[i]; }   // a word check: two English words
      // the wrong picture never shows the word (none of its meanings in it: a scene shows many things); another topic if there is one
      let others = words.filter(function (o) { return o.id !== w.id && o.pic !== w.pic && !(o.shows || []).some(function (t) { return (w.means || []).indexOf(t) >= 0; }); });
      const away = others.filter(function (o) { return !w.topic || o.topic !== w.topic; });
      if (away.length) others = away;
      deck[i] = others.length ? { w: w, wrong: others[Math.floor(Math.random() * others.length)], up: Math.random() < 0.5 } : null;
      return deck[i];
    }
    let at = -1, right = 0, streak = 0, best = 0, score = 0, played = 0;
    // the minute: it starts once the first card has settled, and stands still while the page is hidden
    let left = ROUND_MS, ticking = false, timeUp = false, lastT = 0, shownSec = -1;
    let cur = null, busy = true, alive = true, keyBox = window;
    let talk = Promise.resolve();   // the word being said (the end screen waits for it)
    const tlog = window.lazyTest ? [] : null;   // tests: when each card was shown, said and ready
    function note(ev, i) { if (tlog) tlog.push({ ev: ev, i: i, t: Math.round(performance.now()) }); }
    const decoded = {};             // card index -> promise that its two pictures are ready

    function gone() {
      if (alive && !document.body.contains(root)) { alive = false; keyBox.removeEventListener('keydown', onKey); }
      return !alive;
    }
    // A card's word is said the moment the card comes in: not after an earlier word (a newer word goes first), never again on its swipe
    function say(id, idx) {
      if (gone() || idx !== at) return;
      note('say', idx);
      talk = Promise.resolve(host.say(id)).catch(function () {});
    }

    // ---- The animation loop: tweens run on requestAnimationFrame and write only transform / opacity. ----
    const tweens = [];
    let raf = 0;
    function kick() { if (!raf && alive) raf = nextFrame(frame); }
    function tween(ms, fn, done, ease) {
      const t = { t0: clock(), ms: Math.max(1, ms), fn: fn, done: done, ease: ease || EASE.line };
      if (fn) fn(t.ease(0), 0);   // the first frame is drawn right away: no stale frame
      tweens.push(t);
      kick();
      return t;
    }
    function wait(ms, done) { return tween(ms, null, done); }
    function stop(t) { const i = tweens.indexOf(t); if (i >= 0) tweens.splice(i, 1); }
    function frame() {
      raf = 0;
      if (gone()) return;
      const now = clock();
      if (ticking) tick(now);
      if (drag && drag.dirty) dragPaint();
      const list = tweens.slice();
      for (let i = 0; i < list.length; i++) {
        const t = list[i];
        if (tweens.indexOf(t) < 0) continue;
        const p = Math.min(1, Math.max(0, (now - t.t0) / t.ms));
        if (t.fn) t.fn(t.ease(p), p);
        if (p >= 1) { stop(t); if (t.done) t.done(); }
      }
      if (tweens.length || ticking) kick();
    }
    // The timer: a bar that drains (only its transform changes) and the seconds left; warm in the last ten seconds.
    function showTime() {
      fill.style.transform = 'scaleX(' + (left / ROUND_MS).toFixed(4) + ')';
      const sec = Math.ceil(left / 1000);
      if (sec !== shownSec) { shownSec = sec; count.textContent = sec + 's'; hud.classList.toggle('warm', left <= WARM_MS && left > 0); }
    }
    function tick(now) {
      const dt = now - lastT;
      lastT = now;
      if (!document.hidden) left = Math.max(0, left - Math.min(dt, 250));   // a long gap (the page was away): not counted
      showTime();
      if (left <= 0) { ticking = false; timeUp = true; hud.classList.remove('warm'); endNow(); }
    }
    function onVisible() { lastT = clock(); if (ticking) kick(); }
    document.addEventListener('visibilitychange', onVisible);
    // Time is up: a swipe on its way finishes first (flow ends the round then); a card waiting for its swipe ends it now.
    function endNow() {
      if (!timeUp || busy || drag || !cur || gone()) return;
      busy = true;
      const old = cur;
      tween(still ? 180 : 340, function (p) { old.el.m.o = 1 - p; paint(old.el); }, function () { old.el.remove(); finish(); }, EASE.inOut);
    }
    // Every moving thing keeps its own x, y, scale, rotation and opacity.
    function mover(node) { node.m = { x: 0, y: 0, s: 1, r: 0, o: 1 }; return node; }
    function paint(node) {
      const m = node.m;
      node.style.transform = 'translate3d(' + m.x.toFixed(2) + 'px,' + m.y.toFixed(2) + 'px,0) rotate(' + m.r.toFixed(2) + 'deg) scale(' + m.s.toFixed(4) + ')';
      node.style.opacity = Math.max(0, Math.min(1, m.o)).toFixed(3);
    }
    function fade(node, o) { node.style.opacity = Math.max(0, Math.min(1, o)).toFixed(3); }

    function showCombo() {
      combo.textContent = '×' + streak;
      combo.classList.toggle('on', streak >= 2);
      const g = Math.min(streak, 12);
      combo.style.boxShadow = streak >= 2 ? '0 0 ' + (6 + g * 3) + 'px rgba(255,211,77,' + (0.3 + g * 0.05) + ')' : 'none';
      combo.classList.remove('bump'); void combo.offsetWidth;
      if (streak >= 2) combo.classList.add('bump');
      // The whole lagoon warms up with a long combo.
      wrap.style.boxShadow = streak >= 3 ? 'inset 0 0 ' + (10 + g * 5) + 'px rgba(182,255,60,' + Math.min(0.08 + g * 0.03, 0.4) + ')' : 'none';
    }

    // The next card's pictures are loaded and decoded before it slides in, so nothing pops in late.
    function preload(i) {
      if (decoded[i]) return decoded[i];
      const c = cardAt(i);
      if (!c) return Promise.resolve();
      decoded[i] = Promise.all((c.check ? [] : [c.w.pic, c.wrong.pic]).map(function (src) {
        const im = new Image();
        im.src = src;
        return im.decode ? im.decode().catch(function () {}) : new Promise(function (r) { im.onload = im.onerror = r; });
      }));
      return decoded[i];
    }
    function ready(i, ms) {   // waits for the pictures, but never longer than ms
      return Promise.race([preload(i), new Promise(function (r) { setTimeout(r, ms); })]);
    }

    function makePic(parent, w) {
      const p = mover(el('div', 'lazy-pic', parent));
      const img = el('img', '', el('div', 'lazy-frame', p));
      img.alt = ''; img.draggable = false; img.src = w.pic;
      // After the answer: what this picture is, in the player's own language
      p.tag = el('div', 'lazy-tag', p);
      el('b', '', p.tag).textContent = w.en || w.text;   // only its meaning: the word itself was just on the card
      p.aim = el('div', 'lazy-halo aim', p);
      p.gold = el('div', 'lazy-halo gold', p);
      return p;
    }
    // A word check's target: an English word (ok: the right one) where a picture would be
    function makeWord(parent, text) {
      const p = mover(el('div', 'lazy-pic lazy-wt', parent));
      p.tag = el('div', 'lazy-tag lazy-wtag', p);
      el('b', '', p.tag).textContent = text;
      p.aim = el('div', 'lazy-halo aim', p);
      p.gold = el('div', 'lazy-halo gold', p);
      return p;
    }
    // One word chip on the middle card (its long words shrink until they fit)
    function chip(mid, text, w, cls) {
      const card = mover(el('div', 'lazy-card' + (cls ? ' ' + cls : ''), mid));
      el('div', 'lazy-no', card);
      const word = el('div', 'lazy-word' + (w.cls ? ' ' + w.cls : ''), card);
      word.textContent = text;
      let fs = parseInt(getComputedStyle(word).fontSize, 10) || 36;
      while (fs > 16 && word.scrollWidth > card.clientWidth - 30) { fs -= 2; word.style.fontSize = fs + 'px'; }
      return card;
    }
    // One set: picture above, the word card, picture below. From a combo of 5 (a word with another real word to pair):
    // two chips in the middle, the word and another real word (a look-alike or one of its topic); only the right one goes to its picture.
    let spellWas = false;
    function makeSet(i) {
      const c = cardAt(i);
      const spell = !c.check && streak >= TWO_AT && !!c.w.decoy;   // a word check is never a two-word card
      const set = mover(el('div', 'lazy-set', stage));
      set.m.o = 0; paint(set);
      const target = function (ok) { return c.check ? makeWord(set, ok ? c.check.right : c.check.wrong) : makePic(set, ok ? c.w : c.wrong); };
      const pu = target(c.up);
      const mid = el('div', 'lazy-mid' + (spell ? ' lazy-two' : ''), set);
      const pd = target(!c.up);
      if (!c.check) pd.tag.classList.add('top');
      let card, fake = null;
      if (spell) {
        const first = Math.random() < 0.5;   // the right word above or below the other one
        if (!first) fake = chip(mid, c.w.decoy.text, c.w.decoy, 'lazy-fake');
        card = chip(mid, c.w.text, c.w, '');
        if (first) fake = chip(mid, c.w.decoy.text, c.w.decoy, 'lazy-fake');
      } else {
        card = chip(mid, c.w.text, c.w, '');
        el('div', 'lazy-hint up', card).textContent = '⌃';
        el('div', 'lazy-hint dn', card).textContent = '⌄';
      }
      if (spell && !spellWas) toast('👀 ' + T('Look closely!'));
      if (c.check) toast('✅ ' + T('Word check'));
      spellWas = spell;
      return { el: set, pu: pu, pd: pd, card: card, fake: fake, no: card.firstChild, c: c, i: i, spell: spell };
    }
    // The other word touched: it shakes red and stays, and the combo is lost (the next card has one word again);
    // the card waits for the right word, whose right swipe still counts (without a combo bonus)
    function fakeNo() {
      const f = cur.fake, no = f.firstChild;
      if (f.shaking) return;
      f.shaking = true;
      host.sfx('wrong');
      if (streak) { streak = 0; showCombo(); }
      tween(still ? 200 : 480, function (p, lin) { f.m.x = still ? 0 : 10 * Math.sin(lin * Math.PI * 4) * (1 - lin); paint(f); fade(no, Math.sin(Math.PI * lin)); }, function () { f.shaking = false; }, EASE.line);
    }
    // A short word on top (the two-word cards begin): it pops in, stays a moment and fades
    function toast(text) {
      const n = mover(el('div', 'lazy-toast', wrap));
      n.textContent = text;
      n.m.x = -n.offsetWidth / 2;
      n.m.s = 0.6; n.m.o = 0; paint(n);
      tween(still ? 1 : 320, function (p) { n.m.s = mix(0.6, 1, p); n.m.o = p; paint(n); }, function () {
        wait(1100, function () { tween(380, function (p) { n.m.o = 1 - p; n.m.y = -10 * p; paint(n); }, function () { n.remove(); }, EASE.inOut); });
      }, still ? EASE.out : EASE.spring);
    }

    // The new set has landed: the player may swipe (its word started when it came in).
    function settle() {
      if (gone()) return;
      busy = false;
      note('ready', at);
      if (!ticking && !timeUp) { ticking = true; lastT = clock(); kick(); }   // the minute starts with the first card in place
      if (timeUp) { endNow(); return; }
      preload(at + 1);
    }

    // The whole set flows on: the old one drifts out in the swipe direction while the next one drifts in from the other side.
    // dir: -1 = up, 1 = down.
    function flow(dir) {
      const old = cur;
      at++;
      const D = still ? 0 : stage.clientHeight * 0.3;
      const OUT = still ? 180 : 340, IN = still ? 200 : 380, GAP = still ? 0 : 70;
      function smooth(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
      if (timeUp || !cardAt(at)) {   // the minute is over (the swipe was let finish), or no word is left
        tween(OUT, function (p) { old.el.m.y = dir * D * p; old.el.m.o = 1 - p; paint(old.el); }, function () { old.el.remove(); finish(); }, EASE.inOut);
        return;
      }
      note('show', at);
      if (cardAt(at).check || !(streak >= TWO_AT && cardAt(at).w.decoy)) say(cardAt(at).w.id, at);   // its word now, while the card flows in (a two-word card stays silent: saying it would give the answer)
      ready(at, 400).then(function () {
        if (gone()) return;
        const nxt = makeSet(at);
        nxt.el.m.y = -dir * D; paint(nxt.el);
        tween(OUT, function (p, lin) {
          old.el.m.y = dir * D * p;
          old.el.m.o = 1 - smooth(lin / 0.8);   // hands over to the new set: one fades as the other appears, never an empty frame
          old.el.m.s = mix(1, 0.95, p);
          paint(old.el);
        }, function () { old.el.remove(); }, EASE.inOut);
        wait(GAP, function () {
          cur = nxt;
          tween(IN, function (p, lin) {
            nxt.el.m.y = -dir * D * (1 - p);
            nxt.el.m.o = still ? lin : smooth(lin / 0.7);
            paint(nxt.el);
            nxt.card.m.s = mix(0.9, 1, p); paint(nxt.card);
          }, settle, EASE.out);
        });
      });
    }

    function sparks(x, y, colors) {
      if (still) return;
      const box = wrap.getBoundingClientRect();
      for (let i = 0; i < 14; i++) {
        const s = el('div', 'lazy-spark', wrap);
        const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
        const x0 = x - box.left, y0 = y - box.top;
        s.style.background = colors[i % colors.length];
        tween(620, function (p) {
          s.style.transform = 'translate3d(' + (x0 + Math.cos(a) * d * p).toFixed(1) + 'px,' + (y0 + Math.sin(a) * d * p).toFixed(1) + 'px,0) scale(' + mix(1, 0.2, p).toFixed(3) + ')';
          s.style.opacity = (1 - p).toFixed(3);
        }, function () { s.remove(); }, EASE.out);
      }
    }

    // Pictures go back to rest (after a short swipe).
    function picsRest(ms) {
      [cur.pu, cur.pd].forEach(function (p) {
        const s0 = p.m.s, o0 = p.m.o, a0 = +p.aim.style.opacity || 0;
        tween(ms, function (q) { p.m.s = mix(s0, 1, q); p.m.o = mix(o0, 1, q); paint(p); fade(p.aim, mix(a0, 0, q)); }, null, EASE.out);
      });
    }

    // The player chose up (true) or down (false).
    function choose(up) {
      if (busy || gone()) return;
      busy = true;
      if (cur.snap) { stop(cur.snap); cur.snap = null; }
      const c = cur.c, card = cur.card;
      const pic = up ? cur.pu : cur.pd, other = up ? cur.pd : cur.pu;
      played++;
      const m0 = { x: card.m.x, y: card.m.y, s: card.m.s, r: card.m.r };
      const ps0 = pic.m.s, os0 = other.m.s, oo0 = other.m.o, a0 = +pic.aim.style.opacity || 0;
      if (cur.fake) { const f = cur.fake; tween(260, function (p) { f.m.o = 1 - 0.7 * p; paint(f); }, null, EASE.out); }   // the other word steps back
      if (up === c.up) {
        right++; streak++; best = Math.max(best, streak);
        score += 10 + 2 * Math.min(streak - 1, 10);
        host.sfx('right');
        if (cur.fake) setTimeout(function () { if (!gone()) talk = Promise.resolve(host.say(c.w.id)).catch(function () {}); }, 280);   // a two-word card: its word only now, after the right pick
        host.credit(c.w.id, true);
        showCombo();
        pic.tag.classList.add('on');
        // The card glides into its picture, shrinking and fading into it.
        const pr = pic.getBoundingClientRect(), cr = card.getBoundingClientRect();
        const ty = (pr.top + pr.height / 2) - (cr.top + cr.height / 2 - card.m.y);
        const GLIDE = still ? 160 : 310;
        tween(GLIDE, function (p, lin) {
          card.m.x = mix(m0.x, 0, p); card.m.y = mix(m0.y, ty, p);
          card.m.s = mix(m0.s, 0.22, p); card.m.r = mix(m0.r, 0, p);
          card.m.o = still ? 1 - lin : 1 - Math.pow(lin, 2.2);
          paint(card);
          pic.m.s = mix(ps0, 1.05, p); paint(pic); fade(pic.aim, mix(a0, 1, p));
          other.m.s = mix(os0, 0.96, p); other.m.o = mix(oo0, 0.55, p); paint(other);
        }, function () {
          // A soft pulse of the picture as the word lands in it, and the set flows on.
          if (!still) sparks(pr.left + pr.width / 2, pr.top + pr.height / 2, ['#b6ff3c', '#34e7ff', '#ffd34d', '#ff4fd8']);
          tween(still ? 1 : 300, function (p, lin) { pic.m.s = 1.05 + 0.07 * Math.sin(Math.PI * lin) - 0.03 * p; paint(pic); }, null, EASE.line);
          wait(still ? 650 : 700, function () { flow(up ? -1 : 1); });   // a moment to read the word and its meaning
        }, EASE.glide);
      } else {
        streak = 0;
        showCombo();
        host.sfx('wrong');
        if (feed) host.credit(c.w.id, false);   // the lazy list: a miss takes a little off too
        const good = c.up ? cur.pu : cur.pd;
        good.tag.classList.add('on');
        pic.tag.classList.add('on', 'bad');
        // The card springs back home with one soft, fading sideways sway; the right picture glows.
        tween(still ? 160 : 420, function (p) {
          card.m.y = mix(m0.y, 0, p); card.m.s = mix(m0.s, 1, p); card.m.r = mix(m0.r, 0, p); paint(card);
        }, null, still ? EASE.out : EASE.spring);
        if (!still) tween(520, function (p, lin) { card.m.x = 13 * Math.sin(lin * Math.PI * 4) * Math.pow(1 - lin, 1.6); paint(card); }, null, EASE.line);
        const po0 = pic.m.o, gs0 = good.m.s, go0 = good.m.o, ga0 = +good.aim.style.opacity || 0, no = cur.no;
        tween(still ? 160 : 260, function (p) {
          fade(no, p);
          fade(pic.aim, mix(a0, 0, p));
          pic.m.s = mix(ps0, 0.95, p); pic.m.o = mix(po0, 0.8, p); paint(pic);
          good.m.s = mix(gs0, 1.06, p); good.m.o = mix(go0, 1, p); paint(good);
          fade(good.aim, mix(ga0, 0, p)); fade(good.gold, p);
        }, null, EASE.out);
        wait(still ? 1500 : 1600, function () { flow(c.up ? -1 : 1); });   // time to read both pictures' words
      }
    }

    function finish() {
      busy = true;
      cur = null;
      ticking = false;
      document.removeEventListener('visibilitychange', onVisible);
      const stars = right >= STARS_3 ? 3 : right >= STARS_2 ? 2 : right >= STARS_1 ? 1 : 0;
      wait(250, function () { talk.then(function () { if (!gone()) host.end({ score: score, stars: stars, right: right, swipes: played }); }); });
    }

    // ---- Drag: the card follows the finger 1:1 (soft resistance near the pictures); the aimed picture grows and lights up. ----
    let drag = null;
    const FREE = 190, REACH = 90;   // px of free travel, then a soft stretch of up to REACH more
    function stretch(d) {
      const a = Math.abs(d);
      if (a <= FREE) return d;
      return Math.sign(d) * (FREE + REACH * (1 - Math.exp(-(a - FREE) / REACH)));
    }
    function dragPaint() {
      drag.dirty = false;
      const y = stretch(drag.dy);
      const k = Math.max(-1, Math.min(1, y / 120));
      const card = cur.card;
      card.m.x = 0; card.m.y = y; card.m.r = k * 3; card.m.s = 1 - Math.abs(k) * 0.06; card.m.o = 1;
      paint(card);
      const ku = Math.max(0, -k), kd = Math.max(0, k);
      cur.pu.m.s = 1 + ku * 0.08 - kd * 0.03; cur.pu.m.o = 1 - kd * 0.35; paint(cur.pu); fade(cur.pu.aim, ku);
      cur.pd.m.s = 1 + kd * 0.08 - ku * 0.03; cur.pd.m.o = 1 - ku * 0.35; paint(cur.pd); fade(cur.pd.aim, kd);
    }
    function onDown(e) {
      if (busy || !cur || drag || (e.button !== undefined && e.button > 0)) return;
      if (cur.fake && cur.fake.contains(e.target)) { fakeNo(); return; }   // the other word does not move
      if (cur.snap) { stop(cur.snap); cur.snap = null; }
      const now = clock();
      // Grabbing a card that is still springing back starts from where it is.
      drag = { y0: e.clientY - cur.card.m.y, x0: e.clientX, py: e.clientY, dy: cur.card.m.y, vy: 0, ly: e.clientY, lt: now, moved: 0, target: e.target, dirty: false };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
    function onMove(e) {
      if (!drag || busy) return;
      const now = clock();
      drag.dy = e.clientY - drag.y0;
      drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.py) + Math.abs(e.clientX - drag.x0));
      if (now > drag.lt) { drag.vy = drag.vy * 0.4 + 0.6 * (e.clientY - drag.ly) / (now - drag.lt); drag.ly = e.clientY; drag.lt = now; }
      drag.dirty = true;
      dragPaint();   // drawn now, under the finger: no frame of delay
    }
    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      const d = drag; drag = null;
      if (!d || busy || !cur) return;
      if (d.moved < 10) {   // a tap: on a picture chooses it
        if (cur.pu.contains(d.target)) return choose(true);
        if (cur.pd.contains(d.target)) return choose(false);
      }
      if (Math.abs(d.dy) > 70 || (Math.abs(d.vy) > 0.5 && Math.abs(d.dy) > 20)) return choose(d.dy < 0);
      // Too short: the card springs home.
      const card = cur.card, m0 = { y: card.m.y, s: card.m.s, r: card.m.r };
      const ms = still ? 160 : 420;
      cur.snap = tween(ms, function (p) {
        card.m.y = mix(m0.y, 0, p); card.m.s = mix(m0.s, 1, p); card.m.r = mix(m0.r, 0, p); paint(card);
      }, null, still ? EASE.out : EASE.spring);
      picsRest(still ? 160 : 300);
      if (timeUp) endNow();   // the minute ran out during this short drag
    }
    function onKey(e) {
      if (gone()) return;
      if (e.key === 'ArrowUp') { e.preventDefault(); choose(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); choose(false); }
    }
    stage.addEventListener('pointerdown', onDown);
    // in the app the game's box keeps keys to itself (they never reach window): listen there too, once
    keyBox = root.parentNode && root.parentNode !== document.body ? root.parentNode : window;
    keyBox.addEventListener('keydown', onKey);
    if (window.lazyTest) window.lazyGame = { choose: function (up) { choose(up); }, times: function () { return tlog; }, fake: function () { if (cur && cur.fake && !busy) fakeNo(); return !!(cur && cur.fake); }, state: function () { return { id: cur ? cur.c.w.id : '', check: cur && cur.c.check ? cur.c.check : null, spell: !!(cur && cur.spell), two: cur && cur.spell ? cur.c.w.decoy : null, fake: cur && cur.fake, streak: streak, at: at, busy: busy, up: cur ? cur.c.up : null, card: cur && cur.card, left: left, ticking: ticking, timeUp: timeUp, right: right, played: played }; } };

    // The first card rises softly into place.
    showCombo();
    at = 0;
    showTime();
    if (cardAt(0)) { note('show', 0); say(cardAt(0).w.id, 0); }   // the first word at once
    ready(0, 500).then(function () {
      if (gone()) return;
      if (!cardAt(0)) { finish(); return; }
      cur = makeSet(0);
      cur.el.m.y = still ? 0 : 24; paint(cur.el);
      tween(still ? 200 : 420, function (p, lin) {
        cur.el.m.y = (still ? 0 : 24) * (1 - p); cur.el.m.o = Math.min(1, lin * 1.5); paint(cur.el);
        cur.card.m.s = mix(0.9, 1, p); paint(cur.card);
      }, settle, EASE.out);
    });
  }

  (window.KW_GAMES = window.KW_GAMES || {}).lazy = { name: T('Lazy Lagoon'), icon: '🏝️', start: start };
})();
