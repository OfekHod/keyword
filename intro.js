// KeyWord, the start of a new game: four short pages (one idea each, each with its own little animation), then the level
// check (a stack of word cards: swipe right if you know it, left if not) and its result. The result sets the game's start
// level (as the old question "How much German do you know?" did: Beginner 0, A1 1, A2 2, app.js KW_START.set), the words
// new to the player lead the first circle, the known ones stay out of the warm-ups and the lagoon.
//
// Shown to a new game only ('keyword.intro.<course>' remembers it was seen) and after "start over". Open the page with
// ?intro=1 to see it again (a game under way is not changed by it then). A saved game from before a major version of the
// start (KW_RESET, starter.js) gets the old level question (app.js KW_LEVEL_ASK), never this.
(function (root) {
  'use strict';
  // ---- the pure part (test.js): the check's rule and its words
  // At least MIN words; after that it ends at the RUN-th "new to me" in a row (all of the first 5 new: it ends at 5); CAP at most.
  // A known word: the next one is a level harder (a big jump: the first words, A1, A2, the hardest); a new one: the same level.
  const MIN = 10, RUN = 99, CAP = 10, TOP = 3;   // the owner: exactly 10 cards, always (predictable), the level decided from them
  // words of a course's list that make a poor test of a level (a past form, a word from a song, a compound of the notes)
  const SKIP = {};
  ['gab', 'Wetterhexe', 'Eiszeit', 'Hausdach', 'Lauf', 'Leid'].forEach(function (id) { SKIP[id + '@de'] = true; });
  const LOGIC = {
    MIN: MIN, RUN: RUN, CAP: CAP,
    // Its levels: 0 the first words, 1 A1, 2 A2, 3 B1, 4 B2 (as far as the course goes). It starts at A1
    // (FIRST: English for Hebrew speakers at A2, the owner: they have met a lot of English; the rules are the same).
    // (the owner: until the first word new to the player, every known word a level up; from then on up after 2 known in a
    // row, and down a level after every new one. The start level: see level; never above the course's top level)
    FIRST: { eh: 2 },
    begin: function (course) { return { lv: LOGIC.FIRST[course] || 1, seen: 0, run: 0, rt: 0, known: 0, high: -1, missed: false, k: [0, 0, 0, 0, 0], n: [0, 0, 0, 0, 0], end: false }; },
    step: function (s, know, top) {
      top = typeof top === 'number' ? top : TOP;
      const t = s.lv, n = s.seen + 1, run = know ? 0 : s.run + 1, rt = know ? (s.rt || 0) + 1 : 0;
      const k = (s.k || [0, 0, 0, 0, 0]).slice(), m = (s.n || [0, 0, 0, 0, 0]).slice();
      m[t] = (m[t] || 0) + 1; if (know) k[t] = (k[t] || 0) + 1;
      const up = know && (!s.missed || rt >= 2);
      return { lv: up ? Math.min(top, t + 1) : know ? t : Math.max(0, t - 1), seen: n, run: run, rt: up ? 0 : rt, known: s.known + (know ? 1 : 0),
        high: know ? Math.max(s.high, t) : s.high, missed: !!s.missed || !know, k: k, n: m, end: n >= CAP || (n >= MIN && run >= RUN) };
    },
    best: function (s) { let b = -1; (s.k || []).forEach(function (c, i) { if (c > 0 && (b < 0 || c >= s.k[b])) b = i; }); return b; },
    // top: the course's highest level (2 A2, 4 B2). The level that explains all ten answers best (the owner: harder words known count, a few
    // easy ones missed do not pull a player down; two levels as likely: the higher one, another can be tapped). HOLD: how many of a
    // level's words a player starting at some level knows: two or more levels under it, the one under it, it, the one over it, the rest.
    HOLD: [.85, .78, .45, .15, .06],
    level: function (s, top) {
      top = typeof top === 'number' ? top : 2;
      const k = s.k || [], n = s.n || [];
      let at = 0, best = -Infinity;
      for (let g = 0; g <= top; g++) {
        let v = 0;
        for (let t = 0; t < n.length; t++) { const p = LOGIC.HOLD[Math.max(-2, Math.min(2, t - g)) + 2]; v += (k[t] || 0) * Math.log(p) + ((n[t] || 0) - (k[t] || 0)) * Math.log(1 - p); }
        if (v >= best - 1e-9) { best = Math.max(best, v); at = g; }
      }
      return at;
    },
    // the level the game starts at: a course with no levels yet (features.js) starts at Beginner, whatever the check found
    start: function (s, levels, top) { return levels ? LOGIC.level(s, top) : 0; },
    // the result's line: 0 a fresh start, 1 the basics, 2 a lot, 3 impressive (the top level reached, or B1 and up)
    title: function (s, top) {
      top = typeof top === 'number' ? top : 2;
      const l = LOGIC.level(s, top);
      return !s.known || !l ? 0 : l === 1 ? 1 : l >= 3 || (l >= top && LOGIC.best(s) >= top) ? 3 : 2;
    },
    // The words of each level, from the course's own data: 0 its first words (core.js), 1 A1, 2 A2, 3 B1 and 4 B2 where the
    // course has them (o.top: its highest level, 2 A2 or 4 B2; by default from its words: a level of 100 words and more).
    // A course without levels: by the words' difficulty (0 to 3). Single real words only (no phrases), short enough for a
    // card; o.n of each (shuffled with o.rng).
    tiers: function (words, o) {
      o = o || {};
      const rng = o.rng || Math.random, N = o.n || CAP;
      const diff = o.diff || function (w) { return typeof w.diff === 'number' ? w.diff : 1; };
      const show = o.show || function (w) { return (w.art ? w.art + ' ' : '') + w.de; };
      const len = function (s) { return Array.from(String(s)).length; }, low = function (s) { return String(s).toLowerCase().replace(/^(to|the|an?) /, '').trim(); };
      const fine = function (w) {
        return !!w && !w.custom && !w.fn && typeof w.de === 'string' && Array.isArray(w.en) && w.en.length > 0 && !/[\s…()/]|\.\.\./.test(w.de) &&
          len(w.de) >= 3 && len(show(w)) <= 20 && !(o.skip && o.skip[w.id]) && !SKIP[w.id + '@' + (o.course || '')] &&
          !(!w.art && /^\p{Lu}/u.test(w.de)) && !w.en.some(function (m) { return low(m) === low(w.de); });   // no names (España, Israel), no word that is its own meaning (wifi)
      };
      const ws = (words || []).filter(fine);
      let T;
      if (!o.levels) { T = [[], [], [], []]; ws.forEach(function (w) { T[Math.max(0, Math.min(3, Math.round(diff(w))))].push(w); }); }
      else {
        const many = function (l) { return (words || []).filter(function (w) { return w.lvl === l; }).length >= 100; };
        const top = typeof o.top === 'number' ? Math.max(2, Math.min(4, o.top)) : many('B1') ? (many('B2') ? 4 : 3) : 2;
        T = [];
        for (let i = 0; i <= top; i++) T.push([]);
        ws.forEach(function (w) {
          const d = diff(w);
          if (d === 0) T[0].push(w);
          else if (w.lvl === 'B2' && top >= 4) T[4].push(w);
          else if ((w.lvl === 'B1' || w.lvl === 'B2') && top >= 3) T[3].push(w);
          else if (w.lvl === 'A1' && !w.a2new) T[1].push(w);
          else T[2].push(w);   // A2 (and a course's few B words below a level of their own)
        });
        // the check's own words (check-words.js), where the course has enough of them for each of its levels
        const by = {};
        if (o.pick) (words || []).forEach(function (w) { by[w.id] = w; });
        const own = o.pick ? T.map(function (x, t) { return (o.pick[t] || []).map(function (id) { return by[id]; }).filter(Boolean); }) : [];
        if (own.length && own.every(function (x) { return x.length >= N; })) T = own;
        else if (T[0].length < 5) {   // no first words in the course: its easiest A1 words
          const easy = T[1].filter(function (w) { return diff(w) <= 1; });
          if (easy.length >= 5) { T[0] = T[0].concat(easy); T[1] = T[1].filter(function (w) { return diff(w) > 1; }); }
        }
      }
      T = T.map(function (list) {
        return list.map(function (w) { return [rng(), w]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, N).map(function (x) { return x[1]; });
      });
      return T;
    },
    // ---- Bond Lane's swipe deck (the owner): 5 cards before the ride, always, the player's level kept ("sticky"):
    // at the base level, up one when a word is known and none was new yet in this deck, else after 2 known in a row; down one
    // only after 3 new in a row. A level above the base: one new word, back to the base (never higher). A level below: one
    // known word, back to the base (never lower). Inside a level the words' difficulty (1 easy, close to English … 3 hard):
    // a known word, the next one harder; a new one, easier. Going up: the easiest of the level above; down: its hardest.
    // It ends after its 5 cards (n), whatever was swiped. A deck starts where the last one ended (deckBegin: at, within the base's ±1). lo, hi: the course's levels (0 …).
    // n: how many cards (fewer when some words were asked already, or the station has fewer left: app.js deckRun)
    DECK: 5,
    deckBegin: function (base, lo, hi, at, n) {
      const okLv = at && typeof at.lv === 'number' && at.base === base && at.lv >= Math.max(lo, base - 1) && at.lv <= Math.min(hi, base + 1);
      return { base: base, lo: Math.max(lo, base - 1), hi: Math.min(hi, base + 1), lv: okLv ? at.lv : base, d: okLv && at.d >= 1 && at.d <= 3 ? at.d : 1,
        seen: 0, n: n >= 1 ? Math.floor(n) : LOGIC.DECK, missed: false, rt: 0, nr: 0, end: false };
    },
    deckStep: function (s, know) {
      const o = Object.assign({}, s);
      o.seen = s.seen + 1;
      o.end = o.seen >= (s.n || LOGIC.DECK);   // (the owner) always all its cards: every word swiped is on the ride
      const easier = function () { o.d = Math.max(1, o.d - 1); }, harder = function () { o.d = Math.min(3, o.d + 1); };
      if (know) {
        o.rt = s.rt + 1; o.nr = 0;
        if (s.lv < s.base) { o.lv = s.base; o.d = 1; o.rt = 0; }
        else if (s.lv === s.base && s.lv < s.hi && (!s.missed || o.rt >= 2)) { o.lv = s.lv + 1; o.d = 1; o.rt = 0; }
        else harder();
      } else {
        o.missed = true; o.rt = 0; o.nr = s.nr + 1;
        if (s.lv > s.base) { o.lv = s.base; o.d = 3; o.nr = 0; }
        else if (s.lv === s.base && s.lv > s.lo && o.nr >= 3) { o.lv = s.lv - 1; o.d = 3; o.nr = 0; }
        else easier();
      }
      return o;
    },
    // the deck's next word: words[lv][d] (lists in the order the game brings them); its own difficulty, else the nearest one
    // in the level, else the nearest level of the deck's range. { lv, d, w } or null
    deckNext: function (words, s, used) {
      const lvs = [s.lv];
      for (let k = 1; k <= 2; k++) { if (s.lv + k <= s.hi) lvs.push(s.lv + k); if (s.lv - k >= s.lo) lvs.push(s.lv - k); }
      const ds = [s.d, s.d + 1, s.d - 1, s.d + 2, s.d - 2].filter(function (d) { return d >= 1 && d <= 3; });
      for (let i = 0; i < lvs.length; i++) for (let j = 0; j < ds.length; j++) {
        const list = ((words || [])[lvs[i]] || [])[ds[j]] || [];
        for (let q = 0; q < list.length; q++) if (!used[list[q].id]) return { lv: lvs[i], d: ds[j], w: list[q] };
      }
      return null;
    },
    // the next word: from level lv, else the nearest level that still has one (harder first). { t, w } or null
    next: function (T, used, lv) {
      const order = [lv];
      for (let d = 1; d < T.length; d++) { if (lv + d < T.length) order.push(lv + d); if (lv - d >= 0) order.push(lv - d); }
      for (let i = 0; i < order.length; i++) { const t = order[i]; if (T[t] && used[t] < T[t].length) return { t: t, w: T[t][used[t]] }; }
      return null;
    }
  };
  root.KW_START_LOGIC = LOGIC;
  if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC;
  if (typeof document === 'undefined') return;

  const CO = root.KW_COURSE || { id: 'de', name: 'German', store: 'keyword.v1' };
  if (CO.pending) return;   // no language picked yet: the page opens again once one is
  const SEEN = 'keyword.intro.' + CO.id, force = /[?&]intro=1/.test(location.search);
  function read(k) {
    if (k === CO.store && root.KW_SAVE_NOW) root.KW_SAVE_NOW();   // (app.js writes its save right after a tap's frame: a save still waiting is written first)
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  let again = false, saved = null;   // a major version of the start (KW_RESET, starter.js): a saved game gets the old level question
  try { saved = JSON.parse(read(CO.store) || 'null'); again = !!saved && ((+saved.resetV || 0) < (root.KW_RESET || 1) || !!saved.needStart); } catch (e) { again = false; }
  const fresh = force || !(read(SEEN) || read(CO.store));   // not seen before, and no progress yet
  // (nothing of the game seen before it: the sunrise covers the page until it opens; 6 s at most)
  // (the owner) a new game lands in the country of its language (landing.js: Berlin, Tel Aviv, Madrid; tools/live/landing): two locals say
  // hello, the level check, the trains and the day's goal in one scene. The other courses, and a landing that does not come in time: the pages below
  const lands = !!{ de: 1, he: 1, es: 1 }[CO.id] && (root.KW_UI_LANG || 'en') === 'en' && !/[?&]intro=pages/.test(location.search), landUrl = 'landing.js?v=' + (root.KW_V || '');
  if (fresh) {
    document.documentElement.classList.add('kw-dawn');
    if (lands) { document.documentElement.classList.add('kw-sky'); const p = document.createElement('link'); p.rel = 'preload'; p.as = 'script'; p.href = landUrl; document.head.appendChild(p); }
    else ['back', '0', '1', '2'].forEach(function (n) { const i = new Image(); i.src = 'pics/start/' + n + '.webp'; });
    setTimeout(undawn, lands ? 9000 : 6000);
  }
  function undawn() { document.documentElement.classList.remove('kw-dawn', 'kw-sky'); }
  if (fresh || again) root.KW_QUIET = true;   // the game says no word while this covers its first card

  const T = root.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  const L = { l: CO.name };

  const css = document.createElement('style');
  css.textContent = [
    '.kw-intro-full { position: fixed; inset: 0; z-index: 45; color: var(--ink, #222); display: flex; flex-direction: column; align-items: center; box-sizing: border-box; text-align: center; overflow: hidden;',
    ' padding: calc(22px + env(safe-area-inset-top)) 20px calc(18px + env(safe-area-inset-bottom)); font-size: 16px; line-height: 1.4;',
    ' background: radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--accent, #748ffc) 10%, var(--bg, #f6f5f1)), var(--bg, #f6f5f1) 70%); }',
    '.kw-intro-full * { box-sizing: border-box; }',
    '.kw-train .si-lv { position: absolute; top: max(14px, env(safe-area-inset-top)); inset-inline-end: 14px; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: #2b1d6314; color: inherit; font: 500 17px/44px system-ui, sans-serif; cursor: pointer; z-index: 5; }',
    '.kw-intro-full.kw-train { z-index: 950; }',   // Stranger Express's deck: over the ride's screen (rides.css .kr-ov, 900), its doors closed behind it
    '.kw-intro-full .si-in { flex: 1 1 0; min-height: 0; width: 100%; max-width: 420px; display: flex; flex-direction: column; }',
    '.kw-intro-full .si-stage { flex: 1 1 0; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }',
    '.kw-intro-full .kw-skip { position: absolute; top: calc(12px + env(safe-area-inset-top)); right: 14px; z-index: 2; background: none; border: 0; color: var(--muted, #777); font: inherit; font-size: 14px; padding: 6px 8px; cursor: pointer; }',
    'html[dir="rtl"] .kw-intro-full .kw-skip { right: auto; left: 14px; }',
    '.kw-intro-full h2.si-big { margin: 0; font-size: 30px; font-weight: 900; line-height: 1.1; white-space: pre-line; }',
    '.kw-intro-full p.si-sub { margin: 8px 0 0; color: var(--muted, #777); font-size: 16px; max-width: 360px; }',
    '.kw-intro-full .si-faces { display: flex; gap: 10px; margin-bottom: 28px; direction: ltr; }',
    '.kw-intro-full .si-face { width: 58px; height: 58px; border-radius: 50%; background: var(--card, #fff); border: 2px solid var(--line, #ddd); display: flex; align-items: center; justify-content: center; font-size: 28px; animation: kwSiFloat 3s ease-in-out infinite; }',
    '.kw-intro-full .si-wcard { padding: 16px 22px; border-radius: 18px; background: var(--card, #fff); border: 2px solid var(--line, #ddd); text-align: center; min-width: 180px; max-width: 100%; }',
    '.kw-intro-full .si-wcard b { display: block; font-size: 30px; color: var(--accent, #3b5bdb); margin-top: 6px; unicode-bidi: isolate; }',
    '.kw-intro-full .si-wcard span.si-m { color: var(--muted, #777); font-size: 15px; unicode-bidi: isolate; }',
    '.kw-intro-full .si-wcard.fr { border-color: #9775fa; animation: kwSiPop .7s cubic-bezier(.2, .9, .3, 1.2) both, kwSiGlow 2.4s ease-in-out infinite; }',
    '.kw-intro-full .si-tag { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 800; letter-spacing: .08em; background: #9775fa33; color: #8f6cf0; }',
    '@media (prefers-color-scheme: dark) { .kw-intro-full .si-tag { color: #c0a8ff; } }',
    '.kw-intro-full .si-fan { position: relative; height: 170px; width: 300px; margin: 0 auto 6px; }',
    '.kw-intro-full .si-tk { position: absolute; left: 50%; top: 61px; width: 210px; margin-left: -105px; height: 46px; border-radius: 10px; background: color-mix(in srgb, var(--c) 14%, #f4efe3); color: #1d2230; border-top: 5px solid var(--c); box-shadow: 0 10px 24px -10px rgba(0,0,0,.6); display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 8px; transform: translate(var(--x), var(--y)) rotate(var(--r)); opacity: 0; }',
    '.kw-intro-full .si-page.cur .si-tk { animation: kwSiTk .7s cubic-bezier(.3, 1.4, .5, 1) var(--d) both; }',
    '.kw-intro-full .si-tk b { font-family: Georgia, "Times New Roman", serif; font-size: 18px; font-weight: 700; line-height: 1.15; }',
    '@keyframes kwSiTk { from { opacity: 0; transform: translate(var(--x), 60px) rotate(0deg) scale(.9); } to { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)); } }',
    '@media (prefers-reduced-motion: reduce) { .kw-intro-full .si-page.cur .si-tk { animation: none; opacity: 1; } }',
    '.kw-intro-full .si-emo { display: flex; gap: 12px; margin-bottom: 26px; }',
    '.kw-intro-full .si-emo .si-wcard { min-width: 0; padding: 14px; font-size: 30px; line-height: 1.2; }',
    '.kw-intro-full .si-ring { display: block; }',
    '.kw-intro-full .si-ring circle.fill { animation: kwSiFill 2.2s .4s cubic-bezier(.3, .7, .3, 1) both; transform: rotate(-90deg); transform-origin: 75px 75px; }',
    // the pages' pager: the pages side by side, the one under the finger follows it (a right-to-left page: mirrored, dots too)
    '.kw-intro-full .si-pager { position: relative; flex: 1 1 0; min-height: 0; align-self: stretch; margin: 0 -20px; clip-path: inset(-100vh 0); touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }',
    '.kw-intro-full .si-page { position: absolute; inset: 0; padding: 0 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; will-change: transform; }',
    '.kw-intro-full .si-page:not(.cur), .kw-intro-full .si-page:not(.cur) * { animation-play-state: paused !important; }',
    '.kw-intro-full .si-page.si-np .si-wcard.fr { animation: kwSiGlow 2.4s ease-in-out infinite; }',
    '.kw-intro-full .si-dots { display: flex; gap: 6px; justify-content: center; margin: 14px 0; flex: none; }',
    '.kw-intro-full .si-dots i { width: 7px; height: 7px; border-radius: 4px; background: var(--line, #ddd); transition: background-color .25s; }',
    '.kw-intro-full .si-dots i.on { width: 20px; border-radius: 4px; background: var(--accent, #3b5bdb); }',
    '.kw-intro-full .si-go { position: relative; overflow: hidden; flex: none; height: 56px; border-radius: 16px; border: 0; width: 100%; background: var(--accent, #3b5bdb); color: #fff; font: inherit; font-weight: 800; font-size: 19px; cursor: pointer; animation: kwSiPulse 2s 1.2s infinite; }',
    '.kw-intro-full .si-go::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .4), transparent); animation: kwSiShine 3.2s 1.5s infinite; pointer-events: none; }',
    // the level check
    '.kw-intro-full .si-cap { font-size: 12px; font-weight: 800; letter-spacing: .12em; color: var(--accent, #3b5bdb); }',
    '.kw-intro-full .si-check h2.si-big { font-size: 26px; margin-top: 6px; }',
    '.kw-intro-full .si-check p.si-sub { font-size: 14px; margin: 4px 0 22px; }',
    '.kw-intro-full .si-stack { position: relative; width: 250px; max-width: 100%; height: 190px; flex: none; direction: ltr; margin-bottom: 8px; }',
    // the cards: moved by script only (transform and opacity, one frame at a time), never by a transition
    '.kw-intro-full .si-sc { position: absolute; inset: 0; border-radius: 22px; background: var(--card, #fff); border: 2px solid var(--line, #ddd); display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;',
    ' box-shadow: 0 10px 26px -12px rgba(0, 0, 0, .35); will-change: transform, opacity; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }',
    '.kw-intro-full .si-sc.top { cursor: grab; }',
    '.kw-intro-full .si-sc.held { cursor: grabbing; }',
    '.kw-intro-full .si-sc b { display: block; max-width: 100%; font-size: 23px; color: var(--ink, #222); padding: 0 14px; text-align: center; line-height: 1.15; white-space: nowrap; overflow: hidden; unicode-bidi: isolate; position: relative; }',
    '.kw-intro-full .si-sc .si-tint { position: absolute; inset: 0; opacity: 0; pointer-events: none; }',
    '.kw-intro-full .si-sc .si-tint.k { background: linear-gradient(135deg, rgba(55, 178, 77, .55), rgba(55, 178, 77, .15)); }',
    '.kw-intro-full .si-sc .si-tint.n { background: linear-gradient(225deg, rgba(240, 62, 62, .5), rgba(240, 62, 62, .12)); }',
    '.kw-intro-full .si-sc .si-stamp { position: absolute; top: 16px; padding: 3px 10px; border-radius: 9px; border: 3px solid; font-size: 15px; font-weight: 900; letter-spacing: .08em; opacity: 0; background: var(--card, #fff); }',
    '.kw-intro-full .si-sc .si-stamp.k { left: 16px; color: #2f9e44; border-color: #37b24d; }',
    '.kw-intro-full .si-sc .si-stamp.n { right: 16px; color: #e03131; border-color: #f03e3e; }',
    '@media (prefers-color-scheme: dark) { .kw-intro-full .si-sc .si-stamp.k { color: #69db7c; } .kw-intro-full .si-sc .si-stamp.n { color: #ff8787; } }',
    '.kw-intro-full .si-lvl { display: flex; gap: 4px; justify-content: center; margin-top: 10px; direction: ltr; }',
    '.kw-intro-full .si-lvl span { width: 30px; height: 5px; border-radius: 3px; background: var(--line, #ddd); transition: background .5s; }',
    '.kw-intro-full .si-lvl span.on { background: linear-gradient(90deg, #748ffc, #9775fa); }',
    '.kw-intro-full .si-count { font-size: 12px; color: var(--muted, #777); margin-top: 6px; }',
    // a course with no levels yet (features.js "levels"): Beginner only, A1 and A2 grayed out, coming soon
    '.kw-intro-full .si-lvls { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; font-size: 13px; }',
    '.kw-intro-full .si-lvls .si-lv { padding: 3px 10px; border-radius: 999px; font-weight: 800; border: 2px solid var(--accent, #3b5bdb); color: var(--accent, #3b5bdb); }',
    '.kw-intro-full .si-lvls .si-lv.off { border-color: var(--line, #ddd); color: var(--muted, #777); opacity: .6; }',
    '.kw-intro-full .si-lvls .si-soon { color: var(--muted, #777); font-size: 12px; }',
    '.kw-intro-full .si-btns { display: flex; gap: 10px; flex: none; direction: ltr; }',
    '.kw-intro-full .si-sb { flex: 1; min-width: 0; height: 60px; border-radius: 16px; font: inherit; cursor: pointer; padding: 0 6px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; line-height: 1.1;',
    ' transition: transform .12s ease-out; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }',
    '.kw-intro-full .si-sb:active { transform: scale(.96); }',
    '.kw-intro-full .si-sb .l1 { display: flex; align-items: center; gap: 6px; max-width: 100%; font-size: 16px; font-weight: 800; white-space: nowrap; }',
    '.kw-intro-full .si-sb .l1 .ar { font-size: 18px; }',
    '.kw-intro-full .si-sb .l2 { max-width: 100%; font-size: 12.5px; font-weight: 700; opacity: .75; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
    '.kw-intro-full .si-sb.no { border: 2px solid #f03e3e59; background: #f03e3e12; color: #e03131; }',
    '.kw-intro-full .si-sb.yes { border: 2px solid #37b24d66; background: #37b24d14; color: #2f9e44; }',
    '@media (prefers-color-scheme: dark) { .kw-intro-full .si-sb.no { color: #ff8787; } .kw-intro-full .si-sb.yes { color: #69db7c; } }',
    '@media (max-width: 340px) { .kw-intro-full .si-sb .l1 { font-size: 14.5px; gap: 4px; } }',
    '.kw-intro-full .si-hooks { display: none; }',
    'html[dir="rtl"] .kw-intro-full .si-cap, html[dir="rtl"] .kw-intro-full .si-tag, html[dir="rtl"] .kw-intro-full .si-stamp { letter-spacing: 0; }',
    // the result
    '.kw-intro-full .si-goal { font-size: 44px; line-height: 1.2; }',
    '.kw-intro-full p.si-sub.si-est { text-transform: uppercase; letter-spacing: .14em; font-size: 13px; font-weight: 800; margin-top: 6px; }',
    'html[dir="rtl"] .kw-intro-full p.si-sub.si-est { letter-spacing: .02em; }',
    '.kw-intro-full .si-lvbig { font-size: 64px; font-weight: 900; line-height: 1.1; margin-top: 8px; color: var(--text, #fff); opacity: .55; transition: color .4s ease, opacity .4s ease, text-shadow .6s ease; }',
    '.kw-intro-full .si-lvbig.tick { animation: kwSiTick .36s cubic-bezier(.2, .9, .3, 1.2); }',
    '.kw-intro-full .si-lvbig.landed { opacity: 1; color: var(--accent, #3b5bdb); text-shadow: 0 0 28px color-mix(in srgb, var(--accent, #3b5bdb) 55%, transparent); animation: kwSiLand .6s cubic-bezier(.2, .9, .3, 1.3); }',
    '@keyframes kwSiTick { from { transform: translateY(14px); opacity: .2; } }',
    '@keyframes kwSiLand { 0% { transform: scale(.85); } 60% { transform: scale(1.12); } 100% { transform: none; } }',
    '.kw-intro-full .si-scale { display: flex; gap: 6px; justify-content: center; margin-top: 18px; }',
    '.kw-intro-full .si-step { padding: 4px 11px; border-radius: 999px; font-size: 13px; font-weight: 800; border: 2px solid var(--line, #444); color: var(--muted, #777); transition: all .35s ease; }',
    '.kw-intro-full .si-step.lit { border-color: color-mix(in srgb, var(--accent, #3b5bdb) 55%, transparent); color: var(--accent, #3b5bdb); }',
    '.kw-intro-full .si-step.on { background: var(--accent, #3b5bdb); border-color: var(--accent, #3b5bdb); color: #fff; }',
    '.kw-intro-full p.si-adj { opacity: 0; transform: translateY(8px); transition: opacity .6s ease, transform .6s ease; margin-top: 22px; }',
    '.kw-intro-full p.si-adj.in { opacity: 1; transform: none; }',
    '.kw-intro-full .si-pick { width: 100%; text-align: center; margin-top: 14px; }',
    '.kw-intro-full .si-notmine { border: 0; background: none; color: var(--gold, #fcc419); font: inherit; font-size: 16px; padding: 8px; cursor: pointer; -webkit-tap-highlight-color: transparent; }',   // (the owner: golden, as the hint is)
    '.kw-intro-full .si-notmine span { border-bottom: 1px dotted color-mix(in srgb, currentColor 60%, transparent); padding-bottom: 1px; }',
    '.kw-intro-full .si-pick.open .si-notmine { display: none; }',
    '.kw-intro-full .si-picklist { display: grid; grid-template-rows: 0fr; opacity: 0; transition: grid-template-rows .45s cubic-bezier(.2, .8, .2, 1), opacity .35s ease; }',
    '.kw-intro-full .si-picklist > * { overflow: hidden; min-height: 0; }',
    '.kw-intro-full .si-pick.open .si-picklist { grid-template-rows: 1fr; opacity: 1; }',
    '.kw-intro-full .si-pickrow { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; padding: 8px 0 2px; }',
    '.kw-intro-full .si-pickone { min-width: 64px; height: 48px; padding: 0 14px; border-radius: 14px; border: 2px solid var(--line, #444); background: var(--card, #222); color: var(--text, #fff); font: inherit; font-weight: 800; font-size: 17px; cursor: pointer; }',
    '.kw-intro-full .si-pickone.found { border-color: var(--accent, #3b5bdb); }',
    '.kw-intro-full .si-chips { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 16px; max-width: 320px; }',
    '.kw-intro-full .si-chip { padding: 7px 13px; border-radius: 12px; background: var(--card, #fff); border: 1px solid #9775fa66; font-weight: 700; unicode-bidi: isolate; }',
    '.kw-intro-full p.si-sub.si-small { font-size: 13px; }',
    // the little animations
    '.kw-intro-full .si-r { animation: kwSiRise .6s cubic-bezier(.2, .8, .2, 1) both; }',
    '.kw-intro-full .si-p { animation: kwSiPop .7s cubic-bezier(.2, .9, .3, 1.2) both; }',
    '@keyframes kwSiRise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }',
    '@keyframes kwSiPop { 0% { opacity: 0; transform: scale(.6); } 70% { transform: scale(1.06); } 100% { opacity: 1; transform: none; } }',
    '@keyframes kwSiFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }',
    '@keyframes kwSiGlow { 0%, 100% { box-shadow: 0 0 0 0 rgba(151, 117, 250, 0), 0 0 24px rgba(151, 117, 250, .25); } 50% { box-shadow: 0 0 0 6px rgba(151, 117, 250, .12), 0 0 40px rgba(151, 117, 250, .5); } }',
    '@keyframes kwSiFill { from { stroke-dashoffset: 377; } to { stroke-dashoffset: 0; } }',
    '@keyframes kwSiShine { 0%, 55% { transform: translateX(-130%); } 100% { transform: translateX(230%); } }',
    '@keyframes kwSiPulse { 0%, 100% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent, #748ffc) 50%, transparent); } 50% { box-shadow: 0 0 0 10px transparent; } }',
    // ---- the sunrise station (the owner: "you can redo the overview style by your choice")
    'html.kw-dawn::before { content: ""; position: fixed; inset: 0; z-index: 949; background: linear-gradient(#27215c, #5b3f8f 26%, #b65a94 48%, #f58f7c 64%, #ffc884 78%, #3b3350 78.1%); }',
    'html.kw-sky::before { background: linear-gradient(#5aa5e6, #9fd0f3 40%, #dff0f6 75%, #ffeed2); }',
    '.kw-intro-full { z-index: 950; --ink: #fff; --text: #fff; --muted: #ffe9dd; --line: rgba(255, 255, 255, .38); background: #3b2a66; color: #fff; }',
    '.kw-intro-full .si-world { position: absolute; inset: 0; overflow: hidden; direction: ltr; pointer-events: none; }',
    '.kw-intro-full .si-back { position: absolute; left: 0; top: 0; height: 100%; width: max(165vw, 142vh); max-width: none; object-fit: cover; object-position: 50% 100%; transform: translate3d(calc(var(--px, 0) * (100vw - 100%)), 0, 0); }',
    '.kw-intro-full.kw-level .si-back, .kw-intro-full.si-done .si-back { transition: transform 1.1s cubic-bezier(.3, .7, .2, 1); --px: 1; }',
    '.kw-intro-full .si-plat { position: absolute; left: 0; right: 0; bottom: 0; height: calc(158px + env(safe-area-inset-bottom)); background: linear-gradient(180deg, rgba(0, 0, 0, .28), transparent 16px), repeating-linear-gradient(90deg, #ffd24a 0 30px, #3a3350 30px 42px) 0 0 / 100% 9px no-repeat, radial-gradient(ellipse at 60% 0, #8a6d8f, transparent 70%), linear-gradient(180deg, #5f4d74, #2c2542); box-shadow: 0 -8px 30px rgba(40, 20, 60, .35); }',
    '.kw-intro-full .si-in { position: relative; z-index: 1; }',
    '.kw-intro-full .kw-skip { z-index: 3; color: #fff; font-weight: 700; font-size: 15px; background: rgba(30, 20, 60, .34); border-radius: 999px; padding: 7px 15px; }',
    '.kw-intro-full h2.si-big { color: #fff; text-shadow: 0 2px 14px rgba(40, 15, 70, .55), 0 1px 2px rgba(40, 15, 70, .5); font-size: 32px; }',
    '.kw-intro-full p.si-sub { color: #ffeee2; text-shadow: 0 1px 8px rgba(40, 15, 70, .65); font-size: 17px; font-weight: 600; }',
    '.kw-intro-full .si-page { justify-content: flex-start; padding-top: clamp(34px, 8vh, 84px); }',
    '.kw-intro-full .si-pager { clip-path: none; }',
    '.kw-intro-full .si-page { padding-bottom: 0; } .kw-intro-full .si-art { position: relative; flex: 1 1 0; min-height: 0; align-self: stretch; margin: 12px -20px 0; direction: ltr; pointer-events: none; }',
    '.kw-intro-full .si-pic { position: absolute; left: 50%; bottom: 0; height: min(100%, 330px); width: auto; max-width: none; transform: translateX(-50%); filter: drop-shadow(0 10px 14px rgba(40, 20, 60, .3)); }',
    '.kw-intro-full .si-a0 { --h: min(310px, 68vw, (100% - 26px) / .84); } .kw-intro-full .si-a1 { --h: min(340px, (100% - 98px) / .82); } .kw-intro-full .si-a2 { --h: max(92px, min(200px, 100% - 170px)); }',
    '.kw-intro-full .si-a0 .si-pic, .kw-intro-full .si-a1 .si-pic { height: calc(var(--h)); }',   // (as big as fits under what is said)
    // what the strangers say: the words themselves
    '.kw-intro-full .si-say { position: absolute; z-index: 2; background: #fff; color: #2b2350; font-weight: 800; font-size: 17px; line-height: 1.2; padding: 8px 14px; border-radius: 16px; box-shadow: 0 8px 20px -6px rgba(40, 15, 70, .6); white-space: nowrap; unicode-bidi: isolate; }',
    '.kw-intro-full .si-say::after { content: ""; position: absolute; left: calc(50% - 8px); top: calc(100% - 1px); border: 8px solid transparent; border-top-color: #fff; border-bottom: 0; }',
    '.kw-intro-full .si-a0 .si-say { bottom: calc((var(--h)) * .73); left: 50%; animation: kwSiSay .5s cubic-bezier(.3, 1.5, .5, 1) both, kwSiFloat 3s ease-in-out infinite; }',
    '.kw-intro-full .si-a0 .si-s0 { margin-left: -46px; bottom: calc((var(--h)) * .84 - 40px + 24px); }',
    '.kw-intro-full .si-a0 .si-s1 { left: calc(50% - min(47vw, 170px)); }',
    '.kw-intro-full .si-a0 .si-s2 { left: auto; right: calc(50% - min(47vw, 170px)); }',
    '@keyframes kwSiSay { from { opacity: 0; transform: translateY(14px) scale(.4); } to { opacity: 1; transform: none; } }',
    // the first friend, in colour, its word and what it means over its head
    '.kw-intro-full .si-friend { left: 50%; bottom: calc((var(--h)) * .83); padding: 9px 20px 11px; border-radius: 20px; transform: translateX(-50%); text-align: center; box-shadow: 0 0 0 3px #ffc53a, 0 12px 28px -8px rgba(40, 15, 70, .7); }',
    '.kw-intro-full .si-friend b { display: block; font-size: 27px; line-height: 1.15; color: #3b5bdb; unicode-bidi: isolate; }',
    '.kw-intro-full .si-friend b.der { color: #1c6dd0; } .kw-intro-full .si-friend b.die { color: #d6336c; } .kw-intro-full .si-friend b.das { color: #2b8a3e; }',
    '.kw-intro-full .si-friend .si-m { color: #6b6486; font-size: 15px; font-weight: 700; unicode-bidi: isolate; }',
    '.kw-intro-full .si-friend .si-tag { color: #fff; background: linear-gradient(90deg, #7c5cf0, #a05cf0); margin-bottom: 3px; }',
    '.kw-intro-full .si-page.cur .si-friend { animation: kwSiFriend .7s .25s cubic-bezier(.3, 1.6, .5, 1) both; }',
    '.kw-intro-full .si-page.cur .si-a1 .si-pic { animation: kwSiHop .7s .1s cubic-bezier(.3, 1.4, .5, 1) both; }',
    '@keyframes kwSiFriend { from { opacity: 0; transform: translateX(-50%) translateY(26px) scale(.4); } to { opacity: 1; transform: translateX(-50%); } }',
    '@keyframes kwSiHop { 0% { transform: translateX(-50%); } 45% { transform: translateX(-50%) translateY(-22px); } 100% { transform: translateX(-50%); } }',
    '.kw-intro-full .si-rays { position: absolute; left: 50%; bottom: -60px; width: 640px; height: 640px; margin-left: -320px; background: repeating-conic-gradient(rgba(255, 236, 150, .34) 0 9deg, transparent 9deg 22.5deg); -webkit-mask: radial-gradient(circle, #000 12%, transparent 62%); mask: radial-gradient(circle, #000 12%, transparent 62%); animation: kwSiTurn 40s linear infinite; }',
    '@keyframes kwSiTurn { to { transform: rotate(1turn); } }',
    // the train comes in, the three tickets over it
    '.kw-intro-full .si-a2 .si-pic, .kw-intro-full .si-train { position: absolute; left: 10px; bottom: 20px; height: calc(var(--h)); transform: none; }',
    '.kw-intro-full .si-page.cur .si-a2 .si-pic { animation: kwSiTrain 1.3s .1s cubic-bezier(.1, .75, .18, 1) both; }',
    '@keyframes kwSiTrain { from { transform: translateX(110vw); } to { transform: none; } }',
    '.kw-intro-full .si-a2 .si-fan { position: absolute; left: 50%; margin: 0 0 0 -150px; bottom: calc((var(--h)) * .9 + 12px); height: 150px; }',
    '.kw-intro-full .si-tk { background: linear-gradient(180deg, #fffaf0, #ffeccb); color: #3a2a20; border: 0; border-left: 9px solid var(--c); box-shadow: 0 10px 22px -8px rgba(40, 15, 70, .7); width: 226px; margin-left: -113px; top: 50px; height: 48px; }',
    '.kw-intro-full .si-tk b { color: #3a2a20; font-size: 19px; }',
    '.kw-intro-full .si-dots i, .kw-intro-full .si-dots i.on { background: rgba(255, 255, 255, .4); } .kw-intro-full .si-dots i.on { background: #ffd24a; }',
    '.kw-intro-full .si-go { background: linear-gradient(180deg, #ffe07a, #ffb52e); color: #3d2600; font-weight: 900; box-shadow: 0 6px 0 #c47f12, 0 14px 24px -8px rgba(0, 0, 0, .6); animation: none; margin-bottom: 6px; transition: transform .1s, box-shadow .1s; }',
    '.kw-intro-full .si-go:active { transform: translateY(5px); box-shadow: 0 1px 0 #c47f12; }',
    '.kw-intro-full .si-go.si-ask { animation: kwSiAsk 1.3s ease-in-out infinite; }',
    '@keyframes kwSiAsk { 0%, 100% { scale: 1; box-shadow: 0 6px 0 #c47f12, 0 0 0 0 rgba(255, 255, 255, 0); } 50% { scale: 1.035; box-shadow: 0 6px 0 #c47f12, 0 3px 0 5px rgba(255, 255, 255, .95), 0 3px 30px 8px rgba(255, 224, 122, .75); } }',
    // the level check: word tickets, the levels as stations on a line
    '.kw-intro-full .si-cap { color: #ffe27a; font-size: 13px; text-shadow: 0 1px 6px rgba(40, 15, 70, .7); }',
    '.kw-intro-full .si-check h2.si-big { font-size: 29px; } .kw-intro-full .si-check p.si-sub { font-size: 15.5px; }',
    '.kw-intro-full .si-sc { background: radial-gradient(circle at 0 50%, transparent 11px, #fffaf0 11.5px) 0 0 / 51% 100% no-repeat, radial-gradient(circle at 100% 50%, transparent 11px, #fffaf0 11.5px) 100% 0 / 51% 100% no-repeat; border: 0; border-radius: 20px; box-shadow: none; filter: drop-shadow(0 12px 14px rgba(40, 15, 70, .42)); overflow: visible; }',
    '.kw-intro-full .si-sc::before { content: ""; position: absolute; inset: 10px 18px; border: 2px dashed #e6c88f; border-radius: 13px; pointer-events: none; }',
    '.kw-intro-full .si-sc b { color: #2b2350; font-size: 27px; font-weight: 850; padding: 4px 28px; }',
    '.kw-intro-full .si-sc .si-tint { border-radius: 20px; }',
    '.kw-intro-full .si-sc .si-stamp { background: #fff; z-index: 2; } .kw-intro-full .si-sc .si-stamp.k { color: #2f9e44; left: 24px; } .kw-intro-full .si-sc .si-stamp.n { color: #e03131; right: 24px; }',
    '.kw-intro-full .si-lvl { gap: 0; margin-top: 18px; align-items: center; } .kw-intro-full .si-lvl span { position: relative; width: 14px; height: 14px; border-radius: 50%; background: rgba(255, 255, 255, .45); margin-right: 26px; transition: background .5s, transform .4s cubic-bezier(.3, 1.8, .5, 1), box-shadow .5s; }',
    '.kw-intro-full .si-lvl span:last-child { margin-right: 0; } .kw-intro-full .si-lvl span:not(:last-child)::after { content: ""; position: absolute; left: 17px; top: 5px; width: 20px; height: 4px; border-radius: 2px; background: rgba(255, 255, 255, .35); }',
    '.kw-intro-full .si-lvl span.on { background: #ffd24a; transform: scale(1.2); box-shadow: 0 0 12px 3px rgba(255, 210, 74, .65); }',
    '.kw-intro-full .si-count { color: #ffeee2; font-size: 13.5px; font-weight: 700; margin-top: 10px; text-shadow: 0 1px 6px rgba(40, 15, 70, .7); }',
    '.kw-intro-full .si-sb { height: 64px; border: 0 !important; color: #fff !important; margin-bottom: 6px; } .kw-intro-full .si-sb .l2 { opacity: .95; }',
    '.kw-intro-full .si-sb.no { background: linear-gradient(180deg, #f2655f, #cf3a40); box-shadow: 0 5px 0 #96232d; } .kw-intro-full .si-sb.yes { background: linear-gradient(180deg, #4fbf6a, #2f9148); box-shadow: 0 5px 0 #1f6a33; }',
    '.kw-intro-full .si-sb:active { transform: translateY(4px); box-shadow: none; }',
    '.kw-intro-full .si-lvls .si-lv { background: #ffd24a; border-color: #ffd24a; color: #3d2600; } .kw-intro-full .si-lvls .si-lv.off { background: none; color: #fff; }',
    // the result: the station's enamel sign with the level on it, gold as it lands, and the train pulls in
    '.kw-intro-full .si-board { position: relative; min-width: 250px; padding: 16px 30px 14px; border-radius: 16px; background: linear-gradient(180deg, #2a5fb0, #1b4585); border: 4px solid #fff; box-shadow: 0 16px 34px -10px rgba(30, 10, 60, .75); animation: kwSiSign .9s cubic-bezier(.3, 1.5, .5, 1) both; transition: background .4s, border-color .4s, box-shadow .5s; }',
    '.kw-intro-full .si-board::before, .kw-intro-full .si-board::after { content: ""; position: absolute; bottom: 100%; width: 3px; height: 60vh; background: linear-gradient(180deg, transparent, #2b2350 30%); left: 24%; } .kw-intro-full .si-board::after { left: auto; right: 24%; }',
    '.kw-intro-full .si-board p.si-sub.si-est { color: #dbe8ff; margin: 0; text-shadow: none; }',
    '.kw-intro-full .si-board .si-lvbig { margin: 0; font-size: 62px; color: #fff; opacity: .8; }',
    '.kw-intro-full .si-board.landed { background: linear-gradient(180deg, #ffe27e, #ffb732); border-color: #fff8e0; box-shadow: 0 0 60px 8px rgba(255, 214, 110, .7), 0 16px 34px -10px rgba(30, 10, 60, .75); }',
    '.kw-intro-full .si-board.landed p.si-sub.si-est { color: #7a4a00; } .kw-intro-full .si-board .si-lvbig.landed { color: #4a2c00; text-shadow: none; opacity: 1; }',
    '@keyframes kwSiSign { from { transform: translateY(-70vh); } to { transform: none; } }',
    '.kw-intro-full.si-done .si-stage { justify-content: flex-start; padding-top: clamp(40px, 12vh, 120px); }',
    '.kw-intro-full .si-step { color: #fff; border-color: rgba(255, 255, 255, .5); background: rgba(40, 20, 80, .35); } .kw-intro-full .si-step.lit { color: #ffe27a; border-color: #ffd24a; } .kw-intro-full .si-step.on { background: #ffd24a; border-color: #ffd24a; color: #3d2600; }',
    '.kw-intro-full .si-train { left: 10px; bottom: calc(140px + env(safe-area-inset-bottom)); height: min(23vh, 190px); visibility: hidden; transition: opacity .3s; } .kw-intro-full .si-train.in { visibility: visible; animation: kwSiTrain 1.4s cubic-bezier(.1, .75, .18, 1) both; }',
    '.kw-intro-full.si-choosing .si-train { opacity: 0; }',
    '.kw-intro-full .si-notmine { color: #ffe27a; font-weight: 700; } .kw-intro-full .si-pickone { background: #fffaf0; color: #2b2350; border-color: #e6c88f; } .kw-intro-full .si-pickone.found { background: #ffd24a; border-color: #ffd24a; }',
    '@media (max-height: 640px) { .kw-intro-full h2.si-big { font-size: 26px; } .kw-intro-full p.si-sub { font-size: 15px; } .kw-intro-full .si-page { padding-top: 26px; } .kw-intro-full .si-plat { height: 132px; } .kw-intro-full .si-a2 .si-fan { transform: scale(.82); transform-origin: 50% 100%; } .kw-intro-full .si-board .si-lvbig { font-size: 46px; } .kw-intro-full .si-adj { display: none; } .kw-intro-full .si-scale { margin-top: 12px; } }',
    '@media (min-width: 700px) { .kw-intro-full .si-a2 .si-pic { left: -20px; } }',
    '@media (prefers-reduced-motion: reduce) { .kw-intro-full .si-say, .kw-intro-full .si-rays, .kw-intro-full .si-page.cur .si-pic, .kw-intro-full .si-page.cur .si-friend, .kw-intro-full .si-board, .kw-intro-full .si-train.in { animation: none !important; } .kw-intro-full .si-back { transition: none !important; } }',
    '@media (max-height: 600px) { .kw-intro-full h2.si-big { font-size: 26px; } .kw-intro-full .si-check h2.si-big { font-size: 22px; } .kw-intro-full .si-check p.si-sub { margin-bottom: 14px; }',
    ' .kw-intro-full .si-stack { height: 160px; } .kw-intro-full .si-faces, .kw-intro-full .si-emo { margin-bottom: 18px; } .kw-intro-full .si-go { height: 50px; } .kw-intro-full .si-sb { height: 54px; } }',
    // the deck before a ride (the owner: "I really like the new interface for the swiping"): one calm colour, a big white card, a bar a card
    '.kw-intro-full.kw-train { background: #ddd2ff; color: #2b1d63; } .kw-intro-full.kw-train.kw-old { background: #f4dca4; color: #46320a; } .kw-intro-full.kw-train .si-in { max-width: 420px; margin: 0 auto; }',
    '.kw-intro-full.kw-train h2.si-big { color: inherit; text-shadow: none; font-size: 25px; font-weight: 800; margin: 0; } .kw-intro-full.kw-train p.si-sub { color: #54448f; text-shadow: none; font-size: 16px; font-weight: 500; margin: 6px 0 0; } .kw-intro-full.kw-train.kw-old p.si-sub { color: #6a5118; } .kw-intro-full.kw-train p.si-sub:empty { display: none; }',
    '.kw-intro-full.kw-train .si-dots, .kw-intro-full.kw-train .si-lvl { display: none; } .kw-intro-full.kw-train .si-pg { display: flex; gap: 6px; width: 100%; max-width: 320px; margin: 18px 0 0; } .kw-intro-full.kw-train .si-pg i { flex: 1; height: 9px; border-radius: 5px; background: #0002; transition: background .2s; } .kw-intro-full.kw-train .si-pg .y { background: #2f9e5b; } .kw-intro-full.kw-train .si-pg .n { background: #e0588f; }',
    '.kw-intro-full.kw-train .si-stack { width: min(270px, 78vw); height: clamp(190px, calc(100vh - 380px), 330px); height: clamp(190px, calc(100dvh - 380px), 330px); margin: clamp(18px, 4vh, 44px) 0 0; }',
    '.kw-intro-full.kw-train .si-sc { background: #fff; border-radius: 26px; filter: none; box-shadow: 0 8px 0 #0002, 0 16px 34px #3a228040; overflow: hidden; } .kw-intro-full.kw-train.kw-old .si-sc { background: #fffaf0; box-shadow: 0 8px 0 #0002, 0 16px 34px #7a530040; } .kw-intro-full.kw-train .si-sc::before { display: none; }',
    '.kw-intro-full.kw-train .si-sc b { color: #1f1548; font-size: 31px; font-weight: 800; padding: 4px 16px; } .kw-intro-full.kw-train.kw-old .si-sc b { color: #2b1d05; } .kw-intro-full.kw-train .si-sc .si-tint { display: none; }',
    '.kw-intro-full.kw-train .si-sc .si-stamp { top: 18px; border: 0; border-radius: 12px; padding: 5px 13px; font-size: 17px; font-weight: 800; letter-spacing: 0; color: #fff; } .kw-intro-full.kw-train .si-sc .si-stamp.k { left: 18px; background: #23854a; } .kw-intro-full.kw-train .si-sc .si-stamp.n { right: 18px; background: #c93a75; }',
    '.kw-intro-full.kw-ex { background: #b9ebe2; color: #0c3b35; animation: kwExIn .42s cubic-bezier(.22,1,.36,1); } .kw-intro-full.kw-ex.kw-out { transform: translateY(100%); transition: transform .45s cubic-bezier(.6,0,.8,.3); pointer-events: none; } @keyframes kwExIn { from { transform: translateY(100%); } } .kw-intro-full.kw-ex p.si-sub { color: #2f6a61; } .kw-intro-full.kw-ex .si-pg { gap: 4px; max-width: 330px; } .kw-intro-full.kw-ex .si-sc b { color: #0c2f2a; } .kw-intro-full.kw-ex .si-sc { box-shadow: 0 8px 0 #0002, 0 16px 34px #0c3b3538; } .kw-intro-full.kw-ex .si-lv { background: #0c3b3518; color: #0c3b35; }',
    '.kw-intro-full.kw-train .si-btns { gap: 12px; width: 100%; max-width: 340px; margin: 0 auto; } .kw-intro-full.kw-train .si-sb { height: 60px; border-radius: 18px; } .kw-intro-full.kw-train .si-sb .l2 { font-size: 17px; font-weight: 800; opacity: 1; } .kw-intro-full.kw-train .si-sb.no { background: #c93a75; box-shadow: 0 5px 0 #942552; } .kw-intro-full.kw-train .si-sb.yes { background: #23854a; box-shadow: 0 5px 0 #145c31; } .kw-intro-full.kw-train .si-sb:active { transform: translateY(4px); box-shadow: none; }',
    '@media (prefers-reduced-motion: reduce) { .kw-intro-full.kw-ex { animation: none; } .kw-intro-full .si-lvbig, .kw-intro-full .si-r, .kw-intro-full .si-p, .kw-intro-full .si-go, .kw-intro-full .si-go.si-ask, .kw-intro-full .si-go::after, .kw-intro-full .si-wcard.fr, .kw-intro-full .si-face { animation: none; } }'
  ].join('\n');
  document.head.appendChild(css);

  // ---- the little notes (the game's sound setting: a muted game plays none)
  function note(hz, at, len) {
    try {
      const sv = JSON.parse(read(CO.store) || 'null');
      if (sv && (sv.muted || sv.sound === false)) return;
      const a = hz && root.KW_SND && root.KW_SND.live();   // (sound.js: the shared engine, now or not at all)
      if (!a) return;
      const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.value = hz;
      g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(0.08, t + at + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
      o.connect(g); g.connect(root.KW_SND.out(a)); o.start(t + at); o.stop(t + at + len + 0.05);
    } catch (e) { /* no sound: nothing lost */ }
  }
  function chord() { [523, 659, 784, 1047].forEach(function (h, k) { note(h, k * 0.09, 0.6); }); }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function delay(e, s) { e.style.animationDelay = s + 's'; return e; }
  // a word too long for its card gets smaller to fit on one line (measured once or twice, not a pixel at a time)
  function shrink(b, px) {
    b.style.fontSize = px + 'px';
    for (let k = 0; k < 2; k++) {
      const sw = b.scrollWidth, cw = b.clientWidth;
      if (sw <= cw + 1 || px <= 13) return;
      px = Math.max(13, Math.floor(px * (cw - 28) / Math.max(1, sw - 28)) - (k ? 1 : 0));
      b.style.fontSize = px + 'px';
    }
  }

  // ---- motion: one requestAnimationFrame loop moves the pages and the cards (transform and opacity only, no reads)
  // A job is called every frame with the time since the last one (s); it returns true while it still has to move.
  const jobs = [];
  let raf = 0, lastT = 0;
  function animate(fn) { jobs.push(fn); if (!raf) { lastT = 0; raf = requestAnimationFrame(frame); } }
  function frame(t) {
    raf = 0;
    const dt = lastT ? Math.min(0.05, Math.max(0, (t - lastT) / 1000)) : 1 / 60;
    lastT = t;
    const now = jobs.splice(0, jobs.length);
    now.forEach(function (fn) { let more = false; try { more = fn(dt); } catch (e) { more = false; } if (more) jobs.push(fn); });
    if (jobs.length) raf = requestAnimationFrame(frame);
  }
  // a spring (o: { x, v, to }; v per second): k its stiffness, z its damping (1: no overshoot). True while it moves.
  function spring(o, dt, k, z, eps) {
    const c = 2 * Math.sqrt(k) * z;
    eps = eps || 0.001;
    for (let t = dt; t > 1e-6; t -= 0.004) { const h = Math.min(t, 0.004); o.v += (-k * (o.x - o.to) - c * o.v) * h; o.x += o.v * h; }
    if (Math.abs(o.x - o.to) < eps && Math.abs(o.v) < eps * 20) { o.x = o.to; o.v = 0; return false; }
    return true;
  }
  // the finger's speed (px per second) over its last 100 ms
  function tracker() {
    const s = [];
    return {
      add: function (e) { s.push([e.timeStamp || performance.now(), e.clientX, e.clientY]); while (s.length > 2 && s[s.length - 1][0] - s[0][0] > 100) s.shift(); },
      v: function () {
        if (s.length < 2) return [0, 0];
        const a = s[0], b = s[s.length - 1], dt = (b[0] - a[0]) / 1000;
        return dt > 0.005 ? [(b[1] - a[1]) / dt, (b[2] - a[2]) / dt] : [0, 0];
      }
    };
  }

  let wrap = null, at = 0, keys = null;
  function open() {
    if (wrap) wrap.remove();
    deck = null;
    write(SEEN, '1');
    root.KW_QUIET = true;
    wrap = el('div', 'kw-intro-full');
    wrap.setAttribute('role', 'dialog');
    const skip = el('button', 'kw-skip', T('Skip')), inner = el('div', 'si-in'), stage = el('div', 'si-stage'), dots = el('div', 'si-dots'), foot = el('div', 'si-foot');
    skip.type = 'button';
    skip.addEventListener('click', function (e) { e.stopPropagation(); if (at < 4) { note(1047, 0, 0.35); check(); } });
    inner.appendChild(stage); inner.appendChild(dots); inner.appendChild(foot);
    wrap.appendChild(world()); wrap.appendChild(skip); wrap.appendChild(inner);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { wrap.addEventListener(t, function (e) { e.stopPropagation(); }); });
    keys = function (e) {
      if (!wrap) return;
      e.stopPropagation();
      if (e.repeat) return;
      if (at < 4 && e.key === 'Enter') { e.preventDefault(); onGo(); }
      else if (at < 4 && pg && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); toPage(at + ((e.key === 'ArrowRight') !== pg.rtl ? 1 : -1)); }
      else if (at === 4 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); choose(e.key === 'ArrowRight'); }
      else if (at === 5 && e.key === 'Enter') { e.preventDefault(); finish(); }
    };
    root.addEventListener('keydown', keys, true);
    document.body.appendChild(wrap);
    undawn();
    pages();
  }
  // the landing (landing.js) over the page; no landing.js, or an error in it: the pages above
  let landT = null;
  function land() {
    write(SEEN, '1');
    root.KW_QUIET = true;
    let gone = false;
    const pages = function () { if (gone) return; gone = true; if (root.KW_PLANE) { root.KW_PLANE.stop(); root.KW_PLANE = null; } if (hooks.parentNode) hooks.remove(); open(); };
    // (for a test driver: Skip and the levels, as the pages have them)
    const hooks = el('div', 'kw-intro-full kw-level'); hooks.style.display = 'none';
    const go = function () {
      if (gone) return;
      const w = root.KW_LANDING ? checkNew() : null;
      if (!w) { pages(); return; }
      const d = root.KW_APP && root.KW_APP.data ? root.KW_APP.data() : {}, card = function (x) { const s = shown(x.w), a = x.w.art && s.indexOf(x.w.art + ' ') === 0 ? x.w.art : ''; return { art: a, w: a ? s.slice(a.length + 1) : s }; };
      const end = function (lv, r) { gone = true; hooks.remove(); if (root.KW_START) root.KW_START.set(lv, r); after(); };
      hooks.appendChild(el('button', 'kw-skip', 'Skip'));
      [0, 1, 2].forEach(function (lv) { const b = hooks.appendChild(el('button', 'kw-lv', LV_NAMES[lv])); b.addEventListener('click', function (e) { e.stopPropagation(); root.KW_LANDING.close(); end(lv, null); }); });
      document.body.appendChild(hooks);
      try {
        root.KW_LANDING.open({ first: function () { return card(cur); }, answer: function (know) { answered(know); return cur ? card(cur) : null; }, level: function () { return found().lv; }, top: found().top,
          mute: !!d.muted, quiet: d.sound === false, fail: pages, end: function (lv) { end(lv, { newIds: found().all, knownIds: knownIds }); } });
        undawn();
      } catch (e) { try { root.KW_LANDING.close(); } catch (x) { /* not open */ } pages(); }
    };
    clearTimeout(landT);
    if (root.KW_LANDING) { go(); return; }
    const s = document.createElement('script');
    s.src = landUrl; s.onload = go; s.onerror = pages;
    document.head.appendChild(s);
    landT = setTimeout(function () { if (!root.KW_LANDING) pages(); }, 6000);
  }
  function close() {
    if (!wrap) return;
    wrap.remove(); wrap = null; pg = null; deck = null; clearTimeout(autoT);
    root.removeEventListener('keydown', keys, true);
    after();
  }
  function after() {   // the card is seen now: its word is said, as it would have been
    root.KW_QUIET = false;
    if (root.KW_RIDES && root.KW_RIDES.firstNow && root.KW_RIDES.firstNow()) return;   // a new game: its welcome and the first ride come first
    const hear = document.getElementById('touchHear');
    if (hear) setTimeout(function () { try { hear.click(); } catch (e) { /* no sound: nothing lost */ } }, 150);
  }
  function parts() { const s = wrap.querySelector('.si-stage'), d = wrap.querySelector('.si-dots'), f = wrap.querySelector('.si-foot'); s.textContent = ''; d.textContent = ''; f.textContent = ''; return { s: s, d: d, f: f }; }
  function goButton(f, text) { const b = el('button', 'si-go', text); b.type = 'button'; b.addEventListener('click', function (e) { e.stopPropagation(); onGo(); }); f.appendChild(b); askArm(b); return b; }
  // (the owner) the button not tapped for 3 s: it breathes with a light ring (as rides.js ASK_MS); a new page starts the count again
  let askT = 0;
  function askArm(b) { clearTimeout(askT); b.classList.remove('si-ask'); askT = setTimeout(function () { b.classList.add('si-ask'); }, 3000); }
  const LAST = 2;   // the pages: 0..LAST (the owner: three)
  function onGo() { if (at < LAST) toPage(at + 1); else if (at === LAST) { note(1047, 0, 0.35); check(); } else if (at === 5) { if (res) resGo(res.lv); else finish(); } }

  // ---- the four pages, side by side in a pager: a finger drags them (the page follows it 1:1, a little resistance past the
  // first and the last), let go they snap to the nearest page, or to the next one on a quick flick; Next slides the same way.
  // A page's little animations play when it becomes the current one. The dots follow the pages as they move.
  let pg = null;
  function pages() {
    const p = parts(), pager = el('div', 'si-pager'), list = [], dots = [];
    for (let n = 0; n <= LAST; n++) { const pe = el('div', 'si-page'); page(n, pe); pager.appendChild(pe); list.push(pe); }
    p.s.appendChild(pager);
    for (let i = 0; i <= LAST; i++) dots.push(p.d.appendChild(el('i', '')));
    pg = { el: pager, pages: list, dots: dots, go: goButton(p.f, T('Next')), pos: { x: 0, v: 0, to: 0 }, rtl: getComputedStyle(wrap).direction === 'rtl', moving: false, held: false };
    setPage(0);
    renderPages();
    pagerDrag(pg);
  }
  function renderPages() {
    const x = pg.pos.x, sg = pg.rtl ? -1 : 1;
    wrap.style.setProperty('--px', Math.max(0, Math.min(1, x / LAST * 0.8)).toFixed(4));
    pg.pages.forEach(function (pe, i) {
      const d = i - x, show = Math.abs(d) < 0.999;
      pe.style.visibility = show ? '' : 'hidden';
      if (show) pe.style.transform = 'translate3d(' + (d * 100 * sg).toFixed(3) + '%, 0, 0)';
    });
    pg.dots.forEach(function (dt, i) { const f = Math.max(0, 1 - Math.abs(i - x)); dt.style.width = (7 + 13 * f).toFixed(2) + 'px'; dt.className = f > 0.5 ? 'on' : ''; });
  }
  // (the owner) the pages go on by themselves: 5 s with no touch, the next one (from the last, the level check), unless
  // the player went back a page (then they read at their own pace)
  const AUTO_MS = 5000;
  let autoT = 0;
  function autoArm() {
    clearTimeout(autoT);
    if (!pg || pg.noAuto) return;
    const me = pg;
    autoT = setTimeout(function () {
      if (pg !== me || me.noAuto || at > LAST) return;
      if (me.held || document.hidden) { autoArm(); return; }
      if (at < LAST) toPage(at + 1); else onGo();
    }, AUTO_MS);
  }
  function setPage(n) {
    at = n;
    pg.pages.forEach(function (pe, i) { pe.classList.toggle('cur', i === n); pe.setAttribute('aria-hidden', i === n ? 'false' : 'true'); });
    pg.go.textContent = T(n < LAST ? 'Next' : 'Find my level');
    askArm(pg.go);
    autoArm();
  }
  function toPage(n, v) {   // slide (a spring, from where the pages are and as fast as they move) to page n
    if (!pg) return;
    n = Math.max(0, Math.min(LAST, n));
    if (n > at) note([523, 659, 784][n - 1], 0, 0.35);
    else if (n < at) pg.noAuto = true;   // back a page: no more going on by itself
    if (n !== at) setPage(n);
    pg.pos.to = n;
    if (typeof v === 'number') pg.pos.v = Math.max(-12, Math.min(12, v));
    if (pg.moving) return;
    const me = pg;
    me.moving = true;
    animate(function (dt) {
      if (pg !== me || me.held) { me.moving = false; return false; }
      const more = spring(me.pos, dt, 210, 0.9, 0.0005);
      renderPages();
      if (!more) me.moving = false;
      return more;
    });
  }
  function pagerDrag(me) {
    let id = null, sx = 0, x0 = 0, from = 0, W = 1, tr = null, queued = false;
    const sg = me.rtl ? -1 : 1, rubber = function (d) { return 0.32 * d / (1 + d); };
    me.el.addEventListener('pointerdown', function (e) {
      if (id !== null || pg !== me || (e.pointerType === 'mouse' && e.button !== 0)) return;
      id = e.pointerId; sx = e.clientX; x0 = me.pos.x; from = at; W = me.el.clientWidth || 1;
      autoArm();   // a touch: the 5 s start again
      tr = tracker(); tr.add(e);
      me.held = true; me.pos.v = 0;
      try { me.el.setPointerCapture(id); } catch (x) { /* fine */ }
    });
    me.el.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id) return;
      tr.add(e);
      let x = x0 - sg * (e.clientX - sx) / W;
      if (x < 0) x = -rubber(-x); else if (x > LAST) x = LAST + rubber(x - LAST);
      me.pos.x = x;
      if (!queued) { queued = true; animate(function () { queued = false; if (pg === me && me.held) renderPages(); return false; }); }
    });
    const up = function (e) {
      if (e.pointerId !== id) return;
      id = null; tr.add(e); me.held = false;
      const vp = -sg * tr.v()[0] / W, moved = Math.abs(me.pos.x - x0) * W;   // pages per second, px
      let n = Math.round(me.pos.x);
      if (moved > 8 && Math.abs(vp) * W > 350) n = vp > 0 ? Math.floor(me.pos.x) + 1 : Math.ceil(me.pos.x) - 1;   // a flick: on in its direction
      if (from === LAST && me.pos.x > LAST && ((me.pos.x - LAST) * W > 18 || (moved > 8 && vp * W > 350))) { toPage(LAST, vp); onGo(); return; }   // (the owner) the last page swiped on: into the level check, as its button
      toPage(Math.max(from - 1, Math.min(from + 1, n)), vp);
    };
    me.el.addEventListener('pointerup', up);
    me.el.addEventListener('pointercancel', up);
  }
  // ---- the place it all happens in (the owner: the start looked bad): one sunrise station behind every page, the check and
  // its result (pics/start, drawn by tools/pics/own.js); it glides by as the pages go
  function pic(n) { const i = el('img', 'si-pic'); i.src = 'pics/start/' + n + '.webp'; i.alt = ''; i.draggable = false; return i; }
  function world() {
    const w = el('div', 'si-world'), b = pic('back');
    b.className = 'si-back'; w.setAttribute('aria-hidden', 'true');
    w.appendChild(b); w.appendChild(el('i', 'si-plat'));
    return w;
  }
  function hello() {   // three of the course's first words, over the strangers' heads
    const out = [];
    try { (root.WORDS || []).slice(1, 60).forEach(function (w, i) { const t = shown(w); if (out.length < 3 && i % 3 === 0 && t.length > 2 && t.length <= 9 && !/[\s/(]/.test(w.de)) out.push(t); }); } catch (e) { /* none: no bubbles */ }
    return out;
  }
  function page(n, s) {
    const big = el('h2', 'si-big si-r'), sub = el('p', 'si-sub si-r');
    if (n === 0) {
      const art = el('div', 'si-art si-a0');
      art.appendChild(pic('0'));
      hello().forEach(function (w, i) { const b = art.appendChild(el('span', 'si-say si-s' + i, w)); b.dir = 'auto'; b.style.animationDelay = (0.7 + i * 0.35) + 's, ' + (1.4 + i * 0.35) + 's'; });
      s.appendChild(art);
      big.textContent = T('Every word\nstarts as a stranger.'); delay(big, 0.2);
      sub.textContent = T("{l} is full of them. Let's change that.", L); delay(sub, 0.4);
    } else if (n === 1) {
      const ex = (root.KW_START && root.KW_START.example && root.KW_START.example()) || { w: 'der Apfel', m: 'apple', cls: '' };
      const art = el('div', 'si-art si-a1'), card = el('div', 'si-say si-friend'), b = el('b', ex.cls || '', ex.w);
      art.appendChild(el('i', 'si-rays')); art.appendChild(pic('1')); art.appendChild(card);
      card.appendChild(el('span', 'si-tag', T('NEW FRIEND'))); card.appendChild(b); card.appendChild(el('span', 'si-m', ex.m));
      b.dir = 'auto';
      s.appendChild(art);
      big.textContent = T('Know it. Write it.\nFriends.'); delay(big, 0.3);
      sub.textContent = T("Get its meaning, write it once yourself, and it's yours."); delay(sub, 0.5);
    } else {   // the rides: three tickets fan in (Bond Lane, Small Talk Express, Speed Dating)
      const art = el('div', 'si-art si-a2'), fan = el('div', 'si-fan si-r');
      (window.KW_PATHV && window.KW_PATHV.on() ? [['Match', '#9775fa', -3, -16, -52], ['Build', '#e599f7', 1, 8, 0], ['Write', '#f783ac', -2, -4, 52]] : [['Bond Lane', '#9775fa', -3, -16, -52], ['Small Talk Express', '#e599f7', 1, 8, 0], ['Speed Dating', '#f783ac', -2, -4, 52]]).forEach(function (t, i) {
        const k = fan.appendChild(el('div', 'si-tk'));
        k.style.setProperty('--c', t[1]); k.style.setProperty('--r', t[2] + 'deg'); k.style.setProperty('--x', t[3] + 'px'); k.style.setProperty('--y', t[4] + 'px'); k.style.setProperty('--d', (0.3 + i * 0.5) + 's');   // one after another, half a second apart
        k.appendChild(el('b', '', T(t[0])));
      });
      art.appendChild(fan); art.appendChild(pic('2')); s.appendChild(art);
      big.textContent = T('Pick a ride.\nMeet. Bond. Repeat.'); delay(big, 0.3);
      sub.textContent = T('Short rides with stories and games. What you forget comes back.'); delay(sub, 0.5);
    }
    s.insertBefore(sub, s.firstChild); s.insertBefore(big, sub);
    // the first page rises in; the others come in by sliding, so they are whole while a finger drags them in (no rise, no pop)
    if (n > 0) { s.classList.add('si-np'); s.querySelectorAll('.si-r, .si-p').forEach(function (x) { x.classList.remove('si-r', 'si-p'); x.style.animationDelay = ''; }); }
  }

  // A course with no levels yet (features.js "levels": KW_START.levels false): it starts at Beginner whatever the check finds;
  // A1 and A2 are shown grayed out, coming soon (here, and in the old level question: app.js KW_LEVEL_ASK).
  function topLv() { const K = root.KW_START || {}; return typeof K.top === 'number' && K.top >= 2 ? K.top : 2; }   // the course's highest level (2 A2, 4 B2)
  function onlyBeginner() { return !!root.KW_START && !root.KW_START.levels; }
  function levelRow() {
    const row = el('div', 'si-lvls');
    row.appendChild(el('span', 'si-lv on', T('Beginner')));
    ['A1', 'A2'].forEach(function (k) { const c = row.appendChild(el('span', 'si-lv off', T(k))); c.setAttribute('aria-disabled', 'true'); });
    row.appendChild(el('span', 'si-soon', T('Coming soon')));
    return row;
  }

  // ---- the level check
  let st = null, TI = null, used = null, cur = null, newIds = [], knownIds = [];
  function words() {
    const E = root.Engine, K = root.KW_START || {};
    return LOGIC.tiers(root.WORDS || [], { levels: !!K.levels, top: K.top, course: CO.id, pick: (root.KW_CHECK_WORDS || {})[CO.id], diff: function (w) { return typeof w.diff === 'number' ? w.diff : E ? E.difficulty(w) : 1; },
      show: function (w) { return K.show ? K.show(w) : (w.art ? w.art + ' ' : '') + w.de; } });
  }
  function shown(w) { const K = root.KW_START || {}; return K.show ? K.show(w) : (w.art ? w.art + ' ' : '') + w.de; }
  // the check itself, without its screen (the landing has its own): a new one, an answer, what it found
  function checkNew() {
    TI = words(); used = TI.map(function () { return 0; }); st = LOGIC.begin(CO.id); newIds = []; knownIds = [];
    st.lv = Math.min(st.lv, TI.length - 1);
    return cur = LOGIC.next(TI, used, st.lv);
  }
  function answered(know) {
    (know ? knownIds : newIds).push(cur.w.id);
    used[cur.t]++;
    st.lv = cur.t;   // (the level of the word shown, should its own have run out)
    st = LOGIC.step(st, know, TI.length - 1);
    cur = st.end ? null : LOGIC.next(TI, used, st.lv);
  }
  function found() {
    let first = newIds.slice(-5);
    if (!first.length && TI) {   // nothing new to the player: the next words of the level reached
      const u = used.slice();
      for (let i = 0; i < 5; i++) { const nx = LOGIC.next(TI, u, st.lv); if (!nx) break; first.push(nx.w.id); u[nx.t]++; }
    }
    const top = onlyBeginner() ? 0 : Math.min(LV_NAMES.length - 1, topLv());   // Beginner only: never above it
    return { all: first.concat(newIds.filter(function (id) { return first.indexOf(id) < 0; })), top: top, lv: Math.max(0, Math.min(top, LOGIC.start(st, !onlyBeginner(), topLv()))) };
  }
  let pagesOnly = false;
  function check() {
    if (pagesOnly) { pagesOnly = false; close(); root.KW_QUIET = true; if (root.KW_LEVEL_ASK) root.KW_LEVEL_ASK(go); else go(); return; }   // (a saved game: the level question, not the check)
    at = 4;
    clearTimeout(autoT);
    const skip = wrap.querySelector('.kw-skip');
    if (skip) skip.remove();
    wrap.classList.add('kw-level');
    pg = null;
    if (!checkNew()) { results(); return; }
    // the old level question's buttons, hidden: a test driver may still pick a level straight away (Beginner, A1, A2)
    const hooks = el('div', 'si-hooks');
    [0, 1, 2].forEach(function (lv) {
      const b = el('button', 'kw-lv', ['Beginner', 'A1', 'A2'][lv]);
      b.type = 'button';
      if (lv && onlyBeginner()) { b.disabled = true; b.classList.add('off'); b.title = T('Coming soon'); hooks.appendChild(b); return; }   // not selectable
      b.addEventListener('click', function (e) { e.stopPropagation(); if (root.KW_START) root.KW_START.set(lv, null); close(); });
      hooks.appendChild(b);
    });
    wrap.appendChild(hooks);
    drawCheck();
  }
  // The check's screen is built once; each answer only moves the cards and changes its texts in place.
  // The stack: the word's card on top, two blank cards under it (the next word depends on the answer, so it is written on
  // the card under the moment the top one is thrown). Depth d of a card: 0 on top, 1 and 2 under it (smaller, lower).
  let deck = null;
  const LIFT = 0.85;   // how far the cards under rise while the top one is dragged out (of one step)
  function drawCheck() {
    const p = parts(), s = p.s, box = el('div', 'si-check');
    s.appendChild(box);
    s.style.width = '100%';
    const cap = el('div', 'si-cap si-r', T('YOUR LEVEL')), h = el('h2', 'si-big si-r', deckTitle());
    const sub = el('p', 'si-sub si-r', train ? train.o.sub || '' : T('Swipe right if you know it, left if not. The game starts at your level.'));
    if (!train) box.appendChild(cap);
    box.appendChild(h); box.appendChild(sub);
    const pg = train ? box.appendChild(el('div', 'si-pg')) : null, pips = [];   // (the owner) a train's deck: a bar for each of its cards, green or pink as it is swiped
    if (pg) for (let i = 0; i < train.n; i++) pips.push(pg.appendChild(el('i', '')));
    const stack = el('div', 'si-stack');
    box.style.display = 'flex'; box.style.flexDirection = 'column'; box.style.alignItems = 'center'; box.style.width = '100%';
    box.appendChild(stack);
    const lvl = el('div', 'si-lvl'), bars = [];
    if (!train) for (let i = 0; i < TI.length; i++) bars.push(lvl.appendChild(el('span', '')));   // a bar for each level of the check (a train's deck: none)
    box.appendChild(lvl);
    if (onlyBeginner() && !train) box.appendChild(levelRow());
    const count = box.appendChild(el('div', 'si-count'));
    const row = el('div', 'si-btns');
    row.appendChild(swipeButton(false)); row.appendChild(swipeButton(true));
    p.f.appendChild(row);
    deck = { stack: stack, cards: [], p: 0, thr: 100, rising: false, h: h, bars: bars, count: count, pips: pips };
    const cards = [makeCard(0), makeCard(1), makeCard(2)];
    for (let i = cards.length - 1; i >= 0; i--) stack.appendChild(cards[i].el);
    deck.cards = cards;
    deck.thr = Math.max(60, Math.min(110, stack.offsetWidth * 0.36));   // past this far, let go: thrown
    crown(cards[0], cur.w, false);
    updateCheck();
    renderAll();
  }
  function deckTitle() { return T(train && train.o.old ? 'Do you still know it?' : 'Which do you know?'); }
  function noText() { return T(train && train.o.old ? 'I forgot it' : 'New to me'); }
  // "← Swipe left / New to me" and "Swipe right → / I know it": the arrows at the outer edges (in a right-to-left page too)
  function swipeButton(know) {
    const b = el('button', 'si-sb ' + (know ? 'yes' : 'no')), l1 = el('span', 'l1'), ar = el('span', 'ar', know ? '→' : '←'), tx = el('span', 'tx', T(know ? 'Swipe right' : 'Swipe left'));
    const l2 = el('span', 'l2', know ? T('I know it') : noText());
    b.type = 'button'; b.dir = 'ltr'; tx.dir = l2.dir = 'auto';
    if (train) { b.appendChild(l2); b.addEventListener('click', function (e) { e.stopPropagation(); choose(know); }); return b; }   // (its own look: the words alone)
    if (know) { l1.appendChild(tx); l1.appendChild(ar); } else { l1.appendChild(ar); l1.appendChild(tx); }
    b.appendChild(l1); b.appendChild(l2);
    b.addEventListener('click', function (e) { e.stopPropagation(); choose(know); });
    return b;
  }
  function updateCheck() {
    const t = train ? deckTitle() : T(st.seen && st.lv > 0 && st.run === 0 && !st.rt ? 'Nice. A harder one.' : 'Which do you know?');
    if (deck.h.textContent !== t) {
      deck.h.textContent = t;
      if (deck.h.animate) deck.h.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
    deck.bars.forEach(function (x, i) { x.className = i <= st.lv ? 'on' : ''; });
    deck.count.textContent = train ? '' : T('{n} of 10', { n: st.seen + 1 }); deck.count.hidden = !!train;
    deck.pips.forEach(function (x, i) { const q = train && train.seq[i]; x.className = q ? (q.know ? 'y' : 'n') : ''; });
  }
  function makeCard(depth) {
    const e = el('div', 'si-sc'), c = { el: e, d: { x: depth, v: 0, to: depth }, x: 0, y: 0, rs: 1, top: false, flying: false, held: false };
    c.tk = e.appendChild(el('i', 'si-tint k')); c.tn = e.appendChild(el('i', 'si-tint n'));
    c.sk = e.appendChild(el('span', 'si-stamp k', train ? T('I know it') : T('KNOW'))); c.sn = e.appendChild(el('span', 'si-stamp n', train ? noText() : T('NEW')));
    c.b = e.appendChild(el('b', '')); c.b.dir = 'auto';
    cardDrag(c);
    return c;
  }
  function crown(c, w, reveal) {   // the card becomes the top one, with its word
    c.top = true;
    c.el.classList.add('top');
    c.b.className = root.KW_START && root.KW_START.cls ? root.KW_START.cls(w) : '';
    c.b.textContent = shown(w);
    shrink(c.b, train ? 31 : 23);
    if (reveal && c.b.animate) c.b.animate([{ opacity: 0, transform: 'translateY(10px) scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    const A = root.KW_APP && root.KW_APP.lab, id = w && w.id; if (A && A.sayCard) setTimeout(function () { if (deck && deck.cards[0] === c) A.sayCard(id); }, reveal ? 200 : 450);   // (the owner) it is said, in the language learned
  }
  function renderCard(c) {
    const d = c.d.x - (c.top || c.flying ? 0 : deck.p * LIFT);
    const s = 1 - 0.05 * d, ty = 10 * d, o = d <= 1 ? 1 : Math.max(0, 1 - (d - 1) * 0.6);
    const rot = Math.max(-30, Math.min(30, c.x * 0.075 * c.rs));
    c.el.style.transform = 'translate3d(' + c.x.toFixed(1) + 'px, ' + (c.y + ty).toFixed(1) + 'px, 0) rotate(' + rot.toFixed(2) + 'deg) scale(' + s.toFixed(4) + ')';
    c.el.style.opacity = o.toFixed(3);
    if (!c.top && !c.flying) return;
    const k = Math.max(-1, Math.min(1, c.x / deck.thr)), a = Math.abs(k);   // the tint and the label grow with the drag
    c.tk.style.opacity = k > 0 ? a.toFixed(3) : '0';
    c.tn.style.opacity = k < 0 ? a.toFixed(3) : '0';
    const so = Math.min(1, a * 1.6).toFixed(3), sc = 'scale(' + (0.6 + 0.4 * Math.min(1, a * 1.3)).toFixed(3) + ')';
    c.sk.style.opacity = k > 0 ? so : '0'; c.sk.style.transform = 'rotate(-12deg) ' + sc;
    c.sn.style.opacity = k < 0 ? so : '0'; c.sn.style.transform = 'rotate(12deg) ' + sc;
  }
  function renderAll() { if (deck) deck.cards.forEach(renderCard); }
  // the cards under move up a step (a spring: they settle with the smallest bounce)
  function rise() {
    if (deck.rising) return;
    const me = deck;
    me.rising = true;
    animate(function (dt) {
      if (deck !== me) return false;
      let more = false;
      me.cards.forEach(function (c) { if (spring(c.d, dt, 320, 0.78)) more = true; });
      renderAll();
      if (!more) me.rising = false;
      return more;
    });
  }
  // A real swipe: the card follows the finger 1:1 (it tilts the way it is pulled: held low, the other way), the cards under
  // rise as it goes. Let go past the line, or flicked fast either way, it is thrown; else it springs back from where it is.
  function cardDrag(c) {
    let id = null, sx = 0, sy = 0, tr = null, queued = false, back = null;
    const paint = function () { if (!queued) { queued = true; animate(function () { queued = false; if (deck && !c.flying) renderAll(); return false; }); } };
    c.el.addEventListener('pointerdown', function (e) {
      if (!deck || !c.top || c.flying || id !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
      id = e.pointerId; sx = e.clientX - c.x; sy = e.clientY - c.y;   // taken where it is (also on its way back)
      const r = c.el.getBoundingClientRect();
      c.rs = e.clientY > r.top + r.height * 0.6 ? -1 : 1;
      tr = tracker(); tr.add(e);
      c.held = true; back = null;
      c.el.classList.add('held');
      try { c.el.setPointerCapture(id); } catch (x) { /* fine */ }
    });
    c.el.addEventListener('pointermove', function (e) {
      if (e.pointerId !== id || c.flying) return;
      tr.add(e);
      c.x = e.clientX - sx; c.y = e.clientY - sy;
      deck.p = Math.min(1, Math.abs(c.x) / deck.thr);
      paint();
    });
    const up = function (e) {
      if (e.pointerId !== id) return;
      id = null; c.held = false;
      c.el.classList.remove('held');
      if (c.flying || !deck) return;
      tr.add(e);
      const v = tr.v(), vx = v[0], vy = v[1];
      const flick = Math.abs(vx) > 500 && Math.abs(vx) > Math.abs(vy) * 0.8 && Math.abs(c.x) > 14 && (vx > 0) === (c.x > 0);
      const past = Math.abs(c.x) > deck.thr && !(Math.abs(vx) > 500 && (vx > 0) !== (c.x > 0));   // (flicked back: no)
      if (e.type !== 'pointercancel' && (flick || past)) { commit(c.x > 0, vx, vy); return; }
      back = { x: { x: c.x, v: vx, to: 0 }, y: { x: c.y, v: vy, to: 0 } };
      const me = back;
      animate(function (dt) {
        if (back !== me || c.held || c.flying || !deck) return false;
        const a = spring(me.x, dt, 340, 0.62, 0.05), b = spring(me.y, dt, 340, 0.62, 0.05);
        c.x = me.x.x; c.y = me.y.x;
        deck.p = Math.min(1, Math.abs(c.x) / deck.thr);
        renderAll();
        return a || b;
      });
    };
    c.el.addEventListener('pointerup', up);
    c.el.addEventListener('pointercancel', up);
  }
  // thrown: on along the way it went, as fast as it went (from a button: it speeds up from rest, in a little arc)
  function fling(c, know, vx, vy) {
    const dir = know ? 1 : -1, W = root.innerWidth || 400, endX = dir * (W / 2 + 300);
    const x0 = c.x, y0 = c.y, thrown = Math.abs(vx) > 1;
    const speed = Math.max(Math.abs(vx), 1500), T1 = thrown ? Math.max(0.16, Math.min(0.42, Math.abs(endX - x0) / speed)) : 0.38;
    const vy0 = Math.max(-1600, Math.min(1600, vy || 0));
    let t = 0;
    c.flying = true; c.top = false;
    c.el.classList.remove('top', 'held');
    c.el.style.pointerEvents = 'none';
    if (!thrown) c.rs = 1;
    animate(function (dt) {
      t = Math.min(T1, t + dt);
      const q = t / T1;
      if (thrown) { c.x = x0 + (endX - x0) * q; c.y = y0 + vy0 * t; }
      else { const e = q * q * (2.2 - 1.2 * q); c.x = x0 + (endX - x0) * e; c.y = y0 - 60 * Math.sin(q * Math.PI / 2); }
      if (deck) renderCard(c);
      if (q >= 1) { c.el.remove(); return false; }
      return true;
    });
  }
  function choose(know) { commit(know, 0, 0); }
  function commit(know, vx, vy) {
    if (!deck || at !== 4 || !cur) return;
    const c = deck.cards[0];
    if (!c || c.flying) return;
    note(know ? 880 : 523, 0, 0.25);
    // the rule (LOGIC, unchanged): the answer counted, the next word picked
    const w = cur.w;
    let was = 0, now = 0;
    if (train) {   // a train's deck: its own rule (deckStep), from the place of the word shown
      train.seq.push({ id: w.id, know: know });
      train.used[w.id] = 1;
      const ts = Object.assign({}, train.s, { lv: cur.lv, d: cur.d });
      train.s = LOGIC.deckStep(ts, know);
      was = ts.lv * 4 + ts.d; now = train.s.lv * 4 + train.s.d;
      cur = train.s.end ? null : LOGIC.deckNext(train.words, train.s, train.used);
      was = ts.lv; now = train.s.lv;
    } else {
    was = cur.t;
    answered(know);
    now = st.lv;
    }
    // the card thrown; the ones under move up a step from where the drag had lifted them
    deck.cards.shift();
    const lift = deck.p * LIFT;
    deck.p = 0;
    if (!c.x && !c.y) c.x = know ? 0.01 : -0.01;
    fling(c, know, vx, vy);
    deck.cards.forEach(function (k) { k.d.x -= lift; k.d.to -= 1; });
    if (!cur) {   // the end: the rest of the stack fades away, then the result
      if (root.KW_APP && root.KW_APP.lab && root.KW_APP.lab.sayCard) root.KW_APP.lab.sayCard('');
      deck.cards.forEach(function (k) { k.d.to = 3; });
      if (train) updateCheck();
      rise();
      const me = deck;
      setTimeout(function () { if (wrap && deck === me && at === 4) { chord(); if (train) trainDone(); else results(); } }, 380);
      return;
    }
    if (now > was && !train) { note(1047, 0.05, 0.3); note(1319, 0.12, 0.4); }
    crown(deck.cards[0], cur.w, true);
    const n = makeCard(3);   // a new blank card at the back
    n.d.to = 2;
    renderCard(n);
    deck.stack.insertBefore(n.el, deck.stack.firstChild);
    deck.cards.push(n);
    updateCheck();
    rise();
  }
  root.kwStartPeek = function (dx) { const c = deck && deck.cards[0]; if (!c) return false; c.x = dx; deck.p = Math.min(1, Math.abs(dx) / deck.thr); renderAll(); return true; };   // for tests: a card held mid-swipe

  // ---- the swipe deck before a ride (rides.js): Bond Lane's new words, and (o.old) the older ones of All my words and of a memory stop: the
  // same cards and swipes as the level check in a look of its own (the owner: the mock's; .kw-train), its own rule (LOGIC.deckStep). o.words: words[lv][d] (lv the course's levels, d 1 … 3), o.base, o.lo, o.hi: the player's
  // level and the course's; o.at: where the last deck ended; o.n: how many cards (LOGIC.DECK); o.sub: the line under its title; o.used:
  // words never shown (asked already); o.done({ seq: [{ id, know }], at }) when all are swiped.
  let train = null;
  function trainRun(o) {
    if (wrap) wrap.remove();
    deck = null; pg = null;
    const s0 = LOGIC.deckBegin(o.base, o.lo, o.hi, o.at, o.n);
    train = { o: o, s: s0, words: o.words, used: Object.assign({}, o.used || {}), seq: [] };
    { const u = Object.assign({}, train.used); let k = 0, x; while (k < s0.n && (x = LOGIC.deckNext(o.words, s0, u))) { u[x.w.id] = 1; k++; } train.n = k; }   // (its bars: as many as it has cards)
    cur = LOGIC.deckNext(train.words, train.s, train.used);
    if (!cur) { const t = train; train = null; t.o.done({ seq: [], at: null }); return; }
    wrap = el('div', 'kw-intro-full kw-level kw-train' + (o.old ? ' kw-old' : '') + (o.ex ? ' kw-ex' : ''));
    wrap.setAttribute('role', 'dialog');
    const inner = el('div', 'si-in');
    inner.appendChild(el('div', 'si-stage')); inner.appendChild(el('div', 'si-dots')); inner.appendChild(el('div', 'si-foot'));
    wrap.appendChild(inner);
    if (o.ex) {   // Explore: no ride. Closed: the words swiped so far are met
      const x = wrap.appendChild(el('button', 'si-lv', '✕'));
      x.type = 'button'; x.setAttribute('aria-label', T('Close')); x.addEventListener('click', trainDone);
    } else if (root.KW_RIDES && root.KW_RIDES.leave && root.KW_RIDES.riding()) {   // (the owner) the way back to the stamps, here too
      const x = wrap.appendChild(el('button', 'si-lv', '✕'));
      x.type = 'button'; x.setAttribute('aria-label', T('Leave the ride'));
      x.addEventListener('click', function () { trainOff(); root.KW_RIDES.leave(); });
    }
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { wrap.addEventListener(t, function (e) { e.stopPropagation(); }); });
    keys = function (e) {
      if (!wrap) return;
      e.stopPropagation();
      if (e.repeat) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); choose(e.key === 'ArrowRight'); }
    };
    root.addEventListener('keydown', keys, true);
    document.body.appendChild(wrap);
    at = 4;
    drawCheck();
  }
  function trainOff() {
    const ex = train && train.o.ex; train = null;
    if (wrap && ex) { const w = wrap; wrap = null; w.classList.add('kw-out'); setTimeout(function () { w.remove(); }, 470); }   // (it slides away over the words)
    if (wrap) { wrap.remove(); wrap = null; }
    deck = null; at = 0;
    root.removeEventListener('keydown', keys, true);
  }
  function trainDone() {
    const t = train; if (!t) return;
    trainOff();
    t.o.done({ seq: t.seq, at: { base: t.s.base, lv: t.s.lv, d: t.s.d } });
  }
  root.KW_DECK = { run: trainRun, on: function () { return !!train; } };

  // ---- the result (the owner): the level found, shown climbing up the course's levels to it, and the game starts there by
  // itself 2 s later (the owner: half of the 4 s before); "Not my level?" opens every level of the course, and the one tapped is the start (whatever the cards found)
  const LV_NAMES = ['Beginner', 'A1', 'A2', 'B1', 'B2'];
  const RES_WAIT = 2000;
  let res = null;   // { lv: the level found, all, timer, t0, open }
  function results() {
    at = 5; deck = null;
    wrap.classList.remove('kw-level');
    const hooks = wrap.querySelector('.si-hooks');
    if (hooks) hooks.remove();
    const f = found(), all = f.all, top = f.top, lv = f.lv;
    res = { lv: lv, all: all, timer: 0, open: false };
    const p = parts(), s = p.s, still = !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    wrap.classList.add('si-done');
    const board = s.appendChild(el('div', 'si-board'));   // the station's sign: the level on it; the train comes in as it lands
    board.appendChild(el('p', 'si-sub si-est', T('Your estimated level')));
    const tr = pic('2'); tr.classList.add('si-train'); wrap.querySelector('.si-world').insertBefore(tr, wrap.querySelector('.si-plat'));
    const big = el('div', 'si-lvbig', '\u00a0');   // (empty until the climb's first step: each step comes in the same way)
    board.appendChild(big);
    let scale = null;
    if (onlyBeginner()) { const lr = levelRow(); lr.classList.add('si-r'); s.appendChild(delay(lr, 0.5)); }
    else {
      scale = delay(el('div', 'si-scale si-r'), 0.45);
      for (let i = 0; i <= top; i++) scale.appendChild(el('span', 'si-step', T(LV_NAMES[i])));
      s.appendChild(scale);
    }
    const adj = el('p', 'si-sub si-small si-adj', T('The game keeps adjusting as you play.'));
    s.appendChild(adj);
    // the climb: the big name steps up a level at a time (a step lit on the scale with it), and lands on the one found
    const STEP = 420, go0 = still ? 0 : 700, steps = still ? [lv] : Array.from({ length: lv + 1 }, function (x, i) { return i; });
    steps.forEach(function (i, k) {
      setTimeout(function () {
        if (!res || !big.isConnected) return;
        big.textContent = T(LV_NAMES[i]);
        big.classList.remove('tick'); void big.offsetWidth; big.classList.add('tick');
        if (scale) Array.prototype.forEach.call(scale.children, function (c, j) { c.classList.toggle('lit', j <= i); c.classList.toggle('on', j === i); });
        if (!still) note(523.25 * Math.pow(2, (i * 2) / 12), 0, 0.12);
        if (k === steps.length - 1) {
          big.classList.add('landed'); board.classList.add('landed'); tr.classList.add('in');
          adj.classList.add('in');
          setTimeout(resCount, still ? 300 : 350);
        }
      }, go0 + k * STEP);
    });
    // the foot: "Not my level?" (every level of the course, folded up)
    if (!onlyBeginner()) {
      const pick = el('div', 'si-pick'), btn = el('button', 'si-notmine');
      btn.appendChild(el('span', '', T('Not my level? Choose it')));
      btn.type = 'button';
      const list = el('div', 'si-picklist');
      list.appendChild(el('p', 'si-sub si-small', T('Which level is yours?')));
      const row = el('div', 'si-pickrow');
      for (let i = 0; i <= top; i++) {
        const b = el('button', 'si-pickone' + (i === lv ? ' found' : ''), T(LV_NAMES[i]));
        b.type = 'button';
        b.addEventListener('click', function (e) { e.stopPropagation(); resGo(i); });
        row.appendChild(b);
      }
      list.appendChild(row);
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (!res || res.open) return;
        res.open = true;
        clearTimeout(res.timer);
        pick.classList.add('open'); wrap.classList.add('si-choosing');
      });
      pick.appendChild(btn); pick.appendChild(list);
      p.f.appendChild(pick);
    }
  }
  function resCount() {   // 2 s, then the station (not while the list is open, or the page is hidden)
    if (!res || res.open || !wrap) return;
    res.t0 = Date.now();
    const tick = function () {
      if (!res || res.open || !wrap) return;
      if (document.hidden) { res.timer = setTimeout(tick, 500); return; }
      if (Date.now() - res.t0 < RES_WAIT) { res.timer = setTimeout(tick, Math.max(50, RES_WAIT - (Date.now() - res.t0))); return; }
      resGo(res.lv);
    };
    res.timer = setTimeout(tick, RES_WAIT);
  }
  function resGo(lv) {   // the start at this level (the one found, or the player's own choice): then the station
    const r = res;
    if (!r) return;
    res = null;
    clearTimeout(r.timer);
    if (root.KW_START) root.KW_START.set(lv, { newIds: r.all, knownIds: knownIds });
    finish();
  }
  root.kwLevelResult = function () { return res ? { lv: res.lv, open: res.open, big: (wrap && wrap.querySelector('.si-lvbig') || {}).textContent } : null; };   // for tests
  function finish() { note(1175, 0, 0.35); close(); }

  // ---- when: a new game, once its page is up; a saved game from before a major version: the old level question
  function go() { undawn(); root.KW_QUIET = false; if (root.KW_RIDES && root.KW_RIDES.firstNow) root.KW_RIDES.firstNow(); }
  function start() {
    const need = root.KW_START ? root.KW_START.need() : 'fresh';
    if (again && !force && need === 'again') { pagesOnly = true; open(); return; }   // a major version: the overview pages again, then the level question (its words kept)
    if (!fresh && need !== 'fresh') { go(); return; }   // (a game with no start yet gets it, even where these pages were seen once before)
    if (lands) land(); else open();
  }
  {   // (always asked: the game itself knows best whether its start is still to come, KW_START.need)
    if (document.readyState === 'complete') setTimeout(start, 300);
    else root.addEventListener('load', function () { setTimeout(start, 300); });
  }
  // "Start over" in the game: a new beginning, so this comes again.
  root.addEventListener('kw-start-over', function () { root.KW_QUIET = true; setTimeout(lands ? land : open, 300); });
})(typeof self !== 'undefined' ? self : this);
