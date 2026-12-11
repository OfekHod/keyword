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
  const fresh = force || !(read(SEEN) || read(CO.store));   // not seen before, and no progress yet

  const touch = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches) || /[?&]phone=1/.test(location.search);
  const go = touch ? 'Continue' : 'Enter';
  // after: how many presses of Enter / Continue the tip stays for.
  const STEPS = [
    { after: 1, title: 'Meet your first ' + CO.name + ' word',
      text: 'Already know each other? Type what it means in English. Never met? Press ' + go + ' for an introduction.' },
    { after: 3, title: 'Every word starts as a stranger',
      text: 'The more you meet, the closer you get: Stranger, Familiar face, Friend, Close friend.' },
    { after: 4, title: 'This game learns you',
      text: 'It remembers what you forget. The words you struggle with come back often; the ones you\'ve got, rarely. Every minute goes where you need it.' },
    { after: 4, title: 'Forgot a name? It happens',
      text: (touch ? 'Swipe up for a hint, or tap the speaker to hear the word again.' : 'Press Tab for a hint, or Space to hear the word again.') + ' Your first goal: make 10 friends.' }
  ];

  const css = document.createElement('style');
  css.textContent =
    '.kw-intro { position: fixed; z-index: 30; left: 50%; transform: translate(-50%, -50%); width: min(420px, calc(100vw - 56px)); box-sizing: border-box;' +
    ' background: var(--accent, #3b5bdb); color: #fff; border-radius: 14px; padding: 14px 16px 12px; box-shadow: 0 10px 30px rgba(20, 24, 60, .28);' +
    ' pointer-events: none; opacity: 0; transition: opacity .25s ease; font-size: 15px; line-height: 1.4; }' +
    '.kw-intro.on { opacity: 1; }' +
    '.kw-intro b { display: block; font-size: 16px; margin-bottom: 4px; }' +
    '.kw-intro .kw-intro-foot { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; font-size: 12.5px; opacity: .9; }' +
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
      foot.appendChild(document.createTextNode('Tip ' + (n + 1) + ' of ' + STEPS.length));
      skip.type = 'button';
      skip.textContent = n === STEPS.length - 1 ? 'Got it' : 'Skip tips';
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

  // The first tip comes once the game has put its first card on the page.
  function start() {
    const p = document.getElementById('prompt');
    if (!p || !p.textContent) { setTimeout(start, 200); return; }
    write(SEEN, '1');   // shown once, however it is left
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('pointerdown', onTap, true);
    root.addEventListener('resize', place);
    show(0);
  }
  if (fresh) {
    if (document.readyState === 'complete') setTimeout(start, 300);
    else root.addEventListener('load', function () { setTimeout(start, 300); });
  }
  // "Start over" in the game: a new beginning, so the tips come again.
  root.addEventListener('kw-start-over', function () {
    finish();
    done = false; step = -1; presses = 0; box = null;
    setTimeout(start, 500);
  });
})(typeof self !== 'undefined' ? self : this);
