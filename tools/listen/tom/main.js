// ==== the stage: 780 wide, as high as the phone; the tale's time is the recording's time, life goes on beside it
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = q => document.querySelector(q);
const stage = $('#stage'), cv = $('#cv'), cx2 = cv.getContext('2d', { alpha: false }); let H = 1688, K = 1, top0 = 1300, y0 = 700, TOWNS = {}, sizeKey = '';
const Z = 1.34, TX = 300, DX = 592, DZ = 1.14, MX = 866, MZ = 1.27, FW = 830;
const tomTrack = VOICE.lines.filter(l => l.who === 'T'), miaTrack = VOICE.lines.filter(l => l.who === 'M'), KEYW = new Set(VOICE.pics.map(p => Math.round(p[0] * 1000)));
[...VOICE.lines].forEach(l => { l.track = trackOf(l.w); l.beats = l.w.filter(w => w[2].length > 3).map(w => ({ t: w[0], w: KEYW.has(Math.round(w[0] * 1000)) ? .95 : .55 })); });
const ENV = Array.from(VOICE.env, ch => (ch.charCodeAt(0) - 48) / 40); let RUN = 1;
const saying = (ls, t) => { for (const l of ls) if (t > l.a - .1 && t < l.b + .06) return { q: t, env: ENV[Math.max(0, Math.floor((BEAT.a + .03) * 50))] || 0, track: l.track, beats: l.beats, run: RUN }; return null; };
let tom, mia, dog, T = 0, LIFE = 3;   // T: the tale's time; LIFE: the time that never stops
const DOGK = { yaw: 60, pitch: 80, roll: 55, open: 120, joy: 90, brow: 150, worry: 100, lid: 70, wide: 120, ear: 130, earK: 120, lean: 45, hy: 85, k: 70, tongue: 60, wag: 30, paw: 80, lick: 120, ex: 500, ey: 500, jig: 90, slant: 80, wet: 40 };
function newDog() { const d = { hair: 0, blink: 0, wagP: 0, pawP: 0, lickP: 0, nb: 2, bl: -1, v: {} }; Object.keys(DOGK).forEach(k => { d[k] = 0; d.v[k] = 0; }); return d; }
function fresh() { tom = Body('tom', 0); mia = Body('mia', 0); mia.name = 'miaW'; dog = newDog(); RUN++; for (let i = 0; i < 60; i++) { step(.02, -.5); } }

// ---- what each one wants at this moment of the tale
const seen = (k, d) => SEE[k(d)], one = (n, k) => POSE[n][k] || REST[k];
const HUGS = [[W('k3', 3) - .1, W('k4') - .1]], COLD = t => Math.max(ez(t, W('k3', 3) - LEAD, W('k3', 4) - .05, .12, .3), ez(t, W('k3', 5) - LEAD, W('k4') - .2, .12, .5) * 1.25, 0);
const WAVES = [[.36, W('k1', 1) + .1], [W('p10') - .25, END - .75]], FANS = [[HOTAT - .3, BLOW0 - .25], [W('p5', 3) - .15, W('p5', 5) - .3]], WALKS = [[OUT0, OUT1 - .1]];
const inAny = (A, t, i, o) => A.reduce((m, q) => Math.max(m, ez(t, q[0], q[1], i, o)), 0);
const YAWNS = t => Math.max(ez(t, YAWN0, YAWN0 + 1.75, .5, .45), ez(t, YAWN2, YAWN2 + 1.3, .42, .4)), BLOWS = t => { const a = t - BLOW0, d = SIP0 - .2 - BLOW0; if (a < 0 || a > d) return 0; const n = 2, q = (a / d * n) % 1; return smooth(clamp(q / .16)) * smooth(clamp((.86 - q) / .16)); };
const SIPS = t => Math.max(ez(t, GRAB + .92, W('k6') - .1, .25, .1), ez(t, SIP0 + .24, SIP0 + 1.0, .25, .2)), LAUGHS = t => ez(t, LAUGH0 + .1, W('p9') - .35, .2, .6), SIGHS = t => { const a = t - SIGH; return a < 0 || a > 1.5 ? [0, 0] : [Math.sin(clamp(a / .75) * Math.PI), ez(a, .55, 1.4, .2, .4)]; };
const NO = t => Math.max(ez(t, W('p6'), W('p6') + .62, .08, .2), ez(t, W('p6', 1), W('p6', 1) + .7, .08, .2));
function tomWants(t, w) {
  const q = CALM ? .35 : 1, e = seen(tomLook, t), hd = seen(tomLook, t - .10), cold = COLD(t), yawn = YAWNS(t), blow = BLOWS(t), sip = SIPS(t), lau = LAUGHS(t), walk = inAny(WALKS, t, .3, .35), no = NO(t), hug = inAny(HUGS, t, .3, .3), wv = inAny(WAVES, t, .35, .2), fan = inAny(FANS, t, .25, .2), pet = ez(t, PET0 + .25, PET0 + 1.25, .3, .2);
  const X = { mood: tomFace(t), eyaw: e[0], epitch: e[1], yaw: hd[0], pitch: hd[1], lean: 0, jig: cold * (CALM ? .25 : 1), laugh: lau * q, lp: w * 12.5, shake: no * Math.sin(t * 14) * .17, bob: walk * Math.abs(Math.sin((t - OUT0) * 6.1)) * q, L: one(tomL(t), 'L'), R: one(tomR(t), 'R'), say: saying(tomTrack, t), over: { L: [0, 0, 0], R: [0, 0, 0] }, add: { hy: yawn * -6 } };
  X.lean += walk * Math.sin((t - OUT0) * 6.1) * .07 + walk * .10 + pet * .12;
  const O = X.over; if (hug) { const r = Math.sin(w * 13) * hug * (CALM ? .4 : 1); O.R[1] += r * .075; O.L[1] += r * .075; O.R[0] += r * .03; O.L[0] += r * .03; }
  if (wv) { O.R[1] += Math.sin(w * 8.8) * .15 * wv; O.R[2] += Math.sin(w * 8.8 - .8) * .16 * wv; }
  if (fan) { O.R[1] += Math.sin(w * 17) * .10 * fan * q; O.R[2] += Math.sin(w * 17 - .7) * .26 * fan * q; }
  if (pet) { O.R[0] += Math.sin(w * 7) * .045 * pet; O.R[1] += Math.sin(w * 7 - .6) * .05 * pet; O.R[2] += Math.sin(w * 7 - 1.2) * .07 * pet; }
  if (walk) { const g = Math.sin((t - OUT0) * 6.1) * walk * q; O.R[0] += g * .08; O.R[1] -= Math.abs(g) * .08; }
  const si = SIGHS(t); X.add.shrug = si[0] * 1.5 - si[1] * .5; X.add.pitch = -.05 * si[0] + .05 * si[1]; const grit = Math.max(ez(t, W('k6') + .42, W('k6', 1) - .08, .08, .12), ez(t, WE('k6', 4) + .02, HOTAT + 1.0, .06, .2));
  if (yawn > .01) X.mouth = { k: yawn, o: 1, r: .55, w: .82, l: .1 }; else if (blow > .01) X.mouth = { k: blow, o: .20, r: 1, w: .6 }; else if (si[1] > .02 && !X.say) X.mouth = { k: si[1], o: .20, r: .8, w: .7 }; else if (grit > .02 && !X.say) X.mouth = { k: grit, o: .02, g: 1 }; else if (sip > .01) X.mouth = { k: sip, o: .12, r: .8, w: .7 }; else if (lau > .05 && !X.say) X.mouth = { k: lau, o: .55 + .25 * Math.sin(w * 12.5), r: 0, w: 1.12 };
  const chat = cold * (X.say ? .45 : 1); if (chat > .05 && !(yawn > .01)) X.mouth = X.say ? { k: Math.min(1, chat * .5), o: .17 + .09 * Math.sin(w * 44), r: 0, w: 1.2 } : { k: Math.min(1, chat), o: .02, g: 1 };
  X.quick = Math.max(ez(t, W('k6') - .3, W('k6') + .7, .05, .3), ez(t, W('p3') - .3, W('p3') + .4, .05, .3), ez(t, W('p6') - .3, W('p6') + .4, .05, .3), ez(t, W('m1') - .15, W('m1') + .4, .05, .3));
  if (t > OUT1) X.jig += .05;
  return X;
}
function miaWants(t, w) {
  const e = seen(miaLook, t), hd = seen(miaLook, t - .10), lau = Math.max(LAUGHS(t), ez(t, WE('m2', 2) + .1, W('p7') - .05, .2, .3) * .7), walk = ez(t, MIAIN, MIAIN + 1.15, .1, .4), q = CALM ? .35 : 1, wv = Math.max(ez(t, W('m1') - .1, W('m1', 2) - .1, .3, .2), ez(t, W('m3') - .1, END - .7, .3, .2));
  const X = { mood: miaFace(t), eyaw: e[0], epitch: e[1], yaw: hd[0], pitch: hd[1], lean: walk * -.1, jig: 0, laugh: lau * q, lp: w * 13.4 + 1, bob: walk * Math.abs(Math.sin((t - MIAIN) * 7)) * q, L: one(miaL(t), 'L'), R: REST.R, say: saying(miaTrack, t), over: { L: [0, 0, 0], R: [0, 0, 0] } };
  if (miaL(t) === 'chest') X.L = POSE.chest.L; if (wv) { X.over.L[1] += Math.sin(w * 9) * .15 * wv; X.over.L[2] += Math.sin(w * 9 - .8) * .16 * wv; }
  if (lau > .05 && !X.say) X.mouth = { k: lau, o: .5 + .25 * Math.sin(w * 13.4), r: 0, w: 1.12 }; return X;
}
// he hears his name each time somebody says Kaffee
const NAMES = VOICE.lines.filter(l => /^[pm]/.test(l.id) && LN[l.id].a > W('p4')).flatMap(l => l.w.filter(w => w[2] === 'Kaffee').map(w => w[0]));
function dogStep(t, w, dt) {
  const d = dog, u = {}, hear = NAMES.reduce((m, a) => Math.max(m, ez(t, a + .12, a + 1.15, .1, .4)), 0), pet = ez(t, PET0 + .2, PET0 + 1.5, .25, .4), yawn = ez(t, DYAWN - .05, DYAWN + 1.15, .4, .35), sad = Math.max(ez(t, W('p6') + .1, W('p6', 5), .15, .3), ez(t, SORRY - .35, MIAIN + .55, .35, .3)), sniff = ez(t, W('p5', 1) + .2, W('p6') + .05, .5, .2), tir = ez(t, W('p4') - .1, W('p5') - .2, .5, .6), party = ez(t, W('m2', 2) + .1, 999, .2, 1), lau = LAUGHS(t);
  const pk = t < DOGIN ? 0 : t < W('p3') - .28 ? .42 : 1; u.k = pk; u.yaw = -.42; u.pitch = -.12; u.ex = -.5; u.ey = -.45; u.joy = .15; u.ear = .12; u.wag = t > W('p3') - .3 ? .85 : .2; u.open = t > W('p3', 1) ? .42 + Math.sin(w * 9) * .06 : 0; u.tongue = .55; u.brow = .25; u.lean = 0;
  if (t > W('p3', 1) + .4 && t < W('p3', 3) - .1) { u.yaw = 0; u.pitch = 0; u.ex = 0; u.ey = 0; }   // he looks at you too
  if (pet) { u.lid = .75 * pet; u.roll = -.16 * pet; u.joy = .55; u.pitch = -.2; u.wag = 1; u.ear = -.05; u.open = .3; }
  if (tir) { u.lid = .5 * tir; u.open = 0; u.wag = .12; u.ear = -.08; u.worry = .4 * tir; u.yaw = -.1; u.pitch = .12; u.ex = 0; u.ey = .1; u.brow = 0; }
  if (yawn) { u.open = 1.25 * yawn; u.lid = yawn; u.pitch = -.34 * yawn; u.tongue = 1.1 * yawn; u.ear = -.16 * yawn; u.roll = .08 * yawn; u.hy = -34 * yawn; }
  if (t > W('p5') && t < W('p6')) { u.lid = 0; u.open = 0; u.yaw = -.5; u.pitch = -.2; u.hy = -34 * sniff; u.lean = -.55 * sniff; u.ear = .3; u.lick = ez(t, W('p5', 5) - .1, W('p6') - .1, .15, .2); u.jig = Math.sin(w * 26) * 1.6 * sniff; u.wag = .7; u.wide = .5; }
  if (sad) { u.open = 0; u.ear = -.2; u.worry = 1.1 * sad; u.slant = .9 * sad; u.wet = sad; u.brow = .5; u.pitch = .10; u.yaw = -.32; u.ey = -.7; u.wag = .02; u.hy = 14; u.joy = 0; u.lid = .08; u.roll = -.07; }
  if (t > W('p6', 5) && t < SORRY - .35) { u.worry = .3; u.open = 0; u.roll = -.2; u.wide = .5; }
  if (t > MIAIN + .45 && t < W('m1', 2)) { u.yaw = .5; u.pitch = -.16; u.ex = .6; u.wag = 1; u.ear = .3; u.joy = .4; u.open = .5; }
  if (t > W('m1', 2) && t < W('m2', 2)) { const v = t > W('m1', 5) + .3 && t < W('m2') ? 0 : .42; u.yaw = v; u.ex = v; u.open = .45; u.wag = .9; if (!v) { u.pitch = 0; u.ey = 0; } }
  if (party) { u.wag = 1; u.joy = .45; u.open = .6 + Math.sin(w * 10) * .07; u.tongue = .8; u.hy = -8; const a = t > W('p7') - .1 && t < W('p7') + .9; if (a) { u.open = 0; u.roll = .24; u.wide = .6; u.joy = 0; } if (t > W('p9') - .2) { u.yaw = Math.sin(w * .8) * .12; u.pitch = -.04; u.ex = 0; u.ey = 0; } u.hy -= lau * 10 * Math.abs(Math.sin(w * 6)); }
  u.paw = ez(t, W('p10') - .2, END - .45, .25, .4); if (hear) { u.ear = .62; u.wide = .7; u.brow = .8; u.lid = 0; }
  for (const k in DOGK) { const q = DOGK[k]; d.v[k] += (((u[k] || 0) - d[k]) * q - d.v[k] * 2 * Math.sqrt(q) * (k === 'ear' || k === 'k' ? .55 : .8)) * dt; d[k] += d.v[k] * dt; }
  d.wagP += dt * (6 + 9 * d.wag); d.pawP += dt * 8; d.lickP += dt * 9; d.hair += (clamp(-d.v.yaw * .3 - d.v.roll * .25 + Math.sin(w * .9) * .06, -1, 1) - d.hair) * Math.min(1, dt * 9); if (w > d.nb && d.bl < 0) { d.bl = 0; d.nb = w + 2 + (Math.sin(w * 31) + 1) * 1.7; } if (d.bl >= 0) { d.bl += dt; d.blink = d.bl < .07 ? d.bl / .07 : Math.max(0, 1 - (d.bl - .10) / .14); if (d.bl > .27) { d.bl = -1; d.blink = 0; } }
}
let TW, MW; function step(dt, t) {
  LIFE += dt; TNOW = LIFE; tom.name = t > (OUT0 + OUT1) / 2 ? 'tomW' : 'tom'; TW = tomWants(t, LIFE); tom.step(dt, LIFE, TW); const s = tom.s; s.L.prop = t > GRAB ? 'mug' : null; s.L.pk = 1; s.R.prop = null;
  if (t <= GRAB) MUG.got = 0; else { if (!MUG.got) { MUG.got = 1; const l = s.L, an = l.th + l.ph, ha = an - l.a, x = -125 + Math.cos(l.th) * l.l1 + Math.cos(an) * l.l2 + Math.cos(ha) * 40 + 26, y = 212 - s.shrug * 14 + Math.sin(l.th) * l.l1 + Math.sin(an) * l.l2 + Math.sin(ha) * 40; MUG.ox = -136 - x - s.lean * 40; MUG.oy = 412 - y;  } const f = Math.exp(-dt * 6); MUG.ox *= f; MUG.oy *= f; }
  MUG.blow = BLOWS(t); const sp = SIPS(t); MUG.tilt += ((sp > .3 ? .30 : clamp(s.lean * -.3 + s.L.vt * -.02, -.12, .12)) - MUG.tilt) * Math.min(1, dt * 8); MUG.hot = t < W('k7') ? 1 : .62;
  if (t > MIAIN - .3) { MW = miaWants(t, LIFE); mia.step(dt, LIFE, MW); } if (t > DOGIN - .2) dogStep(t, LIFE, dt);
}

// ---- small things in the air
const puffBall = (c, x, y, r, a) => blob(c, x, y, r, 'rgba(255,255,255,A)', a);
function breath(c, x, y, dir, t, t0) { const a = t - t0; if (a < 0 || a > 1.5) return; const q = a / 1.5, al = Math.sin(Math.min(1, q * 1.15) * Math.PI) * .8; for (let i = 0; i < 6; i++) { const v = i / 5, d = (30 + v * 92) * (1 - Math.pow(1 - q, 2.4)); puffBall(c, x + dir * d + Math.sin(i * 2.3 + t) * 10, y + Math.cos(i * 1.9) * 16 * q - q * 40 * (.5 + v * .5), (22 + 34 * q) * (.7 + .4 * Math.sin(i * 1.7 + 1)), al * .62); } }
const TBREATH = [W('k3', 3) + .12, W('k3', 5) + .15, SIGH + .8, W('pa', 3) + .5, W('p2', 1) + .2, W('p2', 4) + .3, W('p3', 0) + .1, W('p3', 4) + .3, W('p4', 3) + .3, YAWN2 + .85, W('p5', 3) + .2, W('p6', 1) + .3, W('p6', 5) + .35, W('p7') + .3, LAUGH0 + .3, LAUGH0 + .95, W('p9', 3) + .5, W('p9', 6) + .5, W('p10') + .3], MBREATH = [W('m1', 0) + .3, W('m1', 5) + .3, W('m2', 2) + .35, W('p8', 2) + .3, W('m3') + .3], DBREATH = [W('p3', 2) + .1, PET0 + .6, DYAWN + .5, W('m1') + .3, W('m2', 2) + .4, W('p8', 2) + .2, W('p9') + .3];
function snow(c, t, a, big) { c.fillStyle = '#fff'; const n = CALM ? 14 : 34; for (let i = 0; i < n; i++) { const v = 60 + (i * 29) % 70 * (big ? 1.4 : 1), ra = Math.abs(Math.sin(i * 12.9898 + (big ? 3 : 0)) * 43758.5453) % 1, rb = Math.abs(Math.sin(i * 78.233 + (big ? 5 : 0)) * 24634.6345) % 1, y = ((rb * (H + 80) + t * v) % (H + 80)) - 40, x = ((ra * 840 + Math.sin(t * .6 + i) * 34 + t * 12) % 840 + 840) % 840 - 30; c.globalAlpha = a * (.55 + (i % 4) * .15); c.beginPath(); c.arc(x, y, (big ? 4.5 : 2.6) + (i % 4) * 1.4, 0, TAU); c.fill(); } c.globalAlpha = 1; }

// ---- one picture of the stage
const cam = { z: 1, x: 0 };
function person(c, B, X, x, y, z, t, times) { B.draw(c, x, y, z, X); }
function mouthOf(B, x, y, z) { const s = B.s; return [x + (s.lean * 40 + s.hx + Math.sin(clamp(s.yaw, -.75, .75)) * 100) * z, y + (s.hy + 22 + 58 + s.pitch * 50) * z]; }
function draw(t) {
  const c = cx2; c.setTransform(K, 0, 0, K, 0, 0); const run = t < OUT0 ? 0 : t > OUT1 ? 1 : (t - OUT0) / (OUT1 - OUT0), fx = CALM ? 780 : 780 - (780 + FW + 10) * (run < .5 ? 2 * run * run : 1 - 2 * (1 - run) * (1 - run)), out = CALM ? run > .5 : fx < -20;
  const P = { px: Math.sin(LIFE * .23) * 5, py: Math.sin(LIFE * .31) * 3 }; const nz = CALM ? 1 : near(t) * (1 + Math.sin(LIFE * .19) * .004); c.save(); c.translate(336, y0 + 40); c.scale(nz, nz); c.translate(-336, -y0 - 40);
  if (!out) {
    const R = TOWNS.kitchen, dx = CALM ? 0 : fx - 780; c.save(); c.translate(dx, 0); R.back(c, LIFE, P); c.restore(); person(c, tom, TW, TX, y0, Z);
    const m = mouthOf(tom, TX, y0, Z); TBREATH.slice(0, 2).forEach(b => breath(c, m[0], m[1], .9, t, b));
    c.save(); c.translate(dx, 0); R.front(c, LIFE, P); if (t <= GRAB) { c.save(); c.translate(TX + (-168 + 26 + 6) * Z + P.px * 1.2, y0 + 412 * Z + P.py); c.scale(Z * 1.12, Z * 1.12); c.fillStyle = 'rgba(90,40,20,.25)'; c.beginPath(); c.ellipse(4, 48, 52, 8, 0, 0, TAU); c.fill(); wisps(c, 0, -58, LIFE, 1, 1, 0); mug(c, 0, -1, 1); c.restore(); } c.restore();
    if (t > GRAB - .62 && t < GRAB + .5) tom.draw(c, TX, y0, Z, TW, 'L');
    if (MUG.blow > .05) { const s = tom.s; c.save(); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (LIFE * 1.8 + i / 3) % 1; c.strokeStyle = `rgba(255,255,255,${.75 * MUG.blow * Math.sin(q * Math.PI)})`; c.lineWidth = 5; const sx = m[0] - 14 - q * 60, sy = m[1] + 18 + q * 34 + (i - 1) * 9; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - 22, sy + 11 + (i - 1) * 3); c.stroke(); } c.restore(); }
  } else {
    const R = TOWNS.park, g = smooth((t - GROUP) / 1.5), dx = CALM ? 0 : Math.max(0, fx + FW); cam.z = 1 - .205 * g; cam.x = 176 * g; const px = P.px - cam.x * .72, bz = 1 - .055 * g;
    c.save(); c.translate(dx, 0); c.translate(390, top0); c.scale(bz, bz); c.translate(-390, -top0); R.back(c, LIFE, { px, py: P.py }, ez(t, W('p2', 1) - .1, W('p3') - .4, .3, .5)); c.restore(); snow(c, LIFE, .8, 0);
    c.save(); c.translate(390, top0); c.scale(cam.z, cam.z); c.translate(-390 - cam.x, -top0);
    const mk = smooth(clamp((t - MIAIN) / 1.25)), mx = MX + (1 - mk) * 420, dy = top0 + 210 * (1 - dog.k) - 128;
    if (t > DOGIN - .1) { c.save(); c.translate(DX + dx, dy); c.scale(DZ, DZ); dogBack(c, dog, LIFE, 118); c.restore(); }
    person(c, tom, TW, TX, y0, Z); if (t > MIAIN - .05) person(c, mia, MW, mx, y0 + 46, MZ);
    const a = mouthOf(tom, TX, y0, Z); TBREATH.forEach(b => breath(c, a[0], a[1], .9, t, b)); if (t > MIAIN) { const b = mouthOf(mia, mx, y0 + 46, MZ); MBREATH.forEach(q => breath(c, b[0], b[1], -.9, t, q)); }
    if (t > DOGIN - .1) { c.save(); c.beginPath(); c.rect(-400, -400, 2400, top0 + 418); c.clip(); c.translate(DX + dx, dy); c.scale(DZ, DZ); dogHead(c, dog, LIFE); DBREATH.forEach(b => breath(c, dog.yaw * 40, 70, dog.yaw < 0 ? -.6 : .6, t, b)); c.restore(); }
    c.save(); c.translate(dx, 0); R.front(c, LIFE, { px: P.px * .4, py: 0 }); c.restore(); { const pk = clamp((dog.k - .62) / .32); if (pk > .05) { c.save(); c.translate(DX + dx, top0 + 14); dogPaws(c, dog, 0, pk); c.restore(); } }
    if (t > PET0 - .05 && t < PET0 + 1.45) tom.draw(c, TX, y0, Z, TW, 'R');
    c.restore(); snow(c, LIFE + 40, .5, 1);
  }
  c.restore();
  if (!CALM && run > 0 && run < 1) { c.fillStyle = `rgba(40,12,12,${.25 * clamp((780 - fx) / 120)})`; c.fillRect(fx - 22, 0, 22, H); c.drawImage(TOWNS.facade, fx, 0, FW, H); c.fillStyle = 'rgba(20,30,70,.18)'; c.fillRect(fx + FW, 0, 18, H); } if (CALM && run > 0 && run < 1) { c.fillStyle = `rgba(255,244,226,${1 - Math.abs(run * 2 - 1)})`; c.fillRect(0, 0, 780, H); }
  // the pictures
  SHOWN.forEach((p, i) => { const T0 = t; { const t = BEAT.a; const k = CALM ? smooth(clamp((t - p.at + .04) / .15)) * smooth(clamp((p.to - t) / .2)) : popAt(p, t); if (k < .02) return; const S = SPOT[p.spot], s0 = p.spot.length === 1 ? 92 : 116, [x, sm, up] = BEAT.grow(p, S[0], s0), a = t - p.at, y = Math.max(sm + 12, y0 + S[1] - up) + Math.sin(LIFE * 1.5 + i) * 6 * (CALM ? 0 : 1); picture(c, p.id, x, y, sm, k, Math.sin(LIFE * 1.1 + i * 2) * .035 + (1 - k) * .25, LIFE, a); nameTag(c, ...NAME[p.id], x, y, sm, k, sm / s0, 999, LYRICS.tint(p.t0, T0));
    if (!CALM && a > 0 && a < .55) { const q = a / .55; for (let n = 0; n < 9; n++) { const an = n / 9 * TAU + .3 + i, d = sm * (1.02 + .5 * (1 - (1 - q) * (1 - q))); c.fillStyle = ['#ffd45e', '#ff8a72', '#ffffff', '#7cc0ff'][n % 4]; c.globalAlpha = 1 - q; c.beginPath(); c.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, (n % 2 ? 8 : 5.5) * (1 - q * .6), 0, TAU); c.fill(); } c.globalAlpha = 1; } } });
  if (after > 0) endPictures(c);
}
// ---- after the tale: its words, floating
let after = 0, hot = null, hotAt = -9; const TAG = () => H > 1550 ? .84 : .70, WORDS = Object.keys(VOICE.clips), OVER = i => { const hat = top0 - (top0 - y0 + 235 * Z) * .795, in0 = H > 1550 ? 70 : 14, one = Math.min(300, (hat - in0 - 4) / 3), r = clamp((one - TAG() * 80 - 14) / 2, 40, 86), row = Math.floor(i / 3); return [150 + (i % 3) * 240 + (row % 2 ? 6 : -4), in0 + r + row * one + ((i % 3) === 1 ? -4 : 4), r]; };
function endPictures(c) { WORDS.forEach((id, i) => { const [x, y, r] = OVER(i), a = after - .12 * i, k = a <= 0 ? 0 : CALM ? smooth(a / .3) : 1 - Math.exp(-a * 7.5) * Math.cos(a * 13), h = hot === id ? Math.max(0, 1 - (LIFE - hotAt) / .5) : 0; picture(c, id, x + Math.sin(LIFE * .7 + i * 1.9) * (CALM ? 0 : 7), y + Math.sin(LIFE * .9 + i * 1.3) * (CALM ? 0 : 9), r, k * (1 + Math.sin(h * Math.PI) * .16), Math.sin(LIFE * .8 + i) * .05, LIFE, hot === id ? LIFE - hotAt : 9); nameTag(c, ...NAME[id], x, y, r, k, TAG(), 232); }); }

// ---- the sound: one recording, one element, started inside the touch
au.preload = 'auto'; au.setAttribute('playsinline', ''); { const b = atob(SOUND), n = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) n[i] = b.charCodeAt(i); au.src = URL.createObjectURL(new Blob([n], { type: 'audio/mpeg' })); au.load(); }
let mode = 'start', est = 0, clipEnd = 0, lost = LYRICS.on, shown = ''; LYRICS.learn(id => NAME[id][0]); BEAT.stay(p => SPOT[p.spot]); $('#lost').setAttribute('aria-pressed', lost > 0);   // start, play, pause, end
const ui = () => { stage.dataset.mode = mode; $('#go').setAttribute('aria-label', mode === 'pause' ? 'Continue' : 'Play'); lostText(); };
const lostText = () => { const l = lost && (mode === 'play' || mode === 'pause') ? LYRICS.line(T) : null, key = lost + (l ? l.id : ''); LYRICS.mark(T); if (key === shown) return; shown = key; const e = $('#say'); stage.dataset.lost = lost; if (l) { LYRICS.put(e, e.firstElementChild, l, () => { e.lastElementChild.textContent = l.en; e.lastElementChild.hidden = lost < 2; }); LYRICS.mark(T); } e.classList.toggle('on', !!l); };
function play() { PLAY.ready(); SPEED.keep(); const p = au.play(); mode = 'play'; ui(); if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; mode = T > 0 ? 'pause' : 'start'; ui(); }); }
function pause() { au.pause(); mode = 'pause'; ui(); }
function again() { try { au.pause(); au.currentTime = 0; } catch (e) { } T = est = 0; BEAT.at(0); after = 0; hot = null; fresh(); play(); const v = $('#veil'); v.classList.remove('go'); void v.offsetWidth; v.classList.add('go'); }
stage.addEventListener('click', e => {
  if (e.target.closest('#out, #play')) return;
  if (e.target.closest('#lost')) { lost = LYRICS.next(); shown = '-'; lostText(); $('#lost').setAttribute('aria-pressed', lost > 0); return; }
  if (e.target.closest('#again')) return again();
  if (mode === 'start' || mode === 'pause') return play(); if (mode === 'play') return pause();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 780, y = (e.clientY - r.top) / r.height * H; WORDS.forEach((id, i) => { const o = OVER(i); if (after > .12 * i + .1 && Math.hypot(x - o[0], y - o[1]) < o[2] * 1.18) { hot = id; hotAt = LIFE; const q = VOICE.clips[id]; clipEnd = q[1]; au.currentTime = q[0]; const p = au.play(); if (p && p.catch) p.catch(() => { }); } });
});
document.addEventListener('keydown', e => { if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); if (mode === 'play') pause(); else if (mode !== 'end') play(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

function size() {
  const r = stage.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.25) * SHARP.q, w = Math.round(r.width * d), h = Math.round(r.height * d), key = w + 'x' + h; if (key === sizeKey || !w || !h) return; sizeKey = key; cv.width = w; cv.height = h; K = w / 780; const nh = Math.round(h / K); if (Math.abs(nh - H) < 2 && TOWNS.kitchen) return; H = nh;
  y0 = Math.round(clamp(H * .43, 470, 760)); top0 = Math.min(y0 + 604, H - 168); const k = clamp(K, .6, 1.3); TOWNS = { kitchen: winterKitchen(H, k, top0, y0) }; const mine = TOWNS; const rest = () => { if (mine !== TOWNS || mine.park) return; mine.park = winterPark(H, k, top0, y0); mine.facade = facade(H, k * .8); }; TOWNS.rest = rest; if (mode === 'start' && !TAPPED && !window.__still) setTimeout(rest, 60); else rest();
}
let last = 0, cost = 0, turned = false; window.__cost = [];
function frame(now) {
  if (window.KW_TALE_OFF) return; requestAnimationFrame(frame); if (window.__still) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (SHARP.look(dt, cost) || turned) { turned = false; size(); }
  if (mode === 'play') { const raw = au.currentTime; est += dt * SPEED.rate; if (Math.abs(raw - est) > .22 || au.paused) est = raw; else est += (raw - est) * .08; T = Math.max(T, BEAT.at(est)); if (T > OUT0 - .5) TOWNS.rest(); if (T >= END - .02 || au.ended) { T = END; au.pause(); mode = 'end'; ui(); } lostText(); }
  if (mode === 'end') { after += dt; if (hot && !au.paused && au.currentTime > clipEnd) au.pause(); }
  const q0 = performance.now(); for (let r = dt; r > .0001; r -= .017) step(Math.min(r, .017), mode === 'start' ? -.5 : T); draw(mode === 'start' ? -.5 : T); const q = cost = performance.now() - q0; window.__cost.push(q); if (window.__cost.length > 900) window.__cost.shift();
}
window.addEventListener('resize', () => { turned = true; }); size(); fresh(); ui(); requestAnimationFrame(frame);
// chosen in the list: it starts by itself, once all of its places are painted (painted later, they would stop the picture for a moment)
arrive(() => { TOWNS.rest(); play(); });
// for looking at any moment: everything is acted from the start up to there
/* (its times, and those of __to: the sound's) */ window.__at = (list, f) => { window.__still = 1; TOWNS.rest(); let t = 0; T = 0; LIFE = 3; after = 0; fresh(); return list.map(q => { while (t < q) { const d = Math.min(1 / 60, q - t + 1e-6); t += d; after = Math.max(0, t - BEAT.end); step(d, Math.min(BEAT.at(t), END)); } T = Math.min(BEAT.at(t), END); draw(T); return f ? f(t) : t; }); };
window.__end = () => { est = BEAT.end - .6; try { au.currentTime = est; } catch (e) { } T = BEAT.at(est); };
