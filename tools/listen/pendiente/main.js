// ==== the stage: 780 wide, as high as the phone; the tale's time is the recording's time, life goes on beside it
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = q => document.querySelector(q);
const stage = $('#stage'), cv = $('#cv'), cx2 = cv.getContext('2d', { alpha: false }); let H = 1688, K = 1, y0 = 726, SETS = {}, sizeKey = '';
const KEYW = new Set(VOICE.pics.map(p => Math.round(p[0] * 1000)));
VOICE.lines.forEach(l => { l.track = trackOf(l.w.map(w => [w[0], w[1], sound(w[2], 'es')])); l.beats = l.w.filter(w => w[2].length > 3).map(w => ({ t: w[0], w: KEYW.has(Math.round(w[0] * 1000)) ? .95 : .55 })); });
const ENV = Array.from(VOICE.env, ch => (ch.charCodeAt(0) - 48) / 40); let RUN = 1;
const saying = (ls, t) => { if (BEAT.shut()) return null; for (const l of ls) if (t > l.a - .1 && t < l.b + .06) return { q: t, env: ENV[Math.max(0, Math.floor((BEAT.a + .03) * 50))] || 0, track: l.track, beats: l.beats, run: RUN }; return null; };
let T = 0, LIFE = 3, after = 0, hot = null, hotAt = -9; const A = {}; CAST.forEach(a => A[a.id] = a);   // T: the tale's time; LIFE: the time that never stops
const showing = (a, t, m) => a.on.some(q => t > q[0] - (m || 0) && t < q[1]), handOfPose = (n, k) => { if (!POSE[n]) throw Error('no pose ' + n); return POSE[n][k] || REST[k]; };
const at = (a, t) => [a.x(t), a.y(t), a.z ? a.z(t) : 1];
function wants(a, t, w) {
  let e = SEE[a.look(t)], hd = SEE[a.look(t - .10)]; const q = CALM ? .35 : 1;
  const g = a.id === 'lucia' && e === SEE.you ? SHOWN.find(p => p.big > 1.2 && BEAT.a > p.at + .04 && BEAT.a < p.at + 1.35) : null; if (g) { const p = at(a, t); e = hd = [clamp((g.spot[0] - 390 - (p[0] - camNow.x) * camNow.z) / 620, -.40, .40), -.16]; }   // a glance at the new word's picture, then back to you
  const X = { mood: a.face(t), eyaw: e[0], epitch: e[1], yaw: hd[0], pitch: hd[1], lean: 0, jig: 0, laugh: 0, lp: w * 12.5, shake: 0, bob: 0, L: handOfPose(a.Lh(t), 'L'), R: handOfPose(a.Rh(t), 'R'), say: a.lines.length ? saying(a.lines, t) : null, over: { L: [0, 0, 0], R: [0, 0, 0] }, add: {} };
  a.more && a.more(X, t, w, q); return X;
}
function fresh() { CAST.forEach(a => { a.B = Body(a.name, 0); a.X = null; }); GL.got = GL.put = 0; Object.assign(GL, { tilt: 0, full: 1, slosh: 0, ox: 0, oy: 0 }); BX.o = 0; BX.ring = 0; SPLAT = null; RUN++; for (let i = 0; i < 60; i++) step(.02, -.5); }
// a place on somebody's arm, in the story's space: d: how far past the wrist, along the hand
function handAt(a, t, k, d) { const s = a.B.s, p = PEOPLE[a.B.name], g = OWNGIRL(p), h = k > 0 ? s.R : s.L, an = h.th + h.ph, ha = an + h.a * k, x = k * (p.wide - (g ? 27 : 33)) + Math.cos(h.th) * h.l1 + Math.cos(an) * h.l2 + Math.cos(ha) * d, y = 212 - s.shrug * 14 + Math.sin(h.th) * h.l1 + Math.sin(an) * h.l2 + Math.sin(ha) * d, r = s.lean * .06, P = at(a, t); return [P[0] + (s.lean * 40 + x * Math.cos(r) - y * Math.sin(r)) * P[2], P[1] + (s.br * 3 + x * Math.sin(r) + y * Math.cos(r)) * P[2]]; }
const GPLACE = [506, 450]; let SPLAT = null;
function step(dt, t) {
  LIFE += dt; TNOW = LIFE; const te = t + after;
  CAST.forEach(a => { if (!showing(a, te, .7)) return; a.X = wants(a, te, LIFE); if (a.as) a.B.name = a.as(te); a.B.step(dt, LIFE, a.X); });
  // what they hold
  const L = A.lucia.B.s, dm = A.dream.B.s, D = A.diego.B.s; L.L.prop = (te > FOUND && te < AWAY) || te > TAKE2 ? 'earring' : null; L.L.pk = 1; L.R.pk = 1; EA.gl = Math.max(ez(te, W('a4', 5) - .1, W('a4', 5) + 1.1, .2, .5), ez(te, W('g4', 5) - .1, W('g4', 5) + 1.2, .2, .5));
  L.R.prop = te > FOUND && te < AWAY ? 'glove' : te > GRABG && te < PUTG ? 'glass' : te > WE('g1') + .1 ? 'ring' : null; BX.ring = Math.max(ez(te, W('g2') - .1, W('g2') + .9, .15, .4), ez(te, WE('g2') + .2, WE('g2') + 1, .15, .3)); dm.R.prop = te > W('b2') - .8 && te < W('b2', 5) + .42 ? 'cell' : null; dm.R.pk = 1; A.pablo.B.s.R.prop = 'tray'; A.pablo.B.s.R.pk = 1;
  D.R.prop = te > W('f2') - .3 && te < EV.yes + 2.9 ? 'box' : null; D.R.pk = 1; BX.o += ((te > EV.box && te < EV.yes + 1.3 ? 1 : 0) - BX.o) * Math.min(1, dt * 9); BX.gl = ez(te, EV.box + .1, EV.box + 1.2, .15, .6);
  if (L.R.prop === 'glass') {   // it starts where it stands and ends there; it tips over his head
    if (!GL.got) { GL.got = 1; GL.ox = GL.oy = 0; const h = handAt(A.lucia, te, 1, 44); GL.ox = GPLACE[0] - h[0]; GL.oy = GPLACE[1] - h[1]; } const back = smooth((te - PUTG + .3) / .28), h = handAt(A.lucia, te, 1, 44), f = Math.exp(-dt * 7); if (back > 0) { GL.ox = lerp(GL.ox, GPLACE[0] - h[0], back); GL.oy = lerp(GL.oy, GPLACE[1] - h[1], back); } else { GL.ox *= f; GL.oy *= f; }
    const tip = smooth((te - SPL + .52) / .42) * (1 - smooth((te - SPL - .95) / .4)), aim = tip * 1.95 + (1 - tip) * clamp(L.R.vt * .03, -.12, .12); GL.tilt += (aim - GL.tilt) * Math.min(1, dt * 22); GL.full = 1 - smooth((te - SPL + .32) / .62); GL.slosh = clamp(-GL.tilt * .9 + Math.sin(LIFE * 13) * clamp(Math.abs(L.R.vt) * .02, 0, .12), -1.1, 1.1);
    if (te > SPL - .34 && te < SPL + .45) { const g = handAt(A.lucia, te, 1, 44), c = Math.cos(GL.tilt), s = Math.sin(GL.tilt), tw = at(A.twin, te), hd = A.twin.B.s; SPLAT = { lip: [g[0] + 34 * c + 54 * s, g[1] + 34 * s - 54 * c], hit: [tw[0] + (hd.lean * 40 + hd.hx) * tw[2], tw[1] + (hd.hy + 22 - 112) * tw[2]] }; }
  }
}
// ---- the camera
const smoothQ = CALM ? (q => q >= 0 ? 1 : 0) : smooth;
function camera(t) { let x = 0, y = 0, z = 1; for (const k of CAMS) { if (t < k[0]) break; const e = k[4] ? smoothQ((t - k[0]) / k[4]) : 1; x = lerp(x, k[1], e); y = lerp(y, k[2], e); z = z * Math.pow(k[3] / z, e); } if (t > END) y -= lerp(0, H < 1500 ? 34 : 6, smooth((t - END) / 1.2)); if (!CALM) { x += Math.sin(LIFE * .23) * 3; y += Math.sin(LIFE * .31) * 2; } return { x, y, z }; }
const into = (c, m) => { c.translate(390, y0); c.scale(m.z, m.z); c.translate(-m.x, -m.y); };
const who = (c, a, t, pass) => { if (!showing(a, t) || !a.X) return; const p = at(a, t); a.B.draw(c, p[0], p[1], p[2], a.X, pass); };
// the guests are small and far: they are painted at every third picture only
const SMALL = {}; let tick = 0;
function small(c, a, t, i) { if (!showing(a, t) || !a.X) return; const p = at(a, t), q = K * camNow.z * p[2], w = 420, h = 560, m = SMALL[a.id] || (SMALL[a.id] = { cv: document.createElement('canvas'), k: 0 }), k = clamp(q, .2, 1.1); if (window.__still || !m.X || Math.abs(m.k / k - 1) > .15 || (tick + i) % 3 === 0) { const W2 = Math.ceil(w * k), H2 = Math.ceil(h * k); if (m.cv.width !== W2 || m.cv.height !== H2) { m.cv.width = W2; m.cv.height = H2; m.c = m.cv.getContext('2d'); } m.k = k; m.X = 1; m.c.setTransform(1, 0, 0, 1, 0, 0); m.c.clearRect(0, 0, W2, H2); m.c.scale(W2 / w, H2 / h); a.B.draw(m.c, w / 2, 170, 1, a.X); } c.drawImage(m.cv, p[0] - w / 2 * p[2], p[1] - 170 * p[2], w * p[2], h * p[2]); }
let camNow = { x: 0, y: 0, z: 1 };
const blurOf = z => CALM ? 0 : clamp((z - 1.18) / .3) * .9;
function home(c, t, m) { const S = SETS.home; c.save(); into(c, m); S.draw(c, LIFE, m, blurOf(m.z) * .7 * (1 - smooth((t - OUTSIDE + 1.5) / .5))); who(c, A.lucia, t); S.fore(c, LIFE); c.restore(); }
function backTable(c) { c.fillStyle = grad(c, 0, 224, 0, 480, ['#fff2e2', '#e4bfae', '#a8736f']); c.beginPath(); c.moveTo(508, 224); c.lineTo(786, 224); c.quadraticCurveTo(800, 330, 806, 480); c.lineTo(488, 480); c.quadraticCurveTo(494, 330, 508, 224); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(508, 222, 278, 6); [[596, 1], [692, 0]].forEach(([x, k]) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, 228, 34, 7, 0, 0, TAU); c.fill(); c.fillStyle = k ? '#e8a33c' : '#7cb24f'; c.beginPath(); c.ellipse(x, 224, 18, 5, 0, 0, TAU); c.fill(); }); lit(c, () => glow(c, 644, 200, 70, '255,206,120', .8)); c.fillStyle = '#fff4c0'; c.beginPath(); c.ellipse(644, 204, 5, 11, 0, 0, TAU); c.fill(); c.fillStyle = '#d9574f'; c.beginPath(); c.roundRect(636, 212, 16, 16, 4); c.fill(); }
const ONTABLE = new Set(['tableRest', 'tableHand', 'tableNear', 'tableGive', 'tableHandL', 'chest']);
function room(c, t, m, seen) {   // seen: through the window, only their table
  const S = SETS.room, b = seen ? .5 : blurOf(m.z), ap = t > EV.yes + .6, gu = 1 - smooth((t - EV.stop - .15) / .6); c.save(); c.translate((m.x - 500) * .10, (m.y - 60) * .08); S.draw(c, LIFE, b); if (!seen) { if (gu > .01) { c.save(); c.globalAlpha = gu; small(c, A.ramon, t, 0); small(c, A.ines, t, 1); backTable(c); c.restore(); } small(c, A.pablo, t, 2); } c.restore();
  if (ap) { who(c, A.twin, t); who(c, A.vera, t); if (m.z > 1.2 && !CALM) { c.fillStyle = `rgba(190,90,60,${.07 * clamp((m.z - 1.2) / .3)})`; c.beginPath(); c.ellipse(700, 260, 400, 420, 0, 0, TAU); c.fill(); } }
  if (!seen) { who(c, A.diego, t); if (t < SPL - 1.3 || t > SPL + 1.6) who(c, A.lucia, t); if (t > W('f2', 2) && t < EV.yes + 2.7) who(c, A.diego, t, 'R'); }
  if (!ap) { who(c, A.vera, t); who(c, A.twin, t); } if (!seen && t >= SPL - 1.3 && t <= SPL + 1.6) who(c, A.lucia, t);
  S.fore(c, LIFE); if (!seen && (t < GRABG || t > PUTG)) { c.save(); c.translate(GPLACE[0], GPLACE[1] + 50); c.fillStyle = 'rgba(60,20,20,.25)'; c.beginPath(); c.ellipse(3, 2, 38, 7, 0, 0, TAU); c.fill(); glass(c, t < GRABG ? 1 : 0, 0); c.restore(); }
  if (SPLAT && t < SPL + 40) puddle(c, t - SPL); if (!ap) [A.vera, A.twin].forEach(a => { if (!showing(a, t)) return; if (ONTABLE.has(a.Rh(t - .12)) || ONTABLE.has(a.Rh(t - .6))) who(c, a, t, 'R'); if (ONTABLE.has(a.Lh(t - .12)) || ONTABLE.has(a.Lh(t - .6))) who(c, a, t, 'L'); });
  if (!seen && ((t > GRABG - .5 && t < GRABG + .45) || (t > PUTG - .6 && t < PUTG + .35))) who(c, A.lucia, t, 'R');
  if (SPLAT && t < SPL + 6) { const s = t - SPL; waterFall(c, s, SPLAT.lip, SPLAT.hit); waterSplash(c, s, SPLAT.hit[0], SPLAT.hit[1], TOPY + 8); const tw = at(A.twin, t), h = A.twin.B.s, hx = tw[0] + (h.lean * 40 + h.hx) * tw[2], cy = tw[1] + (h.hy + 22) * tw[2]; drops(c, t, EV.drips.map((a, i) => [a, hx + [2, -84, 6, 78, -60, 12][i % 6], cy + [122, 70, 120, 66, 80, 122][i % 6]]), TOPY + 14); }
}
function puddle(c, s) { const k = smooth((s - .15) / .9); if (k < .02) return; c.save(); c.globalAlpha = .8 * k; c.fillStyle = 'rgba(150,196,232,.65)'; [[760, 28, 120, 11], [870, 44, 70, 8], [672, 40, 44, 6]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, TOPY + y, a * k, b * k, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x - a * .1, TOPY + y - 1, a * k * .8, b * k * .7, 0, 3.4, 5.4); c.stroke(); }); c.restore(); }
function legs(c, a, t) { const p = at(a, t), g = t * 6.2, on = ez(t, OUTSIDE, OUTSIDE + 3.55, .1, .2); c.save(); c.translate(p[0], p[1]); c.scale(p[2], p[2]); c.lineCap = 'round'; c.lineJoin = 'round'; [[Math.PI, '#26304e'], [0, '#33406a']].forEach(([o, col]) => { const q = Math.sin(g + o) * on, up = Math.max(0, Math.cos(g + o)) * on, fx = q * 74, fy = 640 - up * 26, kx = q * 34 + 14 * up + 6; c.strokeStyle = col; c.lineWidth = 58; c.beginPath(); c.moveTo((o ? -26 : 26), 440); c.quadraticCurveTo((o ? -14 : 22) + kx, 545, fx + (o ? -12 : 20), fy); c.stroke(); c.fillStyle = '#3b2420'; c.beginPath(); c.ellipse(fx + (o ? 2 : 34), fy + 34, 48, 20, up * .3, 0, TAU); c.fill(); }); c.restore(); }
const FD = document.createElement('canvas');   // he fades as one, inside the door
function street(c, t, m) {
  const S = SETS.street; c.save(); into(c, m); S.back(c, LIFE, m, () => { c.save(); c.translate(SV.x, SV.y); c.scale(SV.z, SV.z); c.translate(-SV.ix, -SV.iy); room(c, t, { x: SV.ix, y: SV.iy, z: m.z * SV.z }, 1); c.restore(); c.fillStyle = 'rgba(255,190,110,.10)'; c.fillRect(300, -360, 540, 580); }, blurOf(m.z) * .6 * (1 - smooth((m.z - 1.4) / .25)));
  const D = A.diego, gone = smooth((t - OUTSIDE - 3.1) / .45); if (showing(D, t) && gone < 1) { const p = at(D, t), page = c; if (gone > 0) { if (FD.width !== cv.width || FD.height !== cv.height) { FD.width = cv.width; FD.height = cv.height; } c = FD.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, FD.width, FD.height); c.setTransform(page.getTransform()); } c.save(); c.fillStyle = 'rgba(16,12,40,.4)'; c.beginPath(); c.ellipse(p[0], p[1] + 676 * p[2], 92, 13, 0, 0, TAU); c.fill(); legs(c, D, t); c.save(); c.beginPath(); c.rect(p[0] - 400, p[1] - 300, 800, 300 + 486 * p[2]); c.clip(); who(c, D, t); c.restore(); c.restore(); if (gone > 0) { c = page; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - gone; c.drawImage(FD, 0, 0); c.restore(); } }
  S.rings(c, LIFE); S.lamp(c, LIFE); c.save(); c.beginPath(); c.rect(-700, -900, 2200, 1270); c.clip(); who(c, A.lucia, t); c.restore(); c.drawImage(S.hedge.im, S.hedge.x0, S.hedge.y0, S.hedge.w, S.hedge.h); c.restore(); S.rain(c, LIFE, m, 1, m.z);
}
function inn(c, t, m) { c.save(); into(c, m); room(c, t, m); c.restore(); }
// ---- her thought: a cloud with Diego in it
function thought(c, t) {
  const a0 = W('b1') - .22, a1 = W('b4') - .32, k = t < a0 ? 0 : (1 - Math.exp(-(t - a0) * 7) * Math.cos((t - a0) * 11)) * (1 - smooth((t - a1) / .25)); if (k < .02) return; const cx = 588, cy = Math.max(178, y0 - 490), fl = CALM ? 0 : Math.sin(LIFE * 1.2) * 5; c.save(); [[434, .62, 12], [470, .36, 19]].forEach(([x, u, r], i) => { c.fillStyle = 'rgba(255,255,255,.96)'; const yy = lerp(cy + 120, y0 - 175, u); c.beginPath(); c.arc(x, yy + Math.sin(LIFE * 1.6 + i) * 4, r * clamp(k * 1.6 - i * .2), 0, TAU); c.fill(); });
  c.translate(cx, cy + fl); c.scale(k, k); const puffs = z => { c.beginPath(); for (let i = 0; i < 13; i++) { const q = i / 13 * TAU, r = 50 + 9 * Math.sin(i * 2.3), x = Math.cos(q) * 116, y = Math.sin(q) * 92; c.moveTo(x + (r + z), y); c.arc(x, y, r + z + Math.sin(LIFE * 1.4 + i) * 2, 0, TAU); } c.moveTo(140, 0); c.ellipse(0, 0, 140, 108, 0, 0, TAU); };
  c.fillStyle = 'rgba(30,16,60,.28)'; c.save(); c.translate(0, 10); puffs(6); c.fill(); c.restore(); c.fillStyle = '#fff'; puffs(6); c.fill(); c.save(); puffs(-7); c.clip(); c.fillStyle = grad(c, 0, -150, 0, 150, ['#ffe3c2', '#ffc3b0', '#e79ab8']); c.fillRect(-200, -160, 400, 320); glow(c, -60, -40, 170, '255,246,220', .8);
  const b = W('b3', 4), g = t - b; if (g < .16) { c.save(); c.translate(0, -34); const s = g > 0 ? 1 - g / .16 * .5 : 1; c.scale(.66 * s, .66 * s); A.dream.X && A.dream.B.draw(c, 0, 0, 1, A.dream.X); c.restore(); } if (g > -.03) { const q = clamp(g / 1.1); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + .3, d = 30 + 96 * (1 - Math.pow(1 - q, 2.6)) * (.7 + .5 * rnd(i)); blob(c, Math.cos(an) * d, 10 + Math.sin(an) * d * .8 - q * 20, 62 * (1 - q * .35), 'rgba(255,255,255,A)', .95 * Math.min(1, clamp(g / .05)) * (1 - q)); } if (g > .2) { c.setLineDash([12, 12]); c.strokeStyle = `rgba(150,80,120,${.55 * smooth((g - .2) / .3)})`; c.lineWidth = 5; c.beginPath(); c.arc(0, -26, 60, 0, TAU); c.moveTo(-92, 130); c.quadraticCurveTo(-88, 60, -24, 48); c.moveTo(92, 130); c.quadraticCurveTo(88, 60, 24, 48); c.stroke(); c.setLineDash([]); } }
  c.restore(); c.restore();
}
function hearts(c, t) { const a = t - EV.yes - .3; if (a < 0 || t > EV.stop + .25) return; const out = 1 - smooth((t - EV.stop) / .22); for (let i = 0; i < 18; i++) { const b = i * .24, q = (a - b) / 2.6; if (q < 0 || q > 1) continue; const x = 90 + rnd(i) * 600 + Math.sin(LIFE * 2 + i) * 16, y = y0 + 150 - q * 620; c.save(); c.globalAlpha = Math.sin(q * Math.PI) * .95 * out; c.translate(x, y); c.rotate(Math.sin(LIFE * 1.7 + i) * .25); heart(c, 0, 0, 1.1 + rnd(i + 4) * 1.5, ['#ff5f74', '#ff8fa3', '#ffd1da'][i % 3]); c.restore(); } }
// ---- one picture of the stage
const PLACE = t => t < OUTSIDE ? home : t < INN ? street : inn, SN = { key: '', cv: document.createElement('canvas') };
function scene(c, f, t) { c.fillStyle = '#2c1f3a'; c.fillRect(0, 0, 780, H); camNow = camera(t); f(c, t, camNow); }
function draw(t0) {
  tick++; const t = t0 + after, c = cx2; c.setTransform(K, 0, 0, K, 0, 0); const cut = CUTS.find(q => t >= q[0] && t < q[0] + q[1]);
  if (cut && SN.key !== cut[0] + sizeKey) { scene(c, PLACE(cut[0] - .001), cut[0] - .001); SN.key = cut[0] + sizeKey; SN.cv.width = cv.width; SN.cv.height = cv.height; SN.cv.getContext('2d').drawImage(cv, 0, 0); }
  scene(c, PLACE(t), t); if (cut) { const q = smooth((t - cut[0]) / cut[1]), s = CALM ? 1 : 1 + q * .5; c.save(); c.globalAlpha = 1 - q; c.translate(390, y0); c.scale(s, s); c.translate(-390, -y0); c.drawImage(SN.cv, 0, 0, 780, H); c.restore(); }
  if (!CALM) { const wh = [[WHIP, .24, -1], [WE('c3') + .08, .3, -1], [47.62, .34, 1]].find(q => t > q[0] + .02 && t < q[0] + q[1]); if (wh) { const v = Math.sin((t - wh[0]) / wh[1] * Math.PI); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); [1, 2, 3, 4, 5].forEach(i => { c.globalAlpha = .42 * v; c.drawImage(cv, wh[2] * (3 + i * i * 2.1) * v * K, 0); }); c.restore(); } }
  // evening light at the edges; a colder one when she grows suspicious, and at the very end
  const sus = Math.max(ez(t, WE('b3') + .2, W('b5') - .3, 1.2, .3), ez(t, EV.stop, END + .4, 1.2, .8)); { const g = c.createRadialGradient(390, y0 - 20, 300, 390, y0, H * .72); g.addColorStop(0, 'rgba(20,8,40,0)'); g.addColorStop(1, `rgba(20,8,40,${.26 + .34 * sus})`); c.fillStyle = g; c.fillRect(0, 0, 780, H); }
  thought(c, t); hearts(c, t);
  SHOWN.forEach((p, i) => { const T0 = t; { const t = BEAT.a; const k = CALM ? smooth(clamp((t - p.at + .04) / .15)) * smooth(clamp((p.to - t) / .2)) : popAt(p, t); if (k < .02) return; const S = p.spot, s0 = S[2], [x, sm, up] = BEAT.grow(p, S[0], s0), a = t - p.at, y = Math.max(sm * 1.12 + 8, y0 + S[1] - up) + Math.sin(LIFE * 1.5 + i) * 6 * (CALM ? 0 : 1); picture(c, p.id, x, y, sm, k, Math.sin(LIFE * 1.1 + i * 2) * .035 + (1 - k) * .25, LIFE, a); nameTag(c, ...p.name, x, y, sm, k, sm / s0, 999, LYRICS.tint(p.t0, T0));
    if (!CALM && a > 0 && a < .55) { const q = a / .55; for (let n = 0; n < 9; n++) { const an = n / 9 * TAU + .3 + i, d = sm * (1.02 + .5 * (1 - (1 - q) * (1 - q))); c.fillStyle = ['#ffd45e', '#ff8a72', '#ffffff', '#7cc0ff'][n % 4]; c.globalAlpha = 1 - q; c.beginPath(); c.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, (n % 2 ? 8 : 5.5) * (1 - q * .6), 0, TAU); c.fill(); } c.globalAlpha = 1; } } });
  if (after > 0) endPictures(c);
}
// ---- after the tale: its words, floating
const TAG = () => H > 1500 ? .70 : .64, WORDS = Object.keys(VOICE.clips), OVER = i => { const in0 = H > 1500 ? 104 : 26, foot = y0 - (H > 1500 ? 52 : 34), one = Math.min(260, (foot - in0) / 3), r = clamp((one - TAG() * 80 - 8) / 2, 40, 80), row = Math.floor(i / 4), col = i % 4; return [102 + col * 192, in0 + r + row * one + (col % 2 ? 5 : -3), r]; };
function endPictures(c) { WORDS.forEach((id, i) => { const [x, y, r] = OVER(i), a = after - .5 - .10 * i, k = a <= 0 ? 0 : CALM ? smooth(a / .3) : 1 - Math.exp(-a * 7.5) * Math.cos(a * 13), h = hot === id ? Math.max(0, 1 - (LIFE - hotAt) / .5) : 0; picture(c, id, x + Math.sin(LIFE * .7 + i * 1.9) * (CALM ? 0 : 5), y + Math.sin(LIFE * .9 + i * 1.3) * (CALM ? 0 : 6), r * .9, k * (1 + Math.sin(h * Math.PI) * .16), Math.sin(LIFE * .8 + i) * .05, LIFE, hot === id ? LIFE - hotAt : 9 + a); nameTag(c, ...NAME[id], x, y, r * .9, k, TAG(), 186); }); }

// ---- the sound: one recording, one element, started inside the touch
au.preload = 'auto'; au.setAttribute('playsinline', ''); { const b = atob(SOUND), n = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) n[i] = b.charCodeAt(i); au.src = URL.createObjectURL(new Blob([n], { type: 'audio/mpeg' })); au.load(); }
let mode = 'start', est = 0, clipEnd = 0, lost = LYRICS.on, shown = ''; LYRICS.learn((id, l) => (SAID[l + id] || NAME[id])[0]); BEAT.stay(p => p.spot); $('#lost').setAttribute('aria-pressed', lost > 0);   // start, play, pause, end
const ui = () => { stage.dataset.mode = mode; $('#go').setAttribute('aria-label', mode === 'pause' ? 'Continue' : 'Play'); lostText(); };
const lostText = () => { const l = lost && (mode === 'play' || mode === 'pause') ? LYRICS.line(T) : null, key = lost + (l ? l.id : ''); LYRICS.mark(T); if (key === shown) return; shown = key; const e = $('#say'); stage.dataset.lost = lost; if (l) { LYRICS.put(e, e.firstElementChild, l, () => { e.lastElementChild.textContent = l.en; e.lastElementChild.hidden = lost < 2; }); LYRICS.mark(T); } e.classList.toggle('on', !!l); };
function play() { PLAY.ready(); SPEED.keep(); const p = au.play(); mode = 'play'; ui(); if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; mode = T > 0 ? 'pause' : 'start'; ui(); }); }
function pause() { au.pause(); mode = 'pause'; ui(); }
function again() { try { au.pause(); au.currentTime = 0; } catch (e) { } T = est = 0; BEAT.at(0); after = 0; hot = null; SN.key = ''; fresh(); play(); const v = $('#veil'); v.classList.remove('go'); void v.offsetWidth; v.classList.add('go'); }
stage.addEventListener('click', e => {
  if (e.target.closest('#out, #play')) return;
  if (e.target.closest('#lost')) { lost = LYRICS.next(); shown = '-'; lostText(); $('#lost').setAttribute('aria-pressed', lost > 0); return; }
  if (e.target.closest('#again')) return again();
  if (mode === 'start' || mode === 'pause') return play(); if (mode === 'play') return pause();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 780, y = (e.clientY - r.top) / r.height * H; WORDS.forEach((id, i) => { const o = OVER(i); if (after > .5 + .10 * i + .1 && Math.hypot(x - o[0], y - o[1]) < o[2] * 1.18) { hot = id; hotAt = LIFE; const q = VOICE.clips[id]; clipEnd = q[1]; au.currentTime = q[0]; const p = au.play(); if (p && p.catch) p.catch(() => { }); } });
});
document.addEventListener('keydown', e => { if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); if (mode === 'play') pause(); else if (mode !== 'end') play(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

function size() {
  const r = stage.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.25) * SHARP.q, w = Math.round(r.width * d), h = Math.round(r.height * d), key = w + 'x' + h; if (key === sizeKey || !w || !h) return; sizeKey = key; cv.width = w; cv.height = h; K = w / 780; const nh = Math.round(h / K), k = clamp(K * 1.15, .55, 1.2); H = nh; y0 = Math.round(clamp(H * .43, 470, 760)); if (SETS.home && Math.abs(SETS.k / k - 1) < .3) return;
  SETS = { k, home: eveningRoom(k) }; const mine = SETS; const more = [() => mine.street || (mine.street = nightStreet(k * .85)), () => mine.room || (mine.room = perla(k * .9))]; SETS.rest = () => more.forEach(f => f()); if (mode === 'start' && !TAPPED && !window.__still) more.forEach((f, i) => setTimeout(() => { if (mine === SETS) f(); }, 120 + i * 260)); else SETS.rest();
}
let last = 0, cost = 0, turned = false; window.__cost = [];
function frame(now) {
  if (window.KW_TALE_OFF) return; requestAnimationFrame(frame); if (window.__still) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (SHARP.look(dt, cost) || turned) { turned = false; size(); }
  if (mode === 'play') { const raw = au.currentTime; est += dt * SPEED.rate; if (Math.abs(raw - est) > .22 || au.paused) est = raw; else est += (raw - est) * .08; T = Math.max(T, BEAT.at(est)); if (T > OUTSIDE - .6) SETS.rest(); if (T >= END - .02 || au.ended) { T = END; au.pause(); mode = 'end'; ui(); } lostText(); }
  if (mode === 'end') { after += dt; if (hot && !au.paused && au.currentTime > clipEnd) au.pause(); }
  const q0 = performance.now(); for (let r = dt; r > .0001; r -= .017) step(Math.min(r, .017), mode === 'start' ? -.5 : T); draw(mode === 'start' ? -.5 : T); const q = cost = performance.now() - q0; window.__cost.push([T, q]); if (window.__cost.length > 9000) window.__cost.shift();
}
window.addEventListener('resize', () => { turned = true; }); size(); fresh(); ui(); requestAnimationFrame(frame);
// chosen in the list: it starts by itself, once all of its places are painted (painted later, they would stop the picture for a moment)
arrive(() => { SETS.rest(); play(); });
// for looking at any moment: everything is acted from the start up to there
/* (its times, and those of __to: the sound's) */ window.__at = (list, f) => { window.__still = 1; SETS.rest(); let t = 0; T = 0; LIFE = 3; after = 0; SN.key = ''; fresh(); return list.map(q => { while (t < q) { const d = Math.min(1 / 60, q - t + 1e-6); t += d; after = Math.max(0, t - BEAT.end); step(d, Math.min(BEAT.at(t), END)); } T = Math.min(BEAT.at(t), END); draw(T); return f ? f(t) : t; }); };
window.__end = () => { est = BEAT.end - .6; try { au.currentTime = est; } catch (e) { } T = BEAT.at(est); };
