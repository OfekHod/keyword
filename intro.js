// KeyWord, first minute: four short tips shown over the first cards of a new player.
//
// A trial, kept apart from the game on purpose. It reads the page and never changes the game:
// no card, answer or saved progress is touched. To change the tips, edit STEPS below.
// To remove the whole thing, delete this file and its <script> line in index.html.
//
// It shows once per course, to a player who has no saved progress in it ('keyword.intro.<course>'
// remembers that it was seen). Open the page with ?intro=1 to see it again.
(function (root) {
  'use strict';
  const CO = root.KW_COURSE || { id: 'de', name: 'German', store: 'keyword.v1' };
  if (CO.pending) return;   // no language picked yet: the page opens again once one is
  const SEEN = 'keyword.intro.' + CO.id, force = /[?&]intro=1/.test(location.search);
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  let again = false;   // a major version of the start (KW_RESET, starter.js): a saved game goes through the intro again, its words kept
  try { const sv = JSON.parse(read(CO.store) || 'null'); again = !!sv && ((+sv.resetV || 0) < (root.KW_RESET || 1) || !!sv.needStart); } catch (e) { again = false; }
  const fresh = force || again || !(read(SEEN) || read(CO.store));   // not seen before, and no progress yet
  const touchEarly = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches) || /[?&]phone=1/.test(location.search);
  if (fresh && touchEarly) root.KW_QUIET = true;   // the game says no word while the tips cover its first card

  const T = root.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  const touch = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches) || /[?&]phone=1/.test(location.search);
  const go = T(touch ? 'Continue' : 'Enter');
  // after: how many presses of Enter / Continue the tip stays for.
  const STEPS = [
    { after: 1, title: T('Meet your first {l} word', { l: CO.name }),
      text: (touch ? T('You will meet words one by one. ') : '') + T('Already know each other? Type what it means in English. Never met? Press {k} for an introduction.', { k: go }) },
    { after: 3, title: T('Every word starts as a stranger'),
      text: T('The more you meet, the closer you get: Stranger, Familiar face, Friend, Close friend.') },
    { after: 4, title: T('This game learns you'),
      text: T('It remembers what you forget. The words you struggle with come back often; the ones you\'ve got, rarely. Every minute goes where you need it.') },
    { after: 4, title: T('Ready to make friends?'),
      text: T('Your first mission: make 20 new friends. No awkward small talk, just type. They are friendlier than they look!') }
  ];

  const css = document.createElement('style');
  css.textContent =
    '.kw-intro { position: fixed; z-index: 30; left: 50%; transform: translate(-50%, -50%); width: min(420px, calc(100vw - 56px)); box-sizing: border-box;' +
    ' background: var(--accent, #3b5bdb); color: #fff; border-radius: 14px; padding: 14px 16px 12px; box-shadow: 0 10px 30px rgba(20, 24, 60, .28);' +
    ' pointer-events: none; opacity: 0; transition: opacity .25s ease; font-size: 15px; line-height: 1.4; }' +
    '.kw-intro.on { opacity: 1; }' +
    '.kw-intro b { display: block; font-size: 16px; margin-bottom: 4px; }' +
    '.kw-intro .kw-intro-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; font-size: 12.5px; opacity: .9; }' +
    '.kw-intro-full { position: fixed; inset: 0; z-index: 45; background: var(--bg, #f6f5f1); color: var(--ink, #222); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 28px 26px calc(28px + env(safe-area-inset-bottom)); box-sizing: border-box; text-align: center; }' +
    /* the tip fills the space above; the dots and the button stay put at the bottom, whatever the tip's length */
    '.kw-intro-full .kw-stage { position: relative; flex: 1 1 0; min-height: 0; display: flex; width: 100%; max-width: 440px; overflow: visible; }' +
    '.kw-intro-full .kw-page { display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; }' +
    '.kw-intro-full .kw-page.out { position: absolute; inset: 0; pointer-events: none; }' +
    '.kw-intro-full .kw-page.in-l { animation: kwInL .34s cubic-bezier(.2, .8, .2, 1) both; }' +
    '.kw-intro-full .kw-page.in-r { animation: kwInR .34s cubic-bezier(.2, .8, .2, 1) both; }' +
    '.kw-intro-full .kw-page.out-l { animation: kwOutL .3s ease-in both; }' +
    '.kw-intro-full .kw-page.out-r { animation: kwOutR .3s ease-in both; }' +
    '@keyframes kwInL { from { transform: translateX(70vw); opacity: 0; } to { transform: none; opacity: 1; } }' +
    '@keyframes kwInR { from { transform: translateX(-70vw); opacity: 0; } to { transform: none; opacity: 1; } }' +
    '@keyframes kwOutL { to { transform: translateX(-70vw); opacity: 0; } }' +
    '@keyframes kwOutR { to { transform: translateX(70vw); opacity: 0; } }' +
    '.kw-intro-full { overflow: hidden; }' +
    '.kw-intro-full .kw-icon { font-size: 64px; line-height: 1; margin-bottom: 18px; }' +
    '.kw-intro-full h2 { margin: 0 0 12px; font-size: 27px; line-height: 1.2; }' +
    '.kw-intro-full p { margin: 0; font-size: 19px; line-height: 1.5; color: var(--muted, #666); max-width: 420px; }' +
    '.kw-intro-full .kw-dots { display: flex; flex: none; gap: 8px; margin: 22px 0 22px; }' +
    '.kw-intro-full .kw-next { flex: none; margin-bottom: 18px; }' +
    '.kw-intro-full .kw-dots i { width: 9px; height: 9px; border-radius: 50%; background: var(--line, #ddd); }' +
    '.kw-intro-full .kw-dots i.on { background: var(--accent, #3b5bdb); }' +
    '.kw-intro-full .kw-next { font: inherit; font-size: 20px; font-weight: 700; color: #fff; background: var(--accent, #3b5bdb); border: 0; border-radius: 14px; padding: 16px 0; width: min(320px, 100%); cursor: pointer; }' +
    '.kw-intro-full .kw-skip { position: absolute; top: calc(14px + env(safe-area-inset-top)); right: 16px; font: inherit; font-size: 15px; color: var(--muted, #777); background: none; border: 0; padding: 8px; cursor: pointer; }' +
    '.kw-intro button { pointer-events: auto; font: inherit; font-size: 12.5px; color: #fff; background: rgba(255, 255, 255, .18); border: 0; border-radius: 999px; padding: 5px 12px; cursor: pointer; }';
  document.head.appendChild(css);

  let step = -1, presses = 0, box = null, done = false;
  function place() {
    const card = document.getElementById('card');
    if (!box || !card) return;
    const r = card.getBoundingClientRect();
    box.style.top = Math.round(r.top + r.height * 0.56) + 'px';   // the empty middle of the card
  }
  function finish() {
    if (done) return;
    done = true;
    write(SEEN, '1');
    if (box) { box.classList.remove('on'); const b = box; setTimeout(function () { b.remove(); }, 300); }
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('pointerdown', onTap, true);
    root.removeEventListener('resize', place);
  }
  function show(n) {
    step = n;
    presses = 0;
    if (n >= STEPS.length) { finish(); return; }
    if (!box) {
      box = document.createElement('div');
      box.className = 'kw-intro';
      box.setAttribute('role', 'status');
      document.body.appendChild(box);
    }
    box.classList.remove('on');
    setTimeout(function () {
      if (done) return;
      box.textContent = '';
      const t = document.createElement('b'), p = document.createElement('span'), foot = document.createElement('div'), skip = document.createElement('button');
      t.textContent = STEPS[n].title;
      p.textContent = STEPS[n].text;
      foot.className = 'kw-intro-foot';
      foot.appendChild(document.createTextNode(T('Tip {a} of {b}', { a: n + 1, b: STEPS.length })));
      skip.type = 'button';
      skip.textContent = T(n === STEPS.length - 1 ? 'Got it' : 'Skip tips');
      skip.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); finish(); });
      skip.addEventListener('click', function (e) { e.stopPropagation(); finish(); });
      foot.appendChild(skip);
      box.appendChild(t); box.appendChild(p); box.appendChild(foot);
      place();
      box.classList.add('on');
    }, n ? 350 : 0);
  }
  function pressed() {
    if (done || step < 0) return;
    presses++;
    if (presses >= STEPS[step].after) show(step + 1);
  }
  function onKey(e) { if (e.key === 'Enter' && !e.repeat) pressed(); }
  function onTap(e) { const b = e.target && e.target.closest ? e.target.closest('#gkGo, #touchGo') : null; if (b) pressed(); }

  // ---- on a phone: the tips alone, one screen each, before the first card is seen
  const ICONS = ['\uD83D\uDC4B', '\uD83E\uDD1D', '\uD83E\uDDE0', '\uD83C\uDF89'];   // wave, handshake, brain, party
  function slides() {
    write(SEEN, '1');
    const old = document.querySelector('.kw-intro-full');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.className = 'kw-intro-full';
    wrap.setAttribute('role', 'dialog');
    let at = 0;
    const end = function () {
      wrap.remove();
      root.removeEventListener('keydown', keys, true);
      const go = function () {
        // the card is seen now: its word is said, as it would have been
        root.KW_QUIET = false;
        const hear = document.getElementById('touchHear');
        if (hear) setTimeout(function () { try { hear.click(); } catch (e) { /* no sound: nothing lost */ } }, 150);
      };
      if (root.KW_LEVEL_ASK) root.KW_LEVEL_ASK(go); else go();   // then: how much of the language is known
    };
    const keys = function (e) { e.stopPropagation(); if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); step2(); } };
    const step2 = function () { if (at >= STEPS.length - 1) end(); else { at++; draw(1); } };
    const back = function () { if (at > 0) { at--; draw(-1); } };
    // The page: Skip, a stage where the tip slides in, the dots and the button. Only the tip moves.
    const skip = document.createElement('button'), stage = document.createElement('div'), dots = document.createElement('div'), next = document.createElement('button');
    skip.type = 'button'; skip.className = 'kw-skip'; skip.textContent = T('Skip');
    skip.addEventListener('click', function (e) { e.stopPropagation(); end(); });
    stage.className = 'kw-stage';
    dots.className = 'kw-dots';
    next.type = 'button'; next.className = 'kw-next';
    next.addEventListener('click', function (e) { e.stopPropagation(); if (Date.now() - swiped > 400) step2(); });
    wrap.appendChild(skip); wrap.appendChild(stage); wrap.appendChild(dots); wrap.appendChild(next);
    function draw(dir) {
      const page = document.createElement('div'), icon = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
      page.className = 'kw-page';
      icon.className = 'kw-icon'; icon.textContent = ICONS[at] || '';
      h.textContent = STEPS[at].title;
      p.textContent = STEPS[at].text;
      page.appendChild(icon); page.appendChild(h); page.appendChild(p);
      [].slice.call(stage.children).forEach(function (o) {
        if (!dir) { o.remove(); return; }
        o.className = 'kw-page out ' + (dir > 0 ? 'out-l' : 'out-r');
        setTimeout(function () { o.remove(); }, 320);
      });
      if (dir) page.className += dir > 0 ? ' in-l' : ' in-r';
      stage.appendChild(page);
      dots.textContent = '';
      STEPS.forEach(function (x, i) { const d = document.createElement('i'); if (i === at) d.className = 'on'; dots.appendChild(d); });
      next.textContent = T(at === STEPS.length - 1 ? 'Start playing' : 'Next');
      skip.style.visibility = at < STEPS.length - 1 ? '' : 'hidden';
    }
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { wrap.addEventListener(t, function (e) { e.stopPropagation(); }); });
    wrap.addEventListener('click', function () { if (Date.now() - swiped > 400) step2(); });   // a tap anywhere on the screen goes on
    // A swipe turns the page too: to the left for the next tip, to the right for the one before.
    let sx = null, sy = 0, swiped = 0;
    wrap.addEventListener('touchstart', function (e) { const t = e.touches[0]; sx = e.touches.length === 1 ? t.clientX : null; sy = t.clientY; }, { passive: true });
    wrap.addEventListener('touchend', function (e) {
      if (sx === null) return;
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      sx = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      swiped = Date.now();
      if (dx < 0) step2(); else back();
    }, { passive: true });
    root.addEventListener('keydown', keys, true);
    draw(0);
    document.body.appendChild(wrap);
  }
  // The first tip comes once the game has put its first card on the page.
  function start() {
    if (touch) { slides(); return; }
    const p = document.getElementById('prompt');
    if (!p || !p.textContent) { setTimeout(start, 200); return; }
    write(SEEN, '1');   // shown once, however it is left
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onTap, true);
    root.addEventListener('resize', place);
    if (root.KW_LEVEL_ASK) root.KW_LEVEL_ASK(function () { show(0); }); else show(0);   // first: how much of the language is known
  }
  if (fresh) {
    if (document.readyState === 'complete') setTimeout(start, 300);
    else root.addEventListener('load', function () { setTimeout(start, 300); });
  }
  // "Start over" in the game: a new beginning, so the tips come again.
  root.addEventListener('kw-start-over', function () {
    if (touch) { root.KW_QUIET = true; setTimeout(slides, 300); return; }
    finish();
    done = false; step = -1; presses = 0; box = null;
    setTimeout(start, 500);
  });
})(typeof self !== 'undefined' ? self : this);
