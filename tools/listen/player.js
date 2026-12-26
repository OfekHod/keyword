// ==== what every story's player shares (tools/listen/<id>/build.js puts it in before main.js)
// The sound's own element. From the list a story starts at once (comprehensible-input/index.html): a phone lets a page speak only after a tap
// on it, so the list writes the story into its own page and hands over the player that its tap has already started.
const TAPPED = window.KW_TAP_AUDIO || null, au = TAPPED || new Audio(); window.KW_TAP_AUDIO = null;
addEventListener('popstate', () => location.reload());
const arrive = start => {   // its poster, grown to the whole screen in the list, stands over it till then and fades into the scene
  if (!TAPPED) return; const v = document.querySelector('#veil'), g = document.querySelector('#go'), p = window.KW_POSTER; g.style.visibility = 'hidden'; v.style.cssText = 'opacity:1;z-index:4'; if (p) { v.appendChild(p); window.KW_POSTER = null; }
  setTimeout(() => { start(); g.style.visibility = ''; v.style.transition = 'opacity .55s ease-out'; requestAnimationFrame(() => { v.style.opacity = 0; }); setTimeout(() => { v.style.cssText = ''; v.textContent = ''; }, 700); }, 40);
};
// (the owner) how fast they speak: as recorded, slower, or a little faster. One small button; the choice stays for the next story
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
function nameTag(c, w, en, x, y, r, k, s = 1, room = 999) {   // room: no wider than this
  if (k < .02) return; const s0 = s, F = "Outfit, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif", rtl = /[\u0590-\u05ff]/.test(w), font = () => { fw = `800 ${40 * s}px ${F}`; fe = `600 ${(s0 < 1 ? 31 : 29) * s}px ${F}`; }; let fw, fe; font(); c.save(); c.font = fw; const a = c.measureText(w).width; c.font = fe; const b = c.measureText(en).width; let W = Math.max(a, b) + 36 * s; if (W > room) { s *= room / W; W = room; font(); } const h = 90 * s, x1 = Math.max(W / 2 + 12, Math.min(768 - W / 2, x));
  c.translate(x, y); c.scale(k, k); c.translate(x1 - x, r * .90); c.fillStyle = 'rgba(60,25,30,.20)'; c.beginPath(); c.roundRect(-W / 2, 7 * s, W, h, 26 * s); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-W / 2, 0, W, h, 26 * s); c.fill();
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#3b2a33'; c.font = fw; c.direction = rtl ? 'rtl' : 'ltr'; c.fillText(w, 0, 42 * s); c.direction = 'ltr'; c.fillStyle = '#80697a'; c.font = fe; c.fillText(en, 0, 75 * s); c.restore();
}
