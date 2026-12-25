// ---- a sentence card's picture that is alive: the people of its station's talk stand in the picture's place (app.js sceneSync), breathe and
// look, and the one who says the sentence says it (the game's player tells when)
const SCENES = {};
if (DATA) DATA.talks.concat(MORE ? MORE.scenes : []).forEach(D => {
  const set = {}; let q = null;
  D.lines.forEach(l => {
    if (l.p !== undefined) { if (!q || q.p !== l.p) { q = { p: l.p, place: D.place, L: D.L, R: D.R, set: Object.assign({}, set), lines: {}, still: D.still }; SCENES['pics/st/t-' + CO + '-' + D.id + '-' + l.p + '.webp'] = q; } if (!q.first) q.first = l; q.lines[l.t] = l; }
    if (l.s) set[l.s] = 1;
  });
});
// A frame of the strip: it answers as an <img> does, and shows a living scene where the picture has one
const frames = [], D0 = v => SCENES[v] && SCENES[v].still || v;
L.frame = () => {
  const d = document.createElement('div'), im = document.createElement('img'), cv = document.createElement('canvas'); d.className = 'kb-fr'; im.alt = ''; d.append(im, cv); d.im = im; d.cv = cv; let live = null, src = '';
  Object.defineProperty(d, 'src', { get: () => src, set: v => {
    src = v; d.setAttribute('src', v); live = SCENES[v] || null; d.classList.toggle('live', !!live); d.scene = null;
    if (live) { im.removeAttribute('src'); setTimeout(() => { if (src !== v) return; try { mount(d, live); } catch (e) { live = null; d.classList.remove('live'); im.src = D0(v); } if (d.onload) d.onload(); }, 0); }
    else { im.onload = () => d.onload && d.onload(); im.onerror = () => d.onerror && d.onerror(); im.src = v; }
  } });
  Object.defineProperty(d, 'complete', { get: () => !!live || im.complete }); Object.defineProperty(d, 'naturalWidth', { get: () => live ? 1 : im.naturalWidth });
  d.cloneNode = () => { const c = document.createElement('div'); c.className = d.className; let n; if (live) { n = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; n.style.cssText = cv.style.cssText; try { n.getContext('2d').drawImage(cv, 0, 0); } catch (e) { /* empty */ } } else { n = new Image(); n.src = src; } c.append(n); return c; };
  frames.push(d); return d;
};
const cardFit = H => clamp(H / 532, .8, 1.12) * .92, cardY = H => clamp(H * .37, 168, 260);
let T = 1, last = 0, now0 = null;   // now0: the line being said
function mount(d, D) {
  const box = d.parentNode; if (!box) return; const kb = box.parentNode, was = kb.style.height; kb.style.height = ''; const w = box.clientWidth || 390, h = box.clientHeight || 266; kb.style.height = was;
  d.cv.style.width = w + 'px'; d.cv.style.height = h + 'px';
  const g = d.scene = sceneNew(D, w, h, dprOf(), cardFit, cardY), f = D.first; g.people[f.w].mood = f.m; g.people[1 - f.w].mood = 'warm';
  for (let i = 0; i < 60; i++) g.people.forEach(a => a.step(.016, T));   // (already at ease as it comes in)
  render(d);
}
function render(d) { const g = d.scene, k = dprOf(), cw = Math.round(g.w * k), ch = Math.round(g.h * k); if (d.cv.width !== cw || d.cv.height !== ch) { d.cv.width = cw; d.cv.height = ch; } sceneDraw(d.cv.getContext('2d'), g, T, g.S * k); }
function near(g, i) { Object.assign(g.to, { x: (390 - g.people[i].x) * .22, y: 4, z: 1.07 }); }
function begin(g, text) {
  const l = g.D.lines[text], v = voiceOf(text); if (!l || !v) return; const a = g.people[l.w], b = g.people[1 - l.w];
  now0 = { g, text, l, v, a, b }; a.say = speaks(v, clock); a.go(null, l.m, T); b.go(['milk', 'sugar'].includes(b.act) ? null : 'rest', l.m === 'worried' ? 'worried' : 'listen', T); near(g, l.w);
}
function finish() {
  const q = now0; now0 = null; if (!q) return; const { a, b, l, g } = q; a.say = null; b.go('rest', REACT[l.m] || 'warm', T); b.v.pitch += 1.3; if (l.s) g.want[l.s] = 1;
  Object.assign(g.to, { x: 0, y: 0, z: 1 }); setTimeout(() => { if (!a.say) a.go(['milk', 'sugar'].includes(l.a) ? null : 'rest', l.m === 'ask' ? 'ask' : l.m === 'worried' ? 'worried' : 'warm', T); }, 620);
}
const front = () => frames.find(f => f.scene && f.classList.contains('on') && f.parentNode && f.parentNode.lastElementChild === f);
function speech() {
  const d = front(), text = saysNow();
  if (now0 && (text !== now0.text || !d || d.scene !== now0.g)) finish();
  if (!now0 && text && d && d.scene.D.lines[text] && L.player.currentTime > 0) begin(d.scene, text);
  if (now0) { const q = clock(), l = now0.l; if (!now0.on) { now0.on = 1; now0.a.go(side(l.a, !!l.w), l.m, T); } if (!now0.nod && q > now0.v.d * .6) { now0.nod = 1; now0.b.v.pitch += 1.2; } }
}
// the card got right, its keys gone: the scene is glad with you
function solved() {
  const card = document.getElementById('card'), kb = document.getElementById('gkb'), d = front(); if (!d || d.scene.done || now0 || !card || !card.classList.contains('is-correct') || !kb || !kb.classList.contains('kb-sunk')) return;
  d.scene.done = true; const p = d.scene.people; p.forEach(a => a.go(null, 'laugh', T)); setTimeout(() => p.forEach(a => { if (!a.say) a.go(null, 'warm', T); }), 1700); sparks(d.scene, 16, 720);
}
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; if (dt <= 0 || document.hidden || L.talking || !frames.length) return;
  const kb = document.getElementById('gkb'), up = kb && kb.classList.contains('kb-scene') && ['kb-sink', 'kb-sunk', 'kb-rise'].some(x => kb.classList.contains(x)); if (!up) { if (now0) finish(); return; }   // (the keys are up over it: nothing is drawn)
  const vis = frames.filter(f => f.scene && f.classList.contains('on') && f.isConnected); if (!vis.length) return;
  slowly(dt); speech(); solved(); const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) { T += dt / n; vis.forEach(f => sceneStep(f.scene, dt / n, T)); } vis.forEach(render); L.seen++;
}
if (DATA) requestAnimationFrame(loop);
// for tools/live/stills.js: a card's first look, as a picture
L.still = (src, w, h, k, fit, y) => { const D = SCENES[src], f = D.first, g = sceneNew(D, w, h, k, fit || cardFit, y || cardY), a = g.people[f.w], b = g.people[1 - f.w]; a.go(side(f.a, !!f.w), f.m, 0); b.go('rest', REACT[f.m] || 'warm', 0); if (f.s) { g.want[f.s] = 1; g.st[f.s] = 1; } for (let t = 0; t < 1.6; t += .01) g.people.forEach(p => p.step(.01, t)); g.people.forEach(p => { p.s.blink = 0; }); a.s.mo = .6; const cv = document.createElement('canvas'); cv.width = w * k; cv.height = h * k; sceneDraw(cv.getContext('2d'), g, 2.2, g.S * k); return cv.toDataURL('image/webp', .84); };
L.scenes = full => full ? Object.keys(SCENES).map(s => [s, !SCENES[s].still]) : Object.keys(SCENES);
L.has = src => !!SCENES[src];
// the same scene at ease, with nothing said, for the station card and the hall's windows (alive.js): it starts as its picture stands, and now and
// then one of the two makes their gesture again. draw(g, dt, k): onto a canvas 780 x 520 units big, k its pixels for a unit
L.calm = (src, k) => {
  const D = SCENES[src]; if (!D) return null; const f = D.first, g = sceneNew(D, 390, 260, k * 2, cardFit, cardY), a = g.people[f.w], b = g.people[1 - f.w], keep = ['milk', 'sugar'].includes(f.a);
  a.go(side(f.a, !!f.w), f.m, 0); b.go('rest', REACT[f.m] || 'warm', 0); if (f.s) g.want[f.s] = g.st[f.s] = 1; for (let i = 0; i < 160; i++) g.people.forEach(p => p.step(.01, i * .01));
  let t = 1.6, at = t + 2.6, up = true;
  return { draw: (c, dt, q) => {
    const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) { t += dt / n; sceneStep(g, dt / n, t); }
    if (t > at) { up = !up; if (up) a.go(side(f.a, !!f.w), f.m, t); else a.go(keep ? null : 'rest', f.m === 'worried' ? 'worried' : 'warm', t); if (!up) b.v.pitch += 1.2; at = t + (up ? 2.6 : 4.5 + Math.random() * 3); }
    sceneDraw(c, g, t, q);
  } };
};
