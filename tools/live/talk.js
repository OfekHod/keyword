// ---- the talk (the owner): a station's last step. Two people talk, drawn alive below; above, one line at a time: first only heard, its
// buttons show the words and what they mean. Your lines: say them out loud (nothing listens), or have them written, or skip. A game of
// the host (app.js KW_GAME_HOST), so it opens, closes and ends as the others do.
const HUE = { de: ['#2f6fc0', '#7db8f5'], he: ['#1b7fa8', '#6fcbee'], es: ['#b0422f', '#ff9d86'] }, MINE = { de: ['#c07a08', '#ffc64d'], he: ['#b5591c', '#ffb072'], es: ['#7a4fc0', '#c3a4ff'] };
const ROOM = { park: ['#edf6ea', '#152319'], square: ['#eef4fa', '#17212e'], garden: ['#f6eef6', '#221a2e'], street: ['#eef4fa', '#17212e'], view: ['#fbeee6', '#271a20'], cafe: ['#faf1e6', '#241815'], market: ['#fbf2e2', '#251b13'], platform: ['#eaf2f8', '#161f2b'], pharmacy: ['#eaf6f1', '#12231f'],
  store: ['#fdf0e2', '#271a14'], flat: ['#fbf3ea', '#241c17'], clinic: ['#e8f5f6', '#122326'], phone: ['#fbf0e4', '#1f1c2b'], phone2: ['#e8f5f6', '#1b1a2b'], restaurant: ['#f9ece4', '#261418'], restaurant2: ['#eef3f1', '#14211f'],
  office: ['#edf2f9', '#171e2c'], office2: ['#f8ebe6', '#25161d'], rastro: ['#fbf1e4', '#251a16'], rain: ['#ebecf7', '#15172c'], beach: ['#f3ebf6', '#19152e'], home: ['#f8f0e5', '#1f1d1a'],
  meadow: ['#edf6ea', '#152319'], farm: ['#edf6ea', '#152319'], quiz: ['#f1ebf9', '#1c1433'], post: ['#fdf5e0', '#241d10'], birthday: ['#fdefe8', '#1b2329'], seasons: ['#eef6ee', '#17231c'], gym: ['#e9f2fa', '#142030'], bedroom: ['#fbf0e4', '#1c1a30'], evening: ['#f8f0e5', '#1f1d1a'], airport: ['#eaf3fa', '#152130'], hotel: ['#eaf4f0', '#12221d'],
  album: ['#f8f0e5', '#1f1d1a'], party: ['#f6eef6', '#221a2e'], wedding: ['#fbf0f4', '#261a2c'], sea: ['#fdf5e4', '#132330'], race: ['#eef6e9', '#16241a'], planner: ['#fdf0e9', '#2a1a18'], laundry: ['#e8f5f6', '#122326'], cooking: ['#fdf3e2', '#201d15'], dinner: ['#fbf0e6', '#15211f'], sweets: ['#fdeef0', '#2a161c'], picnic: ['#edf6ea', '#152319'], sale: ['#fdf0e2', '#271a14'], stands: ['#eef6e9', '#16241a'], carriage: ['#eaf1fa', '#151f30'] };
const KT = window.KW_T || (s => s), wait = ms => new Promise(r => setTimeout(r, ms / (window.KW_LIVE_SPEED || 1)));   // KW_LIVE_SPEED: tests
const SPK = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z"/><path d="M15.4 9a4.2 4.2 0 0 1 0 6M17.9 6.4a7.8 7.8 0 0 1 0 11.2"/></svg>';
let toldTap = false;   // "say it out loud, then tap": the first time only
L.talkOf = id => DATA && DATA.talks.find(x => x.id === id) || null;
function tone(f, at, len, vol) { const S = window.KW_SND, H = L.host; if (!S || !H || !H.sound()) return; const a = S.live(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(S.out(a)); o.start(t); o.stop(t + len + .05); }
const FX = { said: () => { [659.3, 987.8].forEach((f, i) => { tone(f, i * .075, .7, .085); tone(f * 2, i * .075, .35, .022); }); }, turn: () => tone(523.3, 0, .4, .035), end: () => [523.3, 659.3, 784, 1046.5].forEach((f, i) => { tone(f, i * .09, 1.5, .07); tone(f * 2, i * .09, .8, .016); }) };

function start(host) {
  const D = L.talkOf(host.opts.id), rtl = CO === 'he' ? 'rtl' : 'ltr', spot = D.place.split('-')[0];
  if (!document.getElementById('lvCss')) { const st = document.createElement('style'); st.id = 'lvCss'; st.textContent = CSS; document.head.append(st); }
  const box = document.createElement('div'), pair = (k, v) => { box.style.setProperty(k + 'l', v[0]); box.style.setProperty(k + 'd', v[1]); }; box.className = 'lv'; pair('--room', ROOM[spot] || ROOM.home); pair('--hue', HUE[CO]); pair('--mine', MINE[CO]);
  box.innerHTML = '<div class="lv-in"><div class="lv-ttl">' + (!host.opts.back && window.KW_RIDES && KW_RIDES.title ? KW_RIDES.title() : '') + '</div><div class="lv-dots"></div><div class="lv-talk"></div><canvas class="lv-stage"></canvas></div>'; host.root.append(box); host.root.parentNode.setAttribute('aria-label', KT('The talk'));
  const $ = s => box.querySelector(s), top = $('.lv-talk'), cv = $('.lv-stage'); let run = 1, t = 1, was = 0, live = null, hold = 0, busy = false;
  const pref = { de: false, en: false };   // (the owner) what the buttons were set to holds for every line after it, both people's, to the end of this talk
  const g = { now: null }, alive = my => my === run && !host.closed;
  L.talking = true; const over = () => { if (L.talking) { L.talking = false; ++run; if (L.host) L.host.hush(); } removeEventListener('resize', fit); };
  if (L.host) D.lines.forEach(l => L.host.fetch(l.t));
  const talkFit = H => clamp(H / 700, .8, 1), talkY = H => Math.max(190, H * .36);
  function size() { const r = cv.getBoundingClientRect(); return [Math.max(200, r.width), Math.max(200, r.height)]; }
  function set() { const [w, h] = size(); g.now = sceneNew(D, w, h, dprOf(), talkFit, talkY); g.now.cam.z = .92; }
  let rz = 0; function fit() { clearTimeout(rz); rz = setTimeout(() => { if (host.closed || !g.now) return; const [w, h] = size(); if (Math.abs(w - g.now.w) < 3 && Math.abs(h - g.now.h) < 40) return; const o = g.now, n = sceneNew(D, w, h, dprOf(), talkFit, talkY); Object.assign(o, { S: n.S, H: n.H, w: n.w, h: n.h, place: n.place }); o.people.forEach((a, i) => { a.y = n.people[i].y; a.scale = n.people[i].scale; }); }, 200); }
  addEventListener('resize', fit);
  (function frame(now) {
    if (host.closed) return over(); requestAnimationFrame(frame); const dt = Math.min(.05, ((now || 0) - was) / 1000); was = now || 0; if (dt <= 0 || document.hidden || !g.now) return;
    const n = Math.ceil(dt / .009), G = g.now, k = dprOf(), cw = Math.round(G.w * k), ch = Math.round(G.h * k); slowly(dt); for (let i = 0; i < n; i++) { t += dt / n; sceneStep(G, dt / n, t); }
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; } sceneDraw(cv.getContext('2d'), G, t, G.S * k); wave();
  })();
  function wave() {   // the voice made visible
    box.querySelectorAll('.lv-wave').forEach(el => {
      const w = el.clientWidth, h = el.clientHeight, on = live && live.el === el, d = Math.min(3, window.devicePixelRatio || 1); if (!w) return; if (el.width !== Math.round(w * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); }
      const x = el.getContext('2d'), n = 21, q = on ? live.clock() : -1; el._l = el._l || Array(n).fill(0); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.fillStyle = getComputedStyle(el).color; const u = w / n;
      for (let i = 0; i < n; i++) { const m = Math.abs(i - (n - 1) / 2) / (n / 2), e = q >= 0 ? (live.env[Math.max(0, Math.floor(q * 50 - m * 7))] || 0) : 0, to = e * (1 - m * m * .75) * (.62 + .38 * Math.sin(i * 2.3 + t * 9)); el._l[i] += (to - el._l[i]) * (to > el._l[i] ? .5 : .16); const s = Math.max(4.2, el._l[i] * h * .96); x.globalAlpha = 1 - m * .55; x.beginPath(); if (x.roundRect) x.roundRect(i * u + u / 2 - 2.1, h / 2 - s / 2, 4.2, s, 2.1); else x.rect(i * u + u / 2 - 2.1, h / 2 - s / 2, 4.2, s); x.fill(); }
    });
  }
  // ---- (the owner) a word tapped: its meaning over it, and the talk waits: 5 s from the last word (or button) tapped; the same word again,
  // or a tap on anything else: the meaning goes, and it goes on a second later. On your turn nothing goes on by itself anyway.
  const LOOK = 5000, LOOK_END = 1000, keep = ms => { hold = performance.now() + ms / (window.KW_LIVE_SPEED || 1); };
  function tipOff() { const x = box.querySelector('.lv-tipw'); if (x) x.remove(); box.querySelectorAll('.tipped').forEach(w => w.classList.remove('tipped')); return !!x; }
  function wordTap(w, m) {
    const same = w.classList.contains('tipped'); tipOff(); if (same) return keep(LOOK_END); keep(LOOK);
    const p = w.closest('.lv-line,.lv-turn'), tip = document.createElement('div'); tip.className = 'lv-tipw'; tip.dir = 'auto'; if (m.base) { const b = document.createElement('small'); b.textContent = m.base; tip.append(b); } tip.append(m.en); p.append(tip); w.classList.add('tipped');
    const a = w.getBoundingClientRect(), q = p.getBoundingClientRect(), k = q.width / (p.offsetWidth || 1) || 1, W = tip.offsetWidth, x = Math.max(0, Math.min(p.offsetWidth - W, (a.left + a.width / 2 - q.left) / k - W / 2)); tip.style.left = x + 'px'; tip.style.top = (a.top - q.top) / k - tip.offsetHeight - 7 + 'px'; tip.style.setProperty('--ar', (a.left + a.width / 2 - q.left) / k - x + 'px');
    if (!busy && m.say) m.say();   // (never over the voice of the talk)
  }
  function wordsIn(p, text, late, of, cue) {   // its words, each to tap where the game knows it; of: the words of the English of that line, each showing what it is there (the owner: a hint while you make it yourself)
    const H = L.host, M = of ? H && H.english ? H.english(text, of, cue) : [] : H && H.words ? H.words(text) : []; p.textContent = '';
    text.split(' ').forEach((w, k) => { const e = document.createElement('span'), m = M[k]; e.textContent = w; if (late) e.style.transitionDelay = 120 + k * 130 + 'ms'; if (k) p.append(' '); p.append(e); if (m) { e.classList.add('tw'); e.onclick = q => { q.stopPropagation(); wordTap(e, m); }; } });
  }
  box.addEventListener('click', e => { if (e.target.closest('.tw,.lv-tipw,button')) return; if (tipOff() || hold > performance.now()) keep(LOOK_END); });
  // the one who speaks, small, beside the buttons (drawn once each)
  const faces = [];
  function faceOf(i) {
    if (!faces[i]) { const d = Math.min(3, window.devicePixelRatio || 1), c = document.createElement('canvas'), x = c.getContext('2d'), a = Actor(dressed(...(i ? D.R : D.L)), 0, 1, i ? -.4 : .4); c.width = c.height = Math.round(38 * d); a.look = i ? -.12 : .12; a.go('rest', 'warm', 0); for (let k = 0, q = 0; k < 160; k++) { q += .009; a.step(.009, q); } a.s.blink = 0; const z = c.width / 330; x.setTransform(z, 0, 0, z, c.width / 2 - a.s.hx * z, c.width * .54 - (a.s.hy + 22) * z); drawPerson(x, a.name, a.s, 0); faces[i] = c; }
    const c = document.createElement('canvas'); c.width = faces[i].width; c.height = faces[i].height; c.getContext('2d').drawImage(faces[i], 0, 0); c.className = 'lv-face'; c.setAttribute('aria-hidden', 'true'); return c;
  }
  // one line: only heard at first; its buttons show the words and what they mean
  function lineEl(i, mine, open) {
    const l = D.lines[i], el = document.createElement('div'), de0 = open || pref.de || !!(window.KW_NOEAR && window.KW_NOEAR()), en0 = pref.en; el.className = 'lv-line' + (mine ? ' mine' : '') + (de0 ? ' de1' : '') + (en0 ? ' en1' : '');
    el.innerHTML = `<canvas class="lv-wave"></canvas><div class="lv-fold t1"><div><p class="lv-de" lang="${CO}" dir="${rtl}"></p></div></div><div class="lv-fold t2"><div><p class="lv-en"></p></div></div><div class="lv-keys"><button type="button" class="again" aria-label="${KT('Hear it again')}">${SPK}</button><button type="button" class="k1" aria-pressed="${!!de0}">${KT('Text')}</button><button type="button" class="k2" aria-pressed="${en0}">${KT('English')}</button></div>`;
    wordsIn(el.querySelector('.lv-de'), l.t); wordsIn(el.querySelector('.lv-en'), l.en, false, l.t); el.querySelector('.lv-keys').prepend(faceOf(l.w));
    const show = (de, en) => { tipOff(); keep(LOOK); pref.de = de; pref.en = en; el.classList.toggle('de1', de); el.classList.toggle('en1', en); el.querySelector('.k1').setAttribute('aria-pressed', de); el.querySelector('.k2').setAttribute('aria-pressed', en); };
    el.onclick = e => { const de = el.classList.contains('de1'), en = el.classList.contains('en1'), b = e.target.closest('button');
      if (!b) { if (!de && !en && !e.target.closest('.lv-tipw')) { e.stopPropagation(); show(true, false); } return; }   // (nothing written yet: a tap on the line writes it)
      if (b.classList.contains('k1')) show(!de, en); else if (b.classList.contains('k2')) show(de, !en); else { keep(LOOK); if (!busy) say(i, el, true); } };
    return el;
  }
  async function say(i, el, again) {   // a line is heard, and acted
    const my = run, G = g.now, l = D.lines[i], v = voiceOf(l.t) || { d: 1.5, env: [], w: [] }, mine = l.w === 1, a = G.people[l.w], b = G.people[1 - l.w], cue = side(l.a, mine), words = [...el.querySelectorAll('.lv-de span')], mark = (w, c) => { w.classList.remove('now', 'past'); if (c) w.classList.add(c); };
    let quiet = 0, ended = false, begun = false; busy = true; if (L.host) L.host.hush(); if (L.host && L.host.met) L.host.met(l.t);
    // no sound (muted, or it will not play): the line is acted all the same, in its own time
    const silent = () => { if (!quiet) quiet = performance.now(); }, ck = () => quiet ? (performance.now() - quiet) / 1000 * (window.KW_LIVE_SPEED || 1) : saysNow() === l.t && L.player.currentTime > 0 ? (begun = true, clock()) : begun ? v.d : -1;
    if (L.host && !window.KW_LIVE_SPEED) L.host.say(l.t).then(ok => { if (ok === false) silent(); else ended = true; }, silent); else silent();
    setTimeout(() => { if (!begun && !ended) silent(); }, 3500);
    live = { el: el.querySelector('.lv-wave'), env: v.env, clock: ck }; el.classList.add('on'); a.say = speaks(v, ck);
    if (!again && mine) b.go(null, 'listen', t);
    await new Promise(done => { let nod = 0, on = again; (function tick() {
      if (!alive(my)) return done(); const q = ended ? v.d : ck();
      if (!on && q >= 0) { on = 1; a.go(cue, l.m, t); if (l.s && !mine) G.want[l.s] = 1; }
      words.forEach((w, j) => { const x = v.w[j]; mark(w, x && q >= x[0] - .03 ? (q < x[1] + .05 ? 'now' : 'past') : ''); });
      if (mine && !nod && q > v.d * .55) { nod = 1; b.go('rest', REACT[l.m] || 'warm', t); b.v.pitch += 1.5; }
      if (q >= v.d) return done(); requestAnimationFrame(tick);
    })(); });
    busy = false; if (!alive(my)) return; if (l.s && mine) G.want[l.s] = 1; a.say = null; el.classList.remove('on'); words.forEach(w => mark(w, '')); if (live && live.el === el.querySelector('.lv-wave')) live = null;
  }
  function camTo(i, close) { const G = g.now; Object.assign(G.to, { x: (390 - G.people[i].x) * (close ? .36 : .25), y: close ? 12 : 4, z: close ? 1.12 : 1.04 }); }
  function dots(i) { $('.lv-dots').innerHTML = D.lines.map((l, j) => `<i class="${l.w ? 'm' : ''} ${j < i ? 'd' : j === i ? 'n' : ''}"></i>`).join(''); }
  function flip(f) { const k = [...top.children].filter(x => !x.classList.contains('gone')), a = k.map(x => x.getBoundingClientRect()); f(); if (reduced) return; k.forEach((x, i) => { if (!x.isConnected || !x.animate) return; const dy = a[i].top - x.getBoundingClientRect().top; if (Math.abs(dy) > 1) x.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: 620, easing: 'cubic-bezier(.2,1,.3,1)' }); }); }
  function put(el, off) { flip(() => { if (off) off.remove(); [...top.children].forEach(x => { if (x.classList.contains('lv-line') && x !== el) x.classList.add('old'); }); top.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); }); }
  async function clear() { const k = [...top.children]; k.forEach(x => { x.classList.add('gone'); setTimeout(() => x.remove(), 420); }); await wait(k.length ? 300 : 0); }
  async function settle(ms) { const my = run; await wait(ms); while (alive(my) && (busy || performance.now() < hold)) await wait(80); hold = 0; if (alive(my)) tipOff(); }
  function turn(i) {   // your turn: what to say, and a circle to tap once you said it
    const l = D.lines[i], el = document.createElement('div'); el.className = 'lv-turn';
    el.innerHTML = `<p class="lv-cue"></p><div class="lv-fold wr"><div><p class="lv-de" lang="${CO}" dir="${rtl}"></p></div></div><button type="button" class="lv-ring" aria-label="${KT('I said it')}"><b></b><b></b><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/></svg><span><i></i><i></i><i></i><i></i></span></button><p class="lv-tip">${toldTap ? '' : KT('Say it out loud, then tap')}</p><div class="lv-keys"><button type="button" class="write">${KT('Write it for me')}</button><button type="button" class="skip">${KT('Skip')}</button></div>`; wordsIn(el.querySelector('.lv-cue'), l.cue, false, l.t, true); put(el);
    wordsIn(el.querySelector('.lv-de'), l.t, true);
    el.querySelector('.write').onclick = () => flip(() => el.classList.add('written'));
    return new Promise(r => { el.querySelector('.lv-ring').onclick = () => { toldTap = true; el.classList.add('said'); FX.said(); sparks(g.now, 18, 700); try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* no buzz */ } r(el); }; el.querySelector('.skip').onclick = () => { el.classList.add('said', 'quiet'); r(el); }; });
  }
  async function talk(hearOnly) {
    const my = ++run, G = g.now, [him, me] = G.people; if (L.host) L.host.hush(); live = null; busy = false; hold = 0; tipOff(); G.people.forEach(a => { a.say = null; a.look = null; a.go('rest', 'calm', t); }); Object.keys(G.want).forEach(k => { G.want[k] = 0; }); G.to.z = 1; top.innerHTML = ''; dots(0); await wait(hearOnly ? 350 : 750);
    for (let i = 0; i < D.lines.length && alive(my); i++) {
      const l = D.lines[i], mine = l.w === 1; dots(i); let el;
      if (mine && !hearOnly) {
        camTo(1, false); me.look = -.06; me.go('rest', 'ask', t); me.amp = .7; him.amp = .8; FX.turn(); if (i && D.lines[i - 1].w === 1) { await clear(); if (!alive(my)) return; }
        const tn = await turn(i); if (!alive(my)) return; me.look = null; me.amp = 1; him.amp = 1;
        el = lineEl(i, true, tn.classList.contains('written')); await wait(260); if (!alive(my)) return; put(el, tn); el.classList.add('swap');
      } else { await clear(); if (!alive(my)) return; el = lineEl(i, mine); put(el); await wait(180); }
      camTo(l.w, true); if (!mine) { him.amp = 1; me.go('rest', me.mood === 'worried' ? 'worried' : 'listen', t); }
      await wait(mine ? 120 : 240); if (!alive(my)) return; await say(i, el); if (!alive(my)) return;
      if (!mine) { await wait(180); him.go(['milk', 'sugar'].includes(l.a) ? null : 'rest', l.m === 'ask' ? 'ask' : l.m === 'worried' ? 'worried' : 'warm', t); } else setTimeout(() => { if (alive(my)) me.go('rest', 'warm', t); }, 260);
      const nx = D.lines[i + 1]; await settle(nx && nx.w === 1 && !hearOnly ? 420 : 1500);
    }
    if (!alive(my)) return; dots(99); await clear(); if (!alive(my)) return; G.people.forEach((a, i) => { a.go(i ? 'wave~' : 'wave', 'laugh', t); a.look = a.face * .35; }); Object.assign(G.to, { x: 0, y: 0, z: 1.02 }); FX.end(); sparks(G, 46, 760); if (host.opts.done) host.opts.done();
    // (the owner) the end goes on by itself: the ring round the arrow fills, a tap on it goes at once, one on the others stays
    const e = document.createElement('div'); e.className = 'lv-end'; e.innerHTML = `<h2>${D.done}</h2><div class="lv-acts"><button type="button" data-a="hear"><span><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>${KT('Hear it all')}</button><button type="button" data-a="again"><span><svg viewBox="0 0 24 24"><path class="s" d="M18.6 9.2A7.2 7.2 0 1 0 19 13.6M19 4.8v4.6h-4.6"/></svg></span>${KT('Again')}</button><button type="button" data-a="go"><span><svg viewBox="0 0 24 24"><path class="s" d="M5 12h13M12.5 6.2 18.4 12l-5.9 5.8"/></svg><svg class="lv-go" viewBox="0 0 68 68"><circle cx="34" cy="34" r="32"/></svg></span>${KT('Go on')}</button></div>`; put(e);
    e.onclick = q => { const b = q.target.closest('button'); if (!b) return; if (b.dataset.a === 'hear') talk(true); else if (b.dataset.a === 'again') talk(); else host.close(); };
    await wait(2600); if (alive(my)) G.people.forEach(a => a.go('rest', 'warm', t)); await wait(3400); if (alive(my)) host.close();
  }
  requestAnimationFrame(() => { if (host.closed) return; set(); void cv.offsetWidth; box.classList.add('up'); talk(); });
}
if (DATA) (window.KW_GAMES = window.KW_GAMES || {}).talk = { name: 'The talk', icon: '🎭', start, off: true };
