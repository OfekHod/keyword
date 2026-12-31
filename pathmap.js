// KeyWord: a station finished (the owner's big reward): its picture springs up over the whole screen, its friends come and sit around it one
// by one, a gold ring closing with each; the last one: fireworks and a fanfare. Then the map (stationmap.js) is under it, the picture flies to its place
// there, and the train rides on. A tap goes on at once. Data: app.js KW_PATHV.
(function (root) {
  const T = function (s, v) { return root.KW_T ? root.KW_T(s, v) : v ? String(s).replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }) : s; };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  const still = function () { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); };
  const CSS = `
.kp-ov.kp-fly{background:transparent;pointer-events:none}
.kp-ov{position:fixed;inset:0;z-index:9000;background:#121320;color:#f1eefb;font-family:inherit;transition:background .35s;animation:kpIn .35s ease both}
@keyframes kpIn{from{opacity:0}}
.kp-ov.kp-out{animation:kpOut .35s ease both}@keyframes kpOut{to{opacity:0}}
.kp-fin{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 42%,#4a3a86 0,#231d42 42%,#0e0d1a 82%);overflow:hidden;animation:kpIn .4s ease both}
.kp-fin.kp-off{background:transparent;transition:background .5s}.kp-fin.kp-off>*:not(.kp-fp){opacity:0;transition:opacity .3s}
.kp-fr{position:absolute;left:50%;top:42%;width:170vmax;height:170vmax;margin:-85vmax;background:repeating-conic-gradient(rgba(255,211,77,.2) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 46%);mask:radial-gradient(circle,#000 8%,transparent 46%);animation:kpRays 24s linear infinite,kpIn 1s .3s both}
@keyframes kpRays{to{transform:rotate(1turn)}}
.kp-fp{position:relative;flex:none;width:206px;height:206px;margin:62px 0 58px}
.kp-fp>span{position:absolute;inset:13px;border-radius:50%;overflow:hidden;background:#fbe3bd;box-shadow:0 0 70px 10px rgba(255,211,77,.4),0 20px 40px -10px #000;animation:kpFpic .8s .15s cubic-bezier(.25,1.5,.4,1) both}
.kp-fp img{width:100%;height:100%;object-fit:cover;display:block}
@keyframes kpFpic{0%{transform:scale(0) rotate(-14deg)}100%{transform:none}}
.kp-fp svg{position:absolute;inset:0;transform:rotate(-90deg);overflow:visible}
.kp-fp circle{fill:none;stroke:#ffd34d;stroke-width:7;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;filter:drop-shadow(0 0 8px rgba(255,211,77,.8));transition:stroke-dashoffset .24s ease-out}
.kp-ff{position:absolute;left:0;top:0;width:52px;height:52px;margin:-26px;border-radius:50%;overflow:hidden;background:#231d38;box-shadow:0 0 0 3px #ffd34d,0 6px 16px rgba(0,0,0,.5);transform:scale(0);transition:transform .5s cubic-bezier(.3,1.8,.5,1)}
.kp-ff.on{transform:none}
.kp-orb,.kp-fu{animation:kpOrb 40s linear infinite}.kp-orb{position:absolute;inset:0;will-change:transform}.kp-fu{position:absolute;left:50%;top:50%;animation-direction:reverse}.kp-fa{position:absolute;inset:0;transform:translate(var(--x),var(--y));pointer-events:none}@keyframes kpOrb{to{transform:rotate(360deg)}}   /* (the owner) the friends float slowly round the picture, each staying upright */
.kp-ff .kr-im{width:100%;height:100%;object-fit:cover;border-radius:50%}.kp-ff .kr-em{object-fit:contain}.kp-ff .kr-lt{width:100%;height:100%;font-size:26px}.kp-ff .kr-lt3,.kp-ff .kr-lt4{font-size:14px!important}
.kp-ftag{position:relative;font-size:13px;font-weight:900;letter-spacing:.2em;color:#ffd34d;animation:kpUp .5s .5s cubic-bezier(.2,1,.3,1) both}
.kp-fnm{position:relative;margin-top:6px;padding:0 20px;text-align:center;font-family:var(--kr-serif,Georgia,serif);font-size:38px;line-height:1.1;font-weight:700;animation:kpUp .5s .6s cubic-bezier(.2,1,.3,1) both}
body.ui-rtl .kp-ftag{letter-spacing:0;font-size:15px}
@keyframes kpUp{from{transform:translateY(30px);opacity:0}}
@media (prefers-reduced-motion:reduce){.kp-ov,.kp-ov.kp-out{animation:none}}
`;
  let ov = null, timers = [];
  const later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
  const picOf = function (V, i, big) { const P = root.KW_STATION_PICS, p = P && V.st[i] ? P.of(V.st[i].id)[0] : ''; return p ? '<img src="' + esc(p) + '" alt=""' + (big ? '' : ' loading="lazy"') + ' onerror="this.remove()">' : ''; };
  function snd(list, type, vol, len) {   // [[hz, at, share]] on the game's shared sound
    try {
      const S = root.KW_SND, c = S && S.live && S.live(); if (!c) return;
      if (root.KW_APP && root.KW_APP.data && root.KW_APP.data().muted) return;
      list.forEach(function (n) {
        const o2 = c.createOscillator(), g = c.createGain(), t = c.currentTime + (n[1] || 0);
        o2.type = type || 'sine'; o2.frequency.value = n[0]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((vol || .05) * (n[2] || 1), t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + (len || .7));
        o2.connect(g); g.connect(S.out(c)); o2.start(t); o2.stop(t + (len || .7) + .05);
      });
    } catch (e) { /* no sound */ }
  }
  function finish(V, gi, done) {
    const F = root.KW_APP && root.KW_APP.face, all = root.KW_PATHV.friends ? root.KW_PATHV.friends(gi) : [], noPic = function (id) { return F && /kr-lt/.test(F(id)) ? 1 : 0; };
    const fr = all.slice().sort(function (a, b) { return noPic(a) - noPic(b); }).slice(0, 6), n = fr.length, fin = document.createElement('div'), el = document.createElement('div');   // (the words with a picture first)
    fin.className = 'kp-fin';
    fin.innerHTML = '<i class="kp-fr"></i><div class="kp-ftag">' + esc(T('STATION COMPLETE')) + '</div><div class="kp-fnm">' + esc(T('You can now:')) + '<br>' + esc(V.st[gi].goal) + '</div><div class="kp-fp"><span>' + picOf(V, gi, true) + '</span><div class="kp-orb"><svg viewBox="0 0 206 206" aria-hidden="true"><circle cx="103" cy="103" r="99" pathLength="100"/></svg>' +
      fr.map(function (id, q) { const a = -Math.PI / 2 + q * 2 * Math.PI / Math.max(1, n); return '<div class="kp-fa" style="--x:' + Math.round(Math.cos(a) * 118) + 'px;--y:' + Math.round(Math.sin(a) * 118) + 'px"><div class="kp-fu"><div class="kp-ff">' + (F ? F(id) : '') + '</div></div></div>'; }).join('') + '</div></div>';
    if (!document.getElementById('kpCss')) { const s = document.createElement('style'); s.id = 'kpCss'; s.textContent = CSS; document.head.appendChild(s); }
    if (ov) { timers.forEach(clearTimeout); timers = []; ov.remove(); }
    el.className = 'kp-ov'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', T('STATION COMPLETE')); el.appendChild(fin); document.body.appendChild(el); ov = el;
    snd([[98, 0], [196, .02, .6], [392, .05, .5]], 'triangle', .11, 1);
    const ring = fin.querySelector('circle'), T0 = 850, GAP = 170;
    fin.querySelectorAll('.kp-ff').forEach(function (f, q) {
      later(T0 + q * GAP, function () { f.classList.add('on'); ring.style.strokeDashoffset = 100 - 100 * (q + 1) / n; snd([[523.25 * Math.pow(2, [0, 2, 4, 7, 9, 12][q] / 12), 0], [1046.5 * Math.pow(2, [0, 2, 4, 7, 9, 12][q] / 12), .02, .3]], 'sine', .08, .45); });
    });
    const t1 = T0 + n * GAP + 150;
    later(t1, function () {
      ring.style.strokeDashoffset = 0;
      const live = root.KW_FIREWORKS ? root.KW_FIREWORKS(fin, { z: 1, station: true }) : null;
      if (live) live.forEach(function (g) { snd(g[0], g[1], g[2], g[3]); });   // the fanfare (on a phone: in the fireworks' recording)
    });
    let gone = false;
    const off = function () {
      if (gone || ov !== el) return; gone = true;
      if (root.KW_FIREWORKS_OFF) root.KW_FIREWORKS_OFF();   // (nothing of it sounds on over the map)
      timers.forEach(clearTimeout); timers = [];
      if (done) done();   // the next page up under it first (the map, else the day's goal), never an empty card
      const p = fin.querySelector('.kp-fp'), to = [root.KW_PASSPORT, root.KW_STATIONMAP].map(function (m) { return m && m.disc(V.st[gi].id); }).filter(Boolean)[0];
      el.classList.add('kp-fly'); fin.classList.add('kp-off');
      if (p && to && p.animate && !still()) {
        const a = p.getBoundingClientRect(), b = to.getBoundingClientRect(), k = b.width / a.width;
        p.querySelectorAll('.kp-ff,svg').forEach(function (x) { x.style.transition = 'opacity .2s'; x.style.opacity = '0'; });
        p.animate([{ transform: 'none' }, { transform: 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(' + k + ')' }], { duration: 560, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
        setTimeout(function () { el.remove(); if (ov === el) ov = null; snd([[783.99, 0], [1567.98, .05, .5]], 'sine', .07, .5); }, 570);
      } else { el.classList.add('kp-out'); setTimeout(function () { el.remove(); if (ov === el) ov = null; }, 330); }
    };
    later(700, function () { fin.addEventListener('click', function (e) { e.stopPropagation(); off(); }); });
    later(t1 + 2700, off);   // (its fireworks and fanfare over)
  }
  // mv: { from, to } (KW_PATHV.advance): the station finished, and the one the train goes on to (the map plays that ride itself)
  function next(mv, done) {
    const V = root.KW_PATHV && root.KW_PATHV.view();
    if (!V || !mv || !V.st[mv.from]) return false;
    if (still()) { if (done) done(); return true; }
    finish(V, mv.from, done);
    return true;
  }
  root.KW_PATHMAP = { next: next, on: function () { return !!ov; } };
})(typeof self !== 'undefined' ? self : this);
