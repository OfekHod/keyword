// KeyWord courses: which language is being learned (German or Hebrew), chosen with a flag.
// Loaded after the data files and before app.js. It decides the course, shows the chooser on a
// first visit, and for the Hebrew course puts the Hebrew word list and groups in the place where
// app.js looks for its data (window.WORDS, window.GROUPS …), with everything German-only emptied.
//
// Storage: 'keyword.course' holds 'de' or 'he'. German progress stays in 'keyword.v1' (as before
// courses existed); Hebrew progress is kept apart in 'keyword.he.v1'. Switching course reloads the
// page (a first visit's flag does not: startHere); neither save is touched by the other course.
(function (root) {
  'use strict';
  const KEY = 'keyword.course';
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  const COURSES = {
    de: { id: 'de', he: false, name: 'German', store: 'keyword.v1' },
    he: { id: 'he', he: true, name: 'Hebrew', store: 'keyword.he.v1' },
    es: { id: 'es', he: false, name: 'Spanish', store: 'keyword.es.v1' },
    // English for German speakers: the German course turned around (en-words.js). ui: the game talks German (KW_UI_LANG).
    en: { id: 'en', he: false, name: 'English', store: 'keyword.en.v1', ui: 'de', who: 'für Deutschsprachige' },
    // English for Hebrew speakers: the Hebrew course turned around (eh-words.js). The game talks Hebrew, right to left (ui-he.js);
    // lang: the language learned (its voice, its keys), ml: the language of the meanings.
    eh: { id: 'eh', he: false, name: 'English', store: 'keyword.eh.v1', ui: 'he', lang: 'en', ml: 'he', who: 'לדוברי עברית' }
  };
  // (the owner) taken out: the flag stays, grey, and cannot be tapped. Its content is gone (git history has it); a player's save of
  // it stays where it was (keyword.<id>.v1), and one who was on it is asked for a language again.
  const OFF = { el: 'Greek', ru: 'Russian', pl: 'Polish' };
  const ORDER = ['de', 'es', 'he', 'el', 'ru', 'pl', 'en', 'eh'];
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }

  // (the owner) a link per language (de/, es/, he/ … : ?l=de): the game opens in that language, no question asked (a game
  // already on in another language switches to it: each keeps its own progress). The address is tidied afterwards.
  const LINK = { de: 'de', es: 'es', he: 'he', il: 'he', en: 'en', eh: 'eh' };
  const lq = (/[?&]l=([a-z]{2})\b/i.exec(location.search) || [])[1];
  if (lq && LINK[lq.toLowerCase()]) {
    write(KEY, LINK[lq.toLowerCase()]);
    write('keyword.reset', String(root.KW_RESET || 1));
    try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])l=[a-z]{2}&?/i, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {}
  }
  let id = read(KEY), pending = false;
  if (!COURSES[id]) {
    // No course chosen yet. A player from before courses existed has a German save: that is
    // the German course, and it loads untouched. Anyone else is asked.
    // (its language asked again, KW_FRESH in index.html: the question, whatever the other courses' saves)
    if (!OFF[id] && read(COURSES.de.store) && (+read('keyword.reset') || 0) >= (root.KW_RESET || 1)) { id = 'de'; write(KEY, id); }
    else { id = 'de'; pending = true; }
  }
  // A major version of the start (KW_RESET, starter.js) asks for the language again, once
  const RESET = root.KW_RESET || 1;
  if (!pending && (+read('keyword.reset') || 0) < RESET) pending = true;
  const course = Object.assign({ pending: pending }, COURSES[id]);
  if (!pending) document.documentElement.classList.remove('kw-boot');   // (a save with no language key: the German course, shown)
  // The language the game talks in: 'de' in the English course (the UI text table reads window.KW_UI_LANG).
  if (!pending && course.ui) { root.KW_UI_LANG = course.ui; if (root.KW_T && root.KW_T.setLang) root.KW_T.setLang(course.ui); }   // the page so far in German before its first paint

  const FLAG = {
    de: '<svg viewBox="0 0 5 3" preserveAspectRatio="none"><rect width="5" height="1" fill="#1f1f1f"/><rect y="1" width="5" height="1" fill="#dd0000"/><rect y="2" width="5" height="1" fill="#ffce00"/></svg>',
    es: '<svg viewBox="0 0 4 4" preserveAspectRatio="none"><rect width="4" height="4" fill="#c60b1e"/><rect y="1" width="4" height="2" fill="#ffc400"/></svg>',
    he: '<svg viewBox="0 0 220 160"><rect width="220" height="160" fill="#fff"/><rect y="15" width="220" height="25" fill="#0038b8"/><rect y="120" width="220" height="25" fill="#0038b8"/>' +
      '<g fill="none" stroke="#0038b8" stroke-width="5.5"><path d="M110 51l25.1 43.5h-50.2z"/><path d="M110 109l25.1-43.5h-50.2z"/></g></svg>',
    el: '<svg viewBox="0 0 27 18" preserveAspectRatio="none"><rect width="27" height="18" fill="#0d5eaf"/><g fill="#fff"><rect y="2" width="27" height="2"/><rect y="6" width="27" height="2"/><rect y="10" width="27" height="2"/><rect y="14" width="27" height="2"/></g>' +
      '<rect width="10" height="10" fill="#0d5eaf"/><rect y="4" width="10" height="2" fill="#fff"/><rect x="4" width="2" height="10" fill="#fff"/></svg>',
    ru: '<svg viewBox="0 0 3 3" preserveAspectRatio="none"><rect width="3" height="1" fill="#fff"/><rect y="1" width="3" height="1" fill="#0039a6"/><rect y="2" width="3" height="1" fill="#d52b1e"/></svg>',
    pl: '<svg viewBox="0 0 2 2" preserveAspectRatio="none"><rect width="2" height="1" fill="#fff"/><rect y="1" width="2" height="1" fill="#dc143c"/></svg>',
    // England: the St George's cross (an SVG: the flag emoji does not show on every phone)
    en: '<svg viewBox="0 0 50 30" preserveAspectRatio="none"><rect width="50" height="30" fill="#fff"/><rect x="21" width="8" height="30" fill="#ce1124"/><rect y="11" width="50" height="8" fill="#ce1124"/></svg>'
  };
  FLAG.eh = FLAG.en;   // English for Hebrew speakers: the same cross (its line under the name tells them apart)
  const GEORGE = 'linear-gradient(90deg, transparent 0 42%, #ce1124 42% 58%, transparent 58%), linear-gradient(#fff 0 36%, #ce1124 36% 64%, #fff 64%)';
  const STAR_HE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 14'%3E%3Cg fill='none' stroke='%230038b8' stroke-width='1.3'%3E%3Cpath d='M12 1.6l4.68 8.1H7.32z'/%3E%3Cpath d='M12 12.4l4.68-8.1H7.32z'/%3E%3C/g%3E%3C/svg%3E\")";
  const CORNER_HE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 58 34'%3E%3Crect width='58' height='34' fill='%23fff'/%3E%3Crect y='3' width='58' height='5' fill='%230038b8'/%3E%3Crect y='26' width='58' height='5' fill='%230038b8'/%3E%3Cg fill='none' stroke='%230038b8' stroke-width='1.4'%3E%3Cpath d='M29 10l6.06 10.5h-12.12z'/%3E%3Cpath d='M29 24l6.06-10.5h-12.12z'/%3E%3C/g%3E%3C/svg%3E\")";

  const css = document.createElement('style');
  css.textContent =
    '.box-flag.es, .lang-flag.es { background: linear-gradient(#c60b1e 0 25%, #ffc400 25% 75%, #c60b1e 75%); }' +
    '.box-flag.el, .lang-flag.el { background: linear-gradient(#0d5eaf 0 11.1%, #fff 11.1% 22.2%, #0d5eaf 22.2% 33.3%, #fff 33.3% 44.4%, #0d5eaf 44.4% 55.5%, #fff 55.5% 66.6%, #0d5eaf 66.6% 77.7%, #fff 77.7% 88.8%, #0d5eaf 88.8%); }' +
    '.box-flag.ru, .lang-flag.ru { background: linear-gradient(#fff 0 33.3%, #0039a6 33.3% 66.6%, #d52b1e 66.6%); }' +
    '.box-flag.pl, .lang-flag.pl { background: linear-gradient(#fff 0 50%, #dc143c 50%); }' +
    // the English course: its English side under the St George's cross
    'body.course-en .box-flag.en, body.course-en .lang-flag.en, body.course-eh .box-flag.en, body.course-eh .lang-flag.en { background: ' + GEORGE + '; }' +
    // who an English course is for, under its name in the chooser
    '.course-pick .cp-flag .cp-who { font-size: 12px; font-weight: 500; color: var(--muted, #777); margin-top: -8px; line-height: 1.2; }' +
    // the English course's question, in German, over the flags
    '.course-pick .cp-ask { position: fixed; inset: 0; z-index: 2; display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; background: rgba(20, 24, 40, .45); }' +
    '.course-pick .cp-ask > div { background: var(--card, #fff); color: var(--ink, #222); border-radius: 18px; padding: 22px 20px 18px; max-width: 360px; width: 100%; box-sizing: border-box; box-shadow: 0 12px 40px rgba(0,0,0,.25); display: flex; flex-direction: column; align-items: center; gap: 16px; }' +
    '.course-pick .cp-ask svg { width: 84px; aspect-ratio: 5 / 3; border-radius: 6px; box-shadow: 0 0 0 1px rgba(0,0,0,.14); display: block; }' +
    '.course-pick .cp-ask p { margin: 0; color: var(--ink, #222); font-size: 17px; line-height: 1.45; }' +
    '.course-pick .cp-ask .cp-btns { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }' +
    '.course-pick .cp-ask button { font: inherit; font-size: 17px; font-weight: 650; cursor: pointer; border-radius: 12px; padding: 11px 22px; border: 2px solid var(--line, #ddd); background: var(--card, #fff); color: var(--ink, #222); }' +
    '.course-pick .cp-ask button.go { background: var(--accent, #4a67d6); border-color: var(--accent, #4a67d6); color: #fff; }' +
    '.gkb button[data-k="ο"].art { color: var(--g-der); } .gkb button[data-k="η"].art { color: var(--g-die); } .gkb button[data-k="το"].art { color: var(--g-das); }' +
    '.course-pick .cp-flag { width: 140px !important; max-width: 27vw !important; padding: 14px 12px 12px !important; font-size: 17px !important; }' +
    '.course-pick.cp-go { background: linear-gradient(#5aa5e6, #9fd0f3 40%, #dff0f6 75%, #ffeed2) !important; pointer-events: none; }' +
    '.course-pick > * { transition: opacity .2s; } .course-pick.cp-go > * { opacity: 0; }' +
    '.course-pick .cp-row { gap: 14px !important; max-width: 560px; }' +
    '.kb-legend { font-size: 12.5px; color: var(--muted); }' +
    '.gkb button[data-k="el"] { color: var(--g-der); } .gkb button[data-k="la"] { color: var(--g-die); }' +
    '.box-flag.he { background: ' + CORNER_HE + ' center / 100% 100% no-repeat; }' +
    '.lang-flag.he { background: ' + STAR_HE + ' center / auto 54% no-repeat, linear-gradient(#fff 0 8%, #0038b8 8% 21%, #fff 21% 79%, #0038b8 79% 92%, #fff 92%); border-bottom: 1px solid #dfe3ee; }' +
    '.course-pick { position: fixed; inset: 0; z-index: 50; background: var(--bg, #f6f5f1); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; padding: 24px; box-sizing: border-box; text-align: center; }' +
    '.course-pick h1 { margin: 0; font-size: 26px; font-weight: 700; color: var(--ink, #222); }' +
    '.course-pick p { margin: 0; color: var(--muted, #777); font-size: 15px; }' +
    '.course-pick .cp-row { display: flex; gap: 22px; flex-wrap: wrap; justify-content: center; }' +
    '.course-pick .cp-flag { font: inherit; cursor: pointer; background: var(--card, #fff); color: var(--ink, #222); border: 2px solid var(--line, #ddd); border-radius: 16px; padding: 18px 18px 14px; width: 170px; max-width: 28vw; display: flex; flex-direction: column; align-items: center; gap: 12px; font-size: 19px; font-weight: 650; }' +
    '.course-pick .cp-flag:hover, .course-pick .cp-flag:focus-visible { border-color: var(--accent, #4a67d6); outline: none; }' +
    '.course-pick .cp-flag.now { border-color: var(--accent, #4a67d6); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent, #4a67d6) 22%, transparent); }' +
    '.course-pick .cp-flag svg { width: 100%; aspect-ratio: 11 / 8; border-radius: 8px; box-shadow: 0 0 0 1px rgba(0,0,0,.14); display: block; }' +
    '.course-pick .cp-flag small { font-size: 13px; font-weight: 500; color: var(--muted, #777); }' +
    // seven flags: three in a row on a phone, and never cut off at the top (scrolls if it must)
    '.course-pick { overflow-y: auto; justify-content: safe center; }' +
    '@media (max-width: 480px) { .course-pick { padding: 16px; gap: 18px; } .course-pick .cp-row { gap: 10px !important; } .course-pick h1 { font-size: 23px; } }' +
    '@media (max-width: 380px) { .course-pick .cp-flag { max-width: 25vw !important; padding: 10px 8px 9px !important; font-size: 15px !important; gap: 8px; } .course-pick .cp-row { gap: 8px !important; } }' +
    // (the owner) the same sunrise station as the start (intro.js, pics/start): the question on the sign, the languages as cards
    '.course-pick { z-index: 951; background: linear-gradient(180deg, rgba(39, 33, 92, .15), transparent 40%), url(pics/start/back.webp) 62% 100% / cover no-repeat #5b3f8f; --ink: #2b2350; --card: #fffaf0; --line: #fff; --muted: #7a6f92; }' +
    '.course-pick h1 { color: #fff; font-size: 25px; font-weight: 900; line-height: 1.2; text-shadow: none; padding: 14px 24px; border-radius: 16px; background: linear-gradient(180deg, #2a5fb0, #1b4585); border: 4px solid #fff; box-shadow: 0 16px 34px -10px rgba(30, 10, 60, .75); max-width: 420px; }' +
    '.course-pick > p { color: #fff; font-weight: 600; text-shadow: 0 1px 8px rgba(40, 15, 70, .8); max-width: 420px; background: rgba(40, 20, 70, .42); padding: 8px 16px; border-radius: 14px; }' +
    '.course-pick .cp-flag { border: 3px solid #fff; border-radius: 20px; font-weight: 800; box-shadow: 0 5px 0 #d9b98a, 0 14px 22px -8px rgba(40, 15, 70, .6); transition: transform .1s, box-shadow .1s; animation: cpIn .5s cubic-bezier(.3, 1.4, .5, 1) both; }' +
    '.course-pick .cp-flag:active { transform: translateY(4px); box-shadow: 0 1px 0 #d9b98a; }' +
    '.course-pick .cp-flag:nth-child(n+4) { animation-delay: .08s; } .course-pick .cp-flag:nth-child(n+7) { animation-delay: .16s; }' +
    '.course-pick .cp-flag:hover, .course-pick .cp-flag:focus-visible, .course-pick .cp-flag.now { border-color: #ffc53a; } .course-pick .cp-flag.now { box-shadow: 0 0 0 4px rgba(255, 197, 58, .5), 0 14px 22px -8px rgba(40, 15, 70, .6); }' +
    '.course-pick .cp-who { max-width: 100%; font-size: 10.5px !important; line-height: 1.15; overflow-wrap: anywhere; hyphens: auto; color: #7a6f92; margin-top: -6px; }' +
    '.course-pick .cp-cancel { color: #fff !important; font-weight: 700; text-shadow: 0 1px 8px rgba(40, 15, 70, .8); }' +
    '.course-pick .cp-flag.off { cursor: default; pointer-events: none; filter: grayscale(1); background: #d9d6dd; border-color: #e9e7ec; color: #8a8592; box-shadow: none; } .course-pick .cp-flag.off svg { opacity: .45; }' +
    '@keyframes cpIn { from { opacity: 0; transform: translateY(24px) scale(.85); } to { opacity: 1; transform: none; } }' +
    '@media (prefers-reduced-motion: reduce) { .course-pick .cp-flag { animation: none; } }' +
    '.course-pick .cp-cancel { font: inherit; font-size: 15px; background: none; border: 0; color: var(--muted, #777); cursor: pointer; text-decoration: underline; }' +
    // Hebrew on the card and in the box
    '.translit { color: var(--muted); font-size: 17px; font-style: italic; margin: 0 0 4px; letter-spacing: .01em; }' +
    '.translit[hidden] { display: none; }' +
    'body.phone .translit { font-size: 14px; margin: 0 0 2px; }' +
    '.field[hidden], #tabs button[hidden], #pasteBox[hidden] { display: none !important; }' +
    'body.course-he #prompt, body.course-he #typedRow, body.course-he #correctRow { text-align: left; }' +
    '.notes b[dir="rtl"] { font-size: 1.35em; font-weight: 600; }' +
    '.notes .tr { color: var(--muted); font-style: italic; }' +
    'body.course-he .prompt, body.course-he .gcard b, body.course-he .wordlist .row > span:nth-child(2) { font-family: "Segoe UI", "Arial Hebrew", "Noto Sans Hebrew", Arial, sans-serif; }' +
    'body.course-he .prompt:not(.listening):not(.sentence) { line-height: 1.5; }' +
    'input.answer[dir="rtl"] { text-align: right; }' +
    '.type-marks[dir="rtl"] { justify-content: flex-start; }' +
    '.hint-prefix.rtl { left: auto; direction: rtl; }' +
    // the phone keyboard: Latin rows or Hebrew rows, never both
    '.gkb .r.heb { display: none; direction: ltr; }' +
    '.gkb.he .r.heb { display: flex; }' +
    '.gkb.he .r.lat { display: none; }' +
    '.gkb .r.heb.top button { height: 40px; background: color-mix(in srgb, var(--ink) 5%, var(--card)); }' +
    '.gkb .r.heb.r1 { padding: 0 10%; }' +
    '.gkb .r.heb .ch { font-size: 23px; }';
  document.head.appendChild(css);

  // The chooser: two flags. On a first visit it is all there is; later it opens from the menu.
  function choose(next) {
    if (!COURSES[next]) return;
    const same = next === course.id && !course.pending;
    write(KEY, next);
    write('keyword.reset', String(RESET));
    if (same) { close(); return; }
    if (!(course.pending && startHere(next))) location.reload();
  }
  // (the owner) a first visit: the flag tapped starts the game on this very page. A phone lets a page speak only after a tap on it, and
  // a page opened again has had none: the plane came down in silence. So with no language yet and a landing's course with no save, the scripts after this one
  // are kept unread in a <template> (the parser puts the rest of the page in it); the flag of such a course runs this
  // file again, now with its course, and then them, in their order, as an opening page would. Anything amiss: the page opens again.
  const HERE = { de: 1, he: 1, es: 1 }, src = (document.currentScript || {}).src;
  if (pending && src && document.readyState === 'loading' && !COURSES[read(KEY)] && Object.keys(HERE).some(function (c) { return !read(COURSES[c].store); })) {
    document.write('<template id="kw-late">');
    root.addEventListener('load', function () { try { planeOn.made = planeSounds(); } catch (e) { /* made at the tap */ }   // fetched meanwhile, so the tap does not wait for them
      const t = document.getElementById('kw-late');
      if (t) t.content.querySelectorAll('script[src]').forEach(function (x) { const p = document.createElement('link'); p.rel = 'preload'; p.as = 'script'; p.href = x.getAttribute('src'); document.head.appendChild(p); });
    }, { once: true });
  }
  // the sentences' living scenes (scenes-<c>.js), where the course has them, read before live.js; startHere brings them itself
  const scenesOf = function (c) { return /^(de|es|he)$/.test(c) && src ? src.replace('course.js', 'scenes-' + c + '.js') : ''; };
  if (!pending && scenesOf(course.id) && document.readyState === 'loading' && !root.KW_STARTS_HERE) document.write('<script src="' + scenesOf(course.id) + '"></' + 'script>');
  // The plane as recordings made here (nothing to fetch): on an iPhone only a recording is sure to be heard at the tap itself, and with the
  // silent switch on. hum: a loop, from the tap till the plane is there; down: the 4.9 s it comes down, its wheels touching at 3.6 s.
  function planeSounds() {
    const F = 11025, make = function (sec, over, at, vol) {   // a rush of air through a filter that opens (at: its pitch, by second)
      const n = Math.round(sec * F), m = Math.round(over * F), y = new Float32Array(n + m), V = new DataView(new ArrayBuffer(44 + n * 2));
      let lo = 0, bd = 0, lo2 = 0, bd2 = 0, top = .0001;
      for (let i = 0; i < n + m; i++) {
        const t = i / F, x = Math.random() * 2 - 1, f = 2 * Math.sin(Math.PI * at(t) / F), touch = over || t < 3.55 ? 0 : Math.exp(-(t - 3.55) * 3.4) * Math.min(1, (t - 3.55) * 40), f2 = 2 * Math.sin(Math.PI * Math.max(300, Math.min(1100, 1100 - (t - 3.55) * 700)) / F);
        lo += f * bd; bd += f * (x - lo - 1.5 * bd); lo2 += f2 * bd2; bd2 += f2 * (x - lo2 - 1.2 * bd2);
        y[i] = (bd + lo * .5) * vol(t) + bd2 * touch * 1.1;
      }
      for (let i = 0; i < m; i++) y[i] = y[i] * Math.sqrt(i / m) + y[n + i] * Math.sqrt(1 - i / m);   // (its end runs into its start: a loop with no seam)
      for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(y[i]));
      const s = function (o, w) { for (let i = 0; i < w.length; i++) V.setUint8(o + i, w.charCodeAt(i)); };
      s(0, 'RIFF'); V.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); V.setUint32(16, 16, true); V.setUint16(20, 1, true); V.setUint16(22, 1, true); V.setUint32(24, F, true); V.setUint32(28, F * 2, true); V.setUint16(32, 2, true); V.setUint16(34, 16, true); s(36, 'data'); V.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) V.setInt16(44 + i * 2, y[i] / top * (over ? .24 : .62) * 32767, true);
      return URL.createObjectURL(new Blob([V.buffer], { type: 'audio/wav' }));
    };
    return { hum: make(3, .6, function () { return 230; }, function () { return 1; }), down: make(4.9, 0, function (t) { return 230 + t * 55; }, function (t) { return Math.min(1, .55 + t * .14) * (t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6) * .8)); }) };
  }
  // the plane is heard from the tap on (landing.js takes it over; nobody does within 20 s, or the page is left: silence)
  function planeOn() {
    const w = planeOn.made || planeSounds(), a = new Audio(w.hum), P = root.KW_PLANE = { down: w.down, ok: false, stop: function () { a.loop = false; clearTimeout(id); try { a.pause(); } catch (e) { /* silent */ } document.removeEventListener('visibilitychange', off); } };
    const off = function () { if (document.hidden) P.stop(); }, id = setTimeout(P.stop, 20000);
    a.loop = true; document.addEventListener('visibilitychange', off);
    const p = a.play(); if (p && p.then) p.then(function () { P.ok = true; }, function () { /* landing.js asks again */ });
  }
  function startHere(next) {
    const t = document.getElementById('kw-late'), list = t && t.content ? Array.from(t.content.querySelectorAll('script[src]'), function (x) { return x.getAttribute('src'); }) : [];
    if (!HERE[next] || read(COURSES[next].store) || !list.length || !src) return false;   // (a course with a save: the page opens again, on it)
    // the tap's leave to speak, kept in this player (landing.js takes it): a moment of silence, played now
    root.KW_TAPPED = true;   // (index.html: a newer version does not open the page again under it: the tap would be lost)
    try { planeOn(); } catch (e) { /* the landing's own sounds */ }
    try {
      const a = root.KW_TAP_SOUND = new Audio('data:audio/wav;base64,' + btoa('RIFF\x44\x03\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x40\x1f\0\0\x40\x1f\0\0\x01\0\x08\0data\x20\x03\0\0' + '\x80'.repeat(800))), p = a.play();
      if (p && p.catch) p.catch(function () { /* the next tap */ });
    } catch (e) { /* the same */ }
    const box = document.querySelector('.course-pick');
    if (box) box.classList.add('cp-go');   // the sky already, till the plane is there
    if (document.readyState === 'complete') run(); else root.addEventListener('load', run, { once: true });   // (tapped very early: once this page is whole)
    return true;
    function run() {
      t.remove();
      Object.defineProperty(document, 'readyState', { configurable: true, get: function () { return 'loading'; } });   // (what waits for the whole page waits for the last of them)
      root.KW_STARTS_HERE = true;
      const all = [src].concat(scenesOf(next) || [], list);
      let left = all.length;
      const one = function () {
        if (--left) return;
        delete document.readyState;
        document.dispatchEvent(new Event('DOMContentLoaded'));
        root.dispatchEvent(new Event('load'));
        if (box) setTimeout(function () { box.remove(); }, 0);   // (intro.js covers the page by now)
      };
      all.forEach(function (u) {
        const s = document.createElement('script');
        s.async = false; s.src = u; s.onload = one;
        s.onerror = function () { if (/^games\//.test(u)) one(); else location.reload(); };   // (a game not there yet is simply missing)
        document.body.appendChild(s);
      });
    }
  }
  function close() { const p = document.querySelector('.course-pick'); if (p) p.remove(); }
  function open(first) {
    close();
    const box = document.createElement('div');
    box.className = 'course-pick';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', T('Choose a language'));
    const h = document.createElement('h1');
    h.textContent = T('Which language do you want to learn?');
    box.appendChild(h);
    const row = document.createElement('div');
    row.className = 'cp-row';
    ORDER.forEach(function (c) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cp-flag' + (!first && c === course.id ? ' now' : '');
      b.dataset.course = c;
      b.innerHTML = FLAG[c];
      b.appendChild(document.createTextNode(T(OFF[c] || COURSES[c].name)));
      if (OFF[c]) { b.disabled = true; b.classList.add('off'); row.appendChild(b); return; }
      if (COURSES[c].who) { const w = document.createElement('span'); w.className = 'cp-who'; w.textContent = COURSES[c].who.replace('Deutschs', 'Deutsch\u00ads'); w.dir = 'auto'; b.appendChild(w); }
      if (!first && c === course.id) { const s = document.createElement('small'); s.textContent = T('you are here'); b.appendChild(s); }
      b.addEventListener('click', function (e) { e.stopPropagation(); if (ASK[c] && c !== course.id) ask(box, c); else choose(c); });
      row.appendChild(b);
    });
    box.appendChild(row);
    const p = document.createElement('p');
    p.textContent = T(first ? 'Each language keeps its own progress. You can switch later from the menu.' : 'Each language keeps its own progress: nothing is lost by switching.');
    box.appendChild(p);
    if (!first) {
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'cp-cancel';
      x.textContent = T('Stay with {l}', { l: T(course.name) });
      x.addEventListener('click', function (e) { e.stopPropagation(); close(); });
      box.appendChild(x);
      box.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') close(); });
    }
    ['pointerdown', 'touchstart', 'touchend', 'click', 'keydown'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(box);
    const f = box.querySelector(first ? '.cp-flag' : '.cp-flag.now');
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
  }
  // The English courses: first a word, in the player's language, of what this course is.
  const ASK = {
    en: { lang: 'de', text: 'Dieser Kurs ist für Deutschsprachige, die Englisch lernen. Die App spricht mit dir auf Deutsch.', back: 'Zurück', go: 'Los geht\'s' },
    eh: { lang: 'he', dir: 'rtl', text: 'הקורס הזה מיועד לדוברי עברית שלומדים אנגלית. המשחק ידבר איתך בעברית.', back: 'חזרה', go: 'יאללה, מתחילים' }
  };
  function ask(box, c) {
    const old = box.querySelector('.cp-ask'), q = ASK[c];
    if (old) old.remove();
    const wrap = document.createElement('div'), card = document.createElement('div');
    wrap.className = 'cp-ask';
    wrap.setAttribute('role', 'alertdialog');
    wrap.lang = q.lang;
    if (q.dir) wrap.dir = q.dir;
    card.innerHTML = FLAG[c];
    const p = document.createElement('p');
    p.textContent = q.text;
    card.appendChild(p);
    const row = document.createElement('div');
    row.className = 'cp-btns';
    const back = document.createElement('button'), go = document.createElement('button');
    back.type = go.type = 'button';
    back.className = 'back';
    back.textContent = q.back;
    go.className = 'go';
    go.textContent = q.go;
    back.addEventListener('click', function (e) { e.stopPropagation(); wrap.remove(); });
    go.addEventListener('click', function (e) { e.stopPropagation(); choose(c); });
    row.appendChild(back);
    row.appendChild(go);
    card.appendChild(row);
    wrap.appendChild(card);
    wrap.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === wrap) wrap.remove(); });
    box.appendChild(wrap);
    try { go.focus({ preventScroll: true }); } catch (e) { go.focus(); }
  }
  course.choose = choose;
  course.open = function () { open(false); };
  course.openFirst = function () { open(true); };   // after start over: the first question again, which language
  course.isOpen = function () { return !!document.querySelector('.course-pick'); };
  course.names = {};
  ORDER.forEach(function (c) { course.names[c] = OFF[c] || COURSES[c].name; });
  root.KW_COURSE = course;

  if (course.pending) { open(true); return; }   // app.js does not start until a flag is picked

  const $ = function (x) { return document.getElementById(x); };
  // A control to switch course, in the line of keys at the bottom (the phone has it in its menu).
  const footer = document.querySelector('footer');
  if (footer) {
    const span = document.createElement('span'), b = document.createElement('button');
    b.type = 'button';
    b.id = 'switchCourse';
    b.textContent = T('language: {l}', { l: T(course.name) });
    b.title = T('Learn another language. Each one keeps its own progress');
    b.addEventListener('click', function (e) { e.stopPropagation(); course.open(); });
    span.appendChild(b);
    footer.insertBefore(span, $('startOver') ? $('startOver').parentNode : null);
  }
  document.body.classList.add('course-' + course.id);
  // [path] (the owner) the stations' own sentences, questions and stories (station-lines-<c>.js) join the course's lists: a sentence
  // [text, meaning, ids, its station, its picture]; KW_LINES.of: a question's or a sentence's station and picture, by its text
  (function () {
    const D = root.KW_LINES && root.KW_LINES[course.id]; if (!D) return;
    if (course.id === 'es') { root.SENTENCES_ES = []; root.QA_ES = []; }   // (Spanish: its first stations' own, nothing else yet)
    const pic = function (st, i) { return /^[st]-/.test(i) ? i : 's-' + st + '-' + i; };   // (a picture by its whole name: a talk's, or a line that has left its station)
    const of = root.KW_LINES.of = {}, HE = course.id === 'he', ES = course.id === 'es', sents = HE ? root.SENTENCES_HE : ES ? root.SENTENCES_ES : root.SENTENCES, had = {};
    (sents || []).forEach(function (t) { had[t[0]] = t; });
    D.S.forEach(function (t) { of[t[0]] = { st: t[3], pic: pic(t[3], t[4]) }; const o = had[t[0]]; if (o) { o[2] = t[2]; o[3] = t[3]; } else sents.push([t[0], t[1], t[2], t[3]]); });
    const qs = D.Q.map(function (t) { of[t[1]] = { st: t[7], pic: pic(t[7], t[8]) }; return t.slice(0, 7); }), own = {};
    qs.forEach(function (t) { own[t[1]] = 1; });
    const base = (HE ? root.QA_HE || [] : ES ? [] : root.KW_QA ? root.KW_QA.LIST.slice() : []).filter(function (t) { return !own[t[1]]; }), all = base.concat(qs);
    if (HE) root.QA_HE = all; else if (ES) root.QA_ES = all; else if (root.KW_QA) root.KW_QA.use(all);
    const st = (root.KW_STORIES || {})[course.id]; if (st) D.T.forEach(function (t) { st.push(t); });
  })();
  if (course.id === 'de') return;

  // ---- another course: its data where the game looks for it, the German-only parts emptied
  const ES = course.id === 'es';
  if (ES) {
    // Feminine nouns that are said with el (el agua): pink like every feminine noun.
    const EL_FEM = { agua: 1, 'águila': 1, alma: 1, arma: 1, hambre: 1, aula: 1, 'área': 1, hacha: 1, hada: 1, ala: 1, ave: 1, habla: 1, acta: 1, ancla: 1, asa: 1, asma: 1, alba: 1, alga: 1, 'ama de casa': 1 };
    (root.WORDS_ES || []).forEach(function (w) { w.fem = w.art === 'la' || w.art === 'las' || (w.art === 'el' && !!EL_FEM[w.de]); });
  }
  const U = course.id.toUpperCase();   // the course's data: WORDS_ES, GROUPS_HE, AUDIO_ES_EN …
  const EN = course.id === 'en', EH = course.id === 'eh', GERMAN_AUDIO = root.AUDIO || {};
  const GERMAN_WORDS = root.WORDS || [], GERMAN_ICONS = root.ICONS || {};   // the German pictures, keyed by the German words (icons.js)
  root.WORDS = root['WORDS_' + U] || [];
  // [pictures] the German pictures by meaning (icons.js KW_ICONS_BY_MEANING) for the words with no drawn picture of their own
  const borrowed = function (main) {
    if (!root.KW_ICONS_BY_MEANING) return {};
    const own = root.KW_LAZY_PICS ? root.KW_LAZY_PICS(root.WORDS) : {};
    return root.KW_ICONS_BY_MEANING(GERMAN_WORDS, GERMAN_ICONS, root.WORDS, main, function (w) { return !!(own[w.id] && own[w.id].single); });
  };
  root.GROUPS = (root['GROUPS_' + U] || []).map(function (g) { return Array.isArray(g) ? { id: g[0], name: g[1], words: g[2] } : g; });
  root.SENTENCES = (course.id === 'he' && root.SENTENCES_HE) || (course.id === 'es' && root.SENTENCES_ES) || [];   // [he-sent] the Hebrew course's sentence rounds and hearing card (he-sentences.js); the others none
  root.GRAMMAR = course.id === 'he' && root.GRAMMAR_HE || [];   // grammar rounds: the Hebrew course's gap sentences (he-grammar.js), else none
  if (root.KW_QA && root['QA_' + U]) root.KW_QA.use(root['QA_' + U]);   // [he-qa] the course's own question cards (QA_HE: he-qa.js)
  root.VERBS = root['VERBS_' + U] || {};   // the course's own tense tables (see app.js VSLOTS)
  root.KW_EN_FILES = root.AUDIO_EN || {};   // audio-en/'s files, named after the English they say (app.js: ordering cards' words)
  // The recordings of the course (a word without one is said by an online voice or the browser's).
  root.AUDIO = root['AUDIO_' + U] || {};
  root.AUDIO_EN = root['AUDIO_' + U + '_EN'] || {};
  root.AUDIO_DIR = 'audio-' + course.id + '/';
  root.AUDIO_EN_DIR = 'audio-' + course.id + '-en/';
  if (EN) {
    // English for German speakers: the English recordings say the words (audio-en/), the German ones the meanings (audio/).
    // The word ids are the German course's, so its first words, its icons and its sentences (turned around) serve here too.
    root.AUDIO = root.AUDIO_EN_WORD || {};
    root.AUDIO_EN = GERMAN_AUDIO;
    root.AUDIO_DIR = 'audio-en/';
    root.AUDIO_EN_DIR = 'audio/';
    root.SENTENCES = root.SENTENCES_EN || [];   // the sentence rounds and the hearing card (features.js), recorded in audio-sent/en-*
    if (root.KW_QA && root.QA_EN) root.KW_QA.use(root.QA_EN);   // [en-qa] its own questions and answers (en-qa.js), with German meanings
    root.GRAMMAR = root.GRAMMAR_EN || [];   // [en-grammar] English gap sentences, German meanings (en-grammar.js)
    if (root.KW_CORE && root.KW_CORE.de) root.KW_CORE.en = root.KW_CORE.de;
  } else if (EH) {
    // English for Hebrew speakers: English recordings of any course say the words (paths in AUDIO_EH_WORD, from ./),
    // the Hebrew course's recordings the meanings (audio-he/). The word ids are the Hebrew course's: its first words,
    // its class book, its steps and its map serve here too.
    root.AUDIO = root.AUDIO_EH_WORD || {};
    root.AUDIO_EN = root.AUDIO_HE || {};
    root.AUDIO_DIR = './';
    root.AUDIO_EN_DIR = 'audio-he/';
    root.SENTENCES = root.SENTENCES_EH || [];   // the sentence rounds (Hebrew meanings) and the hearing card, recorded in audio-sent/en-*
    if (root.KW_QA && root.QA_EH) root.KW_QA.use(root.QA_EH);   // [en-qa] its own questions and answers (en-qa.js), with Hebrew meanings
    root.GRAMMAR = root.GRAMMAR_EH || [];   // [en-grammar] English gap sentences, Hebrew meanings (en-grammar.js)
    if (root.KW_CORE && root.KW_CORE.he) root.KW_CORE.eh = root.KW_CORE.he;
    if (root.KW_BOOK && root.KW_BOOK.he) root.KW_BOOK.eh = root.KW_BOOK.he;
    root.ICONS = borrowed(function (w) { return w.full || (w.ens || [])[0] || w.de; });   // by the English word
    root.TOPIC_ICONS = {};
    root.DEFAULT_ICON = '';
  } else {
    root.ICONS = borrowed(function (w) { return (w.en || [])[0]; });   // by the word's main English meaning
    root.TOPIC_ICONS = {};
    root.DEFAULT_ICON = '';
  }
  // What only makes sense for German is taken off the page.
  const hide = function (node) { if (node) node.hidden = true; };
  hide($('openClass') && $('openClass').parentNode);          // class words (paste dialog, F2)
  if (!(root.KW_FEATURES && root.KW_FEATURES.has(course.id, 'levels'))) hide($('toggleClassMode') && $('toggleClassMode').parentNode);   // A1 / A2 / class modes (F4): [levels] kept where the course has levels
  hide(document.querySelector('#tabs button[data-tab="class"]'));
  hide($('pasteBox'));
  if ($('touchHear')) $('touchHear').setAttribute('aria-label', T('Hear the {l} word again', { l: course.name }));
  if ($('voice')) $('voice').setAttribute('aria-label', course.name + ' voice');
  if (course.id === 'he' || EH) ['prompt', 'typedRow', 'correctRow'].forEach(function (x) { if ($(x)) $(x).setAttribute('dir', 'auto'); });
  const marks = function (caption, letters) {
    if ($('umlauts')) $('umlauts').innerHTML = '<span class="caption">' + caption + '</span>' +
      Array.from(letters).map(function (ch) { return '<div class="umlaut"><button type="button" data-char="' + ch + '" tabindex="-1">' + ch + '</button></div>'; }).join('');
  };
  if (EN) marks('klick', 'äöüß');   // for the German meanings (optional: a, o, u and ss count too)
  if (ES) {
    // el or la: two buttons to tap; and the letters with a mark, to click on a computer (they are optional).
    if ($('artPick')) $('artPick').innerHTML = '<button type="button" data-a="el" data-c="der" class="ap-der">el</button><button type="button" data-a="la" data-c="die" class="ap-die">la</button>';
    if ($('umlauts')) $('umlauts').innerHTML = '<span class="caption">click (marks are optional)</span>' +
      Array.from('áéíóúñ').map(function (ch) { return '<div class="umlaut"><button type="button" data-char="' + ch + '" tabindex="-1">' + ch + '</button></div>'; }).join('');
  }
  document.title = document.title.replace(/German/g, course.name);
})(typeof self !== 'undefined' ? self : this);
