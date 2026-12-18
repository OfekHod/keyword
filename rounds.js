// KeyWord, circles (this file was "rounds"): the game cut into circles with a goal: make 5 friends (a friend: a word whose
// meaning is at step 5 or above, ladder.js). A circle starts once the introductions (the A1 / A2 warm-up, or the first
// beginner step) are done, with its card (the goal and the words closest to friendship). Every new friend is celebrated
// (app.js KW_FRIEND_PARTY); the circle's end card names its friends and the words met in it, and asks what next: meet new
// friends (explore), get to know them better (strengthen) or a break (ladder.js answer({ type: 'choice', circle: true })).
//
// A trial, kept apart from the game on purpose. It only READS the game: the saved progress
// (to count the friends) and the page (to know when the bar under the card is shown). It never
// changes a card, an answer or the saved progress. Its own notes are kept under 'keyword.round.<course>'.
// The momentum bar is hidden while this file is loaded (momentum itself goes on working unseen).
// To change the goals, edit FIRST_GOAL and GOAL. To remove the whole thing, delete this file and
// its <script> line in index.html: the momentum bar is back by itself.
(function (root) {
  'use strict';
  // The pure part (test.js): a round is done when the friends made in it reach its goal; the game's own notes come first.
  // gained: the friends made in the round (friends now, less those there were at its start): they all count for its goal.
  // seen: the friends a group's end card has named (the warm-up's, a group's) during the round; named: the friends the
  // round's end card names, those not named before (each friend is celebrated once).
  const LOGIC = {
    due: function (r, gained) { return !!(r && Array.isArray(r.base) && r.goal > 0 && gained >= r.goal); },
    take: function (queue, round) { return queue.length ? queue.shift() : round ? round() || null : null; },
    gained: function (r, now) {
      const out = {};
      (r.base || []).forEach(function (id) { out[id] = true; });
      return now.filter(function (id) { return !out[id]; });
    },
    named: function (r, list) {
      const out = {};
      (r.seen || []).forEach(function (id) { out[id] = true; });
      return list.filter(function (id) { return !out[id]; });
    },
    seen: function (r, ids, now) {
      const fr = {}, s = r.seen || (r.seen = []);
      now.forEach(function (id) { fr[id] = true; });
      (ids || []).forEach(function (id) { if (fr[id] && s.indexOf(id) < 0) s.push(id); });
      return s;
    }
  };
  // Days in a row: the stored { last, run } and today's and yesterday's dates (toDateString) → the new one. A day played
  // twice: unchanged; the day after the last: one more; a gap: 1 again.
  LOGIC.days = function (d, today, yesterday) {
    d = d && d.last ? d : null;
    if (d && d.last === today) return d;
    return { last: today, run: d && d.last === yesterday ? (d.run || 1) + 1 : 1 };
  };
  // Back after a while: the last answer over `gap` ms ago, or a new day since it (never on a first visit: no last answer)
  LOGIC.away = function (last, now, gap, newDay) { return !!last && (now - last > gap || !!newDay); };
  root.KW_ROUND_LOGIC = LOGIC;
  if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC;
  if (typeof document === 'undefined') return;
  const CO = root.KW_COURSE || { id: 'de', name: 'German', store: 'keyword.v1' };
  if (CO.pending) return;
  const T = root.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  const E = root.Engine, LD = root.KW_LADDER;
  if (!E || !LD) return;
  const FIRST_GOAL = 5, GOAL = 5;   // friends to make: in the first circle, and in every circle after it
  const KEY = 'keyword.round.' + CO.id;
  function read(k) {
    if (k === CO.store && root.KW_SAVE_NOW) root.KW_SAVE_NOW();   // (app.js writes its save right after a tap's frame: a save still waiting is written first)
    try { return localStorage.getItem(k); } catch (e) { return null; }
  }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  const $ = function (id) { return document.getElementById(id); };

  // ---- the friends of the saved game
  let lastRaw = null, friendsNow = [], saved = null;
  function friends() {
    const raw = read(CO.store);
    if (raw === lastRaw) return friendsNow;
    lastRaw = raw;
    try {
      const d = saved = JSON.parse(raw), S = d && d.lad;   // a friend: its meaning at step 5 or above on the ladder (ladder.js)
      friendsNow = S && S.words && S.items ? Object.keys(S.words).filter(function (id) { return S.words[id].from !== 'known' && LD.isFriend(S, id); }) : [];   // (not the words a level assumes known)
    } catch (e) { friendsNow = []; saved = null; }
    return friendsNow;
  }
  function lad() { friends(); return saved && saved.lad && saved.lad.words ? saved.lad : null; }
  // Every word met: in play, swiped in the swipe card (the lagoon), looked up and waiting
  function metNow() {
    const S = lad(), out = {};
    if (!S) return [];
    Object.keys(S.words).concat(Object.keys(S.bank || S.lag || {}).filter(function (id) { return !S.bank || S.bank[id].n > 0; }), S.wanted || []).forEach(function (id) { out[id] = true; });
    return Object.keys(out);
  }
  // The introductions done (the warm-up of A1 / A2, or the first beginner step): circles may start. An old game: at once.
  function introsDone() {
    friends();
    const d = saved;
    if (!d || !d.lad) return false;
    if (!d.starter) return Object.keys(d.lad.words).length >= 5;   // an old game (before the steps) plays on; a new one has not begun
    if (d.starter.done) return true;
    const g = d.groupDone || {};
    return !!(g['words:starter1'] || g['words:starterA1'] || g['words:starterA2']);
  }
  // The words closest to friendship (in play, not friends yet): the highest meaning step first, then the writing side's
  function closest(k) {
    const S = lad();
    if (!S) return [];
    const st = function (id, d) { const it = S.items[id + '|' + d]; return it ? it.step : 0; };
    return Object.keys(S.words).filter(function (id) { return !LD.isFriend(S, id) && st(id, 'd2e') >= 1; })
      .sort(function (a, b) { return (st(b, 'd2e') - st(a, 'd2e')) || (st(b, 'e2d') - st(a, 'e2d')) || (S.words[b].at - S.words[a].at); })
      .slice(0, k).map(function (id) { return { id: id, read: Math.min(5, st(id, 'd2e')), write: Math.min(5, st(id, 'e2d')) }; });
  }

  // ---- the round: the friends there were when it began, and its goal
  let round = null;
  try { round = JSON.parse(read(KEY)); } catch (e) { round = null; }
  if (round && round.n === 1 && round.goal < FIRST_GOAL) round.goal = FIRST_GOAL;   // a first circle begun when its goal was 3: now 5
  function begin() {
    const S = lad(), prev = round && round.circle && round.n ? { n: round.n, made: Math.min(round.goal, gained().length) } : null, n = prev ? prev.n + 1 : 1;
    round = { circle: 1, n: n, goal: n === 1 ? FIRST_GOAL : GOAL, prev: prev, base: friends().slice(), seen: [], cheered: [], at: Date.now(), rest: false,
      metBase: metNow(), cards: S ? S.n || 0 : 0 };
    write(KEY, JSON.stringify(round));
    notes.push(startNote());   // its card: the goal, and the words closest to friendship
  }
  // Back after a while (over an hour since the last answer, or a new day), a circle going: the welcome back card first
  // (a greeting by the hour, the player's name, days in a row, a short warm-up of a few words).
  // Not on the very first visit, not when a circle has just begun. Days in a row count by the date.
  const DAYS = 'keyword.days.' + CO.id, ACTIVE = 'keyword.active.' + CO.id, PEND = 'keyword.welcome.' + CO.id, AWAY = 3600000;
  let seenRaw = null;
  function welcomeBack() {
    const now = new Date(), today = now.toDateString(), yd = new Date(now.getTime() - 86400000).toDateString();
    let d = null;
    try { d = JSON.parse(read(DAYS)); } catch (e) { d = null; }
    const next = LOGIC.days(d, today, yd);
    if (!d || d.last !== today) write(DAYS, JSON.stringify(next));
    const last = +read(ACTIVE) || 0, raw = read(CO.store), back = LOGIC.away(last, now.getTime(), AWAY, !!d && d.last !== today);
    if (raw !== seenRaw || back) {   // the game was saved (an answer), or the player is back: the time of being here
      const first = seenRaw === null;
      seenRaw = raw;
      if (!first || !last || back) write(ACTIVE, String(now.getTime()));
    }
    // a welcome found but not yet shown is kept (PEND): the page may reload before its card comes (a new version, a phone
    // that drops the page), and the time of being here is already written: it would be lost
    const pend = +read(PEND) || 0;
    if (!back && !(pend && now.getTime() - pend < 1800000)) return;   // (checked every tick, so it also works when the app was left open and is opened again)
    if (!round || !round.circle || notes.some(function (o) { return o.kind === 'welcome'; })) return;   // (a circle's card waiting: the welcome comes right after it, never lost)
    if (back || !pend) write(PEND, String(now.getTime()));
    // Short and light: a greeting, days in a row (2 or more), one line, a few words to warm up with (app.js picks them as the
    // card comes, KW_WARM_PICK) and one button that starts that warm-up (KW_WARM_GO); no words to warm up: it just goes on.
    const h = now.getHours(), name = saved && saved.me && saved.me.name;
    notes.push({ kind: 'welcome', label: T(h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'),
      title: name ? T('Welcome back, {name}!', { name: name }) : T('Welcome back!'),
      sub: T("Let's warm up with a few of your words."), button: T('Warm up'),
      none: { sub: T('Good to see you again.'), button: T("Let's go") },
      circle: { n: round.n, run: next.run } });
    if (root.KW_WELCOME_NOW) setTimeout(root.KW_WELCOME_NOW, 0);   // now if nothing is in the middle (the picker, a page just opened); else at a natural point (app.js)
  }
  function startNote() {
    const n = round.n, S = lad(), inPlay = S ? Object.keys(S.words).filter(function (id) { return !LD.isFriend(S, id); }).length : 0;   // (the words a level knows already: not counted)
    return { kind: 'circle', label: T('Circle {n}', { n: n }), title: T('Words come and go. Friends stay.'),
      sub: n === 1 && inPlay <= 12 ? T("You've met {m} words. Now make {n} of them friends.", { m: inPlay, n: round.goal }) : n === 1 ? T('Make {n} friends: words you know without help.', { n: round.goal }) : '',
      circle: { n: n, goal: round.goal, made: 0, close: closest(4), prev: round.prev || null }, button: T("Let's go") };
  }
  // The header's dots (app.js): the circle now, and the friends made in it
  root.KW_CIRCLE = function () { return round && round.circle ? { n: round.n, goal: round.goal, made: Math.min(round.goal, gained().length) } : null; };
  root.KW_CIRCLE_TICK = function () { tick(); };   // the app saved a change that may start a circle (the introductions done): its card now
  function gained() {   // friends made in this round and still friends: one that is lost is taken off again
    return LOGIC.gained(round, friends());
  }

  // ---- the page: a bar where the momentum bar was, and the screen at the end of a round
  const css = document.createElement('style');
  css.textContent =
    '#momBar { display: none !important; }' +
    '.round-bar .gb-top b { color: var(--good); }' +
    '.round-bar .gb-top span { font-size: 22px; color: var(--good); }' +
    '.round-bar .gb-track { background: color-mix(in srgb, var(--good) 14%, var(--card)); }' +
    '.round-bar .gb-track i, .round-bar.full .gb-track i { transition: width .8s cubic-bezier(.2, .8, .2, 1); min-width: 0; background: linear-gradient(90deg, color-mix(in srgb, var(--good) 65%, #fff), var(--good)); }' +
    /* phone: one thick bar with the goal and the count written inside it */
    'body.phone .round-bar { position: relative; height: 28px; margin: 6px 4px 0; }' +
    'body.phone .round-bar .gb-track { height: 28px; border-radius: 999px; background: color-mix(in srgb, var(--good) 45%, #4a5a4e); }' +
    'body.phone .round-bar .gb-track i { border-radius: 999px; background: linear-gradient(90deg, color-mix(in srgb, var(--good) 85%, #fff), var(--good)); box-shadow: none; }' +
    'body.phone .round-bar .gb-top { position: absolute; inset: 0; z-index: 1; margin: 0; padding: 0 14px; align-items: center; pointer-events: none; }' +
    'body.phone .round-bar .gb-top b, body.phone .round-bar .gb-top span { font-size: 13.5px; font-weight: 700; color: #fff; text-shadow: 0 1px 1px rgba(0, 0, 0, .25); }' +
    '.kw-spark { position: fixed; left: 0; top: 0; margin: -4px 0 0 -4px; border-radius: 50%; pointer-events: none; z-index: 60; background: radial-gradient(circle, #fff 0 22%, #b2f2bb 38%, #40c057 62%, var(--good, #2f9e44) 80%); box-shadow: 0 0 12px 4px rgba(64, 192, 87, .55); will-change: transform, opacity; }' +
    '.round-bar.land .gb-track { animation: kwBarLand .8s ease-out; }' +
    '@keyframes kwBarLand { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--good, #2f9e44) 70%, transparent), inset 0 0 0 0 rgba(255,255,255,.0); } 35% { box-shadow: 0 0 14px 3px color-mix(in srgb, var(--good, #2f9e44) 55%, transparent), inset 0 0 0 40px rgba(255,255,255,.18); } 100% { box-shadow: 0 0 0 0 transparent, inset 0 0 0 0 transparent; } }' +
    '.round-bar.pop .gb-top span { animation: kwRoundPop .5s ease; display: inline-block; }' +
    '@keyframes kwRoundPop { 0% { transform: scale(1); } 40% { transform: scale(1.45); color: var(--good, #2f9e44); } 100% { transform: scale(1); } }' +
    '.round-end { position: fixed; inset: 0; z-index: 40; background: color-mix(in srgb, var(--bg, #f6f5f1) 94%, transparent); display: flex; align-items: center; justify-content: center; padding: 20px; box-sizing: border-box; }' +
    '.round-end .re-box { width: min(440px, 100%); max-height: 100%; overflow: auto; background: var(--card, #fff); color: var(--ink, #222); border: 2px solid var(--good, #2f9e44); border-radius: 18px; padding: 22px 20px 18px; box-sizing: border-box; text-align: center; box-shadow: 0 16px 40px rgba(20, 24, 60, .18); }' +
    '.round-end h2 { margin: 0 0 4px; font-size: 26px; }' +
    '.round-end .re-sub { color: var(--muted, #777); font-size: 15px; margin: 0 0 14px; }' +
    '.round-end ul { list-style: none; margin: 0 0 16px; padding: 0; text-align: left; }' +
    '.round-end li { display: flex; justify-content: space-between; gap: 14px; padding: 7px 4px; border-bottom: 1px solid var(--line, #e5e5e5); font-size: 16px; }' +
    '.round-end li b { font-weight: 650; }' +
    '.round-end li span { color: var(--muted, #777); text-align: right; }' +
    '.round-end .re-row { display: flex; gap: 10px; flex-wrap: wrap; }' +
    '.round-end button { flex: 1 1 150px; font: inherit; font-size: 17px; font-weight: 650; padding: 13px 10px; border-radius: 12px; border: 2px solid var(--accent, #3b5bdb); background: var(--accent, #3b5bdb); color: #fff; cursor: pointer; }' +
    '.round-end button.quiet { background: none; color: var(--accent, #3b5bdb); }' +
    /* a note card (app.js showNoteCard): the card's own label, title and line, then the words (scrolling inside) and two buttons */
    '.card.is-note .group-card { gap: 10px; margin-top: 8px; }' +
    /* (a scrolling list clips its sides too: 6 px of room each side, taken back by the margin, so a row folding in, which
       swells a little as it tips towards you, and a row lit green keep their edges whole; its top line stays as wide as the rows) */
    '.nc-list { list-style: none; margin: 0 -6px; padding: 1px 6px 0; flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; background: linear-gradient(var(--line, #e5e5e5), var(--line, #e5e5e5)) 6px 0 / calc(100% - 12px) 1px no-repeat; }' +
    'body.phone:has(.card.is-note) .gkb { display: none; }' +   /* nothing to type on a note: the card gets the room (as while sorting) */
    '.nc-list li { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 7px 4px; border-bottom: 1px solid var(--line, #e5e5e5); font-size: 17px; cursor: pointer; }' +
    '.nc-list li b { flex: 0 0 auto; max-width: 62%; font-weight: 650; unicode-bidi: isolate; }' +
    '.nc-list li span { color: var(--muted, #777); text-align: end; unicode-bidi: isolate; }' +
    '.nc-row { display: flex; gap: 10px; flex-wrap: wrap; flex: none; }' +
    '.nc-row .gc-go { flex: 1 1 150px; margin: 0; }' +
    '.nc-row .nc-quiet { flex: 1 1 150px; font: inherit; font-size: 17px; font-weight: 650; padding: 12px 10px; border-radius: 12px; border: 2px solid color-mix(in srgb, var(--accent, #3b5bdb) 35%, var(--line, #ddd)); background: none; color: var(--accent, #3b5bdb); cursor: pointer; }' +
    'body.phone .nc-list li { font-size: 15px; padding: 6px 2px; }' +
    'body.phone .nc-row .gc-go, body.phone .nc-row .nc-quiet { flex-basis: 120px; padding: 11px 8px; font-size: 16px; }' +
    '@media (max-width: 340px) { body.phone .nc-row .gc-go, body.phone .nc-row .nc-quiet { font-size: 14.5px; padding: 11px 4px; } }' +
    /* a group's end card: Practice again | Play on side by side (always one line), the map as a quiet link under them */
    '.nc-row.nc-two { flex-wrap: wrap; }' +
    '.nc-row .nc-again { font: inherit; font-size: 17px; font-weight: 650; padding: 12px 10px; border-radius: 12px; border: 2px solid color-mix(in srgb, var(--accent, #3b5bdb) 35%, var(--line, #ddd)); background: none; color: var(--accent, #3b5bdb); cursor: pointer; }' +
    '.nc-row.nc-two .nc-again, body.phone .nc-row.nc-two .gc-go, .nc-row.nc-two .gc-go { flex: 1 1 0; min-width: 0; }' +
    'body.phone .nc-row .nc-again { padding: 11px 6px; font-size: 16px; }' +
    '.nc-row.nc-two .nc-quiet.nc-link, body.phone .nc-row.nc-two .nc-quiet.nc-link { flex: 1 1 100%; border: none; padding: 2px 4px 0; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: color-mix(in srgb, var(--accent, #3b5bdb) 40%, transparent); }' +
    '@media (max-width: 340px) { body.phone .nc-row .nc-again { font-size: 14.5px; padding: 11px 4px; } body.phone .nc-row.nc-two .nc-quiet.nc-link { font-size: 14px; } }' +
    /* the blue sparks of a group's bar, and its glow as they land */
    '.kw-spark.blue { background: radial-gradient(circle, #fff 0 22%, #d0ebff 38%, #4dabf7 62%, var(--accent, #1c7ed6) 80%); box-shadow: 0 0 12px 4px rgba(77, 171, 247, .6); }' +
    '.group-bar.gb-land .gb-track { animation: kwGbLand .7s ease-out; }' +
    '@keyframes kwGbLand { 0% { box-shadow: 0 0 0 0 transparent; } 35% { box-shadow: 0 0 14px 3px color-mix(in srgb, var(--accent, #1c7ed6) 60%, transparent); } 100% { box-shadow: 0 0 0 0 transparent; } }' +
    '@media (prefers-reduced-motion: reduce) { .group-bar.gb-land .gb-track { animation: none; } }' +
    '.card.is-note.note-cheer .prompt { animation: kwNotePop .6s ease; transform-origin: center; }' +
    '@keyframes kwNotePop { 0% { transform: scale(.92); opacity: .3; } 45% { transform: scale(1.06); opacity: 1; color: var(--good, #2f9e44); } 100% { transform: scale(1); } }';
  document.head.appendChild(css);

  let bar = null, shownCount = -1, over = null;
  function build() {
    const mom = $('momBar');
    if (!mom || bar) return;
    bar = document.createElement('div');
    bar.className = 'group-bar round-bar';
    bar.hidden = true;
    bar.innerHTML = '<div class="gb-top"><b></b><span></span></div><div class="gb-track"><i></i></div>';
    mom.parentNode.insertBefore(bar, mom.nextSibling);
  }
  function words(ids) {
    const by = {};
    (root.WORDS || []).forEach(function (w) { by[w.id] = w; });
    return ids.map(function (id) { return by[id]; }).filter(Boolean);
  }
  function minutes(ms) { const m = Math.max(1, Math.round(ms / 60000)); return T(m === 1 ? '{n} minute' : '{n} minutes', { n: m }); }
  const queue = [];   // a screen asked for while another is up waits for it to close
  function close() {   // a screen waiting takes the place of this one at once: the card under them is not seen in between
    if (over) { over.remove(); over = null; }
    if (queue.length) screen(queue.shift());
  }
  // A screen over everything (root.KW_SUMMARY): a title, a line, the words with their meanings. The game itself now puts its notes
  // in the card flow (KW_NOTE, below); this stays for a caller that needs a screen over the page.
  function screen(o) {
    if (over) { queue.push(o); return; }
    over = document.createElement('div');
    over.className = 'round-end';
    over.setAttribute('role', 'dialog');
    const box = document.createElement('div'), h = document.createElement('h2'), sub = document.createElement('p'), ul = document.createElement('ul'), row = document.createElement('div');
    box.className = 're-box';
    h.textContent = o.title;
    sub.className = 're-sub';
    sub.textContent = o.sub || '';
    words(o.ids || []).forEach(function (w) {
      const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
      b.textContent = E.display(w);
      if (root.kwNounCls) b.className = root.kwNounCls(w);   // a German noun in its article's colour
      s.textContent = (w.en || []).slice(0, 2).join(', ');
      li.appendChild(b); li.appendChild(s); ul.appendChild(li);
    });
    row.className = 're-row';
    const more = document.createElement('button');
    more.type = 'button'; more.textContent = o.button || T('Play on');
    more.addEventListener('click', function (e) { e.stopPropagation(); close(); if (o.done) o.done(); });
    row.appendChild(more);
    if (o.extra) {   // a second way on (the map, after the last first step)
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'quiet'; x.textContent = o.extra.text;
      x.addEventListener('click', function (e) { e.stopPropagation(); close(); if (o.done) o.done(); o.extra.fn(); });
      row.appendChild(x);
    }
    box.appendChild(h); box.appendChild(sub); if (ul.children.length) box.appendChild(ul); box.appendChild(row);
    over.appendChild(box);
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click'].forEach(function (t) { over.addEventListener(t, function (e) { e.stopPropagation(); }); });
    document.body.appendChild(over);
    try { more.focus({ preventScroll: true }); } catch (e) { more.focus(); }
  }
  root.KW_SUMMARY = function (o) { screen(o); return true; };
  root.KW_ROUND_MINUTES = minutes;
  // ---- notes: the end of a round, and the game's own notes (a group done, a step to start), come as a card of their own
  // in the card flow (app.js next() takes them first, kwNote), never over a card: the next card waits for them.
  const notes = [];
  root.KW_NOTE = function (o) { notes.push(o); return true; };
  // [rides] rides.js on: the welcome back is its own screen, the circle's card opens Friendship Line and the circle's end
  // comes at a ride's destination (rides.js PLACE): they wait here until the rides take them (KW_ROUNDS_TAKE, _CARD, _DONE)
  const ridesHold = function (o) { const R = root.KW_RIDES; return !!R && R.on() && (o.kind === 'welcome' || (o.kind === 'circle' && R.PLACE_CIRCLE() !== 'ride')); };
  root.KW_NOTE_NEXT = function (noRound) {   // noRound: a group round is on
    const R = root.KW_RIDES, rides = !!R && R.on();
    if (rides && R.PLACE_DONE() !== 'ride') noRound = true;
    const i = rides ? notes.findIndex(function (x) { return !ridesHold(x); }) : 0;
    if (rides && i < 0) return null;
    if (i > 0) notes.unshift(notes.splice(i, 1)[0]);
    const o = LOGIC.take(notes, noRound ? function () { return null; } : roundNote);
    if (o && o.kind === 'welcome') { try { localStorage.removeItem(PEND); } catch (e) { /* storage unavailable */ } }   // shown: no longer pending
    if (o && o.kind === 'group' && round && Array.isArray(round.base)) { LOGIC.seen(round, o.ids, friends()); write(KEY, JSON.stringify(round)); }   // its friends are celebrated here
    return o;
  };
  root.KW_ROUNDS_TAKE = function (kind) {   // [rides] a note held for the rides (the welcome back)
    const i = notes.findIndex(function (o) { return o.kind === kind; });
    if (i < 0) return null;
    const o = notes.splice(i, 1)[0];
    if (kind === 'welcome') { try { localStorage.removeItem(PEND); } catch (e) { /* storage unavailable */ } }
    return o;
  };
  root.KW_ROUNDS_CARD = function () {   // [rides] the circle's card, now (Friendship Line opens with it): the one waiting, else the circle as it is
    let o = null;
    for (let i = notes.length - 1; i >= 0; i--) if (notes[i].kind === 'circle') { o = o || notes[i]; notes.splice(i, 1); }
    if (o || !round || !round.circle) return o;
    o = startNote();
    o.circle.made = Math.min(round.goal, gained().length);
    o.circle.prev = null;
    return o;
  };
  root.KW_ROUNDS_DONE = function () {   // [rides] the circle closed: its end card, with one way on (the rides' destination comes next)
    const o = roundNote();
    if (!o) return null;
    o.again = ''; o.quiet = ''; o.onAgain = null; o.onQuiet = null;
    o.button = T('Continue');
    o.onGo = function () { if (root.KW_CIRCLE_CHOICE) root.KW_CIRCLE_CHOICE(''); begin(); tick(); };
    return o;
  };
  root.KW_ROUNDS_CLOSE = function (n) { return round && round.circle ? closest(n) : []; };   // [rides] the words closest to friendship
  function roundNote() {   // the circle reached its goal: its card, with the friends made and the words met, and what next
    if (!round || !round.circle) return null;
    const list = gained();
    if (!LOGIC.due(round, list.length)) return null;
    const fr = {}, S = lad(), base = {};
    list.forEach(function (id) { fr[id] = true; });
    (round.metBase || []).forEach(function (id) { base[id] = true; });
    const met = metNow().filter(function (id) { return !base[id] && !fr[id]; });
    const play = round.play !== undefined ? round.play : Math.min(Date.now() - round.at, 3600000), cards = S ? Math.max(0, (S.n || 0) - (round.cards || 0)) : 0;
    const choose = function (c) { if (root.KW_CIRCLE_CHOICE) root.KW_CIRCLE_CHOICE(c); begin(); tick(); };
    return { kind: 'circle-done', label: T('Circle {n} · done', { n: round.n }), title: T(list.length === 1 ? 'You made {n} friend' : 'You made {n} friends', { n: list.length }), chime: true,
      party: true,   // the long celebration and fireworks
      circle: { n: round.n, friends: list, met: met }, ids: [],
      sub: (cards ? T('{n} cards', { n: cards }) + ' · ' : '') + minutes(play),
      button: T('Meet new friends'), onGo: function () { choose('explore'); },
      again: T('Get to know them better'), onAgain: function () { choose('strengthen'); },
      quiet: T('Take a break'), onQuiet: function () {
        choose('');
        return { kind: 'break', label: T('Circle {n} · done', { n: round.n - 1 }), title: T('Time for a break'), sub: T('Your friends will wait for you here.'), button: T('Play on'),
          stay: true };   // (a break asked for: it waits for its button, never goes on by itself)
      } };
  }
  root.addEventListener('keydown', function (e) {
    if (!over) return;
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const b = over.querySelector('button'); if (b && !e.repeat) b.click(); }
  }, true);

  // ---- sparks: a burst of light from the word on the card, curving into the end of a bar's fill (track: the bar's .gb-track,
  // share: where its fill will end, 0..1). o.tone: 'blue' (a group's bar) or green; o.small: a few only (a right answer that
  // did not move the bar); o.quick: faster (a group's cards come quickly). Gives the time in ms until most of them have landed
  // (0: none flew, e.g. the reduced-motion setting), for the bar to grow as they land.
  function sparks(track, share, o) {
    o = o || {};
    const from = o.from && o.from.offsetParent ? o.from : $('prompt') && $('prompt').offsetParent ? $('prompt') : $('card');   // o.from: where they fly from (the answer)
    if (!track || !from || !document.body.animate) return 0;
    if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    const a = from.getBoundingClientRect(), t = track.getBoundingClientRect();
    if (!t.width || !a.width) return 0;
    const sx = a.left + Math.min(a.width, 220) / 2, sy = a.top + a.height / 2;
    const tx = o.center ? t.left + t.width / 2 : t.left + Math.max(10, t.width * Math.max(0, Math.min(1, share)) - 6), ty = t.top + t.height / 2;   // o.center: into its middle (a ring)
    const phone = document.body.classList.contains('phone'), N = o.small ? (phone ? 6 : 8) : phone ? 16 : 22;
    const spread = o.quick ? 200 : 320, base = o.quick ? 760 : 1050, vary = o.quick ? 220 : 350;
    for (let i = 0; i < N; i++) {
      const p = document.createElement('i'), size = (o.small ? 6 : 8) + Math.random() * (o.small ? 5 : 8);
      p.className = 'kw-spark' + (o.tone === 'blue' ? ' blue' : '');
      p.style.width = p.style.height = size + 'px';
      document.body.appendChild(p);
      const ox = sx + (Math.random() - 0.5) * 60, oy = sy + (Math.random() - 0.5) * 30;
      const side = Math.random() < 0.5 ? -1 : 1, mx = (ox + tx) / 2 + side * (60 + Math.random() * 120), my = oy + (ty - oy) * (0.35 + Math.random() * 0.3);   // a swirl out to the side, then into the bar
      const delay = Math.random() * spread, dur = base + Math.random() * vary;   // unhurried: about 1.2 s each, spread out (quick: 0.85 s)
      const anim = p.animate([
        { transform: 'translate(' + ox + 'px,' + oy + 'px) scale(.2)', opacity: 0, easing: 'ease-out' },
        { transform: 'translate(' + ox + 'px,' + (oy - 10) + 'px) scale(1)', opacity: 1, offset: 0.16, easing: 'ease-in-out' },
        { transform: 'translate(' + mx + 'px,' + my + 'px) scale(1.1)', opacity: 1, offset: 0.55, easing: 'ease-in' },
        { transform: 'translate(' + ((mx + tx * 3) / 4) + 'px,' + ((my + ty * 3) / 4) + 'px) scale(.7)', opacity: 1, offset: 0.85, easing: 'ease-out' },
        { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.3)', opacity: 0 }
      ], { duration: dur, delay: delay, fill: 'both' });
      anim.onfinish = anim.oncancel = function () { p.remove(); };
      setTimeout(function () { p.remove(); }, delay + dur + 200);
    }
    return Math.round(spread / 2 + (base + vary / 2) * 0.85);
  }
  root.KW_SPARKS = sparks;
  // Friends made before the first circle (in the introductions): each still gets its celebration, without a circle count.
  // The ones there were when this was first looked at go quietly (a game from before this).
  function cheerEarly() {
    const k = KEY + '.early', now = friends();
    let done = null;
    try { done = JSON.parse(read(k)); } catch (e) { done = null; }
    if (!Array.isArray(done)) { write(k, JSON.stringify(now)); return; }
    const fresh = now.filter(function (id) { return done.indexOf(id) < 0; });
    if (!fresh.length) return;
    write(k, JSON.stringify(done.concat(fresh)));
    // a word the level placed as known (A1, A2: at the top step from the start) is no new friend: only one made by playing
    const S = lad(), made = fresh.filter(function (id) { return S && LD.meaningStep(S, id) < S.p.gaps.length - 1; });
    if (root.KW_FRIEND_PARTY) made.forEach(function (id) { root.KW_FRIEND_PARTY({ id: id, pre: true }); });
  }
  function tick() {
    build();
    const mom = $('momBar');
    if (!bar || !mom) return;
    if (!round || !round.circle || !Array.isArray(round.base)) {
      if (!introsDone()) { bar.hidden = true; shownCount = -1; cheerEarly(); return; }   // no circle before the introductions (its friends are still celebrated)
      round = null;
      begin();
    }
    welcomeBack();
    // the round's playing time: gaps of over 5 minutes (the game left for a while) do not count
    const tNow = Date.now(), gap = tNow - (round.last || round.at);
    round.play = (round.play || 0) + (gap > 0 && gap < 300000 ? gap : 0);
    round.last = tNow;
    write(KEY, JSON.stringify(round));
    const list = gained(), n = Math.min(list.length, round.goal);
    // every new friend is celebrated, once (app.js): the circle's count as it is with it
    const ch = round.cheered || (round.cheered = []), chN = ch.length;
    if (shownCount >= 0 && root.KW_FRIEND_PARTY) list.forEach(function (id, i) {
      if (ch.indexOf(id) >= 0) return;
      ch.push(id);
      root.KW_FRIEND_PARTY({ id: id, made: Math.min(i + 1, round.goal), goal: round.goal, n: round.n });
    });
    else list.forEach(function (id) { if (ch.indexOf(id) < 0) ch.push(id); });
    // a circle's 4th friend: the phone rings on the next card (call.js; once, or again in a later circle if put off)
    if (ch.length !== chN) write(KEY, JSON.stringify(round));   // (written above already: again only if a friend was added)
    if (bar.hidden !== mom.hidden) bar.hidden = mom.hidden;   // shown exactly where and when the momentum bar would be
    const head = bar.querySelector('b'), headText = T('Circle {n} · make {g} friends', { n: round.n, g: round.goal });
    if (head.textContent !== headText) head.textContent = headText;   // (every 700 ms: written only when it changes)
    const fill = bar.querySelector('i'), count = bar.querySelector('span'), text = n + ' / ' + round.goal;
    if (shownCount >= 0 && n > shownCount && !bar.hidden) {
      // a new friend: green sparks fly from the card into the bar, and the bar fills as they land
      sparks(bar.querySelector('.gb-track'), n / round.goal);
      fill.style.transitionDelay = '1.15s';
      fill.style.width = (100 * n / round.goal) + '%';
      clearTimeout(tick.land);
      tick.land = setTimeout(function () { count.textContent = text; fill.style.transitionDelay = ''; bar.classList.remove('pop', 'land'); void bar.offsetWidth; bar.classList.add('pop', 'land'); }, 1250);
    } else if (count.textContent !== text || shownCount < 0 || n < shownCount) {   // a lost one goes quietly
      count.textContent = text;
      fill.style.width = (100 * n / round.goal) + '%';
    }
    shownCount = n;
    // The end of the round is a card of its own: app.js next() asks KW_NOTE_NEXT before every card.
  }
  // "Start over" in the game: the rounds begin again, with the first goal.
  root.addEventListener('kw-start-over', function () { close(); notes.length = 0; round = null; shownCount = -1; lastRaw = null; try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.early'); localStorage.removeItem(PEND); } catch (e) { /* storage unavailable */ } setTimeout(tick, 300); });
  function start() { tick(); setInterval(function () { if (!document.hidden) tick(); }, 700); }   // (a hidden page: nothing to show; the time away is counted on the next tick, as before)
  if (document.readyState === 'complete') setTimeout(start, 400);
  else root.addEventListener('load', function () { setTimeout(start, 400); });
})(typeof self !== 'undefined' ? self : this);
