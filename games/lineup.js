// Key Lineup: a mini-game of the Arcade Isles. Five "Who took the key?" cases in a row, each a little harder
// (3 suspects and 2 clues, then 4/3, 5/3, 6/4, and 6/4 with a "no"), in an arcade cabinet.
// The cases, the suspects' drawings, the sentences and their recordings are the suspect card's (suspect.js, KW_SUSPECT);
// the app's host gives the course and the words a clue may use (host.lineup, app.js). A wrong arrest: the INNOCENT stamp
// and what is true of that person, said; the right one: the catch, a burst, the key comes back, the next case.
// Stars by wrong arrests over the run: none 3, 1-2 two, 3-5 one, more none.
(function () {
  'use strict';
  const CSS = `
.lu-wrap{position:absolute;inset:0;display:flex;flex-direction:column;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top)) 10px max(10px,env(safe-area-inset-bottom));
  color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;container-type:inline-size}
.lu-head{flex:none;display:flex;align-items:center;gap:10px;height:44px;padding-right:50px;box-sizing:border-box;max-width:560px;width:100%;margin:0 auto}
.lu-title{font-weight:800;font-size:18px;letter-spacing:.03em;color:#ff9f43;text-shadow:0 0 10px rgba(255,159,67,.65);white-space:nowrap}
.lu-pips{display:flex;gap:4px;margin-inline-start:auto}
.lu-pip{width:16px;height:8px;border-radius:4px;background:rgba(255,255,255,.14);transition:background .3s,box-shadow .3s}
.lu-pip.lu-done{background:#b6ff3c;box-shadow:0 0 8px rgba(182,255,60,.7)}
.lu-pip.lu-now{background:#ff4fd8;box-shadow:0 0 10px rgba(255,79,216,.85);animation:lu-breathe 1.4s ease-in-out infinite}
.lu-stars{font-size:15px;letter-spacing:1px;white-space:nowrap}
.lu-stars span{color:#ffd34d;text-shadow:0 0 8px rgba(255,211,77,.7);transition:opacity .3s}
.lu-stars span.lu-off{opacity:.2;text-shadow:none}
.lu-main{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px;width:100%;max-width:560px;margin:0 auto}
/* the cabinet: a neon frame round the lineup wall, a marquee on top */
.lu-cab{position:relative;flex:1 1 0;min-height:150px;max-height:calc((100cqw - 40px) / var(--n,4) * 2.1 + 66px);display:flex;flex-direction:column;box-sizing:border-box;padding:6px 8px 8px;border-radius:22px;
  background:linear-gradient(180deg,#2d0f63,#170838 70%,#12062c);border:2px solid #ff4fd8;box-shadow:0 0 0 3px rgba(255,159,67,.22),0 0 22px rgba(255,79,216,.45),inset 0 0 18px rgba(52,231,255,.12)}
.lu-n3 .lu-cab,.lu-n4 .lu-cab{max-height:calc((100cqw - 40px) * .84 / var(--n,4) * 2.1 + 66px)}
.lu-marq{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;height:22px;font-weight:900;font-size:13px;letter-spacing:.18em;color:#ffd34d;text-shadow:0 0 8px rgba(255,211,77,.85)}
.lu-marq i{width:6px;height:6px;border-radius:50%;background:#ffd34d;box-shadow:0 0 6px #ffd34d;animation:lu-bulb 1.2s steps(1) infinite}
.lu-marq i:nth-child(2n){animation-delay:.6s}
.lu-wall{position:relative;flex:1 1 0;min-height:0;display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:2px;padding:4px 4px 0;border-radius:14px;
  background:linear-gradient(180deg,rgba(52,231,255,.06),rgba(52,231,255,.1) calc(100% - 34px),rgba(255,79,216,.22) calc(100% - 33px),rgba(255,79,216,.1));box-shadow:inset 0 0 0 1px rgba(52,231,255,.25)}
.lu-n3 .lu-wall,.lu-n4 .lu-wall{padding-left:8%;padding-right:8%}
.lu-wall .sus-cm{stroke:#34e7ff;stroke-width:.7;opacity:.3}
.lu-p{container-type:inline-size;position:relative;min-width:0;min-height:0;margin:0;padding:0 0 22px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;cursor:pointer;
  touch-action:manipulation;transform-origin:50% 100%;animation:lu-in .5s cubic-bezier(.2,1.25,.4,1) both;animation-delay:calc(var(--i,0) * 70ms);transition:transform .08s ease-out,opacity .45s ease}
.lu-p svg{display:block;width:100%;height:100%;overflow:visible}
.lu-p.lu-down{transform:scale(.93)}
@media (hover:hover){.lu-on .lu-p:not(.lu-out):not(:disabled):hover{transform:translateY(-3px);transition:transform .18s cubic-bezier(.2,1.4,.4,1)}}
.lu-p:focus-visible{outline:3px solid rgba(52,231,255,.8);outline-offset:-2px}
.lu-num{position:absolute;left:50%;bottom:0;transform:translateX(-50%);min-width:22px;height:19px;padding:0 5px;box-sizing:border-box;border-radius:10px;font-size:12px;font-weight:800;line-height:17px;
  color:#34e7ff;background:#1b0a45;border:1px solid rgba(52,231,255,.6);box-shadow:0 0 8px rgba(52,231,255,.35);font-variant-numeric:tabular-nums}
.lu-p.lu-out{cursor:default}
.lu-p.lu-out svg{opacity:.3;filter:grayscale(1);transition:opacity .5s ease .25s}
.lu-p.lu-out .lu-num{color:#ff4f7a;border-color:#ff4f7a;box-shadow:none}
.lu-stamp{position:absolute;left:50%;top:44%;z-index:2;padding:2px 5px;border:2.5px solid #ff4f7a;border-radius:6px;color:#ff4f7a;background:rgba(20,6,40,.85);font-size:clamp(8px,15cqw,13px);font-weight:900;letter-spacing:.04em;
  white-space:nowrap;pointer-events:none;box-shadow:0 0 12px rgba(255,79,122,.55);transform:translate(-50%,-50%) rotate(-14deg);animation:lu-stamp .3s cubic-bezier(.3,1.6,.5,1) both}
.lu-n5 .lu-p:first-child .lu-stamp,.lu-n6 .lu-p:first-child .lu-stamp{left:66%}
.lu-n5 .lu-p:last-child .lu-stamp,.lu-n6 .lu-p:last-child .lu-stamp{left:34%}
.lu-p.lu-win{z-index:1;animation:lu-win .75s cubic-bezier(.25,1.5,.45,1) both}
.lu-p.lu-win::before{content:"";position:absolute;inset:4% 0 18px;border-radius:50% 50% 14px 14px;z-index:-1;background:radial-gradient(closest-side,rgba(182,255,60,.55),rgba(182,255,60,0));animation:lu-glow .9s ease both}
.lu-p.lu-win .lu-num{color:#1a0a3a;background:#b6ff3c;border-color:#b6ff3c;box-shadow:0 0 12px rgba(182,255,60,.9)}
.lu-p.lu-gone{opacity:.22;transform:scale(.94);transition:opacity .5s ease .15s,transform .5s ease .15s}
.lu-caught{position:absolute;left:50%;top:-16px;z-index:4;transform:translate(-50%,0);padding:4px 14px;border-radius:12px;border:2px solid #b6ff3c;background:rgba(18,6,44,.88);
  color:#b6ff3c;font-size:22px;font-weight:900;white-space:nowrap;text-shadow:0 0 10px rgba(182,255,60,.8);box-shadow:0 0 18px rgba(182,255,60,.5);pointer-events:none;animation:lu-pop .5s cubic-bezier(.2,1.7,.4,1) both}
.lu-key{position:absolute;z-index:5;left:0;top:0;font-size:30px;line-height:1;pointer-events:none;filter:drop-shadow(0 0 8px #ffd34d);animation:lu-key 1.1s cubic-bezier(.4,0,.3,1) forwards}
.lu-bit{position:absolute;z-index:4;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:2px;pointer-events:none;animation:lu-bit .95s cubic-bezier(.15,.7,.4,1) forwards}
/* the witness's lines */
.lu-clues{flex:none;list-style:none;margin:0;padding:0;display:grid;gap:5px}
.lu-clue{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;column-gap:8px;padding:4px 10px 4px 4px;border-radius:12px;cursor:pointer;
  background:rgba(255,255,255,.06);border:1px solid rgba(52,231,255,.3);opacity:0;transform:translateY(8px);transition:opacity .3s ease,transform .35s cubic-bezier(.2,1.3,.4,1),border-color .2s,box-shadow .2s}
.lu-clue.lu-on{opacity:1;transform:none}
.lu-clue.lu-now{border-color:#34e7ff;box-shadow:0 0 0 2px rgba(52,231,255,.25),0 0 12px rgba(52,231,255,.35)}
.lu-clue.lu-hit{border-color:#ff4f7a;box-shadow:0 0 12px rgba(255,79,122,.45);animation:lu-shake .5s ease}
.lu-say{grid-row:span 2;width:28px;height:28px;padding:0;border:0;border-radius:50%;background:rgba(52,231,255,.16);color:#fff;font-size:13px;line-height:28px;cursor:pointer}
.lu-clue.lu-now .lu-say{animation:lu-pulse 1s ease-in-out infinite}
.lu-tx{font-size:17px;font-weight:700;line-height:1.3;overflow-wrap:anywhere;text-align:start}
.lu-en{grid-column:2;font-size:13px;line-height:1.25;color:#b9a8e8;text-align:start}
.lu-en:empty{display:none}
/* what to do now, and the verdict */
.lu-sub{flex:none;min-height:40px;display:flex;flex-direction:column;justify-content:center;text-align:center;font-size:15px;font-weight:700;line-height:1.3;color:#34e7ff}
.lu-sub .lu-more{font-size:13px;font-weight:500;color:#b9a8e8}
.lu-sub.lu-bad{color:#ff7a9a}
.lu-sub.lu-good{color:#b6ff3c;text-shadow:0 0 10px rgba(182,255,60,.45)}
.lu-sub.lu-bad,.lu-sub.lu-good{animation:lu-subin .3s ease both}
.lu-leave .lu-cab,.lu-leave .lu-clues{opacity:0;transform:translateX(-36px);transition:opacity .3s ease,transform .3s ease}
.lu-msg{position:absolute;left:20px;right:20px;top:42%;text-align:center;color:#b9a8e8;font-size:16px}
@container (max-width:360px){.lu-tname{display:none}.lu-tx{font-size:15px}.lu-en{font-size:12px}.lu-clue{padding:3px 8px 3px 3px}.lu-say{width:24px;height:24px;line-height:24px;font-size:11px}.lu-sub{font-size:14px}.lu-caught{font-size:19px}}
@media (max-height:600px){.lu-head{height:38px}.lu-main{gap:6px}.lu-tx{font-size:15px}.lu-clues{gap:4px}.lu-sub{min-height:36px;font-size:14px}.lu-marq{height:18px}}
@keyframes lu-in{from{opacity:0;transform:translateX(28px) scale(.96)}}
@keyframes lu-stamp{0%{opacity:0;transform:translate(-50%,-50%) rotate(-32deg) scale(2.3)}55%{opacity:1}100%{opacity:1;transform:translate(-50%,-50%) rotate(-14deg) scale(1)}}
@keyframes lu-win{0%{transform:none}30%{transform:translateY(-14px) scale(1.1)}55%{transform:translateY(0) scale(.98,1.03)}75%{transform:translateY(-5px) scale(1.04)}100%{transform:scale(1.05)}}
@keyframes lu-glow{from{opacity:0;transform:scale(.6)}}
@keyframes lu-pop{from{opacity:0;transform:translate(-50%,0) scale(.4)}}
@keyframes lu-key{0%{opacity:0;transform:translate(var(--x0),var(--y0)) scale(.4)}20%{opacity:1;transform:translate(var(--x0),calc(var(--y0) - 30px)) scale(1.3)}100%{opacity:0;transform:translate(var(--x1),var(--y1)) scale(.6) rotate(-30deg)}}
@keyframes lu-bit{from{transform:translate(0,0) rotate(0);opacity:1}to{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
@keyframes lu-shake{25%{transform:translateX(-5px)}50%{transform:translateX(5px)}75%{transform:translateX(-2px)}}
@keyframes lu-pulse{50%{transform:scale(1.15)}}
@keyframes lu-subin{from{opacity:0;transform:translateY(4px)}}
@keyframes lu-breathe{50%{opacity:.55}}
@keyframes lu-bulb{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){
  .lu-p,.lu-stamp,.lu-p.lu-win,.lu-p.lu-win::before,.lu-caught,.lu-clue.lu-hit,.lu-clue.lu-now .lu-say,.lu-sub.lu-bad,.lu-sub.lu-good,.lu-pip.lu-now,.lu-marq i{animation:none}
  .lu-clue,.lu-p,.lu-p.lu-gone,.lu-p.lu-out svg,.lu-leave .lu-cab,.lu-leave .lu-clues{transition:none}
  .lu-key,.lu-bit{display:none}
}
`;
  function addCss() {
    if (document.getElementById('lu-css')) return;
    const st = document.createElement('style');
    st.id = 'lu-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }
  function el(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  const T = window.KW_T || function (s, v) { return v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const reduced = function () { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); };

  // Stars by wrong arrests over the five cases; points by case (later ones worth more), less for each wrong arrest
  function starsFor(wrong) { return wrong === 0 ? 3 : wrong <= 2 ? 2 : wrong <= 5 ? 1 : 0; }
  function pointsFor(step, wrong) { return Math.max(20, 100 + step * 50 - wrong * 40); }

  function start(host) {
    addCss();
    const root = host.root, SUS = window.KW_SUSPECT, L = host.lineup;
    root.textContent = '';
    const cases = SUS && L ? SUS.run(L.course, { usable: L.usable, easy: L.easy, weight: L.weight }) : null;
    if (!cases) { root.appendChild(el('div', 'lu-msg', T('This game could not start.'))); return; }
    const wrap = el('div', 'lu-wrap');
    wrap.insertAdjacentHTML('afterbegin', SUS.DEFS);   // the drawings' shared gradient
    const head = el('div', 'lu-head'), title = el('div', 'lu-title');
    title.appendChild(document.createTextNode('🔑 '));
    title.appendChild(el('span', 'lu-tname', T('Key Lineup')));
    const pips = el('div', 'lu-pips'), stars = el('div', 'lu-stars');
    const pip = cases.map(function () { const p = el('i', 'lu-pip'); pips.appendChild(p); return p; });
    const star = [0, 1, 2].map(function () { const s = el('span', '', '★'); stars.appendChild(s); return s; });
    head.appendChild(title); head.appendChild(pips); head.appendChild(stars);
    const main = el('div', 'lu-main');
    wrap.appendChild(head); wrap.appendChild(main);
    root.appendChild(wrap);

    const run = { step: 0, wrong: 0, score: 0, over: false };
    let st = null;   // the case on now
    function alive(s) { return !host.closed && !run.over && st === s; }
    function later(ms) { return new Promise(function (res) { setTimeout(res, reduced() ? Math.min(ms, 150) : ms); }); }
    function paintHead() {
      pip.forEach(function (p, i) { p.className = 'lu-pip' + (i < run.step ? ' lu-done' : i === run.step && !run.over ? ' lu-now' : ''); });
      const s = starsFor(run.wrong);
      star.forEach(function (x, i) { x.classList.toggle('lu-off', i >= s); });
    }
    function sub(s, text, more, kind, rtl, mrtl) {
      s.sub.textContent = '';
      s.sub.className = 'lu-sub' + (kind ? ' lu-' + kind : '');
      const a = el('span', '', text);
      a.dir = rtl ? 'rtl' : 'auto';
      s.sub.appendChild(a);
      if (more) { const b = el('span', 'lu-more', more); b.dir = mrtl ? 'rtl' : 'auto'; s.sub.appendChild(b); }
    }
    // the game's voice: one line at a time; a line cut off by a newer one resolves 'stop'
    function talk(s, text) {
      const me = ++s.talk;
      const cap = new Promise(function (res) { setTimeout(function () { res(false); }, Math.min(9000, 1500 + 90 * String(text).length)); });   // a voice that never ends: go on anyway
      return Promise.race([Promise.resolve(L.say(text)), cap]).then(function (v) { return me === s.talk && alive(s) ? v : 'stop'; }, function () { return 'stop'; });
    }

    function showCase() {
      const cs = cases[run.step], k = cs.clues.length, n = cs.people.length;
      const rtl = cs.lang === 'he', mrtl = cs.mean === 'he';
      main.textContent = '';
      main.className = 'lu-main lu-n' + n;
      main.style.setProperty('--n', n);
      const cab = el('div', 'lu-cab'), marq = el('div', 'lu-marq'), wall = el('div', 'lu-wall'), list = el('ol', 'lu-clues'), subEl = el('div', 'lu-sub');
      marq.appendChild(el('i')); marq.appendChild(el('span', '', T('Case {a} of {b}', { a: run.step + 1, b: cases.length }).toUpperCase())); marq.appendChild(el('i'));
      wall.dir = 'ltr';   // number 1 on the left, as the keys 1-6
      cab.appendChild(marq); cab.appendChild(wall);
      main.appendChild(cab); main.appendChild(list); main.appendChild(subEl);
      const s = st = { cs: cs, ready: false, done: false, wrong: [], talk: 0, sub: subEl, cab: cab, wall: wall, heard: 0, peek: {} };
      s.btns = cs.people.map(function (p, i) {
        const b = el('button', 'lu-p');
        b.type = 'button';
        b.style.setProperty('--i', i);
        b.innerHTML = SUS.draw(p, i + 1);
        b.appendChild(el('span', 'lu-num', String(i + 1)));
        b.setAttribute('aria-label', T('Number {n}', { n: i + 1 }));
        b.addEventListener('pointerdown', function () { if (s.heard && !s.done && s.wrong.indexOf(i) < 0) b.classList.add('lu-down'); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { b.classList.remove('lu-down'); }); });
        b.addEventListener('click', function () { tap(s, i); });
        wall.appendChild(b);
        return b;
      });
      s.lines = cs.clues.map(function (o, j) {
        const li = el('li', 'lu-clue'), sp = el('button', 'lu-say', '🔊'), tx = el('span', 'lu-tx', o.text), mn = el('span', 'lu-en', '');
        sp.type = 'button';
        sp.tabIndex = -1;
        sp.setAttribute('aria-label', T('Play it again'));
        tx.dir = rtl ? 'rtl' : 'ltr'; tx.lang = cs.lang;
        mn.dir = mrtl ? 'rtl' : 'ltr'; mn.lang = cs.mean;
        li.appendChild(sp); li.appendChild(tx); li.appendChild(mn);
        sp.addEventListener('click', function (e) { e.stopPropagation(); if (s.heard > j) again(s, j); });
        li.addEventListener('click', function () { if (s.heard <= j) return; mn.textContent = o.en; s.peek[j] = true; again(s, j); });   // a line tapped: said again, with its English
        list.appendChild(li);
        return li;
      });
      paintHead();
      sub(s, T('Someone took the key! Listen to the witness.'), '', 'listen');
      // the clues one after another, each line showing as it is said
      const listen = function (j) {
        if (!alive(s) || s.done) return;
        if (j >= k) { s.ready = true; wrap.classList.add('lu-on'); sub(s, T('Who did it? Tap them.'), T('Tap a line for its English.'), 'go'); return; }
        s.heard = j + 1;
        s.lines[j].classList.add('lu-on', 'lu-now');
        sub(s, T('Listen to the witness · clue {a} of {b}', { a: j + 1, b: k }), '', 'listen');
        talk(s, cs.clues[j].text).then(function (v) {
          s.lines[j].classList.remove('lu-now');
          if (v === 'stop' || !alive(s)) return;
          return later(v === false ? 1000 : 320).then(function () { listen(j + 1); });
        });
      };
      s.listen = listen;
      s.open = function () { s.ready = true; s.heard = k; wrap.classList.add('lu-on'); s.lines.forEach(function (x) { x.classList.add('lu-on'); x.classList.remove('lu-now'); }); sub(s, T('Who did it? Tap them.'), T('Tap a line for its English.'), 'go'); };
      later(n * 70 + 380).then(function () { listen(0); });
    }
    function again(s, j) {   // a line heard again at once
      if (L.hush) L.hush();
      s.lines.forEach(function (x) { x.classList.remove('lu-now'); });
      s.lines[j].classList.add('lu-now');
      const cut = !s.ready && !s.done ? s.heard - 1 : -1;   // the clue being said when the line was tapped
      talk(s, s.cs.clues[j].text).then(function (v) {
        s.lines[j].classList.remove('lu-now');
        if (v === 'stop' || !alive(s) || s.ready || s.done) return;
        s.listen(j === cut ? cut + 1 : cut);   // then the witness goes on: the cut clue again, and the rest
      });
    }
    function tap(s, i) {
      if (!alive(s) || !s.heard || s.done || s.wrong.indexOf(i) >= 0) return;
      if (!s.ready) s.open();   // picked before the witness was done: every clue shown now
      const b = s.btns[i], cs = s.cs;
      b.classList.remove('lu-down');
      if (i === cs.ans) { caught(s, i); return; }
      // a wrong arrest: INNOCENT, the clue that rules them out shakes, and the witness says what is true of them
      s.wrong.push(i);
      run.wrong++;
      paintHead();
      if (L.hush) L.hush();
      s.talk++;
      b.classList.add('lu-out');
      b.appendChild(el('span', 'lu-stamp', T('INNOCENT')));
      host.sfx('wrong');
      const f = SUS.feedback(cs, i);
      s.lines.forEach(function (x) { x.classList.remove('lu-hit', 'lu-now'); });
      if (!f) return;
      void s.lines[f.clue].offsetWidth;
      s.lines[f.clue].classList.add('lu-hit');
      sub(s, f.no + ' ' + f.fact, T('Try another one.'), 'bad', cs.lang === 'he', cs.mean === 'he');
      later(420).then(function () {
        if (!alive(s) || s.done) return;
        talk(s, f.no).then(function (v) { if (v !== 'stop' && alive(s) && !s.done) talk(s, f.fact); });
      });
    }
    function caught(s, i) {
      const cs = s.cs, b = s.btns[i], last = run.step === cases.length - 1;
      s.done = true;
      s.talk++;
      if (L.hush) L.hush();
      wrap.classList.remove('lu-on');
      s.btns.forEach(function (x, j) { x.disabled = true; if (j !== i) x.classList.add('lu-gone'); });
      b.classList.add('lu-win');
      s.lines.forEach(function (x) { x.classList.remove('lu-hit', 'lu-now'); x.classList.add('lu-on'); });
      const c = SUS.caught(cs), pts = pointsFor(run.step, s.wrong.length);
      run.score += pts;
      const tag = el('div', 'lu-caught', c.text);
      tag.dir = cs.lang === 'he' ? 'rtl' : 'ltr';
      s.cab.appendChild(tag);
      sub(s, c.en + ' · +' + pts, '', 'good', cs.mean === 'he');
      host.sfx(last ? 'win' : 'right', false, run.step * 2);
      burst(b);
      keyHome(b);
      // each clue word of a solved case: a light review
      cs.clues.forEach(function (o, j) { if (!s.peek[j]) o.ids.forEach(function (id) { host.credit(id, true); }); });   // a line translated: no credit for its words
      later(500).then(function () { if (alive(s)) return talk(s, c.text); }).then(function () { return later(700); }).then(function () {
        if (host.closed || st !== s) return;
        run.step++;
        if (last) { finish(); return; }
        main.classList.add('lu-leave');
        later(320).then(function () { if (!host.closed && st === s) showCase(); });
      });
    }
    function burst(b) {   // neon bits out of the culprit
      if (reduced()) return;
      const wr = wrap.getBoundingClientRect(), r = b.getBoundingClientRect(), cx = r.left - wr.left + r.width / 2, cy = r.top - wr.top + r.height * 0.4;
      const cols = ['#ff4fd8', '#34e7ff', '#b6ff3c', '#ffd34d', '#ff9f43'];
      for (let k = 0; k < 18; k++) {
        const x = el('i', 'lu-bit'), a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 90;
        x.style.left = cx + 'px'; x.style.top = cy + 'px';
        x.style.background = cols[k % cols.length];
        x.style.boxShadow = '0 0 8px ' + cols[k % cols.length];
        x.style.setProperty('--dx', Math.round(Math.cos(a) * d) + 'px');
        x.style.setProperty('--dy', Math.round(Math.sin(a) * d) + 'px');
        x.style.setProperty('--r', Math.round(Math.random() * 540) + 'deg');
        wrap.appendChild(x);
        setTimeout(function () { x.remove(); }, 1000);
      }
    }
    function keyHome(b) {   // the key flies from the culprit's hand back up to its case light
      if (reduced()) return;
      const wr = wrap.getBoundingClientRect(), r = b.getBoundingClientRect(), p = pip[run.step].getBoundingClientRect(), k = el('span', 'lu-key', '🔑');
      k.style.setProperty('--x0', Math.round(r.left - wr.left + r.width * 0.7 - 15) + 'px');
      k.style.setProperty('--y0', Math.round(r.top - wr.top + r.height * 0.5 - 15) + 'px');
      k.style.setProperty('--x1', Math.round(p.left - wr.left + p.width / 2 - 15) + 'px');
      k.style.setProperty('--y1', Math.round(p.top - wr.top + p.height / 2 - 15) + 'px');
      wrap.appendChild(k);
      setTimeout(function () { k.remove(); }, 1200);
    }
    function finish() {
      run.over = true;
      paintHead();
      window.removeEventListener('keydown', keys, true);
      later(250).then(function () { if (!host.closed) host.end({ score: run.score, stars: starsFor(run.wrong) }); });
    }
    // the keys 1-6 arrest that suspect (the host sends a game every key)
    function keys(e) {
      if (host.closed || run.over) { window.removeEventListener('keydown', keys, true); return; }
      if (!st || !/^[1-6]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || +e.key > st.btns.length) return;
      e.preventDefault();
      if (!e.repeat) tap(st, +e.key - 1);
    }
    window.addEventListener('keydown', keys, true);
    showCase();
    // for tests: the case on now, and an arrest by number
    host.lineupState = function () { return st ? { step: run.step, ans: st.cs.ans, n: st.btns.length, ready: st.ready, heard: st.heard, done: st.done, wrong: run.wrong, score: run.score } : null; };
    host.lineupTap = function (i) { if (st) tap(st, i); };
  }

  (window.KW_GAMES = window.KW_GAMES || {}).lineup = {
    name: T('Key Lineup'), icon: '🔑',
    start: start
  };
})();
