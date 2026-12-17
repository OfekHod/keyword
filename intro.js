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
  const MIN = 5, RUN = 3, CAP = 15, TOP = 3;
  // words of a course's list that make a poor test of a level (a past form, a word from a song, a compound of the notes)
  const SKIP = {};
  ['gab', 'Wetterhexe', 'Eiszeit', 'Hausdach', 'Lauf', 'Leid'].forEach(function (id) { SKIP[id + '@de'] = true; });
  const LOGIC = {
    MIN: MIN, RUN: RUN, CAP: CAP,
    begin: function () { return { lv: 0, seen: 0, run: 0, known: 0, high: -1, end: false }; },
    step: function (s, know, top) {
      top = typeof top === 'number' ? top : TOP;
      const n = s.seen + 1, run = know ? 0 : s.run + 1;
      return { lv: know ? Math.min(top, s.lv + 1) : s.lv, seen: n, run: run, known: s.known + (know ? 1 : 0),
        high: know ? Math.max(s.high, s.lv) : s.high, end: n >= CAP || (n >= MIN && run >= RUN) };
    },
    // the game's start level: nothing known 0 (Beginner), the first words known 1 (A1), A1 words or more known 2 (A2)
    level: function (s) { return s.known ? Math.min(2, s.high + 1) : 0; },
    // the result's line: 0 a fresh start, 1 the basics, 2 a lot, 3 impressive (by the level the check ended at)
    title: function (s) { return !s.known ? 0 : s.lv <= 1 ? 1 : s.lv === 2 ? 2 : 3; },
    // The words of each level, from the course's own data: 0 its first words (core.js), 1 A1, 2 A2, 3 the hardest (B1 where the
    // course has it, else the hardest and longest A2 words). A course without levels: by the words' difficulty (0 to 3).
    // Single real words only (no phrases), short enough for a card; o.n of each (shuffled with o.rng).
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
      let T = [[], [], [], []];
      if (!o.levels) ws.forEach(function (w) { T[Math.max(0, Math.min(3, Math.round(diff(w))))].push(w); });
      else {
        let a2 = [];
        ws.forEach(function (w) {
          const d = diff(w);
          if (d === 0) T[0].push(w);
          else if (w.lvl === 'B1' || w.lvl === 'B2') T[3].push(w);
          else if (w.lvl === 'A1' && !w.a2new) T[1].push(w);
          else a2.push(w);
        });
        if (T[0].length < 5) {   // no first words in the course: its easiest A1 words
          const easy = T[1].filter(function (w) { return diff(w) <= 1; });
          if (easy.length >= 5) { T[0] = T[0].concat(easy); T[1] = T[1].filter(function (w) { return diff(w) > 1; }); }
        }
        if (T[3].length < 5) {   // no B1: the hardest A2 words, the longest first
          a2 = a2.sort(function (a, b) { return (diff(b) - diff(a)) || (len(b.de) - len(a.de)); });
          const k = Math.max(5, Math.floor(a2.length / 4));
          T[3] = T[3].concat(a2.slice(0, k));
          a2 = a2.slice(k);
        }
        T[2] = a2;
      }
      T = T.map(function (list) {
        return list.map(function (w) { return [rng(), w]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, N).map(function (x) { return x[1]; });
      });
      return T;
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
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  let again = false, saved = null;   // a major version of the start (KW_RESET, starter.js): a saved game gets the old level question
  try { saved = JSON.parse(read(CO.store) || 'null'); again = !!saved && ((+saved.resetV || 0) < (root.KW_RESET || 1) || !!saved.needStart); } catch (e) { again = false; }
  const fresh = force || !(read(SEEN) || read(CO.store));   // not seen before, and no progress yet
  if (fresh || again) root.KW_QUIET = true;   // the game says no word while this covers its first card

  const T = root.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  const L = { l: CO.name };

  const css = document.createElement('style');
  css.textContent = [
    '.kw-intro-full { position: fixed; inset: 0; z-index: 45; color: var(--ink, #222); display: flex; flex-direction: column; align-items: center; box-sizing: border-box; text-align: center; overflow: hidden;',
    ' padding: calc(22px + env(safe-area-inset-top)) 20px calc(18px + env(safe-area-inset-bottom)); font-size: 16px; line-height: 1.4;',
    ' background: radial-gradient(ellipse at 50% 30%, color-mix(in srgb, var(--accent, #748ffc) 10%, var(--bg, #f6f5f1)), var(--bg, #f6f5f1) 70%); }',
    '.kw-intro-full * { box-sizing: border-box; }',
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
    '.kw-intro-full .si-emo { display: flex; gap: 12px; margin-bottom: 26px; }',
    '.kw-intro-full .si-emo .si-wcard { min-width: 0; padding: 14px; font-size: 30px; line-height: 1.2; }',
    '.kw-intro-full .si-ring { display: block; }',
    '.kw-intro-full .si-ring circle.fill { animation: kwSiFill 2.2s .4s cubic-bezier(.3, .7, .3, 1) both; transform: rotate(-90deg); transform-origin: 75px 75px; }',
    '.kw-intro-full .si-dots { display: flex; gap: 6px; justify-content: center; margin: 14px 0; flex: none; direction: ltr; }',
    '.kw-intro-full .si-dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--line, #ddd); transition: all .3s; }',
    '.kw-intro-full .si-dots i.on { width: 20px; border-radius: 4px; background: var(--accent, #3b5bdb); }',
    '.kw-intro-full .si-go { position: relative; overflow: hidden; flex: none; height: 56px; border-radius: 16px; border: 0; width: 100%; background: var(--accent, #3b5bdb); color: #fff; font: inherit; font-weight: 800; font-size: 19px; cursor: pointer; animation: kwSiPulse 2s 1.2s infinite; }',
    '.kw-intro-full .si-go::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255, 255, 255, .4), transparent); animation: kwSiShine 3.2s 1.5s infinite; pointer-events: none; }',
    // the level check
    '.kw-intro-full .si-cap { font-size: 12px; font-weight: 800; letter-spacing: .12em; color: var(--accent, #3b5bdb); }',
    '.kw-intro-full .si-check h2.si-big { font-size: 26px; margin-top: 6px; }',
    '.kw-intro-full .si-check p.si-sub { font-size: 14px; margin: 4px 0 22px; }',
    '.kw-intro-full .si-stack { position: relative; width: 250px; max-width: 100%; height: 190px; flex: none; direction: ltr; }',
    '.kw-intro-full .si-sc { position: absolute; inset: 0; border-radius: 22px; background: var(--card, #fff); border: 2px solid var(--line, #ddd); display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden;',
    ' transition: transform .45s cubic-bezier(.2, .8, .2, 1), opacity .45s, border-color .3s; user-select: none; -webkit-user-select: none; }',
    '.kw-intro-full .si-sc.top { touch-action: none; cursor: grab; box-shadow: 0 10px 26px -10px rgba(0, 0, 0, .35); }',
    '.kw-intro-full .si-sc.drag { transition: none; cursor: grabbing; }',
    '.kw-intro-full .si-sc b { display: block; max-width: 100%; font-size: 23px; color: var(--ink, #222); padding: 0 14px; text-align: center; line-height: 1.15; white-space: nowrap; overflow: hidden; unicode-bidi: isolate; }',
    '.kw-intro-full .si-sc.back { transform: translateY(14px) scale(.93); opacity: .55; }',
    '.kw-intro-full .si-sc.back2 { transform: translateY(26px) scale(.86); opacity: .25; }',
    '.kw-intro-full .si-sc.outR { transform: translateX(330px) rotate(18deg) !important; opacity: 0; border-color: #37b24d; }',
    '.kw-intro-full .si-sc.outL { transform: translateX(-330px) rotate(-18deg) !important; opacity: 0; border-color: #f08a24; }',
    '.kw-intro-full .si-sc .si-hint { position: absolute; bottom: 14px; font-size: 12px; color: var(--muted, #777); letter-spacing: .06em; }',
    '.kw-intro-full .si-sc .si-stamp { position: absolute; top: 14px; padding: 2px 9px; border-radius: 8px; border: 2px solid; font-size: 13px; font-weight: 800; letter-spacing: .08em; opacity: 0; }',
    '.kw-intro-full .si-sc .si-stamp.k { left: 14px; color: #2f9e44; border-color: #37b24d; transform: rotate(-10deg); }',
    '.kw-intro-full .si-sc .si-stamp.n { right: 14px; color: #e8590c; border-color: #f08a24; transform: rotate(10deg); }',
    '.kw-intro-full .si-lvl { display: flex; gap: 4px; justify-content: center; margin-top: 10px; direction: ltr; }',
    '.kw-intro-full .si-lvl span { width: 30px; height: 5px; border-radius: 3px; background: var(--line, #ddd); transition: background .5s; }',
    '.kw-intro-full .si-lvl span.on { background: linear-gradient(90deg, #748ffc, #9775fa); }',
    '.kw-intro-full .si-count { font-size: 12px; color: var(--muted, #777); margin-top: 6px; }',
    '.kw-intro-full .si-btns { display: flex; gap: 10px; flex: none; direction: ltr; }',
    '.kw-intro-full .si-sb { flex: 1; min-width: 0; height: 54px; border-radius: 16px; font: inherit; font-weight: 800; font-size: 16px; cursor: pointer; padding: 0 6px; }',
    '.kw-intro-full .si-sb.no { border: 2px solid #f08a2466; background: #f08a2414; color: #e8590c; }',
    '.kw-intro-full .si-sb.yes { border: 2px solid #37b24d66; background: #37b24d14; color: #2f9e44; }',
    '@media (prefers-color-scheme: dark) { .kw-intro-full .si-sb.no { color: #ffb070; } .kw-intro-full .si-sb.yes { color: #69db7c; } }',
    '.kw-intro-full .si-hooks { display: none; }',
    'html[dir="rtl"] .kw-intro-full .si-cap, html[dir="rtl"] .kw-intro-full .si-tag, html[dir="rtl"] .kw-intro-full .si-hint, html[dir="rtl"] .kw-intro-full .si-stamp { letter-spacing: 0; }',
    // the result
    '.kw-intro-full .si-goal { font-size: 44px; line-height: 1.2; }',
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
    '@media (max-height: 600px) { .kw-intro-full h2.si-big { font-size: 26px; } .kw-intro-full .si-check h2.si-big { font-size: 22px; } .kw-intro-full .si-check p.si-sub { margin-bottom: 14px; }',
    ' .kw-intro-full .si-stack { height: 160px; } .kw-intro-full .si-faces, .kw-intro-full .si-emo { margin-bottom: 18px; } .kw-intro-full .si-go { height: 50px; } .kw-intro-full .si-sb { height: 48px; } }',
    '@media (prefers-reduced-motion: reduce) { .kw-intro-full .si-r, .kw-intro-full .si-p, .kw-intro-full .si-go, .kw-intro-full .si-go::after, .kw-intro-full .si-wcard.fr, .kw-intro-full .si-face { animation: none; } }'
  ].join('\n');
  document.head.appendChild(css);

  // ---- the little notes (the game's sound setting: a muted game plays none)
  let actx = null;
  function note(hz, at, len) {
    try {
      const sv = JSON.parse(read(CO.store) || 'null');
      if (sv && (sv.muted || sv.sound === false)) return;
      const C = root.AudioContext || root.webkitAudioContext;
      if (!C || !hz) return;
      const a = actx || (actx = new C());
      if (a.state === 'suspended') a.resume();
      const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
      o.type = 'sine'; o.frequency.value = hz;
      g.gain.setValueAtTime(0, t + at); g.gain.linearRampToValueAtTime(0.08, t + at + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + at + len);
      o.connect(g); g.connect(a.destination); o.start(t + at); o.stop(t + at + len + 0.05);
    } catch (e) { /* no sound: nothing lost */ }
  }
  function chord() { [523, 659, 784, 1047].forEach(function (h, k) { note(h, k * 0.09, 0.6); }); }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function delay(e, s) { e.style.animationDelay = s + 's'; return e; }
  // a word too long for its card gets smaller until it fits on one line
  function shrink(b, px) { let f = px; b.style.fontSize = f + 'px'; while (b.scrollWidth > b.clientWidth + 1 && f > 13) { f--; b.style.fontSize = f + 'px'; } }

  let wrap = null, at = 0, keys = null;
  function open() {
    if (wrap) wrap.remove();
    write(SEEN, '1');
    root.KW_QUIET = true;
    wrap = el('div', 'kw-intro-full');
    wrap.setAttribute('role', 'dialog');
    const skip = el('button', 'kw-skip', T('Skip')), inner = el('div', 'si-in'), stage = el('div', 'si-stage'), dots = el('div', 'si-dots'), foot = el('div', 'si-foot');
    skip.type = 'button';
    skip.addEventListener('click', function (e) { e.stopPropagation(); if (at < 4) { note(1047, 0, 0.35); check(); } });
    inner.appendChild(stage); inner.appendChild(dots); inner.appendChild(foot);
    wrap.appendChild(skip); wrap.appendChild(inner);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { wrap.addEventListener(t, function (e) { e.stopPropagation(); }); });
    keys = function (e) {
      if (!wrap) return;
      e.stopPropagation();
      if (e.repeat) return;
      if (at < 4 && e.key === 'Enter') { e.preventDefault(); onGo(); }
      else if (at === 4 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); choose(e.key === 'ArrowRight'); }
      else if (at === 5 && e.key === 'Enter') { e.preventDefault(); finish(); }
    };
    root.addEventListener('keydown', keys, true);
    document.body.appendChild(wrap);
    page(0);
  }
  function close() {
    if (!wrap) return;
    wrap.remove(); wrap = null;
    root.removeEventListener('keydown', keys, true);
    // the card is seen now: its word is said, as it would have been
    root.KW_QUIET = false;
    const hear = document.getElementById('touchHear');
    if (hear) setTimeout(function () { try { hear.click(); } catch (e) { /* no sound: nothing lost */ } }, 150);
  }
  function parts() { const s = wrap.querySelector('.si-stage'), d = wrap.querySelector('.si-dots'), f = wrap.querySelector('.si-foot'); s.textContent = ''; d.textContent = ''; f.textContent = ''; return { s: s, d: d, f: f }; }
  function goButton(f, text) { const b = el('button', 'si-go', text); b.type = 'button'; b.addEventListener('click', function (e) { e.stopPropagation(); onGo(); }); f.appendChild(b); return b; }
  function onGo() { if (at < 3) { note([523, 659, 784][at], 0, 0.35); page(at + 1); } else if (at === 3) { note(1047, 0, 0.35); check(); } else if (at === 5) finish(); }

  // ---- the four pages
  function page(n) {
    at = n;
    const p = parts(), s = p.s, big = el('h2', 'si-big si-r'), sub = el('p', 'si-sub si-r');
    if (n === 0) {
      const faces = el('div', 'si-faces si-r');
      ['🙂', '😶', '🤔'].forEach(function (f, i) { faces.appendChild(el('div', 'si-face', f)).style.animationDelay = (i * 0.4) + 's'; });
      s.appendChild(faces);
      big.textContent = T('Every word\nstarts as a stranger.'); delay(big, 0.2);
      sub.textContent = T("{l} is full of them. Let's change that.", L); delay(sub, 0.4);
    } else if (n === 1) {
      const ex = (root.KW_START && root.KW_START.example && root.KW_START.example()) || { w: 'der Apfel', m: 'apple', cls: '' };
      const card = el('div', 'si-wcard fr'), b = el('b', ex.cls || '', ex.w);
      card.appendChild(el('span', 'si-tag', T('NEW FRIEND'))); card.appendChild(b); card.appendChild(el('span', 'si-m', ex.m));
      b.dir = 'auto';
      s.appendChild(card);
      big.textContent = T('Know it. Write it.\nFriends.'); delay(big, 0.3); big.style.marginTop = '28px';
      sub.textContent = T("Get its meaning, write it once yourself, and it's yours."); delay(sub, 0.5);
    } else if (n === 2) {
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('width', '150'); svg.setAttribute('height', '150'); svg.setAttribute('viewBox', '0 0 150 150'); svg.setAttribute('class', 'si-ring si-p');
      svg.innerHTML = '<circle cx="75" cy="75" r="60" fill="none" stroke="var(--line, #ddd)" stroke-width="10"/>' +
        '<circle class="fill" cx="75" cy="75" r="60" fill="none" stroke="#9775fa" stroke-width="10" stroke-linecap="round" stroke-dasharray="377"/>' +
        '<text x="75" y="86" text-anchor="middle" font-size="34" font-weight="900" fill="currentColor">3</text>';
      s.appendChild(svg);
      big.textContent = T('Close your\nfirst circle.'); delay(big, 0.3); big.style.marginTop = '24px';
      sub.textContent = T('Three friends. Then five. Then a whole country on your map.'); delay(sub, 0.5);
    } else {
      const emo = el('div', 'si-emo');
      ['📖', '🛍️', '🔍'].forEach(function (x, i) { delay(emo.appendChild(el('div', 'si-wcard si-p', x)), i * 0.15); });
      s.appendChild(emo);
      big.textContent = T('Stories. Games.\nNo pressure.'); delay(big, 0.3);
      sub.textContent = T('The game learns you: what you forget comes back, what you know rests.'); delay(sub, 0.5);
    }
    s.appendChild(big); s.appendChild(sub);
    for (let i = 0; i < 4; i++) p.d.appendChild(el('i', i === n ? 'on' : ''));
    goButton(p.f, T(n < 3 ? 'Next' : 'Find my level'));
  }

  // ---- the level check
  let st = null, TI = null, used = null, cur = null, fly = false, newIds = [], knownIds = [];
  function words() {
    const E = root.Engine, K = root.KW_START || {};
    return LOGIC.tiers(root.WORDS || [], { levels: !!K.levels, course: CO.id, diff: function (w) { return typeof w.diff === 'number' ? w.diff : E ? E.difficulty(w) : 1; },
      show: function (w) { return K.show ? K.show(w) : (w.art ? w.art + ' ' : '') + w.de; } });
  }
  function shown(w) { const K = root.KW_START || {}; return K.show ? K.show(w) : (w.art ? w.art + ' ' : '') + w.de; }
  function check() {
    at = 4;
    const skip = wrap.querySelector('.kw-skip');
    if (skip) skip.remove();
    wrap.classList.add('kw-level');
    TI = words(); used = [0, 0, 0, 0]; st = LOGIC.begin(); newIds = []; knownIds = []; fly = false;
    cur = LOGIC.next(TI, used, 0);
    if (!cur) { results(); return; }
    // the old level question's buttons, hidden: a test driver may still pick a level straight away (Beginner, A1, A2)
    const hooks = el('div', 'si-hooks');
    [0, 1, 2].forEach(function (lv) {
      const b = el('button', 'kw-lv', ['Beginner', 'A1', 'A2'][lv]);
      b.type = 'button';
      b.addEventListener('click', function (e) { e.stopPropagation(); if (root.KW_START) root.KW_START.set(lv, null); close(); });
      hooks.appendChild(b);
    });
    wrap.appendChild(hooks);
    drawCheck(true);
  }
  function peekAt(k) {   // the cards behind: the next word of this level, then the next of the level above (as they may come)
    const t = cur.t, up = Math.min(TI.length - 1, t + 1);
    const w = k === 1 ? TI[t][used[t] + 1] : TI[up][used[up] + (up === t ? 2 : 0)];
    return w || null;
  }
  function drawCheck(first) {
    const p = parts(), s = p.s, box = el('div', 'si-check');
    s.appendChild(box);
    s.style.width = '100%';
    const cap = el('div', 'si-cap', T('YOUR LEVEL')), h = el('h2', 'si-big', T(st.seen && st.lv > 0 && st.run === 0 ? 'Nice. A harder one.' : 'Which do you know?'));
    const sub = el('p', 'si-sub', T('Swipe right if you know it, left if not. The game starts at your level.'));
    if (first) { cap.className += ' si-r'; h.className += ' si-r'; sub.className += ' si-r'; }
    box.appendChild(cap); box.appendChild(h); box.appendChild(sub);
    const stack = el('div', 'si-stack');
    box.style.display = 'flex'; box.style.flexDirection = 'column'; box.style.alignItems = 'center'; box.style.width = '100%';
    [peekAt(2), peekAt(1)].forEach(function (w, k) {
      const c = el('div', 'si-sc ' + (k ? 'back' : 'back2'));
      if (w) { const b = el('b', root.KW_START && root.KW_START.cls ? root.KW_START.cls(w) : '', shown(w)); b.dir = 'auto'; c.appendChild(b); }
      stack.appendChild(c);
    });
    const top = el('div', 'si-sc top'), b = el('b', root.KW_START && root.KW_START.cls ? root.KW_START.cls(cur.w) : '', shown(cur.w));
    b.dir = 'auto';
    top.appendChild(el('span', 'si-stamp k', T('KNOW')));
    top.appendChild(el('span', 'si-stamp n', T('NEW')));
    top.appendChild(b);
    top.appendChild(el('span', 'si-hint', T('swipe →  know · ←  new')));
    stack.appendChild(top);
    box.appendChild(stack);
    const lvl = el('div', 'si-lvl');
    for (let i = 0; i < 4; i++) lvl.appendChild(el('span', i <= st.lv ? 'on' : ''));
    box.appendChild(lvl);
    box.appendChild(el('div', 'si-count', st.seen < LOGIC.MIN ? T('{n} of 5', { n: st.seen + 1 }) : T('a few more')));
    const row = el('div', 'si-btns'), no = el('button', 'si-sb no', T('← New to me')), yes = el('button', 'si-sb yes', T('I know it →'));
    no.type = yes.type = 'button';
    no.dir = yes.dir = 'ltr';   // the arrows at the outer edges, in a right-to-left page too
    no.addEventListener('click', function (e) { e.stopPropagation(); choose(false); });
    yes.addEventListener('click', function (e) { e.stopPropagation(); choose(true); });
    row.appendChild(no); row.appendChild(yes);
    p.f.appendChild(row);
    stack.querySelectorAll('b').forEach(function (x) { shrink(x, 23); });
    drag(top);
  }
  // A real swipe: the card follows the finger and tilts; let go past the line, it flies off (right: known, left: new)
  function lean(top, dx) {
    top.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)';
    const k = Math.min(1, Math.abs(dx) / 90);
    top.style.borderColor = dx > 0 ? 'rgba(55, 178, 77, ' + k + ')' : dx < 0 ? 'rgba(240, 138, 36, ' + k + ')' : '';
    top.querySelector('.si-stamp.k').style.opacity = dx > 0 ? k : 0;
    top.querySelector('.si-stamp.n').style.opacity = dx < 0 ? k : 0;
  }
  function drag(top) {
    let sx = null, dx = 0, id = null;
    top.addEventListener('pointerdown', function (e) {
      if (fly) return;
      sx = e.clientX; dx = 0; id = e.pointerId;
      try { top.setPointerCapture(id); } catch (x) { /* fine */ }
      top.classList.add('drag');
    });
    top.addEventListener('pointermove', function (e) {
      if (sx === null || e.pointerId !== id) return;
      dx = e.clientX - sx;
      lean(top, dx);
    });
    const up = function (e) {
      if (sx === null || e.pointerId !== id) return;
      sx = null;
      top.classList.remove('drag');
      if (Math.abs(dx) > Math.min(90, top.offsetWidth * 0.3)) { choose(dx > 0); return; }
      top.style.transform = ''; top.style.borderColor = '';
      top.querySelectorAll('.si-stamp').forEach(function (x) { x.style.opacity = 0; });
    };
    top.addEventListener('pointerup', up);
    top.addEventListener('pointercancel', up);
  }
  root.kwStartPeek = function (dx) { const top = wrap && wrap.querySelector('.si-sc.top'); if (top) { top.classList.add('drag'); lean(top, dx); } return !!top; };   // for tests: a card held mid-swipe
  function choose(know) {
    if (fly || at !== 4 || !cur) return;
    fly = true;
    note(know ? 880 : 523, 0, 0.25);
    const top = wrap.querySelector('.si-sc.top');
    if (top) { top.classList.remove('drag'); top.style.transform = ''; top.classList.add(know ? 'outR' : 'outL'); }
    const w = cur.w;
    setTimeout(function () {
      if (!wrap) return;
      (know ? knownIds : newIds).push(w.id);
      used[cur.t]++;
      st.lv = cur.t;   // (the level of the word shown, should its own have run out)
      const was = st.lv;
      st = LOGIC.step(st, know, TI.length - 1);
      cur = st.end ? null : LOGIC.next(TI, used, st.lv);
      fly = false;
      if (!cur) { chord(); results(); return; }
      if (st.lv > was) { note(1047, 0.05, 0.3); note(1319, 0.12, 0.4); }
      drawCheck(false);
    }, 420);
  }

  // ---- the result: the level found, the first circle's words, and the game starts there
  function results() {
    at = 5;
    wrap.classList.remove('kw-level');
    const hooks = wrap.querySelector('.si-hooks');
    if (hooks) hooks.remove();
    let first = newIds.slice(-5);
    if (!first.length && TI) {   // nothing new to the player: the next words of the level reached
      for (let i = 0; i < 5; i++) { const nx = LOGIC.next(TI, used, st.lv); if (!nx) break; first.push(nx.w.id); used[nx.t]++; }
    }
    const all = first.concat(newIds.filter(function (id) { return first.indexOf(id) < 0; }));
    if (root.KW_START) root.KW_START.set(LOGIC.level(st), { newIds: all, knownIds: knownIds });
    const p = parts(), s = p.s, by = {};
    (root.WORDS || []).forEach(function (w) { by[w.id] = w; });
    s.appendChild(el('div', 'si-goal si-p', '🎯'));
    const h = el('h2', 'si-big si-r', T(['A fresh start.', 'You know the basics.', 'You know a lot.', 'Impressive.'][LOGIC.title(st)]));
    h.style.marginTop = '10px';
    s.appendChild(h);
    s.appendChild(delay(el('p', 'si-sub si-r', T('Your first circle starts with:')), 0.2));
    const chips = delay(el('div', 'si-chips si-r'), 0.4);
    first.forEach(function (id) { const w = by[id]; if (!w) return; const c = el('span', 'si-chip ' + (root.KW_START && root.KW_START.cls ? root.KW_START.cls(w) : ''), shown(w)); c.dir = 'auto'; chips.appendChild(c); });
    s.appendChild(chips);
    s.appendChild(delay(el('p', 'si-sub si-small si-r', T('The game keeps adjusting as you play.')), 0.6));
    goButton(p.f, T('Meet your first word'));
  }
  function finish() { note(1175, 0, 0.35); close(); }

  // ---- when: a new game, once its page is up; a saved game from before a major version: the old level question
  function go() { root.KW_QUIET = false; }
  function start() {
    const need = root.KW_START ? root.KW_START.need() : 'fresh';
    if (again && !force && need === 'again') { if (root.KW_LEVEL_ASK) root.KW_LEVEL_ASK(go); else go(); return; }
    if (!fresh) { go(); return; }
    open();
  }
  if (fresh || again) {
    if (document.readyState === 'complete') setTimeout(start, 300);
    else root.addEventListener('load', function () { setTimeout(start, 300); });
  }
  // "Start over" in the game: a new beginning, so this comes again.
  root.addEventListener('kw-start-over', function () { root.KW_QUIET = true; setTimeout(open, 300); });
})(typeof self !== 'undefined' ? self : this);
