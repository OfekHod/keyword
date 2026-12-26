// ==== what every story's player shares (tools/listen/<id>/build.js puts it in before main.js)
// The sound's own element. From the list a story starts at once (comprehensible-input/index.html): a phone lets a page speak only after a tap
// on it, so the list writes the story into its own page and hands over the player that its tap has already started.
const TAPPED = window.KW_TAP_AUDIO || null, au = TAPPED || new Audio(); window.KW_TAP_AUDIO = null;
addEventListener('popstate', () => location.reload());
const arrive = (start, wait) => {   // wait: what must be there first (its sound), but no longer than a few seconds
    // its poster, grown to the whole screen in the list, stands over it till then and fades into the scene
  if (!TAPPED) return; const v = document.querySelector('#veil'), g = document.querySelector('#go'), p = window.KW_POSTER; g.style.visibility = 'hidden'; v.style.cssText = 'opacity:1;z-index:4'; if (p) { v.appendChild(p); window.KW_POSTER = null; }
  const go = () => { start(); g.style.visibility = ''; v.style.transition = 'opacity .55s ease-out'; requestAnimationFrame(() => { v.style.opacity = 0; }); setTimeout(() => { v.style.cssText = ''; v.textContent = ''; }, 700); }; Promise.race([wait, new Promise(r => setTimeout(r, wait ? 5000 : 0))]).then(() => setTimeout(go, 40));
};
// (the owner) how fast they speak: as recorded, slower, or a little faster. One small button; the choice stays for the next story
// Two clocks. BEAT.a: the sound's time. T: the tale's (its lines, pictures and acting): it goes slower while a new word has its moment (beat.py: a breath,
// the word slower, then all of it held for a second), so that lips and faces stay with the voice and nothing in the tale needs to know
const BEAT = (() => {
  const K = VOICE.beat, on = (v, f, g) => { let i = K.length - 1; if (v >= K[i][f]) return v - K[i][f] + K[i][g]; let lo = 0; while (i - lo > 1) { const m = (lo + i) >> 1; if (K[m][f] <= v) lo = m; else i = m; } return K[lo][g] + (v - K[lo][f]) / (K[i][f] - K[lo][f]) * (K[i][g] - K[lo][g]); };
  const tale = a => { let s = 0; for (let i = -3; i <= 3; i++) s += on(Math.max(0, a + i * .025), 1, 0); return a < .1 ? on(a, 1, 0) : s / 7; }, hear = t => on(t, 0, 1);   // (in and out of it softly)
  const B = { a: 0, tale, hear, end: hear(END), at(a) { B.a = a; return tale(a); } };
  // the pictures live by the sound's clock: a moment's one stays as long as it is held, and every other one a little longer where nothing else needs its place (a big one makes room for the next)
  B.stay = where => { SHOWN.forEach(p => { p.t0 = p.at; p.t1 = p.to; p.big = VOICE.big.includes(p.at) ? 1.3 : (VOICE.mid || []).includes(p.at) ? 1.18 : 0; p.at = hear(p.at); p.to = hear(p.to); });
    SHOWN.forEach(p => { const [x, y] = where(p); let to = p.to + (p.big > 1.2 ? 0 : .7); SHOWN.forEach(q => { if (q === p || q.at < p.at) return; const [u, v] = where(q); if (p.big > 1.2 && q.at > p.at + 1.5 && Math.hypot(x - u, y - v) < 250) p.to = Math.min(p.to, q.at); if (Math.abs(x - u) < 330 && Math.abs(y - v) < 330) to = Math.min(to, q.at - .3); }); p.to = Math.max(p.to, to); });
    if (VOICE.solo) SHOWN.forEach((p, i) => { const q = SHOWN[i + 1]; if (q) p.to = Math.min(p.to, Math.max(q.at + .08, p.at + 1.6)); }); };   // one picture at a time: it leaves as the next one comes
  B.grow = (p, x, r) => { if (!p.big) return [x, r, 0]; const R = r * p.big; return [clamp(x, R + 12, 768 - R), R, (R - r) * 1.8]; };   // [where across, how big, how much higher]
  // a silence inside a line (a held word): the lips close and open again just before the next sound
  const E = Array.from(VOICE.env, ch => ch.charCodeAt(0) - 48), shut = new Uint8Array(E.length); for (let i = 0, a = 0; i <= E.length; i++) if (i === E.length || E[i] > 3) { if (i - a > 15) shut.fill(1, a + 3, i - 6); a = i + 1; }
  B.shut = () => shut[Math.floor(B.a * 50)] === 1;
  return B;
})();
// A story may have a pace of its own (PACE in its tale.js; the owner: the Hebrew one a tenth slower): its 1× is that, and the other speeds count from it
const SPEED = (() => {
  const base = typeof PACE === 'undefined' ? 1 : PACE; let pick = 1;
  const ALL = [1.25, 1, .75, .5], say = r => String(r).replace(/^0/, '') + '×', S = { rate: 1 }; try { const r = +localStorage.getItem('listen.speed'); if (ALL.includes(r)) pick = r; } catch (e) { /* 1 */ }
  const css = document.createElement('style'); css.textContent = `#speed { position: absolute; z-index: 3; right: calc(14px + env(safe-area-inset-right)); bottom: calc(72px + env(safe-area-inset-bottom)); width: 48px; display: flex; flex-direction: column; border-radius: 24px; background: rgba(255, 255, 255, .62); color: #5b4650; overflow: hidden; transition: background .2s, opacity .3s, visibility .3s; }
#speed button { width: 48px; height: 48px; font-size: 15px; font-weight: 800; line-height: 48px; text-align: center; letter-spacing: -.02em; border-radius: 24px; } #speed:not(.on) button:not([aria-checked="true"]) { display: none; } #speed.on { background: #fff; box-shadow: 0 10px 30px rgba(70, 25, 25, .28); } #speed.on button { height: 44px; line-height: 44px; } #speed.on button[aria-checked="true"] { background: #e8503f; color: #fff; } #speed.slow:not(.on) { background: #fff; color: #e8503f; }
#stage[data-mode="start"] #speed, #stage[data-mode="end"] #speed { opacity: 0; visibility: hidden; }`; document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'speed'; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', 'How fast they speak');
  const set = r => { pick = r; S.rate = r * base; au.defaultPlaybackRate = au.playbackRate = S.rate; au.preservesPitch = au.webkitPreservesPitch = true; box.classList.toggle('slow', r !== 1); [...box.children].forEach(b => b.setAttribute('aria-checked', +b.value === r)); };
  ALL.forEach(r => { const b = document.createElement('button'); b.type = 'button'; b.value = r; b.setAttribute('role', 'radio'); b.textContent = say(r); b.setAttribute('aria-label', r === 1 ? 'Normal speed' : say(r) + ' speed'); box.appendChild(b); });
  box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (!b) return; if (box.classList.contains('on')) { set(+b.value); try { localStorage.setItem('listen.speed', b.value); } catch (x) { /* for this story only */ } } box.classList.toggle('on'); });
  document.addEventListener('click', e => { if (box.classList.contains('on') && !e.target.closest('#speed')) { box.classList.remove('on'); e.stopPropagation(); } }, true);
  document.querySelector('#stage').appendChild(box); set(pick); S.keep = () => { if (Math.abs(au.playbackRate - S.rate) > .001) set(pick); }; return S;
})();
// how sharp: lowered on a phone that cannot follow, always just before a picture is drawn (a canvas given a new size is empty till then: a flash).
// 30 pictures a second with little work done is a phone saving its battery: nothing to gain there
const SHARP = { q: 1, slow: 0, look(dt, cost) { const cap = Math.abs(dt - 1 / 30) < .003 && cost < 14; if (dt > .024 && dt < .05 && !cap) { if (++this.slow > 90 && this.q > .6) { this.q *= .85; this.slow = 0; return true; } } else this.slow = Math.max(0, this.slow - .5); return false; } };
// (the owner) under a picture, its word as it is written, and below that what it means: one small card that pops up with the picture
function nameTag(c, w, en, x, y, r, k, s = 1, room = 999, tint) {   // room: no wider than this; tint: [how far the colour has run through the word, how strong it still is]
  if (k < .02) return; const s0 = s, F = "Outfit, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif", rtl = /[\u0590-\u05ff]/.test(w), font = () => { fw = `800 ${40 * s}px ${F}`; fe = `600 ${(s0 < 1 ? 31 : 29) * s}px ${F}`; }; let fw, fe; font(); c.save(); c.font = fw; const a = c.measureText(w).width; c.font = fe; const b = c.measureText(en).width; let W = Math.max(a, b) + 36 * s; if (W > room) { s *= room / W; W = room; font(); } const h = 90 * s, x1 = Math.max(W / 2 + 12, Math.min(768 - W / 2, x));
  c.translate(x, y); c.scale(k, k); c.translate(x1 - x, r * .90); c.fillStyle = 'rgba(60,25,30,.20)'; c.beginPath(); c.roundRect(-W / 2, 7 * s, W, h, 26 * s); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-W / 2, 0, W, h, 26 * s); c.fill();
  if (tint && tint[0] > 0 && tint[1] > 0) { const m = Math.min(W - 12 * s, a * s / s0 + 18 * s), u = m * tint[0]; c.fillStyle = `rgb(255 201 71 / ${tint[1].toFixed(3)})`; c.beginPath(); c.roundRect(rtl ? m / 2 - u : -m / 2, 7 * s, u, 44 * s, Math.min(13 * s, u / 2)); c.fill(); }
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#3b2a33'; c.font = fw; c.direction = rtl ? 'rtl' : 'ltr'; c.fillText(w, 0, 42 * s); c.direction = 'ltr'; c.fillStyle = '#80697a'; c.font = fe; c.fillText(en, 0, 75 * s); c.restore();
}
// (the owner) what is said is hidden at first: a tap on its button shows it, the next one adds the meaning, the third takes it all away, and the choice stays.
// A word that has its picture is marked with colour as it is spoken: the colour runs through it at the voice's own pace, then fades
const LYRICS = (() => {
  const css = document.createElement('style'); css.textContent = `#say b { font-weight: 700; display: inline-block; } #say b.mk { border-radius: .32em; padding: 0 .16em; margin: 0 -.16em; background: linear-gradient(rgb(255 201 71 / var(--o, 0)), rgb(255 201 71 / var(--o, 0))) no-repeat left / calc(var(--q, 0) * 100%) 100%; } #say [dir="rtl"] b.mk { background-position: right; }`; css.textContent += ` #stage[data-mode="pause"] #go { bottom: calc(max(15%, env(safe-area-inset-bottom) + 108px)); } #stage[data-mode="pause"][data-lost="1"] #go, #stage[data-mode="pause"][data-lost="2"] #go { bottom: calc(max(27%, env(safe-area-inset-bottom) + var(--say, 150px) + 50px)); }`;   // the resume button: in the middle, always above the words and clear of the speed button at the side
  document.head.appendChild(css);
  const bare = x => x.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), RUN = {}, PIC_ = {}; let on = 0, now = []; try { const q = localStorage.getItem('listen.text'); if (q === '1' || q === '2') on = +q; } catch (e) { /* 0 */ }
  const run = ([s, e, end], T) => [smooth(clamp((T - s + .04) / clamp(e - s, .18, .7))), 1 - smooth(clamp((T - end) / .45))];
  return {
    tint: (at, T) => run(PIC_[at], T),   // the same for the word on its picture's card
    get on() { return on; }, next() { on = (on + 1) % 3; try { localStorage.setItem('listen.text', on); } catch (e) { /* for this story only */ } return on; },
    // the words of a line that belong to each picture: the one it comes on, and those beside it that stand on its card too ("un vaso de agua")
    learn(name) { VOICE.pics.forEach(([at, id, l]) => { const L = VOICE.lines.find(q => q.id === l), i = L.w.findIndex(w => Math.abs(w[0] - at) < .002), card = name(id, l).split(/\s+/).map(bare), has = k => L.w[k] && card.includes(bare(L.w[k][2])); let a = i, b = i; while (has(a - 1)) a--; while (has(b + 1)) b++; const s = L.w[a][0], e = Math.max(L.w[b][1], s + .75) + .12; PIC_[at] = [s, L.w[b][1], e]; for (let k = a; k <= b; k++) (RUN[l] = RUN[l] || {})[k] = [L.w[k][0], L.w[k][1], e]; }); },
    // the line now: none once a long silence has begun
    line(T) { let r = null, n = null; for (const l of VOICE.lines) if (T > l.a - .12) r = l; else { n = l; break; } return r && T > r.b + 2 && (!n || n.a - r.b > 3.2) ? null : r; },
    // its words, put into el; the box takes its new height smoothly
    put(box, el, l, change) { const h0 = box.classList.contains('on') ? box.offsetHeight : 0, fresh = el.dataset.id !== l.id; if (fresh) { el.dataset.id = l.id; const R = RUN[l.id] || {}; now = []; el.replaceChildren(...l.t.split(' ').flatMap((x, i) => { const b = document.createElement('b'); b.textContent = x; b.dataset.i = i; if (R[i]) { b.className = 'mk'; now.push([b, R[i], '']); } return i ? [' ', b] : [b]; })); } change(); stage.style.setProperty('--say', box.offsetHeight + 'px'); if (CALM || !h0 || !box.animate) return; const h1 = box.offsetHeight; if (h0 !== h1) box.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 240, easing: 'cubic-bezier(.3,.7,.3,1)' }); if (fresh) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); },
    mark(T) { now.forEach(m => { const b = m[0], [q, o] = run(m[1], T), k = q.toFixed(3) + o.toFixed(3); if (k === m[2]) return; m[2] = k; b.style.setProperty('--q', q.toFixed(3)); b.style.setProperty('--o', o.toFixed(3)); }); },
  };
})();
