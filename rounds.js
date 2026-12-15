// KeyWord, rounds: the game cut into short rounds with a goal: "Make 20 friends", then "Make 5 new friends".
//
// A trial, kept apart from the game on purpose. It only READS the game: the saved progress
// (to count the friends) and the page (to know when the bar under the card is shown). It never
// changes a card, an answer or the saved progress. Its own notes are kept under 'keyword.round.<course>'.
// The momentum bar is hidden while this file is loaded (momentum itself goes on working unseen).
// To change the goals, edit FIRST_GOAL and NEXT_GOAL. To remove the whole thing, delete this file and
// its <script> line in index.html: the momentum bar is back by itself.
(function (root) {
  'use strict';
  // The pure part (test.js): a round is done when the friends made in it reach its goal; the game's own notes come first.
  const LOGIC = {
    due: function (r, gained) { return !!(r && Array.isArray(r.base) && r.goal > 0 && gained >= r.goal); },
    take: function (queue, round) { return queue.length ? queue.shift() : round ? round() || null : null; }
  };
  root.KW_ROUND_LOGIC = LOGIC;
  if (typeof module !== 'undefined' && module.exports) module.exports = LOGIC;
  if (typeof document === 'undefined') return;
  const CO = root.KW_COURSE || { id: 'de', name: 'German', store: 'keyword.v1' };
  if (CO.pending) return;
  const T = root.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };   // the player's language (ui-de.js)
  const E = root.Engine;
  if (!E || !E.isFriend) return;
  const FIRST_GOAL = 20, NEXT_GOAL = 5;
  const KEY = 'keyword.round.' + CO.id;
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  const $ = function (id) { return document.getElementById(id); };

  // ---- the friends of the saved game
  let lastRaw = null, friendsNow = [];
  function friends() {
    const raw = read(CO.store);
    if (raw === lastRaw) return friendsNow;
    lastRaw = raw;
    try {
      const d = JSON.parse(raw), st = d && d.state, pr = Object.assign({}, E.DEFAULTS, d && d.params);
      friendsNow = st && Array.isArray(st.introduced) ? st.introduced.filter(function (id) { return E.isFriend(st, id, pr); }) : [];
    } catch (e) { friendsNow = []; }
    return friendsNow;
  }

  // ---- the round: the friends there were when it began, and its goal
  let round = null;
  try { round = JSON.parse(read(KEY)); } catch (e) { round = null; }
  function begin(goal) {
    round = { n: round && round.n ? round.n + 1 : 1, goal: goal, base: friends().slice(), at: Date.now(), rest: false };
    write(KEY, JSON.stringify(round));
  }
  function gained() {   // friends made in this round and still friends: one that is lost is taken off again
    const base = {};
    round.base.forEach(function (id) { base[id] = true; });
    return friends().filter(function (id) { return !base[id]; });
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
    '.nc-list { list-style: none; margin: 0; padding: 0; flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; border-top: 1px solid var(--line, #e5e5e5); }' +
    'body.phone:has(.card.is-note) .gkb { display: none; }' +   /* nothing to type on a note: the card gets the room (as while sorting) */
    '.nc-list li { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 7px 4px; border-bottom: 1px solid var(--line, #e5e5e5); font-size: 17px; cursor: pointer; }' +
    '.nc-list li b { flex: 0 0 auto; max-width: 62%; font-weight: 650; unicode-bidi: isolate; }' +
    '.nc-list li span { color: var(--muted, #777); text-align: end; unicode-bidi: isolate; }' +
    '.nc-list li:active b { color: var(--good, #2f9e44); }' +
    '.nc-row { display: flex; gap: 10px; flex-wrap: wrap; flex: none; }' +
    '.nc-row .gc-go { flex: 1 1 150px; margin: 0; }' +
    '.nc-row .nc-quiet { flex: 1 1 150px; font: inherit; font-size: 17px; font-weight: 650; padding: 12px 10px; border-radius: 12px; border: 2px solid color-mix(in srgb, var(--accent, #3b5bdb) 35%, var(--line, #ddd)); background: none; color: var(--accent, #3b5bdb); cursor: pointer; }' +
    'body.phone .nc-list li { font-size: 15px; padding: 6px 2px; }' +
    'body.phone .nc-row .gc-go, body.phone .nc-row .nc-quiet { flex-basis: 120px; padding: 11px 8px; font-size: 16px; }' +
    '@media (max-width: 340px) { body.phone .nc-row .gc-go, body.phone .nc-row .nc-quiet { font-size: 14.5px; padding: 11px 4px; } }' +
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
  root.KW_NOTE_NEXT = function () { return LOGIC.take(notes, roundNote); };
  function roundNote() {   // the round reached its goal: its card, with the friends made
    if (!round || !Array.isArray(round.base)) return null;
    const list = gained();
    if (!LOGIC.due(round, list.length)) return null;
    const label = T('Round {n} · done', { n: round.n });
    return { kind: 'round', label: label, title: T('{n} new friends!', { n: list.length }), chime: true, ids: list,
      sub: T('Round {n} done in {t}.', { n: round.n, t: minutes(round.play !== undefined ? round.play : Math.min(Date.now() - round.at, 3600000)) }),
      button: T('Meet {n} more', { n: NEXT_GOAL }), onGo: function () { begin(NEXT_GOAL); tick(); },
      quiet: T('Done for today'), onQuiet: function () {   // the card stays, now saying goodbye; Play on goes on
        begin(NEXT_GOAL); tick();
        return { kind: 'round', label: label, title: T('See you tomorrow'), ids: [], button: T('Play on'),
          sub: T('Your {n} new friends will be waiting. The next round is ready whenever you are.', { n: list.length }) };
      } };
  }
  root.addEventListener('keydown', function (e) {
    if (!over) return;
    e.stopPropagation();
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const b = over.querySelector('button'); if (b && !e.repeat) b.click(); }
  }, true);

  // ---- sparks: a burst of green light from the word on the card, curving into the end of the bar's fill
  function sparks(share) {
    const track = bar.querySelector('.gb-track'), from = $('prompt') && $('prompt').offsetParent ? $('prompt') : $('card');
    if (!track || !from || !document.body.animate) return;
    if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = from.getBoundingClientRect(), t = track.getBoundingClientRect();
    const sx = a.left + Math.min(a.width, 220) / 2, sy = a.top + a.height / 2;
    const tx = t.left + Math.max(10, t.width * share - 6), ty = t.top + t.height / 2;
    const phone = document.body.classList.contains('phone'), N = phone ? 16 : 22;
    for (let i = 0; i < N; i++) {
      const p = document.createElement('i'), size = 8 + Math.random() * 8;
      p.className = 'kw-spark';
      p.style.width = p.style.height = size + 'px';
      document.body.appendChild(p);
      const ox = sx + (Math.random() - 0.5) * 60, oy = sy + (Math.random() - 0.5) * 30;
      const side = Math.random() < 0.5 ? -1 : 1, mx = (ox + tx) / 2 + side * (60 + Math.random() * 120), my = oy + (ty - oy) * (0.35 + Math.random() * 0.3);   // a swirl out to the side, then into the bar
      const delay = Math.random() * 320, dur = 1050 + Math.random() * 350;   // unhurried: about 1.2 s each, spread out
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
  }
  function tick() {
    build();
    const mom = $('momBar');
    if (!bar || !mom) return;
    if (!round || !Array.isArray(round.base)) {
      const now = friends();
      round = null;
      begin(now.length ? NEXT_GOAL : FIRST_GOAL);   // a first game starts with the bigger goal
    }
    // the round's playing time: gaps of over 5 minutes (the game left for a while) do not count
    const tNow = Date.now(), gap = tNow - (round.last || round.at);
    round.play = (round.play || 0) + (gap > 0 && gap < 300000 ? gap : 0);
    round.last = tNow;
    write(KEY, JSON.stringify(round));
    const list = gained(), n = Math.min(list.length, round.goal);
    bar.hidden = mom.hidden;   // shown exactly where and when the momentum bar would be
    bar.querySelector('b').textContent = T(round.goal === FIRST_GOAL && round.n === 1 ? 'Make {n} friends' : 'Make {n} new friends', { n: round.goal });
    const fill = bar.querySelector('i'), count = bar.querySelector('span'), text = n + ' / ' + round.goal;
    if (shownCount >= 0 && n > shownCount && !bar.hidden) {
      // a new friend: green sparks fly from the card into the bar, and the bar fills as they land
      sparks(n / round.goal);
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
  root.addEventListener('kw-start-over', function () { close(); notes.length = 0; round = null; shownCount = -1; lastRaw = null; try { localStorage.removeItem(KEY); } catch (e) { /* storage unavailable */ } setTimeout(tick, 300); });
  function start() { tick(); setInterval(tick, 700); }
  if (document.readyState === 'complete') setTimeout(start, 400);
  else root.addEventListener('load', function () { setTimeout(start, 400); });
})(typeof self !== 'undefined' ? self : this);
