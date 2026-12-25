// KeyWord: the living scenes. People and places drawn in code: the station's talk (its last step), and the sentence and question
// cards' picture (app.js sceneSync). Made by tools/live/build.js from tools/live/*.js: change those.
(function () {
'use strict';
// The people of the talks: each drawn from curves, by its colours (PEOPLE), its pose and face (act.js)
// The people: each one is drawn anew every frame from a pose (yaw, pitch, roll, lids, brows, mouth, arms, fingers).
// Everything on the head sits on a ball and turns with it. Units: a head is about 200 wide, its middle at 0,0.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => { const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = n(a), y = n(b); return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',') + ')'; };

const PEOPLE = {
  daniel: { skin: ['#ffe0c6', '#fbc9a5', '#e39a77'], hair: ['#54403a', '#32241f', '#1d1412'], top: ['#a98af5', '#7c5cd6', '#5637a8'], iris: ['#8a5a34', '#4d2c18'], cut: 'quiff', wide: 150, wear: 'apron', brow: 1.15 },
  tom: { skin: ['#ffe3ca', '#fdcfae', '#e6a07e'], hair: ['#a66a3c', '#7d4a27', '#54301a'], top: ['#6cb2f7', '#3a82dc', '#2358a8'], iris: ['#5aa0a8', '#23585f'], cut: 'swept', wide: 158, wear: 'knit', beard: 1, brow: 1.25 },
  mia: { skin: ['#ffe6d3', '#ffd2b8', '#eda588'], hair: ['#6b463a', '#40281f', '#241512'], top: ['#ffd866', '#f7b82f', '#d98a14'], iris: ['#9a6236', '#54301a'], cut: 'long', wide: 126, wear: 'roll', lash: 1, brow: .8 },
  danielB: { skin: ['#ffe0c6', '#fbc9a5', '#e39a77'], hair: ['#54403a', '#32241f', '#1d1412'], top: ['#59b8a4', '#2b8b7c', '#19605a'], iris: ['#8a5a34', '#4d2c18'], cut: 'quiff', wide: 150, wear: 'knit', brow: 1.15 },
  svenja: { skin: ['#ffeadc', '#ffd8c4', '#eda78f'], hair: ['#ffe3a0', '#efc364', '#cb9b48'], top: ['#ff9f90', '#ee6f68', '#bb424b'], iris: ['#6aaede', '#2a628f'], cut: 'long', wide: 126, wear: 'roll', lash: 1, brow: .75 },
  ofek: { skin: ['#ffe0c6', '#fbc9a5', '#e39a77'], hair: ['#5a443c', '#362722', '#1f1412'], top: ['#59b8a4', '#2b8b7c', '#19605a'], iris: ['#8a5a34', '#4d2c18'], cut: 'quiff', wide: 152, wear: 'knit', beard: 2, brow: 1.2 },
  noa: { skin: ['#ffdcbc', '#f6bd93', '#d98f66'], hair: ['#d8a35f', '#b47a3c', '#7d4f24'], top: ['#ff9d86', '#f26b5e', '#c43f45'], iris: ['#6f8f4a', '#33491f'], cut: 'long', wide: 126, wear: 'tee', lash: 1, brow: .85, shades: 1 },
  maya: { skin: ['#ffdfc4', '#f7c29c', '#db9a72'], hair: ['#6d4330', '#48291c', '#2b1610'], top: ['#ffffff', '#eef1f6', '#b9c3d2'], iris: ['#7a9a5a', '#33501f'], cut: 'long', bob: .62, wide: 124, wear: 'tee', lash: 1, brow: .85 },
};

// ---- small drawing helpers
function grad(c, x0, y0, x1, y1, cols) { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
function blob(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A)', a + ')')); g.addColorStop(1, col.replace('A)', '0)')); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function limb(c, a, b, d, w0, w1, w2) {   // a soft tapering tube through an elbow
  const N = 18, pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t, qx = u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], qy = u * u * a[1] + 2 * u * t * b[1] + t * t * d[1];
    const lx = t < .5 ? lerp(a[0], b[0], t * 2) : lerp(b[0], d[0], t * 2 - 1), ly = t < .5 ? lerp(a[1], b[1], t * 2) : lerp(b[1], d[1], t * 2 - 1);
    pts.push([lerp(qx, lx, .55), lerp(qy, ly, .55), t < .5 ? lerp(w0, w1, t * 2) : lerp(w1, w2, t * 2 - 1)]);
  }
  const L = [], R = [];
  pts.forEach((p, i) => { const q = pts[Math.min(N, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], n = Math.hypot(dx, dy) || 1; L.push([p[0] - dy / n * p[2], p[1] + dx / n * p[2]]); R.push([p[0] + dy / n * p[2], p[1] - dx / n * p[2]]); });
  c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i <= N; i++) c.lineTo(...L[i]);
  const e = pts[N], f = pts[N - 1], an = Math.atan2(e[1] - f[1], e[0] - f[0]); c.arc(e[0], e[1], e[2], an + Math.PI / 2, an - Math.PI / 2, true);
  for (let i = N; i >= 0; i--) c.lineTo(...R[i]);
  const s0 = pts[0], s1 = pts[1], a0 = Math.atan2(s1[1] - s0[1], s1[0] - s0[0]); c.arc(s0[0], s0[1], s0[2], a0 - Math.PI / 2, a0 + Math.PI / 2, true);
  c.closePath(); return an;
}

// ---- hands: four fingers and a thumb, each pose a set of angles and curls
const HAND = {
  rest: { f: [-.10, .02, .14, .27], c: [.45, .5, .55, .6], t: [-.55, .75] },
  open: { f: [-.30, -.08, .14, .38], c: [0, 0, 0, .04], t: [-1.05, 1] },
  offer: { f: [-.16, -.02, .12, .26], c: [.12, .1, .12, .18], t: [-1.0, .95] },
  hold: { f: [-.05, .02, .09, .16], c: [.72, .74, .76, .78], t: [-.35, .8] },
  chest: { f: [-.14, .0, .13, .28], c: [.12, .12, .14, .2], t: [-.75, .85] }
};
function hand(c, p, x, y, an, side, pose, k) {
  c.save(); c.translate(x, y); c.rotate(an); c.scale(k, k * side);
  const L = [31, 35, 33, 26], B = [-15, -5, 5.5, 15], tip = (i) => { const a = pose.f[i], l = L[i] * (1 - pose.c[i] * .62); return [37 + Math.cos(a) * l, B[i] + Math.sin(a) * l]; };
  c.lineCap = 'round'; c.lineJoin = 'round';
  const thumb = (w, col) => { const a = pose.t[0], l = 27 * pose.t[1]; c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(13, -13); c.quadraticCurveTo(19 + Math.cos(a) * l * .4, -17 + Math.sin(a) * l * .55, 17 + Math.cos(a) * l, -15 + Math.sin(a) * l); c.stroke(); };
  const g = grad(c, 0, -26, 10, 30, [p.skin[0], p.skin[1], mixHex(p.skin[1], p.skin[2], .45)]);
  thumb(17, p.skin[2]); thumb(14, p.skin[1]);
  for (let i = 3; i >= 0; i--) { const t = tip(i); c.strokeStyle = p.skin[2]; c.lineWidth = 15; c.beginPath(); c.moveTo(33, B[i]); c.lineTo(...t); c.stroke(); c.strokeStyle = g; c.lineWidth = 12.4; c.beginPath(); c.moveTo(27, B[i]); c.lineTo(...t); c.stroke(); }
  c.fillStyle = g; c.beginPath(); c.moveTo(-6, -15); c.bezierCurveTo(8, -25, 30, -25, 40, -19); c.bezierCurveTo(46, -8, 46, 10, 40, 19); c.bezierCurveTo(28, 26, 8, 22, -6, 14); c.closePath(); c.fill();
  c.restore();
}
function mixHex(a, b, t) { const n = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = n(a), y = n(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], t)).toString(16).padStart(2, '0')).join(''); }

// where a hand can be reached from its shoulder: the elbow
function elbow(s, h, a, b, side) {
  let dx = h[0] - s[0], dy = h[1] - s[1], d = Math.hypot(dx, dy) || 1; const m = a + b - 2;
  if (d > m) { h = [s[0] + dx / d * m, s[1] + dy / d * m]; dx = h[0] - s[0]; dy = h[1] - s[1]; d = m; }
  const k = (a * a - b * b + d * d) / (2 * d), t = Math.sqrt(Math.max(0, a * a - k * k)), ux = dx / d, uy = dy / d;
  return [[s[0] + ux * k + side * uy * t, s[1] + uy * k - side * ux * t], h];
}

// ---- the head's outline: rounder skull, soft cheeks, the chin going with the jaw
function facePath(c, y, jaw, f) {
  const ch = y * 13, d = jaw * 11;
  c.beginPath(); c.moveTo(0, -118);
  c.bezierCurveTo(62, -118, 101, -76, 101, -18);
  c.bezierCurveTo(101, 14, 99 + y * 5, 34, 91 + y * 7, 56);
  c.bezierCurveTo(80 + y * 8, 92 + d, 44 + ch, 112 + d, ch, 113 + d);
  c.bezierCurveTo(-44 + ch, 112 + d, -80 + y * 8, 92 + d, -91 + y * 7, 56);
  c.bezierCurveTo(-99 + y * 5, 34, -101, 14, -101, -18);
  c.bezierCurveTo(-101, -76, -62, -118, 0, -118); c.closePath();
}

function drawPerson(c, name, s, t) {
  const p = PEOPLE[name], Y = clamp(s.yaw, -.75, .75), PT = s.pitch, jaw = s.mo, wide = p.wide, girl = p.cut === 'long';
  const HY = s.hy + 22;
  const at = (lon, lat, z = 1) => [Math.sin(lon + Y) * Math.cos(lat) * 100 * z, Math.sin(lat + PT) * 102 * z, Math.cos(lon + Y)];
  const head = f => { c.save(); c.translate(s.hx, HY); c.rotate(s.roll); f(); c.restore(); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.translate(s.lean * 40, s.br * 3); c.rotate(s.lean * .06);

  // ---- hair behind
  head(() => {
    if (!girl) return;
    const sw = s.hair, b = -Y * 16, l = y => 10 + (y - 10) * (p.bob || 1);
    c.fillStyle = grad(c, 0, -120, 0, 250, [p.hair[1], p.hair[1], p.hair[2]]);
    c.beginPath(); c.moveTo(b, -138);
    c.bezierCurveTo(88 + b, -140, 128 + b, -70, 124 + b, 10);
    c.bezierCurveTo(122 + b, l(80), 142 + b + sw * 12, l(130), 128 + b + sw * 22, l(214));
    c.bezierCurveTo(96 + b + sw * 20, l(244), 40 + sw * 10, l(238), sw * 8, l(226));
    c.bezierCurveTo(-40 + sw * 10, l(238), -96 + b + sw * 20, l(244), -128 + b + sw * 22, l(214));
    c.bezierCurveTo(-142 + b + sw * 12, l(130), -122 + b, l(80), -124 + b, 10);
    c.bezierCurveTo(-128 + b, -70, -88 + b, -140, b, -138); c.fill();
  });

  // ---- neck, body
  const nx = s.hx * .55, nw = girl ? 31 : 42;
  c.fillStyle = grad(c, 0, 80, 0, 190, [p.skin[2], mixHex(p.skin[1], p.skin[2], .55), p.skin[1]]);
  c.beginPath(); c.moveTo(s.hx - nw + 2, 70 + HY); c.bezierCurveTo(nx - nw + 4, 120, nx - nw, 140, -nw - 16, 176); c.lineTo(nw + 16, 176); c.bezierCurveTo(nx + nw, 140, nx + nw - 4, 120, s.hx + nw - 2, 70 + HY); c.closePath(); c.fill();
  const sh = -s.shrug * 14, hip = wide * (girl ? .80 : .9);
  const torso = () => {
    c.beginPath(); c.moveTo(-nw - 10, 152 + sh * .4); c.bezierCurveTo(-wide * .62, 164 + sh, -wide * .93, 170 + sh, -wide, 226 + sh);
    c.bezierCurveTo(-wide * 1.02, 330, -hip * .94, 380, -hip, 1000); c.lineTo(hip, 1000); c.bezierCurveTo(hip * .94, 380, wide * 1.02, 330, wide, 226 + sh);
    c.bezierCurveTo(wide * .93, 170 + sh, wide * .62, 164 + sh, nw + 10, 152 + sh * .4); c.quadraticCurveTo(nx, 192, -nw - 10, 152 + sh * .4); c.closePath();
  };
  torso(); c.fillStyle = grad(c, -wide, 160, wide * .9, 560, p.top); c.fill();
  c.save(); torso(); c.clip();
  c.strokeStyle = p.top[2]; c.globalAlpha = .28; c.lineWidth = 5;
  [[-1, 1], [1, 1]].forEach(q => { const k = q[0]; c.beginPath(); c.moveTo(k * wide * .80, 262); c.quadraticCurveTo(k * wide * .70, 330, k * wide * .74, 420); c.stroke(); c.beginPath(); c.moveTo(k * wide * .66, 300); c.quadraticCurveTo(k * wide * .48, 322, k * wide * .40, 360); c.stroke(); });
  c.globalAlpha = 1; blob(c, s.hx * .8, 158, 120, 'rgba(60,20,30,A)', .26);
  if (p.wear === 'knit') { c.globalAlpha = .13; c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 19, 170); c.quadraticCurveTo(i * 17, 330, i * 18, 1000); c.stroke(); } c.globalAlpha = 1; }
  if (p.wear === 'apron') {
    c.fillStyle = grad(c, -90, 230, 90, 560, ['#fff7e8', '#f3e2c7', '#d9bf9c']);
    c.beginPath(); c.moveTo(-70, 262); c.quadraticCurveTo(0, 276, 70, 262); c.bezierCurveTo(76, 330, 116, 350, 140, 380); c.lineTo(140, 1000); c.lineTo(-140, 1000); c.lineTo(-140, 380); c.bezierCurveTo(-116, 350, -76, 330, -70, 262); c.fill();
    c.strokeStyle = '#e8d3b3'; c.lineWidth = 15; [[-1], [1]].forEach(([k]) => { c.beginPath(); c.moveTo(k * 62, 268); c.quadraticCurveTo(k * 64, 210, k * 50, 160); c.stroke(); });
    c.strokeStyle = '#c79f73'; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(-62, 274); c.quadraticCurveTo(0, 288, 62, 274); c.stroke(); c.setLineDash([]);
    if (p.fruit) { c.fillStyle = '#d8453a'; c.beginPath(); c.arc(0, 324, 19, 0, TAU); c.fill(); c.fillStyle = '#5aa24c'; c.beginPath(); c.ellipse(9, 300, 12, 6, -.5, 0, TAU); c.fill(); } else {
    c.fillStyle = '#b4553f'; c.beginPath(); c.moveTo(-19, 312); c.lineTo(17, 312); c.quadraticCurveTo(17, 340, -1, 340); c.quadraticCurveTo(-19, 340, -19, 312); c.fill(); c.strokeStyle = '#b4553f'; c.lineWidth = 4.5; c.beginPath(); c.arc(19, 322, 8, -1.3, 1.4); c.stroke();
    c.lineWidth = 3; [-9, 3].forEach(x => { c.beginPath(); c.moveTo(x, 305); c.quadraticCurveTo(x + 5, 299, x, 293); c.quadraticCurveTo(x - 5, 288, x, 282); c.stroke(); });
    }
  }
  c.restore();
  // collars
  if (p.wear === 'roll') {
    c.fillStyle = grad(c, -50, 120, 50, 190, p.top); c.beginPath(); c.moveTo(-44 + nx * .5, 128); c.quadraticCurveTo(nx * .6, 146, 44 + nx * .5, 128); c.quadraticCurveTo(58, 150, 52, 176); c.quadraticCurveTo(0, 204, -52, 176); c.quadraticCurveTo(-58, 150, -44 + nx * .5, 128); c.fill();
    c.strokeStyle = p.top[2]; c.globalAlpha = .34; c.lineWidth = 2.6; for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(i * 10 + nx * .4, 139 - Math.abs(i) * 1.6); c.lineTo(i * 11.5, 184 - Math.abs(i) * 2.4); c.stroke(); } c.globalAlpha = 1;
    if (!p.nobag) { c.strokeStyle = '#8b4a2b'; c.lineWidth = 13; c.beginPath(); c.moveTo(-78, 168 + sh); c.quadraticCurveTo(6, 330, 104, 470); c.stroke(); c.strokeStyle = '#b36a43'; c.lineWidth = 5; c.beginPath(); c.moveTo(-80, 166 + sh); c.quadraticCurveTo(4, 328, 102, 468); c.stroke(); }   // the strap of her bag
  } else if (p.wear === 'knit') {
    c.fillStyle = '#f7f9fd'; c.beginPath(); c.moveTo(-50, 146); c.quadraticCurveTo(0, 204, 50, 146); c.lineTo(66, 178); c.lineTo(28, 214); c.lineTo(0, 190); c.lineTo(-28, 214); c.lineTo(-66, 178); c.closePath(); c.fill(); c.strokeStyle = '#b9c6dc'; c.lineWidth = 3; c.beginPath(); c.moveTo(-28, 214); c.lineTo(0, 190); c.lineTo(28, 214); c.stroke();
  } else if (p.wear === 'tee') {
    c.fillStyle = grad(c, 0, 130, 0, 200, [mixHex(p.skin[1], p.skin[2], .4), p.skin[1]]); c.beginPath(); c.moveTo(-nw - 14, 156); c.quadraticCurveTo(0, girl ? 232 : 214, nw + 14, 156); c.quadraticCurveTo(nx, 150, -nw - 14, 156); c.fill();
    c.strokeStyle = p.top[2]; c.globalAlpha = .55; c.lineWidth = 6; c.beginPath(); c.moveTo(-nw - 14, 156); c.quadraticCurveTo(0, girl ? 232 : 214, nw + 14, 156); c.stroke(); c.globalAlpha = 1;
    if (girl) { c.strokeStyle = '#f7d27a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-26, 162); c.quadraticCurveTo(0, 210, 26, 162); c.stroke(); c.fillStyle = '#ffd97a'; c.beginPath(); c.arc(0, 190, 5.5, 0, TAU); c.fill(); }
  } else {
    c.fillStyle = mixHex(p.top[0], '#ffffff', .12); c.beginPath(); c.moveTo(-50, 144); c.quadraticCurveTo(0, 210, 50, 144); c.lineTo(72, 176); c.lineTo(30, 222); c.lineTo(0, 194); c.lineTo(-30, 222); c.lineTo(-72, 176); c.closePath(); c.fill(); c.strokeStyle = p.top[2]; c.globalAlpha = .5; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 222); c.lineTo(0, 194); c.lineTo(30, 222); c.stroke(); c.globalAlpha = 1;
    if (p.wear !== 'suit' && p.wear !== 'mac' && p.wear !== 'waiter') { c.strokeStyle = p.top[2]; c.globalAlpha = .35; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 200); c.lineTo(0, 620); c.stroke(); c.globalAlpha = 1; c.fillStyle = p.wear === 'rail' ? '#ffd76a' : 'rgba(255,255,255,.85)'; for (let y = 250; y < 560; y += 62) { c.beginPath(); c.arc(p.wear === 'rail' || p.wear === 'coat' ? 13 : 0, y, 5.5, 0, TAU); c.fill(); } }
    if (p.wear === 'coat') { c.fillStyle = '#6fc3b4'; c.beginPath(); c.moveTo(-30, 160); c.quadraticCurveTo(0, 190, 30, 160); c.lineTo(0, 236); c.closePath(); c.fill(); c.fillStyle = '#ffffff'; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * 46, 146); c.lineTo(k * 84, 200); c.lineTo(k * 52, 214); c.lineTo(k * 56, 232); c.lineTo(k * 2, 286); c.lineTo(k * 26, 170); c.closePath(); c.fill(); c.strokeStyle = '#b7c6d4'; c.lineWidth = 3; c.stroke(); }); c.fillStyle = '#23a06a'; c.fillRect(56, 268, 24, 8); c.fillRect(64, 260, 8, 24); }
    if (p.wear === 'rail') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-34, 152); c.quadraticCurveTo(0, 196, 34, 152); c.lineTo(0, 258); c.closePath(); c.fill(); c.fillStyle = '#e0463f'; c.beginPath(); c.moveTo(-10, 184); c.lineTo(10, 184); c.lineTo(5, 202); c.lineTo(12, 246); c.lineTo(0, 260); c.lineTo(-12, 246); c.lineTo(-5, 202); c.closePath(); c.fill(); c.fillStyle = p.top[1]; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * 48, 146); c.lineTo(k * 78, 190); c.lineTo(k * 50, 212); c.lineTo(k * 2, 274); c.lineTo(k * 34, 160); c.closePath(); c.fill(); c.strokeStyle = p.top[2]; c.lineWidth = 3; c.stroke(); }); c.fillStyle = '#ffd76a'; c.beginPath(); c.roundRect(50, 262, 40, 13, 4); c.fill(); }
  }

  wearMore(c, p, sh, girl);
  const roll = p.wear === 'apron' || p.wear === 'tee', aw = girl ? [32, 27, 21] : [40, 32, 25];
  const arms = [[-1, s.L], [1, s.R]].map(([k, h]) => {
    const S = [k * (wide - (girl ? 27 : 33)), 212 + sh], an = h.th + h.ph, E = [S[0] + Math.cos(h.th) * h.l1, S[1] + Math.sin(h.th) * h.l1], H = [E[0] + Math.cos(an) * h.l2, E[1] + Math.sin(an) * h.l2], q = roll ? .40 : .93;
    return { k, h, S, E, H, an, W: [lerp(E[0], H[0], q), lerp(E[1], H[1], q)], col: grad(c, S[0], S[1] - 40, S[0] + 30, S[1] + 250, k < 0 ? [p.top[0], p.top[1], mixHex(p.top[1], p.top[2], .5)] : [mixHex(p.top[0], p.top[1], .55), p.top[1], p.top[2]]) };
  });
  const cloth = (o, from) => {   // from 0: the whole sleeve; 1: from the elbow on
    c.save(); c.shadowColor = 'rgba(60,20,40,.0)';
    if (!from) { limb(c, o.S, o.E, o.W, aw[0] + 3, aw[1] + 3, aw[2] + 2); c.fillStyle = p.top[2]; c.globalAlpha = .22; c.fill(); c.globalAlpha = 1; limb(c, o.S, o.E, o.W, ...aw); }
    else limb(c, o.E, [(o.E[0] + o.W[0]) / 2, (o.E[1] + o.W[1]) / 2], o.W, aw[1] - 1, (aw[1] + aw[2]) / 2, aw[2]);
    c.fillStyle = o.col; c.fill(); c.clip(); c.strokeStyle = p.top[2]; c.globalAlpha = .26; c.lineWidth = 4.5; c.beginPath(); c.arc(o.E[0], o.E[1], 20, o.an + 2.0, o.an + 3.7); c.stroke(); c.restore();
  };
  arms.forEach(o => cloth(o, 0));

  // ---- the head
  head(() => drawHead(c, p, s, Y, PT, jaw, at, girl));

  // ---- forearms and hands, over everything: they gesture
  arms.forEach(o => {
    const { k, h, E, H, W, an } = o, kk = k * (h.flip || 1), ha = an + h.a * k;
    if (roll) { limb(c, E, [(E[0] + H[0]) / 2, (E[1] + H[1]) / 2], H, 21, 20, 15); c.fillStyle = grad(c, E[0], E[1] - 20, E[0] + 20, E[1] + 40, [p.skin[0], p.skin[1], mixHex(p.skin[1], p.skin[2], .5)]); c.fill(); }
    const held = h.prop && h.pk > .02;
    if (held && h.prop !== 'cake') drawProp(c, h.prop, H[0] + Math.cos(ha) * 40 - k * 26, H[1] + Math.sin(ha) * 40, h.pk, t);
    hand(c, p, H[0], H[1], ha, kk, h.p, girl ? .9 : 1);
    if (held && h.prop === 'cake') drawProp(c, 'cake', H[0] + Math.cos(ha) * 34, H[1] + Math.sin(ha) * 34 + 6, h.pk, t);
    cloth(o, 1);
    const ax = Math.cos(an), ay = Math.sin(an), cw = aw[2] + (roll ? 3 : -1);
    c.strokeStyle = roll ? mixHex(p.top[0], '#ffffff', .14) : p.top[2]; c.globalAlpha = roll ? 1 : .5; c.lineWidth = roll ? 16 : 8; c.beginPath(); c.moveTo(W[0] - ay * (cw - 6), W[1] + ax * (cw - 6)); c.lineTo(W[0] + ay * (cw - 6), W[1] - ax * (cw - 6)); c.stroke(); c.globalAlpha = 1;
  });
  c.restore();
}

function drawHead(c, p, s, Y, PT, jaw, at, girl) {
  // ears
  [-1, 1].forEach(k => {
    if (girl) return; const e = at(k * 1.42, .1, 1.02); if (e[2] < -.62) return;
    const ex = clamp(e[0], -104, 104), r = 1 - clamp(-e[2]) * .5;
    c.save(); c.translate(ex, e[1] + 4); c.scale(r, 1); c.fillStyle = p.skin[1]; c.beginPath(); c.ellipse(k * 3, 0, 19, 26, k * .16, 0, TAU); c.fill(); c.strokeStyle = p.skin[2]; c.lineWidth = 4; c.beginPath(); c.arc(k * 4, 0, 10, k > 0 ? -1.5 : 1.6, k > 0 ? 1.4 : 4.6); c.stroke(); c.restore();
  });
  facePath(c, Y, jaw); c.fillStyle = grad(c, 50, -110, -50, 125, [p.skin[0], p.skin[1], mixHex(p.skin[1], p.skin[2], .5)]); c.fill();
  c.save(); facePath(c, Y, jaw); c.clip();
  // soft shade at the turned-away side, under the hair and at the chin; warm cheeks
  const sd = Y >= 0 ? 1 : -1; blob(c, sd * 122, 20, 92, 'rgba(214,120,92,A)', .18 + Math.abs(Y) * .5);
  blob(c, Y * 14, 138, 74, 'rgba(206,112,86,A)', .34);
  const hs = at(0, -1.0); blob(c, hs[0] * .5, -98, 88, 'rgba(150,70,50,A)', .3);
  [-1, 1].forEach(k => { const q = at(k * .66, .40); const f = clamp(q[2] + .15); blob(c, q[0], q[1] - s.joy * 4, 34 * (.55 + .45 * f), 'rgba(255,104,98,A)', (.36 + s.joy * .16 + (s.blush || 0) * .34) * f); });
  c.restore();
  if (p.beard) (p.beard > 1 ? trimmed : beard)(c, p, s, Y, PT, jaw);

  // nose
  const n = at(0, .27, 1.13), nk = girl ? .82 : 1.05; c.save(); c.translate(n[0], n[1]); c.scale(nk, nk);
  c.globalAlpha = .5; c.fillStyle = p.skin[2]; c.beginPath(); c.ellipse(Y * -7, 8, 15, 8, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.fillStyle = grad(c, 0, -14, 0, 14, [p.skin[0], mixHex(p.skin[1], '#ff8f7a', .28)]); c.beginPath(); c.ellipse(0, 1, 14, 11.5, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(4, -4, 4.6, 3, -.4, 0, TAU); c.fill(); c.restore();

  // eyes
  [-1, 1].forEach(k => eye(c, p, s, k, at(k * .42, .015), Math.cos(k * .42 + Y) / Math.cos(.42)));
  // brows
  [-1, 1].forEach(k => {
    const b = at(k * .43, -.33 - s.brow * .085 - (k < 0 ? s.browL : s.browR) * .10 + s.joy * -.02), w = Math.cos(k * .43 + Y) / Math.cos(.43), a = s.frown * .34;
    c.save(); c.translate(b[0], b[1]); c.scale(clamp(w, .3, 1.2) * k, 1); c.rotate(-a - .02 + s.worry * .3);
    c.fillStyle = p.hair[1]; const h = 5.4 * p.brow; c.beginPath(); c.moveTo(-20, -1 - h * .55); c.bezierCurveTo(-8, -9 - h * .7, 10, -9 - h * .6, 25, 4); c.bezierCurveTo(10, -5 + h * .3, -8, -4 + h * .5, -20, -1 + h * .6); c.quadraticCurveTo(-25, -1, -20, -1 - h * .55); c.fill(); c.restore();
  });
  mouth(c, p, s, Y, at(0, .60, 1.03));
  hairFront(c, p, s, Y, PT); if (p.shades) shades(c, Y, PT); headMore(c, p, s, Y, at);
}

function shades(c, Y, PT) {   // sunglasses pushed up into the hair
  const x = Y * 34, y = -112 + PT * 30; c.save(); c.translate(x, y); c.strokeStyle = '#1b1a22'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -4); c.quadraticCurveTo(0, -12, 14, -4); c.stroke();
  [-1, 1].forEach(k => { c.save(); c.translate(k * 43, 3); c.rotate(k * .13); c.scale(1 - k * Y * .25, 1); c.fillStyle = grad(c, 0, -20, 0, 22, ['#2a3352', '#5b4b8a', '#ff9f80']); c.strokeStyle = '#1b1a22'; c.lineWidth = 6; c.beginPath(); c.roundRect(-31, -19, 62, 40, 17); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-17, 6); c.lineTo(-5, -9); c.stroke(); c.restore(); }); c.restore();
}

function eye(c, p, s, k, e, fw) {
  const w = 20.5 * clamp(fw, .35, 1.1), h = 25.5 * (1 + s.wide * .10), x = e[0], y = e[1], up = clamp(.09 + s.lid + s.blink), lo = clamp(s.joy * .92 + s.blink * .1), shut = up + lo;
  const ink = mixHex(p.hair[2], '#2a1414', .5);
  c.save(); c.translate(x, y);
  if (shut > .93) {   // closed: a soft arc, up when laughing, down in a blink
    const d = lo > .35 ? -9 : 8; c.strokeStyle = ink; c.lineWidth = p.lash ? 6 : 5.4; c.beginPath(); c.moveTo(-w, d < 0 ? 5 : 2); c.quadraticCurveTo(0, (d < 0 ? 5 : 2) + d * 1.7, w, d < 0 ? 5 : 2); c.stroke();
    if (p.lash) { c.lineWidth = 4; c.beginPath(); c.moveTo(k * w, d < 0 ? 5 : 2); c.lineTo(k * (w + 7), d < 0 ? 6 : -1); c.stroke(); }
    c.restore(); return;
  }
  const top = lerp(-h, h * .85, up), bot = lerp(h, -h * .3, lo);
  const shape = () => { c.beginPath(); c.moveTo(-w, lerp(0, 4, up)); c.bezierCurveTo(-w * .95, top * 1.28, w * .95, top * 1.28, w, lerp(0, 4, up)); c.bezierCurveTo(w * .95, bot * 1.28, -w * .95, bot * 1.28, -w, lerp(0, 4, up)); c.closePath(); };
  shape(); c.fillStyle = '#fff'; c.fill(); c.save(); shape(); c.clip();
  const ix = clamp(s.ex, -1, 1) * 8.4 * clamp(fw, .4, 1), iy = clamp(s.ey, -1, 1) * 7.5, r = 18;
  c.save(); c.translate(ix, iy); c.scale(clamp(fw, .55, 1), 1);
  c.fillStyle = grad(c, 0, -r, 0, r, [p.iris[1], p.iris[1], p.iris[0]]); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.fillStyle = '#160c0c'; c.beginPath(); c.arc(0, 0, 10 + s.wide * .8, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(5.4, -6.6, 5.3, 0, TAU); c.fill(); c.globalAlpha = .75; c.beginPath(); c.arc(-5.6, 6.2, 2.7, 0, TAU); c.fill(); c.globalAlpha = 1; c.restore();
  c.fillStyle = grad(c, 0, top, 0, top + 22, ['rgba(90,40,50,.42)', 'rgba(90,40,50,0)']); c.fillRect(-w, top - 6, w * 2, 28);
  c.restore();
  c.strokeStyle = ink; c.lineWidth = p.lash ? 6.2 : 4.6; c.beginPath(); c.moveTo(-w, lerp(0, 4, up)); c.bezierCurveTo(-w * .95, top * 1.28, w * .95, top * 1.28, w, lerp(0, 4, up)); c.stroke();
  if (p.lash) { c.lineWidth = 4.4; const ey = lerp(0, 4, up); [[.99, 0, 9, -6], [.86, top * .5, 8, -8]].forEach(q => { c.beginPath(); c.moveTo(k * w * q[0], ey + q[1]); c.lineTo(k * (w * q[0] + q[2]), ey + q[1] + q[3]); c.stroke(); }); }
  c.strokeStyle = p.skin[2]; c.globalAlpha = .5; c.lineWidth = 3; c.beginPath(); c.moveTo(-w * .6, bot * .96 + 3); c.quadraticCurveTo(0, bot * 1.0 + 7, w * .6, bot * .96 + 3); c.stroke(); c.globalAlpha = 1;
  c.restore();
}

function mouth(c, p, s, Y, m) {
  const o = clamp(s.mo), r = clamp(s.mr), sm = s.smile, fw = clamp(Math.cos(Y) * 1.02, .6, 1), hw = (31 + sm * 7) * lerp(1, s.mw, .9) * (1 - r * .42) * fw, girl = p.lash;
  c.save(); c.translate(m[0], m[1] + 2); c.rotate(-Y * .05);
  const cy = -sm * 7 * (1 - r * .7) + 1, ink = '#7d2b2c';
  if (o < .07) {
    const dip = sm * 15 + 1.5; if (girl) { c.strokeStyle = 'rgba(226,92,96,.55)'; c.lineWidth = 9; c.beginPath(); c.moveTo(-hw * .7, cy + 4); c.quadraticCurveTo(0, cy + dip * 1.35 + 5, hw * .7, cy + 4); c.stroke(); }
    c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(-hw, cy); c.quadraticCurveTo(0, cy + dip * 1.45 + s.pout * -10, hw, cy); c.stroke();
    c.lineWidth = 3.6; c.globalAlpha = .55 * clamp(sm); [-1, 1].forEach(k => { c.beginPath(); c.arc(k * (hw + 1), cy - 1, 5, k > 0 ? -1.1 : 2.1, k > 0 ? 1.1 : 4.2); c.stroke(); }); c.globalAlpha = 1; c.restore(); return;
  }
  const upY = lerp(cy + sm * 9, -7 - o * 9, .35 + r * .65) - o * 2, lowY = 9 + o * 40;
  const path = () => { c.beginPath(); c.moveTo(-hw, cy + o * 3); c.bezierCurveTo(-hw * .72, upY - 2, -hw * .3, upY + (girl ? -3 : 0), 0, upY + 1.5); c.bezierCurveTo(hw * .3, upY + (girl ? -3 : 0), hw * .72, upY - 2, hw, cy + o * 3); c.bezierCurveTo(hw * lerp(.98, 1.12, r), lowY * .72, hw * .55, lowY, 0, lowY); c.bezierCurveTo(-hw * .55, lowY, -hw * lerp(.98, 1.12, r), lowY * .72, -hw, cy + o * 3); c.closePath(); };
  if (girl) { path(); c.strokeStyle = '#e2686b'; c.lineWidth = 9; c.stroke(); } else { path(); c.strokeStyle = p.skin[2]; c.lineWidth = 6; c.globalAlpha = .7; c.stroke(); c.globalAlpha = 1; }
  path(); c.fillStyle = grad(c, 0, upY, 0, lowY, ['#5a1420', '#8c2a34']); c.fill(); c.save(); path(); c.clip();
  c.fillStyle = '#ff8b87'; c.beginPath(); c.ellipse(0, lowY + 5 - s.ml * 15, hw * .66, 9 + o * 13, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-hw * .15, lowY - 4 - s.ml * 15, hw * .2, 3, 0, 0, TAU); c.fill();
  c.fillStyle = '#fff'; const th = (7 + o * 5) * (1 - r * .55); c.beginPath(); c.moveTo(-hw, upY - 12); c.lineTo(hw, upY - 12); c.lineTo(hw * .92, upY + th * .7); c.quadraticCurveTo(0, upY + th + 3, -hw * .92, upY + th * .7); c.closePath(); c.fill();
  c.restore();
  if (s.mf > .3) { c.fillStyle = '#fff'; c.globalAlpha = s.mf; c.beginPath(); c.roundRect(-hw * .55, upY + 1, hw * 1.1, 8, 4); c.fill(); c.globalAlpha = 1; }
  c.restore();
}

function trimmed(c, p, s, Y, PT, jaw) {   // a short, well kept beard: a clean cheek line, faded at the ears, the moustache joined at the mouth's corners
  const d = jaw * 13, ch = Y * 15, x = Y * 34, py = PT * 60;
  const shape = () => { c.beginPath(); c.moveTo(-101, -22); c.bezierCurveTo(-104, 30, -100, 58, -92 + Y * 7, 74); c.bezierCurveTo(-76 + Y * 8, 112 + d, -40 + ch, 133 + d, ch, 134 + d); c.bezierCurveTo(40 + ch, 133 + d, 76 + Y * 8, 112 + d, 92 + Y * 7, 74); c.bezierCurveTo(100, 58, 104, 30, 101, -22);
    c.bezierCurveTo(95, 20, 90 + Y * 8, 48, 70 + x * .7, 62 + py * .6); c.bezierCurveTo(60 + x, 68 + py, 54 + x, 58 + py, 46 + x, 48 + py); c.bezierCurveTo(32 + x, 33 + py, 14 + x, 31 + py, x * 1.05, 37 + py); c.bezierCurveTo(-14 + x, 31 + py, -32 + x, 33 + py, -46 + x, 48 + py); c.bezierCurveTo(-54 + x, 58 + py, -60 + x, 68 + py, -70 + x * .7, 62 + py * .6); c.bezierCurveTo(-90 + Y * 8, 48, -95, 20, -101, -22); c.closePath(); };
  c.fillStyle = grad(c, 0, -22, 0, 134, [p.hair[1] + '30', p.hair[1] + 'd0', p.hair[1], p.hair[0]]); shape(); c.fill();
  c.save(); shape(); c.clip(); c.lineCap = 'round';
  c.strokeStyle = p.hair[2]; c.globalAlpha = .2; c.lineWidth = 2.6;   // the short hairs, following the jaw
  for (let i = -9; i <= 9; i++) { const a = i / 9, bx = a * 88 + ch, y = 104 + d * .7 - a * a * 44; c.beginPath(); c.moveTo(bx, y - 8); c.quadraticCurveTo(bx - a * 2, y + 4, bx - a * 7, y + 15); c.stroke(); }
  c.strokeStyle = mixHex(p.hair[0], '#ffd9b0', .4); c.globalAlpha = .34; c.lineWidth = 3; c.beginPath(); c.moveTo(-38 + x, 50 + py); c.quadraticCurveTo(-20 + x, 39 + py, -4 + x, 45 + py); c.moveTo(38 + x, 50 + py); c.quadraticCurveTo(20 + x, 39 + py, 4 + x, 45 + py); c.stroke();
  c.globalAlpha = .2; c.lineWidth = 6; c.beginPath(); c.moveTo(-26 + ch, 122 + d); c.quadraticCurveTo(ch, 128 + d, 26 + ch, 122 + d); c.stroke();
  c.restore();
}
function beard(c, p, s, Y, PT, jaw) {
  const d = jaw * 13, ch = Y * 15, x = Y * 34, py = PT * 60;
  c.fillStyle = grad(c, 0, 10, 0, 146, [p.hair[1], p.hair[0], p.hair[1]]);
  c.beginPath(); c.moveTo(-100, -14); c.bezierCurveTo(-104, 34, -100, 60, -92 + Y * 7, 74); c.bezierCurveTo(-78 + Y * 8, 118 + d, -42 + ch, 140 + d, ch, 141 + d); c.bezierCurveTo(42 + ch, 140 + d, 78 + Y * 8, 118 + d, 92 + Y * 7, 74); c.bezierCurveTo(100, 60, 104, 34, 100, -14);
  c.bezierCurveTo(92, 14, 84 + Y * 10, 40, 66 + x, 42 + py); c.bezierCurveTo(48 + x, 42 + py, 34 + x, 30 + py, 0 + x * 1.05, 37 + py); c.bezierCurveTo(-34 + x, 30 + py, -48 + x, 42 + py, -66 + x, 42 + py); c.bezierCurveTo(-84 + Y * 10, 40, -92, 14, -100, -14); c.fill();
  c.save(); c.clip(); c.strokeStyle = p.hair[2]; c.globalAlpha = .28; c.lineWidth = 3.4;
  for (let i = -7; i <= 7; i++) { const a = i / 7, bx = a * 82 + ch; c.beginPath(); c.moveTo(bx, 84 + d * .6 - Math.abs(a) * 26); c.quadraticCurveTo(bx + 2, 104 + d - Math.abs(a) * 24, bx * .92 + 2, 124 + d - Math.abs(a) * 30); c.stroke(); }
  c.globalAlpha = .3; c.strokeStyle = '#d79a62'; c.beginPath(); c.moveTo(-50 + x, 50 + py); c.quadraticCurveTo(-24 + x, 38 + py, -4 + x, 46 + py); c.moveTo(50 + x, 50 + py); c.quadraticCurveTo(24 + x, 38 + py, 4 + x, 46 + py); c.stroke();
  c.restore();
}

function hairFront(c, p, s, Y, PT) {
  const g = grad(c, 40, -150, -30, 60, [p.hair[0], p.hair[1], p.hair[2]]), sw = s.hair, x = Y * 30, py = PT * 34;
  c.fillStyle = g;
  const shine = f => { c.save(); c.clip(); c.strokeStyle = mixHex(p.hair[0], '#ffd9b0', .42); c.lineWidth = 7; c.globalAlpha = .42; f(); c.globalAlpha = 1; c.restore(); };
  if (p.cut === 'long') {
    // two curtains from a side parting, each falling past the shoulder
    [[-1], [1]].forEach(([k]) => {
      const px = 24 + x * 1.15, py0 = -100 + py, l = y => (p.bob ? Math.min(y, -6 + (y + 6) * p.bob) : y), edge = k * 118 - Y * 5, tx = k * 92 + x * .55;
      c.fillStyle = g; c.beginPath(); c.moveTo(px, -139);
      c.bezierCurveTo(k * 84, -146, edge, -84, edge, -6);
      c.bezierCurveTo(edge + k * 4, l(60), edge + k * 10 + sw * 8, l(110), edge + k * 4 + sw * 20, l(196));
      c.bezierCurveTo(edge - k * 10 + sw * 22, l(222), edge - k * 34 + sw * 20, l(210), edge - k * 36 + sw * 17, l(184));
      c.bezierCurveTo(edge - k * 26 + sw * 10, l(120), tx + k * 2, l(70), tx, 20 + py);
      c.bezierCurveTo(tx - k * 2, -28 + py, lerp(tx, px, .5), -58 + py, px, py0); c.closePath(); c.fill();
      shine(() => { c.beginPath(); c.moveTo(px + k * 20, -118); c.bezierCurveTo(k * 78, -112, k * 102, -60, k * 104, -8); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(px + k * 30, -100); c.bezierCurveTo(k * 74, -88, k * 92, -46, k * 97, 0); c.stroke(); c.beginPath(); c.moveTo(edge - k * 14, l(60)); c.bezierCurveTo(edge - k * 10, l(110), edge - k * 12 + sw * 14, l(150), edge - k * 14 + sw * 18, l(190)); c.stroke(); });
    });
    return;
  }
  if (p.cut === 'curls') {   // short loose curls
    const C = [[-92, -52, 27], [-86, -88, 31], [-60, -120, 34], [-24, -138, 36], [16, -142, 37], [54, -128, 35], [84, -98, 32], [95, -58, 27]];
    c.beginPath(); C.forEach(([a, b, r]) => { c.moveTo(a + r + sw * 4, b); c.arc(a + sw * 4, b, r, 0, TAU); }); c.fill();
    c.beginPath(); c.moveTo(-101, -4); c.bezierCurveTo(-104, -70, -70, -124, 0, -126); c.bezierCurveTo(70, -124, 104, -70, 101, -4); c.quadraticCurveTo(94, -34, 84 + x * .4, -54 + py * .6); c.quadraticCurveTo(x, -84 + py, -84 + x * .4, -54 + py * .6); c.quadraticCurveTo(-94, -34, -101, -4); c.fill();
    const F = [[-66, -66, 21], [-34, -80, 23], [2, -84, 24], [38, -79, 23], [68, -64, 20]]; F.forEach(([a, b, r]) => { c.beginPath(); c.arc(a + x * .8, b + py * .8, r, 0, TAU); c.fill(); });
    c.lineCap = 'round'; C.concat(F).forEach(([a, b, r], i) => { const k = i < C.length ? 1 : .8; c.strokeStyle = i % 2 ? p.hair[0] : mixHex(p.hair[0], '#ffe0b0', .35); c.globalAlpha = .55; c.lineWidth = 5; c.beginPath(); c.arc(a + (k === 1 ? sw * 4 : x * .8), b + (k === 1 ? 0 : py * .8), r * .58, -2.6 + i * .5, -.8 + i * .5); c.stroke(); }); c.globalAlpha = 1;
    return;
  }
  const quiff = p.cut === 'quiff';
  c.beginPath(); c.moveTo(-104, 2); c.bezierCurveTo(-112, -40, -108, -84, -84, -112);
  if (quiff) { c.bezierCurveTo(-72, -140, -46, -146, -30 + sw * 4, -148); c.bezierCurveTo(-8 + sw * 6, -172, 52 + sw * 9, -174, 80 + sw * 9, -146); c.bezierCurveTo(98, -130, 116, -88, 104, 2); }
  else { c.bezierCurveTo(-60, -146, -10 + sw * 5, -156, 22 + sw * 7, -152); c.bezierCurveTo(44 + sw * 8, -160, 70 + sw * 8, -148, 82, -128); c.bezierCurveTo(106, -112, 114, -60, 104, 2); }
  // sideburn, temple, the hairline (turning with the head), the other temple
  c.bezierCurveTo(96, -2, 94, -26, 88 + x * .3, -44 + py);
  if (quiff) { c.bezierCurveTo(82 + x * .5, -74 + py, 58 + x, -84 + py, 34 + x, -78 + py); c.bezierCurveTo(4 + x, -72 + py, -34 + x, -78 + py, -52 + x, -92 + py); c.bezierCurveTo(-60 + x, -72 + py, -78 + x * .5, -58 + py, -88 + x * .3, -44 + py); }
  else { c.bezierCurveTo(80 + x * .5, -70 + py, 66 + x, -80 + py, 52 + x, -86 + py); c.bezierCurveTo(20 + x, -52 + py, -44 + x, -56 + py, -66 + x, -70 + py); c.bezierCurveTo(-74 + x * .7, -62 + py, -82 + x * .5, -52 + py, -88 + x * .3, -40 + py); }
  c.bezierCurveTo(-94, -26, -96, -2, -104, 2); c.closePath(); c.fill();
  shine(() => { if (quiff) { c.beginPath(); c.moveTo(-60, -118); c.bezierCurveTo(-20, -150, 40, -156, 76, -128); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-40 + x * .5, -104); c.bezierCurveTo(-6, -128, 44, -132, 78, -106); c.stroke(); } else { c.beginPath(); c.moveTo(-74, -106); c.bezierCurveTo(-44, -136, 20, -142, 62, -118); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(-66 + x * .5, -88); c.bezierCurveTo(-30, -108, 20, -112, 60, -100); c.stroke(); } });
}

// ---- what the hands hold
function drawProp(c, what, x, y, k, t) {
  if (typeof PROP2 !== 'undefined' && PROP2[what]) { c.save(); c.translate(x, y); c.scale(k, k); PROP2[what](c); return c.restore(); }
  if (what === 'cake') return drawCake(c, x + 6, y - 34 * k, k * .95, t);
  c.save(); c.translate(x, y); c.scale(k, k);
  if (what === 'milk') {
    c.fillStyle = grad(c, -36, -50, 40, 50, ['#ffffff', '#dfe6ef', '#a9b6c8']); c.beginPath(); c.moveTo(-26, -50); c.lineTo(-38, -58); c.quadraticCurveTo(-30, -44, -30, -30); c.bezierCurveTo(-46, 0, -44, 44, -30, 50); c.lineTo(30, 50); c.bezierCurveTo(44, 44, 46, 0, 28, -30); c.lineTo(28, -52); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, -50, 27, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#f2f6fb'; c.beginPath(); c.ellipse(0, -48, 21, 4.6, 0, 0, TAU); c.fill();
    c.strokeStyle = '#8fc7ff'; c.lineWidth = 7; c.beginPath(); c.moveTo(-38, 8); c.quadraticCurveTo(0, 20, 38, 8); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-25, -18); c.quadraticCurveTo(-32, 8, -26, 32); c.stroke();
  } else if (what === 'sugar') {
    c.fillStyle = 'rgba(214,234,246,.72)'; c.beginPath(); c.roundRect(-34, -40, 68, 90, 15); c.fill();
    c.fillStyle = '#fff'; [[-18, 34], [2, 36], [20, 32], [-10, 18], [11, 17], [-20, 4], [1, 1], [20, 3]].forEach(([a, b], i) => { c.save(); c.translate(a, b); c.rotate((i % 3 - 1) * .22); c.fillStyle = i % 2 ? '#ffffff' : '#eef3fa'; c.beginPath(); c.roundRect(-9, -9, 18, 18, 4); c.fill(); c.strokeStyle = 'rgba(150,170,195,.55)'; c.lineWidth = 1.5; c.stroke(); c.restore(); });
    c.fillStyle = grad(c, 0, -62, 0, -36, ['#e8695a', '#b83c34']); c.beginPath(); c.roundRect(-38, -56, 76, 20, 8); c.fill(); c.fillStyle = '#e8695a'; c.beginPath(); c.arc(0, -61, 9, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-24, -24); c.lineTo(-24, 24); c.stroke();
  }
  c.restore();
}
function drawCup(c, x, y, k, t, love) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(40,14,6,.28)'; c.beginPath(); c.ellipse(4, 41, 78, 13, 0, 0, TAU); c.fill();
  c.fillStyle = grad(c, -70, 20, 70, 50, ['#ffffff', '#e6e2ea', '#bdb5c6']); c.beginPath(); c.ellipse(0, 36, 74, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#f7f4fa'; c.beginPath(); c.ellipse(0, 33, 62, 10, 0, 0, TAU); c.fill();
  c.strokeStyle = '#e9e4ee'; c.lineWidth = 12; c.beginPath(); c.arc(50, -6, 18, -1.3, 1.7); c.stroke();
  c.fillStyle = grad(c, -50, -30, 50, 30, ['#ffffff', '#f1edf4', '#c6bdcf']); c.beginPath(); c.moveTo(-50, -34); c.bezierCurveTo(-50, 20, -30, 36, 0, 36); c.bezierCurveTo(30, 36, 50, 20, 50, -34); c.closePath(); c.fill();
  c.fillStyle = '#fbf9fd'; c.beginPath(); c.ellipse(0, -34, 50, 15, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, 0, -46, 0, -22, ['#7a4322', '#a9663a']); c.beginPath(); c.ellipse(0, -33, 43, 11.6, 0, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.ellipse(0, -33, 43, 11.6, 0, 0, TAU); c.clip(); c.translate(0, -34); c.scale(1.25 * love, .42 * love); c.fillStyle = '#fff1dc'; c.beginPath(); c.moveTo(0, 20); c.bezierCurveTo(-30, 0, -20, -20, -8, -18); c.bezierCurveTo(-2, -17, 0, -12, 0, -9); c.bezierCurveTo(0, -12, 2, -17, 8, -18); c.bezierCurveTo(20, -20, 30, 0, 0, 20); c.fill(); c.restore();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-38, -16); c.quadraticCurveTo(-34, 10, -20, 22); c.stroke();
  c.restore(); steam(c, x, y - 48 * k, k, t);
}
function steam(c, x, y, k, t) {
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const q = ((t * .32 + i / 9) % 1), w = Math.sin(t * 1.5 + i * 2.1 + q * 5) * 15 * q + (i % 3 - 1) * 13; const a = Math.sin(q * Math.PI) * .2; blob(c, x + w * k, y - q * 118 * k, (13 + q * 24) * k, 'rgba(255,250,244,A)', a); }
  c.restore();
}
function drawCake(c, x, y, k, t) {
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(40,14,6,.28)'; c.beginPath(); c.ellipse(3, 38, 84, 13, 0, 0, TAU); c.fill();
  c.fillStyle = grad(c, -80, 20, 80, 46, ['#ffffff', '#e4edf5', '#adbccc']); c.beginPath(); c.ellipse(0, 32, 80, 15, 0, 0, TAU); c.fill(); c.fillStyle = '#f8fbff'; c.beginPath(); c.ellipse(0, 28, 66, 10, 0, 0, TAU); c.fill();
  // a slice: sponge, cream, a glossy top, a berry
  c.fillStyle = '#d98f4e'; c.beginPath(); c.moveTo(-52, -20); c.lineTo(44, -6); c.lineTo(44, 28); c.lineTo(-52, 24); c.closePath(); c.fill();
  c.fillStyle = '#f0b673'; c.beginPath(); c.moveTo(-52, -4); c.lineTo(44, 8); c.lineTo(44, 28); c.lineTo(-52, 24); c.closePath(); c.fill();
  c.fillStyle = '#fff3e2'; c.beginPath(); c.moveTo(-52, 2); c.lineTo(44, 12); c.lineTo(44, 18); c.lineTo(-52, 9); c.closePath(); c.fill();
  c.fillStyle = grad(c, -40, -44, 30, 0, ['#ff9fb4', '#ef6284', '#c93f66']); c.beginPath(); c.moveTo(-54, -22); c.quadraticCurveTo(-52, -32, -40, -34); c.lineTo(20, -36); c.quadraticCurveTo(46, -24, 47, -8); c.quadraticCurveTo(38, 4, 30, -4); c.quadraticCurveTo(22, 8, 12, -6); c.quadraticCurveTo(0, 6, -10, -10); c.quadraticCurveTo(-24, 2, -34, -14); c.quadraticCurveTo(-46, -4, -54, -22); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-12, -36, 15, 8, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, -20, -60, 0, -36, ['#ff7466', '#cf2c34']); c.beginPath(); c.arc(-12, -47, 12, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-16, -52, 3.6, 2.4, -.5, 0, TAU); c.fill();
  c.strokeStyle = '#5da24a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -58); c.quadraticCurveTo(-8, -66, -2, -67); c.stroke();
  c.restore();
}
// ==== more people for the ten stations, their clothes at work, and what their hands do
Object.assign(PEOPLE, {
  lena: { skin: ['#ffe8d8', '#ffd5bf', '#eba68d'], hair: ['#f6d58c', '#e3b255', '#b07d2e'], top: ['#7fd0c4', '#3aa396', '#22746d'], iris: ['#5f9fd0', '#255a86'], cut: 'long', bob: .6, wide: 124, wear: 'roll', lash: 1, brow: .75, nobag: 1 },
  maya: { skin: ['#ffdfc4', '#f7c29c', '#db9a72'], hair: ['#6d4330', '#48291c', '#2b1610'], top: ['#ffffff', '#eef1f6', '#b9c3d2'], iris: ['#7a9a5a', '#33501f'], cut: 'long', bob: .62, wide: 124, wear: 'tee', lash: 1, brow: .85 },
  tamar: { skin: ['#ffe0c8', '#f8c6a2', '#dd9d78'], hair: ['#c98a52', '#9c6234', '#673c1d'], top: ['#ffd36e', '#f0a93a', '#bb7a1c'], iris: ['#5f94b8', '#284f6e'], cut: 'long', bob: .56, wide: 124, wear: 'roll', lash: 1, brow: .85, nobag: 1 },
  shira: { skin: ['#ffe4d0', '#fbceb0', '#e2a584'], hair: ['#e6bf7c', '#c79750', '#8d6430'], top: ['#8fd3e8', '#45a3c4', '#286f8d'], iris: ['#6b9a63', '#2f5230'], cut: 'long', wide: 124, wear: 'tee', lash: 1, brow: .8, nobag: 1 },
  lucia: { skin: ['#ffdfc6', '#f8c3a0', '#dd9a76'], hair: ['#5a3527', '#36201a', '#1e110e'], top: ['#ff8a8a', '#e24d5c', '#aa2f45'], iris: ['#8a5a30', '#472710'], cut: 'long', wide: 125, wear: 'tee', lash: 1, brow: .9 },
  diego: { skin: ['#ffdabb', '#f3b98d', '#d38e62'], hair: ['#4d352b', '#2f1f1a', '#1a100e'], top: ['#8fb8f0', '#4f7fcf', '#305598'], iris: ['#8a5f38', '#452a14'], cut: 'swept', wide: 152, wear: 'shirt', brow: 1.1 },
  carmen: { skin: ['#ffe2cc', '#fac8a8', '#de9d7c'], hair: ['#a5552f', '#7a361e', '#4d1f12'], top: ['#b7a0ee', '#8566cf', '#5c42a0'], iris: ['#5f8a55', '#28461f'], cut: 'long', bob: .58, wide: 125, wear: 'roll', lash: 1, brow: .85, nobag: 1 },
  pablo: { skin: ['#ffdec2', '#f6c097', '#d8936b'], hair: ['#6a4a36', '#463022', '#2a1b13'], top: ['#7fcf9a', '#3f9f68', '#246c45'], iris: ['#7a5a3a', '#3f2815'], cut: 'quiff', wide: 152, wear: 'shirt', beard: 1, brow: 1.15 }
});
const OUTFIT = {   // the same person at work
  apron: { wear: 'apron' }, stall: { wear: 'apron', fruit: 1 }, coat: { wear: 'coat', top: ['#ffffff', '#eef4f8', '#b7c6d4'] }, rail: { wear: 'rail', top: ['#4d6699', '#2c4274', '#1a294d'] }
};
function dressed(who, o) { const k = o ? who + '/' + o : who; if (!PEOPLE[k]) PEOPLE[k] = Object.assign({}, PEOPLE[who], OUTFIT[o]); return k; }
Object.assign(HAND, { point: { f: [-.03, .10, .2, .3], c: [0, .95, .97, .98], t: [-.5, .7] }, five: { f: [-.34, -.1, .14, .42], c: [0, 0, 0, 0], t: [-1.15, 1.05] }, pinch: { f: [-.06, .04, .13, .22], c: [.55, .62, .68, .74], t: [-.3, .95] } });
const PROP2 = {
  card(c) { c.rotate(-.14); c.fillStyle = 'rgba(40,20,30,.25)'; c.beginPath(); c.roundRect(-38, -46, 84, 56, 9); c.fill(); c.fillStyle = grad(c, -40, -50, 44, 6, ['#4f8df0', '#3a5fd0', '#5a3fb0']); c.beginPath(); c.roundRect(-42, -52, 84, 56, 9); c.fill(); c.fillStyle = '#ffd56a'; c.beginPath(); c.roundRect(-32, -38, 17, 13, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) c.fillRect(-32 + i * 16, -14, 11, 4); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(4, -52); c.lineTo(24, -52); c.lineTo(-2, 4); c.lineTo(-22, 4); c.fill(); },
  money(c) { c.rotate(-.1); [['#f6b59b', -7], ['#ef8f74', 0]].forEach(([k, d], i) => { c.save(); c.rotate(d * .02); c.fillStyle = k; c.beginPath(); c.roundRect(-46, -54 + d, 92, 50, 5); c.fill(); if (i) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.strokeRect(-40, -48, 80, 38); c.fillStyle = '#fff4ea'; c.beginPath(); c.arc(0, -29, 14, 0, TAU); c.fill(); c.fillStyle = '#b4523b'; c.font = '800 17px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', 0, -28); } c.restore(); }); },
  ticket(c) { c.rotate(.1); c.fillStyle = 'rgba(40,20,30,.22)'; c.beginPath(); c.roundRect(-26, -72, 60, 92, 6); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-30, -78, 60, 92, 6); c.fill(); c.fillStyle = '#e0463f'; c.beginPath(); c.roundRect(-30, -78, 60, 20, [6, 6, 0, 0]); c.fill(); c.fillStyle = '#8a94a3'; [-46, -34, -22].forEach((y, i) => c.fillRect(-20, y, [40, 28, 34][i], 5)); c.fillStyle = '#28303c'; for (let i = 0; i < 9; i++) c.fillRect(-20 + i * 4.6, -8, i % 3 ? 2 : 3.4, 14); }
};
// ==== B1 and B2 (Spanish): two older people, more clothes, more things to hold
Object.assign(PEOPLE, {
  ramon: { skin: ['#ffdcc2', '#f3bc98', '#d18f6c'], hair: ['#f1f3f5', '#c5ccd4', '#8d97a3'], top: ['#8fa9c9', '#5b7ba6', '#395679'], iris: ['#5f8fb0', '#274a63'], cut: 'swept', wide: 154, wear: 'shirt', beard: 2, brow: 1.3, old: 1 },
  ines: { skin: ['#ffe2d0', '#f8c8ae', '#d99a80'], hair: ['#f4eef2', '#d2c6d2', '#9b8b9f'], top: ['#e98fa9', '#bd527a', '#853352'], iris: ['#6d8a5a', '#324a24'], cut: 'long', bob: .5, wide: 128, wear: 'roll', lash: 1, brow: .8, nobag: 1, old: 1, glasses: '#8a3b55' }
});
const SUIT = { ramon: [['#59668a', '#38435f', '#222a41'], '#c04a58'], carmen: [['#4f8c93', '#2f656d', '#1b434b'], '#fff3e6'], ines: [['#8d6bb0', '#654488', '#42285e'], '#fff1ea'], pablo: [['#5c86c4', '#3b609a', '#233f6d'], '#f0b23a'] };
const MAC = { diego: ['#ffd25e', '#f0ab2a', '#b97712'], lucia: ['#ff8f86', '#df5058', '#a02f42'] };
Object.assign(OUTFIT, {
  shop: { wear: 'shirt', top: ['#ff9b5c', '#ec6a2c', '#b14416'], badge: 1 }, doctor: { wear: 'coat', top: ['#ffffff', '#eef4f8', '#b7c6d4'], steth: 1 },
  waiter: { wear: 'waiter', top: ['#ffffff', '#eff2f7', '#b9c3d2'] }, desk: { wear: 'shirt', top: ['#6cc9d8', '#2f97ae', '#1b6478'], set: 1, badge: 1 }, suit: { wear: 'suit' }, mac: { wear: 'mac' }
});
dressed = (d => (who, o) => { const n = !PEOPLE[who + '/' + o], k = d(who, o); if (n && o === 'suit') { PEOPLE[k].top = SUIT[who][0]; PEOPLE[k].tie = SUIT[who][1]; } if (n && o === 'mac') PEOPLE[k].top = MAC[who]; return k; })(dressed);
Object.assign(HAND, {
  stop: { f: [-.12, -.02, .08, .2], c: [0, 0, 0, .02], t: [-1.0, .9] }, fist: { f: [.02, .05, .08, .1], c: [.97, .98, .98, .97], t: [-.1, .55] }, ear: { f: [-.12, .02, .13, .24], c: [.5, .52, .55, .6], t: [-.7, .8] }
});
// what a suit, a waiter's waistcoat and a raincoat look like over the body (drawPerson calls it for these)
function wearMore(c, p, sh, girl) {
  if (p.wear === 'suit') {
    c.fillStyle = girl ? p.tie : '#fbfcff'; c.beginPath(); c.moveTo(-44, 146); c.quadraticCurveTo(0, girl ? 214 : 190, 44, 146); c.lineTo(34, 250); c.lineTo(0, 356); c.lineTo(-34, 250); c.closePath(); c.fill();
    if (girl) { c.strokeStyle = 'rgba(160,120,110,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-30, 160); c.quadraticCurveTo(0, 236, 30, 160); c.stroke(); c.strokeStyle = '#f2cf7c'; c.beginPath(); c.moveTo(-25, 158); c.quadraticCurveTo(0, 204, 25, 158); c.stroke(); c.fillStyle = '#ffdf8a'; c.beginPath(); c.arc(0, 185, 5, 0, TAU); c.fill(); }
    else { c.fillStyle = grad(c, -12, 180, 14, 330, [mixHex(p.tie, '#ffffff', .15), p.tie]); c.beginPath(); c.moveTo(-13, 180); c.lineTo(13, 180); c.lineTo(7, 202); c.lineTo(17, 300); c.lineTo(0, 334); c.lineTo(-17, 300); c.lineTo(-7, 202); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 4; for (let y = 222; y < 310; y += 24) { c.beginPath(); c.moveTo(-12, y + 9); c.lineTo(12, y - 7); c.stroke(); }
      c.fillStyle = '#ffffff'; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * 50, 143); c.lineTo(k * 58, 174); c.lineTo(k * 26, 206); c.lineTo(k * 2, 182); c.closePath(); c.fill(); c.strokeStyle = '#c3cddb'; c.lineWidth = 2.5; c.stroke(); }); }
    [-1, 1].forEach(k => { c.fillStyle = grad(c, k * 80, 150, k * 6, 360, [mixHex(p.top[0], '#ffffff', .12), p.top[1]]); c.beginPath(); c.moveTo(k * 50, 143 + sh * .3); c.lineTo(k * 92, 206); c.lineTo(k * 64, 224); c.lineTo(k * 80, 242); c.quadraticCurveTo(k * 40, 320, k * 1, 372); c.quadraticCurveTo(k * 34, 262, k * 36, 160); c.closePath(); c.fill(); c.strokeStyle = p.top[2]; c.globalAlpha = .6; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; });
    c.strokeStyle = p.top[2]; c.globalAlpha = .55; c.lineWidth = 3.5; c.beginPath(); c.moveTo(1, 372); c.lineTo(3, 900); c.stroke(); c.globalAlpha = 1; [396, 452].forEach(y => { c.fillStyle = p.top[2]; c.beginPath(); c.arc(15, y, 7, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(13, y - 2, 2.4, 0, TAU); c.fill(); });
    if (!girl) { c.fillStyle = '#fbfcff'; c.beginPath(); c.moveTo(62, 286); c.lineTo(70, 268); c.lineTo(80, 280); c.lineTo(90, 264); c.lineTo(98, 286); c.closePath(); c.fill(); }
  }
  if (p.wear === 'waiter') {
    c.fillStyle = grad(c, -110, 180, 110, 520, ['#4a4356', '#2f2a3a', '#1c1825']); c.beginPath(); c.moveTo(-86, 172 + sh); c.quadraticCurveTo(-48, 238, 0, 330); c.quadraticCurveTo(48, 238, 86, 172 + sh); c.bezierCurveTo(120, 260, 122, 360, 126, 1000); c.lineTo(-126, 1000); c.bezierCurveTo(-122, 360, -120, 260, -86, 172 + sh); c.fill(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-80, 180 + sh); c.quadraticCurveTo(-44, 244, 0, 336); c.quadraticCurveTo(44, 244, 80, 180 + sh); c.stroke();
    c.fillStyle = '#e8c56d'; [368, 424, 480].forEach(y => { c.beginPath(); c.arc(0, y, 6.5, 0, TAU); c.fill(); }); c.fillStyle = grad(c, 0, 164, 0, 206, ['#d8485a', '#98253c']); [-1, 1].forEach(k => { c.beginPath(); c.moveTo(0, 184); c.quadraticCurveTo(k * 22, 160, k * 40, 163); c.quadraticCurveTo(k * 46, 184, k * 40, 207); c.quadraticCurveTo(k * 22, 208, 0, 184); c.fill(); }); c.fillStyle = '#7d1b31'; c.beginPath(); c.roundRect(-8, 174, 16, 20, 5); c.fill();
  }
  if (p.wear === 'mac') {
    c.fillStyle = grad(c, 0, 110, 0, 220, [p.top[1], p.top[2]]); c.beginPath(); c.moveTo(-92, 178); c.bezierCurveTo(-108, 128, -64, 112, -46, 132); c.quadraticCurveTo(0, 214, 46, 132); c.bezierCurveTo(64, 112, 108, 128, 92, 178); c.quadraticCurveTo(0, 262, -92, 178); c.fill(); c.fillStyle = grad(c, 0, 120, 0, 226, [mixHex(p.top[0], '#ffffff', .2), p.top[1]]); [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * 46, 128); c.bezierCurveTo(k * 88, 122, k * 98, 164, k * 78, 192); c.quadraticCurveTo(k * 40, 226, k * 3, 236); c.quadraticCurveTo(k * 40, 190, k * 46, 128); c.fill(); });
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 236); c.lineTo(0, 900); c.stroke(); c.strokeStyle = p.top[2]; c.globalAlpha = .5; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 240); c.lineTo(12, 900); c.stroke(); c.globalAlpha = 1; c.strokeStyle = '#fff6e4'; c.lineWidth = 5; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * 24, 214); c.quadraticCurveTo(k * 30, 250, k * 24, 284); c.stroke(); c.fillStyle = '#fff6e4'; c.beginPath(); c.arc(k * 24, 288, 6, 0, TAU); c.fill(); });
    c.fillStyle = 'rgba(255,255,255,.55)'; [[-96, 250], [-70, 300], [88, 236], [70, 330], [-110, 340], [104, 290], [44, 270]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, y, 3, 4.6, .2, 0, TAU); c.fill(); });
  }
  if (p.steth) { c.strokeStyle = '#3f5a78'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-54, 150); c.bezierCurveTo(-74, 250, -40, 300, -10, 318); c.moveTo(54, 150); c.bezierCurveTo(74, 250, 34, 300, -10, 318); c.lineTo(-10, 350); c.stroke(); c.fillStyle = grad(c, -26, 350, 6, 386, ['#f2f6fa', '#9fb0c2']); c.beginPath(); c.arc(-10, 366, 17, 0, TAU); c.fill(); c.fillStyle = '#5b7690'; c.beginPath(); c.arc(-10, 366, 9, 0, TAU); c.fill(); }
  if (p.badge) { c.fillStyle = 'rgba(60,20,20,.18)'; c.beginPath(); c.roundRect(44, 268, 62, 30, 6); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(42, 264, 62, 30, 6); c.fill(); c.fillStyle = p.top[1]; c.fillRect(42, 264, 62, 9); c.fillStyle = '#8d97a6'; c.fillRect(50, 280, 40, 5); }
}
// on the head: glasses, a headset; the lines of a face that has laughed a lot
function headMore(c, p, s, Y, at) {
  if (p.old) { c.strokeStyle = p.skin[2]; c.lineWidth = 3; c.lineCap = 'round'; c.globalAlpha = .5; [-1, 1].forEach(k => { const e = at(k * .86, .05); if (e[2] < .25) return; [-1, 0, 1].forEach(i => { c.beginPath(); c.moveTo(e[0] - k * 2, e[1] + i * 5); c.lineTo(e[0] + k * 8, e[1] + i * 9 - 1); c.stroke(); }); const m = at(k * .40, .44); if (!p.beard) { c.beginPath(); c.moveTo(m[0] - k * 4, m[1] - 10); c.quadraticCurveTo(m[0] + k * 9, m[1] + 3, m[0] + k * 7, m[1] + 16); c.stroke(); } }); [-.58, -.66].forEach((q, i) => { const a = at(-.2 + i * .06, q), b = at(.2 - i * .06, q), m = at(0, q - .03); if (p.cut === 'long') return; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1] - s.brow * 3, b[0], b[1]); c.stroke(); }); c.globalAlpha = 1; }
  if (p.glasses) { const L = [-1, 1].map(k => [at(k * .42, .04), Math.cos(k * .42 + Y) / Math.cos(.42)]); c.lineCap = 'round'; c.strokeStyle = p.glasses; c.lineWidth = 6.5; L.forEach(([e, f]) => { const w = 35 * clamp(f, .4, 1.1); c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.roundRect(e[0] - w, e[1] - 29, w * 2, 58, [20, 20, 27, 27]); c.fill(); c.stroke(); c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(e[0] - w * .62, e[1] - 6); c.lineTo(e[0] - w * .28, e[1] - 20); c.stroke(); c.restore(); }); const n = at(0, -.02, 1.08); c.beginPath(); c.moveTo(L[0][0][0] + 35 * clamp(L[0][1], .4, 1.1), L[0][0][1] - 6); c.quadraticCurveTo(n[0], n[1] - 10, L[1][0][0] - 35 * clamp(L[1][1], .4, 1.1), L[1][0][1] - 6); c.stroke();
    [-1, 1].forEach((k, i) => { const e = L[i][0], w = 35 * clamp(L[i][1], .4, 1.1), q = at(k * 1.25, -.02); if (q[2] < .05) return; c.beginPath(); c.moveTo(e[0] + k * w, e[1] - 10); c.lineTo(q[0], q[1] - 6); c.stroke(); }); }
  if (p.set) { const x = Y * 24; c.lineCap = 'round'; c.strokeStyle = '#23303f'; c.lineWidth = 12; c.beginPath(); c.moveTo(-112 + x * .2, -6); c.bezierCurveTo(-116, -120, -64 + x, -156, x, -157); c.bezierCurveTo(64 + x, -156, 116, -120, 112 + x * .2, -6); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-98, -76); c.bezierCurveTo(-84, -128, -40 + x, -150, x, -151); c.stroke();
    const k = Y >= 0 ? -1 : 1; c.fillStyle = grad(c, k * 128, -30, k * 96, 34, ['#3c4f66', '#1a2431']); c.beginPath(); c.roundRect(k * 112 - 17, -28, 34, 62, 15); c.fill(); const m = at(0, .74, 1.08); c.strokeStyle = '#23303f'; c.lineWidth = 6; c.beginPath(); c.moveTo(k * 112, 28); c.bezierCurveTo(k * 112, 78, k * 78 + x, 92, k * 40 + m[0], m[1] + 8); c.stroke(); c.fillStyle = '#1a2431'; c.beginPath(); c.ellipse(k * 36 + m[0], m[1] + 7, 12, 8, 0, 0, TAU); c.fill(); }
}
Object.assign(PROP2, {
  phone(c) { c.rotate(.0); c.fillStyle = 'rgba(30,15,30,.28)'; c.beginPath(); c.roundRect(-19, -58, 42, 116, 12); c.fill(); c.fillStyle = grad(c, -20, -60, 20, 60, ['#3d4658', '#1c2230', '#10141d']); c.beginPath(); c.roundRect(-21, -61, 40, 116, 11); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(-17, -52, 5, 92, 3); c.fill(); c.fillStyle = '#5c6a80'; c.beginPath(); c.roundRect(-3, -54, 17, 25, 7); c.fill(); c.fillStyle = '#0b0e14'; [-47, -36].forEach(y => { c.beginPath(); c.arc(5.5, y, 4, 0, TAU); c.fill(); }); },
  paper(c) { c.rotate(-.1); c.fillStyle = 'rgba(40,20,30,.22)'; c.beginPath(); c.roundRect(-38, -106, 88, 118, 5); c.fill(); c.fillStyle = grad(c, 0, -112, 0, 8, ['#ffffff', '#f3efe8']); c.beginPath(); c.roundRect(-44, -112, 88, 118, 5); c.fill(); c.fillStyle = '#e2705a'; c.fillRect(-34, -101, 34, 9); c.fillStyle = '#a7b1bf'; for (let i = 0; i < 6; i++) c.fillRect(-34, -82 + i * 12, [66, 58, 64, 42, 62, 36][i], 4.5); },
  keys(c) { const a = Math.sin(performance.now() / 210) * .16; c.translate(4, -2); c.strokeStyle = '#d9a33c'; c.lineWidth = 6; c.beginPath(); c.arc(0, 10, 15, 0, TAU); c.stroke(); [[-.34, '#f4c95d', '#c98f2a'], [.3, '#e3e8ee', '#9aa7b6']].forEach(([r, x, y], i) => { c.save(); c.translate(0, 23); c.rotate(r + a * (i ? 1.3 : .8)); c.fillStyle = grad(c, -12, 0, 12, 60, [x, y]); c.beginPath(); c.arc(0, 13, 14, 0, TAU); c.roundRect(-4.5, 22, 9, 46, 3); c.rect(3, 48, 11, 6); c.rect(3, 59, 9, 6); c.fill(); c.fillStyle = 'rgba(60,30,20,.55)'; c.beginPath(); c.arc(0, 10, 4.6, 0, TAU); c.fill(); c.restore(); }); }
});
// The places of the talks, each painted once (paint) and moved in layers. A name with a country: street-he
// The two places, each in layers: what is far is painted once (soft, like through a lens), what moves is drawn every frame.
// Units: the stage is 780 wide, H high (H depends on the phone).
function paint(w, h, k, soft, f) {   // paints once onto a canvas of its own, k: sharpness, soft: blur in units
  const a = document.createElement('canvas'); a.width = Math.ceil(w * k); a.height = Math.ceil(h * k); const c = a.getContext('2d'); c.scale(k, k); f(c);
  if (!soft) return a;
  let src = a; for (let pass = 0; pass < 2; pass++) { const b = document.createElement('canvas'); b.width = a.width; b.height = a.height; const d = b.getContext('2d'); let n = 0; const N = 14; for (let i = 0; i < N; i++) { const r = soft * k * Math.sqrt((i + .5) / N) * (pass ? .6 : 1), q = i * 2.39996; d.globalAlpha = 1 / ++n; d.drawImage(src, Math.cos(q) * r, Math.sin(q) * r); } d.globalAlpha = 1; d.globalCompositeOperation = 'destination-over'; d.drawImage(src, 0, 0); src = b; }
  return src;
}
const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const glow = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.4, `rgba(${rgb},${a * .42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
function plant(c, x, y, k, col) { c.save(); c.translate(x, y); c.scale(k, k); const L = [[-1.25, 70], [-.8, 92], [-.35, 108], [.05, 116], [.45, 104], [.9, 88], [1.3, 66]]; L.forEach(([a, l], i) => { c.save(); c.rotate(a * .8); c.fillStyle = grad(c, 0, 0, 0, -l, [col[2], col[i % 2]]); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-24, -l * .4, -16, -l * .8, 0, -l); c.bezierCurveTo(16, -l * .8, 24, -l * .4, 0, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -6); c.lineTo(0, -l * .86); c.stroke(); c.restore(); }); c.fillStyle = grad(c, -26, 0, 26, 0, ['#f0936b', '#b9502f']); c.beginPath(); c.moveTo(-30, -8); c.lineTo(30, -8); c.lineTo(22, 44); c.quadraticCurveTo(0, 50, -22, 44); c.closePath(); c.fill(); box(c, -33, -14, 66, 13, 5, '#f3a07a'); c.restore(); }

const PLACES = {
  cafe(H, k) {
    const W = 780, M = 70, top = H - Math.min(158, H * .18);
    const far = paint(W + M * 2, H + M * 2, k, 2.6, c => {
      c.translate(M, M);
      c.fillStyle = grad(c, 0, -M, 0, H, ['#7d4a3c', '#c98258', '#e8b07a', '#b8734b']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      // tiles low on the wall
      for (let r = 0; r < 14; r++) for (let q = -2; q < 14; q++) { const x = q * 68 + (r % 2 ? 34 : 0), y = H * .47 + r * 32; box(c, x, y, 64, 28, 5, ['#f1d6ad', '#ecca9b', '#f5dfba', '#e7c08e'][(q * 7 + r * 5 + 40) % 4]); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 6, y + 4, 44, 3); }
      c.fillStyle = grad(c, 0, H * .47, 0, H, ['rgba(110,46,30,0)', 'rgba(110,46,30,.55)']); c.fillRect(-M, H * .47, W + 2 * M, H);
      // the window, a golden morning outside
      box(c, 498, 26, 300, 300, 20, '#5e3226'); c.save(); c.beginPath(); c.roundRect(512, 40, 272, 272, 12); c.clip(); c.fillStyle = grad(c, 0, 40, 0, 312, ['#7ec3e8', '#c7e3e2', '#ffe2ae', '#ffc27e']); c.fillRect(512, 40, 272, 272); glow(c, 690, 206, 210, '255,240,190', 1);
      [[512, 206, 60, '#d98d6d'], [566, 172, 58, '#c77a62'], [620, 214, 54, '#e3a47c'], [700, 184, 62, '#cf8568'], [756, 220, 40, '#e0a07a']].forEach(([x, y, w, col]) => { c.fillStyle = col; c.fillRect(x, y, w, 160); c.fillStyle = '#9c4b3d'; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + w / 2, y - 30); c.lineTo(x + w + 4, y); c.fill(); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) box(c, x + 10 + i * 24, y + 14 + j * 32, 14, 20, 3, '#fff0c4'); }); c.restore();
      c.fillStyle = '#5e3226'; c.fillRect(642, 40, 12, 272); c.fillRect(512, 160, 272, 11); box(c, 484, 316, 330, 20, 6, '#80482f');
      // shelves
      [[-40, 130, 330], [-40, 268, 330]].forEach(([x, y, w], r) => { c.fillStyle = 'rgba(60,20,12,.28)'; c.fillRect(x, y + 14, w, 16); box(c, x, y, w, 16, 5, grad(c, 0, y, 0, y + 16, ['#b9764a', '#7d432a']));
        if (!r) [['#e25d52', 20], ['#3fae9c', 72], ['#f3b843', 124], ['#4f8fe0', 176], ['#9470dc', 228]].forEach(([col, dx]) => { box(c, x + 16 + dx, y - 62, 42, 62, 9, col); box(c, x + 13 + dx, y - 74, 48, 16, 6, '#fff4e0'); box(c, x + 22 + dx, y - 44, 30, 24, 4, 'rgba(255,250,235,.85)'); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(x + 21 + dx, y - 56, 5, 46); });
        else [10, 70, 130, 190, 250].forEach((dx, i) => { const u = x + 34 + dx, col = ['#fff7ec', '#f6c9b4', '#fff7ec', '#a9d6cf', '#fff7ec'][i]; c.strokeStyle = col; c.lineWidth = 7; c.beginPath(); c.arc(u + 24, y - 22, 10, -1.4, 1.4); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(u - 24, y - 42); c.lineTo(u + 24, y - 42); c.quadraticCurveTo(u + 22, y, u, y); c.quadraticCurveTo(u - 22, y, u - 24, y - 42); c.fill(); c.fillStyle = 'rgba(120,60,40,.16)'; c.fillRect(u + 6, y - 40, 12, 36); }); });
      plant(c, 762, 318, .92, ['#7cbf5c', '#549c48', '#2f6d3a']);
      // the coffee machine
      box(c, -34, H * .44, 230, 200, 22, grad(c, 0, H * .44, 0, H * .44 + 200, ['#f06a58', '#c23b36', '#8d2529'])); box(c, -20, H * .44 + 74, 202, 90, 12, '#4a1b20'); box(c, -34, H * .44 - 12, 230, 22, 10, '#f4ede2'); [30, 118].forEach(x => { box(c, x, H * .44 + 74, 34, 26, 6, '#e8e2da'); box(c, x + 13, H * .44 + 98, 8, 16, 3, '#cfc7bf'); }); [40, 74, 108].forEach((x, i) => { c.fillStyle = ['#ffe3a0', '#fff', '#a7e9c8'][i]; c.beginPath(); c.arc(x + 6, H * .44 + 40, 9, 0, TAU); c.fill(); }); c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(-20, H * .44 + 18, 190, 6);
    });
    const lamps = [[150, 62, 1.1, 0], [404, 24, .9, 1.7], [660, -8, 1, 3.1]];
    return {
      far, M, top,
      back(c, t, cam) {
        c.drawImage(far, -M + cam.px * .55, -M + cam.py * .5, W + 2 * M, H + 2 * M);
        for (let i = 0; i < 2; i++) steam(c, 47 + i * 88 + cam.px * .55, H * .44 + 134, .55, t + i * 3);
        lamps.forEach(([x, y, k, f], i) => { const a = Math.sin(t * .7 + f) * .018; c.save(); c.translate(x + cam.px * (.7 + i * .06), -60); c.rotate(a); c.strokeStyle = '#4a261d'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y + 40); c.stroke(); c.translate(0, y + 40); c.scale(k, k); glow(c, 0, 58, 190, '255,214,140', .55 + Math.sin(t * 1.3 + f) * .02); c.fillStyle = '#fff2c9'; c.beginPath(); c.ellipse(0, 50, 36, 12, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, -54, 0, 54, 40, ['#58b08e', '#2f8068', '#1d5648']); c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-20, 22, -56, 48); c.quadraticCurveTo(0, 62, 56, 48); c.quadraticCurveTo(20, 22, 14, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, 12); c.quadraticCurveTo(-20, 28, -38, 40); c.stroke(); c.restore(); });
        // the sun falls in from the window
        c.save(); c.globalCompositeOperation = 'screen'; const g = c.createLinearGradient(700, 100, 160, H); g.addColorStop(0, 'rgba(255,214,140,.30)'); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; [[0, 130], [170, 90]].forEach(([o, w]) => { c.beginPath(); c.moveTo(820 - o, -40); c.lineTo(820 - o + w, -40); c.lineTo(330 - o + w, H); c.lineTo(180 - o, H); c.fill(); }); c.restore();
      },
      front(c, t, cam, st) {
        c.save(); c.translate(cam.px * 1.25, cam.py * 1.2);
        c.fillStyle = 'rgba(50,16,8,.34)'; c.fillRect(-120, top - 14, W + 240, 18);
        c.fillStyle = grad(c, 0, top, 0, top + 74, ['#eab077', '#d3905a', '#b8703f']); c.fillRect(-120, top, W + 240, 74); c.fillStyle = 'rgba(255,240,205,.7)'; c.fillRect(-120, top, W + 240, 4);
        c.strokeStyle = 'rgba(130,66,32,.22)'; c.lineWidth = 3; [[20, .3], [40, 1.4], [58, 2.2]].forEach(([y, f]) => { c.beginPath(); for (let x = -120; x <= W + 120; x += 30) c.lineTo(x, top + y + Math.sin(x * .011 + f) * 3.4); c.stroke(); });
        c.fillStyle = grad(c, 0, top + 74, 0, H + 60, ['#8d4a2c', '#5b2a1d']); c.fillRect(-120, top + 74, W + 240, 260); c.fillStyle = 'rgba(255,200,150,.35)'; c.fillRect(-120, top + 74, W + 240, 5);
        c.strokeStyle = 'rgba(40,12,8,.35)'; c.lineWidth = 5; for (let x = -60; x < W + 100; x += 96) { c.beginPath(); c.moveTo(x, top + 82); c.lineTo(x, H + 100); c.stroke(); }
        // the light of the lamps on the wood
        c.save(); c.globalCompositeOperation = 'screen'; c.translate(404, top + 34); c.scale(1, .16); glow(c, 0, 0, 330, '255,206,140', .5); c.restore();
        // what is on the counter: her coffee and the cake, sliding over
        if (st.cup > .01) { const q = st.cup; drawCup(c, lerp(-190, 262, q), top + 22, 1.12, t, 1); }
        if (st.cake > .01) { const q = st.cake; drawCake(c, lerp(W + 190, 524, q), top + 24, 1.1, t); }
        c.restore();
      },
      dust: '255,226,170', light: ['rgba(255,190,110,.10)', 'rgba(70,20,40,.30)']
    };
  },
  street(H, k) {
    const W = 780, M = 90, ground = H * .70;
    const sky = paint(W + M * 2, H + M * 2, k * .6, 0, c => { c.translate(M, M); c.fillStyle = grad(c, 0, -M, 0, H * .74, ['#4d9fe0', '#8fcaf0', '#cfeaf2', '#ffeccb']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); glow(c, 610, 120, 330, '255,246,205', .95); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(610, 120, 44, 0, TAU); c.fill(); });
    const cloud = paint(300, 130, k, 2, c => { [[70, 84, 38], [116, 60, 48], [170, 54, 44], [218, 82, 38], [150, 88, 42]].forEach(([x, y, r]) => { c.fillStyle = grad(c, 0, y - r, 0, y + r, ['#ffffff', '#ffffff', '#dcebf7']); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }); });
    const house = (c, x, w, y, col, roof, kind) => {
      c.fillStyle = grad(c, x, 0, x + w, 0, [col[0], col[0], col[1]]); c.fillRect(x, y, w, ground - y + 6);
      c.fillStyle = roof[0]; if (kind === 0) { c.beginPath(); c.moveTo(x - 9, y + 2); c.lineTo(x + w / 2, y - 74); c.lineTo(x + w + 9, y + 2); c.closePath(); c.fill(); c.fillStyle = roof[1]; c.beginPath(); c.moveTo(x + w / 2, y - 74); c.lineTo(x + w + 9, y + 2); c.lineTo(x + w * .66, y + 2); c.closePath(); c.fill(); box(c, x + w * .5 - 11, y - 42, 22, 24, 11, '#fff3cf'); }
      else { c.beginPath(); c.moveTo(x - 7, y + 2); c.lineTo(x - 7, y - 16); c.lineTo(x + w * .2, y - 16); c.lineTo(x + w * .2, y - 38); c.lineTo(x + w * .36, y - 38); c.quadraticCurveTo(x + w * .5, y - 74, x + w * .64, y - 38); c.lineTo(x + w * .8, y - 38); c.lineTo(x + w * .8, y - 16); c.lineTo(x + w + 7, y - 16); c.lineTo(x + w + 7, y + 2); c.closePath(); c.fillStyle = col[0]; c.fill(); c.strokeStyle = '#fff6e6'; c.lineWidth = 5; c.stroke(); }
      const n = w > 130 ? 3 : 2, gap = w / n; for (let r = 0; y + 26 + r * 84 < ground - 110; r++) for (let i = 0; i < n; i++) { const wx = x + gap * (i + .5) - 17, wy = y + 24 + r * 84; box(c, wx - 5, wy - 5, 44, 60, 5, '#fff8ea'); c.fillStyle = grad(c, wx, wy, wx + 34, wy + 50, ['#a9d6ea', '#6faecb', '#f8dfa6']); c.fillRect(wx, wy, 34, 50); c.fillStyle = '#fff8ea'; c.fillRect(wx + 15, wy, 4, 50); c.fillRect(wx, wy + 20, 34, 4); if ((r + i) % 2 === 0) { box(c, wx - 7, wy + 52, 48, 10, 3, '#a4553a'); for (let q = 0; q < 6; q++) { c.fillStyle = ['#f2566b', '#ffd05a', '#fff'][q % 3]; c.beginPath(); c.arc(wx + q * 7, wy + 50 - (q % 2) * 4, 5, 0, TAU); c.fill(); } } }
    };
    const row = paint(W + M * 2, H + M * 2, k, 2.2, c => {
      c.translate(M, M);
      house(c, -84, 132, H * .22, [['#f3a58c', '#d9806b'], 0][0], ['#c5523e', '#9c3b30'], 0); house(c, 48, 118, H * .15, ['#f8dc94', '#e2b868'], ['#b7694a', '#8f4c38'], 1); house(c, 166, 150, H * .25, ['#96cfc0', '#69a99b'], ['#c25a42', '#96402f'], 0); house(c, 316, 122, H * .18, ['#f6b7a4', '#dd8f7c'], ['#b7694a', '#8f4c38'], 1); house(c, 438, 142, H * .27, ['#c9b2e4', '#a288c6'], ['#8e4a3e', '#6c352e'], 0); house(c, 580, 116, H * .19, ['#fbd08a', '#e4a75a'], ['#b7694a', '#8f4c38'], 1); house(c, 696, 180, H * .24, ['#9cc9e8', '#6fa2cb'], ['#c5523e', '#9c3b30'], 0);
      // shops along the street
      [[-60, '#d8504c'], [178, '#3b8f7c'], [452, '#e39a34'], [706, '#4d7fd0']].forEach(([x, col]) => { box(c, x, ground - 92, 122, 96, 6, '#6b3a2c'); box(c, x + 10, ground - 68, 66, 72, 4, '#ffe6ad'); box(c, x + 84, ground - 68, 28, 72, 4, '#f7f0df'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff7ea' : col; c.beginPath(); c.moveTo(x - 5 + i * 22, ground - 98); c.lineTo(x + 17 + i * 22, ground - 98); c.lineTo(x + 17 + i * 22, ground - 74); c.arc(x + 6 + i * 22, ground - 74, 11, 0, Math.PI); c.closePath(); c.fill(); } });
      c.fillStyle = grad(c, 0, ground, 0, H + M, ['#e6d3b7', '#cdb193', '#a88a72']); c.fillRect(-M, ground, W + 2 * M, H); c.fillStyle = '#f4e6cf'; c.fillRect(-M, ground, W + 2 * M, 7);
      for (let r = 0; r < 11; r++) { const y = ground + 14 + r * r * 2.1 + r * 9, s = 26 + r * 5; for (let x = -M - (r % 2) * s / 2; x < W + M; x += s) box(c, x + 2, y, s - 4, 8 + r * 2.2, 4, (Math.floor(x * 3 + r * 7) % 3) ? 'rgba(255,255,255,.16)' : 'rgba(110,70,50,.13)'); }
    });
    const tree = (c, x, y, k, t, f) => { c.save(); c.translate(x, y); c.scale(k, k); const w = Math.sin(t * .9 + f) * .014; c.rotate(w); c.strokeStyle = '#7a4a34'; c.lineCap = 'round'; c.lineWidth = 20; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -90, 0, -170); c.stroke(); [[-52, -186, 54], [48, -192, 56], [0, -246, 66], [-34, -232, 48], [36, -238, 46], [0, -176, 52]].forEach(([a, b, r], i) => { const q = Math.sin(t * 1.2 + f + i) * 3; c.fillStyle = grad(c, a + r * .5, b - r, a - r * .5, b + r, ['#ffcf6b', '#f2a23e', '#d9702f']); c.beginPath(); c.arc(a + q, b, r, 0, TAU); c.fill(); }); c.restore(); };
    return {
      M, top: H,
      back(c, t, cam) {
        c.drawImage(sky, -M + cam.px * .12, -M + cam.py * .1, W + 2 * M, H + 2 * M);
        [[0, 34, 1, 9], [340, 96, .7, 6], [640, 10, .85, 7.5]].forEach(([x, y, k, v]) => { const q = ((x + t * v) % 1130) - 240; c.drawImage(cloud, q + cam.px * .2, y, 300 * k, 130 * k); });
        const b = (t * .055) % 1; if (b < .55) { c.strokeStyle = '#46566e'; c.lineWidth = 3.4; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const x = -60 + b * 1700 - i * 44, y = 120 - b * 90 + (i % 2) * 24, f = Math.sin(t * 9 + i) * 7; c.beginPath(); c.moveTo(x - 13, y - f); c.quadraticCurveTo(x - 5, y - 5, x, y); c.quadraticCurveTo(x + 5, y - 5, x + 13, y - f); c.stroke(); } }
        c.drawImage(row, -M + cam.px * .42, -M + cam.py * .4, W + 2 * M, H + 2 * M);
        tree(c, 392 + cam.px * .62, ground + 34, 1.02, t, 0);
      },
      front(c, t, cam) {
        c.save(); c.globalCompositeOperation = 'screen'; glow(c, 640 + cam.px * .2, 80, 520, '255,222,150', .34); c.restore();
        c.fillStyle = grad(c, 0, H - 170, 0, H, ['rgba(90,40,60,0)', 'rgba(90,40,60,.30)']); c.fillRect(-120, H - 170, W + 240, 200);
      },
      leaves: 1, dust: '255,238,190', light: ['rgba(255,214,140,.08)', 'rgba(60,30,80,.16)']
    };
  }
};
function skyline(c, city, B) {   // B: where the ground is
  const W = 960, x0 = -90;
  if (city === 'de') {
    [[-90, 120, 90], [30, 90, 120], [130, 70, 84], [410, 90, 130], [650, 110, 150], [770, 120, 110]].forEach(([x, w, h], i) => { c.fillStyle = ['#c3cfe0', '#cdd6e4', '#bccadd'][i % 3]; c.fillRect(x, B - h, w, h); c.fillStyle = 'rgba(255,255,255,.45)'; for (let a = 10; a < w - 10; a += 20) for (let b = 14; b < h - 10; b += 24) c.fillRect(x + a, B - h + b, 9, 12); });
    // the television tower
    const tx = 566; c.fillStyle = grad(c, tx - 16, 0, tx + 16, 0, ['#f3f5f8', '#dfe5ec', '#aab6c4']); c.beginPath(); c.moveTo(tx - 19, B); c.quadraticCurveTo(tx - 8, B - 130, tx - 7, B - 360); c.lineTo(tx + 7, B - 360); c.quadraticCurveTo(tx + 8, B - 130, tx + 19, B); c.fill();
    c.fillStyle = grad(c, tx - 36, B - 400, tx + 36, B - 340, ['#ffffff', '#cfd9e4', '#8898ab']); c.beginPath(); c.arc(tx, B - 366, 37, 0, TAU); c.fill(); c.fillStyle = '#6d7e93'; c.fillRect(tx - 36, B - 370, 72, 10); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = -3; i <= 3; i++) c.fillRect(tx + i * 10 - 3, B - 368, 6, 6);
    c.fillStyle = '#e9edf2'; c.fillRect(tx - 7, B - 440, 14, 42); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#e0463f'; c.fillRect(tx - 3.4 + i * .2, B - 440 - (i + 1) * 20, 6.8 - i * .4, 20); }
    // the cathedral
    const d = 352; c.fillStyle = '#d9cbb4'; c.fillRect(d - 74, B - 96, 148, 96); c.fillStyle = '#c4b499'; for (let i = -2; i <= 2; i++) c.fillRect(d + i * 28 - 5, B - 84, 10, 84);
    const dome = (x, y, r) => { c.fillStyle = grad(c, x - r, y, x + r, y, ['#8fd1bd', '#63ae9b', '#3f8375']); c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r, y - r * 1.25, x + r, y - r * 1.25, x + r, y); c.fill(); c.fillStyle = '#e3d6bf'; c.fillRect(x - r * .92, y, r * 1.84, r * .42); c.fillStyle = '#e9c35f'; c.fillRect(x - r * .09, y - r * 1.5, r * .18, r * .56); c.fillRect(x - r * .22, y - r * 1.34, r * .44, r * .13); };
    dome(d, B - 118, 50); dome(d - 62, B - 92, 18); dome(d + 62, B - 92, 18);
    // the gate
    const g = 118; c.fillStyle = grad(c, 0, B - 150, 0, B, ['#f5e3bf', '#e6c993']); c.fillRect(g - 112, B - 122, 224, 26); c.fillRect(g - 82, B - 148, 164, 28); c.fillRect(g - 112, B - 8, 224, 8); for (let i = 0; i < 6; i++) { const x = g - 104 + i * 38.6; c.fillStyle = grad(c, x, 0, x + 18, 0, ['#fff0d0', '#e7cb98', '#c9a56c']); c.fillRect(x, B - 97, 18, 92); }
    c.fillStyle = '#5fae95'; c.beginPath(); c.moveTo(g - 34, B - 148); c.quadraticCurveTo(g - 30, B - 176, g - 12, B - 170); c.lineTo(g + 6, B - 178); c.quadraticCurveTo(g + 10, B - 200, g + 16, B - 178); c.quadraticCurveTo(g + 38, B - 172, g + 34, B - 148); c.fill(); c.strokeStyle = '#5fae95'; c.lineWidth = 4; c.beginPath(); c.moveTo(g + 14, B - 170); c.lineTo(g + 14, B - 214); c.stroke();
    for (let x = x0; x < W; x += 34) { c.fillStyle = ['#7fb878', '#6aa86b', '#8cc484'][Math.abs(Math.floor(x / 34)) % 3]; c.beginPath(); c.arc(x, B + 6, 24 + (x * 7 % 9), 0, TAU); c.fill(); }
  } else {
    // the sea, the towers, white houses, palms
    c.fillStyle = grad(c, 0, B - 78, 0, B, ['#37a6cf', '#63c8dc', '#a9e6e2']); c.fillRect(x0, B - 78, W, 80); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = -60 + i * 47, y = B - 62 + (i * 19) % 46; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 15, y - 6, x + 32, y); c.stroke(); }
    [[470, 92, 330, 0], [584, 86, 292, 1], [690, 84, 306, 2]].forEach(([x, w, h, k]) => { c.fillStyle = grad(c, x, 0, x + w, 0, k === 0 ? ['#dff2fb', '#a7cfe4', '#7aa7c4'] : k === 1 ? ['#f3fbff', '#b8d9e9', '#8bb3cc'] : ['#e8f6fc', '#add3e6', '#80acc6']); if (k === 1) { c.beginPath(); c.moveTo(x, B - h + 30); c.lineTo(x + w * .62, B - h); c.lineTo(x + w, B - h + 26); c.lineTo(x + w, B); c.lineTo(x, B); c.fill(); } else { c.beginPath(); c.roundRect(x, B - h, w, h, k === 0 ? [44, 44, 0, 0] : 4); c.fill(); } c.fillStyle = 'rgba(70,120,155,.30)'; for (let y = B - h + 44; y < B; y += 17) c.fillRect(x, y, w, 5); c.fillStyle = 'rgba(255,255,255,.3)'; for (let q = 14; q < w; q += 18) c.fillRect(x + q, B - h + 36, 3, h); });
    [[-90, 110, 96], [30, 96, 130], [136, 104, 104], [250, 92, 140], [352, 104, 112], [780, 100, 150]].forEach(([x, w, h], i) => { c.fillStyle = grad(c, x, 0, x + w, 0, ['#ffffff', '#fbf4ea', '#dfd2c2']); c.beginPath(); c.roundRect(x, B - h, w, h, i % 2 ? [26, 4, 0, 0] : [4, 22, 0, 0]); c.fill(); for (let y = B - h + 18; y < B - 14; y += 32) { c.fillStyle = '#7fb4cd'; c.fillRect(x + 10, y, w - 34, 13); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x + 6, y + 12, w - 20, 9, 4); c.fill(); c.fillStyle = 'rgba(120,90,70,.18)'; c.fillRect(x + 6, y + 21, w - 20, 3); } });
    c.fillStyle = '#f7dfae'; c.fillRect(x0, B - 8, W, 26);
    [20, 214, 440, 642, 806].forEach((x, i) => palm(c, x, B + 14, .62 + (i % 2) * .16, 0));
  }
}
function palm(c, x, y, k, sw) { c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = '#9b6a42'; c.lineCap = 'round'; c.lineWidth = 15; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -90, 4 + sw * 40, -186); c.stroke(); c.translate(4 + sw * 40, -186); c.lineWidth = 3; [-2.9, -2.35, -1.8, -1.2, -.7, -.15, .3].forEach((a, i) => { c.save(); c.rotate(a + sw * .5); c.fillStyle = ['#5fae5a', '#3f8f4d', '#7cc26a'][i % 3]; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(46, -26, 104, 22); c.quadraticCurveTo(50, 4, 0, 9); c.fill(); c.restore(); }); c.restore(); }
function drawTrain(c, x, y, h, C, t, door) {   // x: its nose; y: the rails
  const T0 = C.train, top = y - h; c.save(); c.fillStyle = 'rgba(40,30,50,.25)'; c.fillRect(x + 40, y - 8, 1400, 22);
  const body = () => { c.beginPath(); c.moveTo(x + 1500, top); c.lineTo(x + 210, top); c.bezierCurveTo(x + 96, top + 4, x + 22, top + h * .52, x, y - h * .16); c.quadraticCurveTo(x, y - 10, x + 30, y - 10); c.lineTo(x + 1500, y - 10); c.closePath(); };
  body(); c.fillStyle = grad(c, 0, top, 0, y, [T0[0], T0[0], T0[1], T0[2]]); c.fill(); c.save(); body(); c.clip(); c.fillStyle = T0[3]; c.fillRect(x - 20, y - h * .33, 1600, h * .085); c.fillStyle = 'rgba(40,52,70,.16)'; c.fillRect(x - 20, y - h * .10, 1600, h); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(x, top + 9, 1500, 6);
  c.fillStyle = grad(c, 0, top, 0, y - h * .4, ['#33475f', '#1d2a3b']); c.beginPath(); c.moveTo(x + 206, top + h * .15); c.bezierCurveTo(x + 142, top + h * .17, x + 92, top + h * .40, x + 74, y - h * .42); c.lineTo(x + 206, y - h * .42); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.moveTo(x + 196, top + h * .18); c.lineTo(x + 158, top + h * .2); c.lineTo(x + 112, y - h * .44); c.lineTo(x + 140, y - h * .44); c.fill();
  for (let i = 0; i < 9; i++) { const wx = x + 250 + i * 136; if (i % 4 === 1) { c.fillStyle = '#d5dee7'; c.beginPath(); c.roundRect(wx - 6, top + h * .14, 112, h * .78, 10); c.fill(); c.fillStyle = grad(c, 0, top, 0, y, ['#ffe9b8', '#f2bd78']); c.fillRect(wx + 47 - 46 * door, top + h * .17, 92 * door, h * .74); c.fillStyle = grad(c, 0, top, 0, y - h * .3, ['#35506d', '#223347']); [[0, -1], [48, 1]].forEach(([o, s]) => { c.save(); c.beginPath(); c.rect(wx - 6, top, 112, h); c.clip(); c.fillStyle = T0[1]; c.beginPath(); c.roundRect(wx + o + s * door * 46, top + h * .17, 50, h * .74, 6); c.fill(); c.fillStyle = '#2b4058'; c.beginPath(); c.roundRect(wx + o + 9 + s * door * 46, top + h * .22, 32, h * .34, 7); c.fill(); c.restore(); }); }
    else { c.fillStyle = grad(c, 0, top + h * .2, 0, y - h * .42, ['#2c4159', '#5b7690']); c.beginPath(); c.roundRect(wx, top + h * .19, 112, h * .36, 13); c.fill(); c.fillStyle = 'rgba(255,240,200,.35)'; c.beginPath(); c.roundRect(wx + 6, top + h * .22, 100, h * .10, 6); c.fill(); } }
  c.restore(); c.fillStyle = '#fff7cf'; c.beginPath(); c.ellipse(x + 38, y - h * .25, 16, 9, -.5, 0, TAU); c.fill(); c.save(); c.globalCompositeOperation = 'screen'; glow(c, x + 34, y - h * .25, 90, '255,240,180', .6); c.restore(); c.restore();
}
// ---- Madrid's skyline, with the others
const SKY0 = skyline;
skyline = function (c, city, B) {
  if (city !== 'es') return SKY0(c, city, B); const W = 960, x0 = -90;
  [[-90, 130, 74], [44, 90, 96], [300, 80, 84], [640, 110, 110], [780, 120, 92]].forEach(([x, w, h], i) => { c.fillStyle = ['#ecd3b4', '#e3c4a2', '#f0dcc0'][i % 3]; c.fillRect(x, B - h, w, h); c.fillStyle = '#c4714e'; c.fillRect(x - 3, B - h - 8, w + 6, 10); c.fillStyle = 'rgba(120,70,50,.32)'; for (let a = 12; a < w - 10; a += 22) for (let b = 14; b < h - 12; b += 26) c.fillRect(x + a, B - h + b, 9, 14); });
  // the four towers
  [[520, 40, 330, ['#cfe3f0', '#8fb3cc']], [572, 36, 300, ['#dfeaf2', '#a2bccd']], [620, 40, 348, ['#c2dceb', '#7da6c2']], [672, 36, 312, ['#e6eef3', '#a9bfcd']]].forEach(([x, w, h, k], i) => { c.fillStyle = grad(c, x, 0, x + w, 0, [k[0], k[1]]); c.beginPath(); if (i === 2) { c.moveTo(x, B); c.lineTo(x, B - h + 40); c.quadraticCurveTo(x + w * .4, B - h - 6, x + w, B - h); c.lineTo(x + w, B); } else c.roundRect(x, B - h, w, h, i === 1 ? [18, 18, 0, 0] : 3); c.fill(); c.fillStyle = 'rgba(70,110,140,.28)'; for (let y = B - h + 46; y < B; y += 15) c.fillRect(x, y, w, 4); });
  // the royal palace with its dome
  const p = 330; c.fillStyle = grad(c, 0, B - 110, 0, B, ['#fbf1de', '#e4d1b2']); c.fillRect(p - 96, B - 96, 192, 96); c.fillRect(p - 106, B - 104, 212, 10); c.fillStyle = '#cbb592'; for (let i = 0; i < 9; i++) { c.fillRect(p - 86 + i * 20, B - 84, 5, 84); c.fillStyle = 'rgba(120,96,70,.45)'; c.fillRect(p - 79 + i * 20, B - 72, 8, 16); c.fillRect(p - 79 + i * 20, B - 40, 8, 18); c.fillStyle = '#cbb592'; } c.fillStyle = '#6f8596'; c.beginPath(); c.moveTo(p - 34, B - 104); c.bezierCurveTo(p - 34, B - 158, p + 34, B - 158, p + 34, B - 104); c.fill(); c.fillStyle = '#efe0c3'; c.fillRect(p - 7, B - 162, 14, 20); c.fillStyle = '#e0b64f'; c.fillRect(p - 1.6, B - 182, 3.2, 22);
  // the Alcala gate
  const g = 130; c.fillStyle = grad(c, 0, B - 130, 0, B, ['#fff2da', '#e2caa2']); c.fillRect(g - 100, B - 92, 200, 92); c.fillRect(g - 108, B - 98, 216, 10); c.fillRect(g - 36, B - 124, 72, 28); c.beginPath(); c.moveTo(g - 40, B - 124); c.lineTo(g, B - 146); c.lineTo(g + 40, B - 124); c.fill(); c.fillStyle = '#b8d3e2'; [-36, 0, 36].forEach(d => { c.beginPath(); c.moveTo(g + d - 12, B); c.lineTo(g + d - 12, B - 56); c.arc(g + d, B - 56, 12, Math.PI, 0); c.lineTo(g + d + 12, B); c.fill(); }); [-78, 78].forEach(d => c.fillRect(g + d - 9, B - 48, 18, 48)); c.fillStyle = '#cfb488'; [-94, -56, -20, 16, 52, 90].forEach(d => c.fillRect(g + d, B - 88, 5, 88));
  for (let x = x0; x < W; x += 38) { c.fillStyle = ['#6f9f5a', '#83b06a', '#5d8d50'][Math.abs(Math.floor(x / 38)) % 3]; c.beginPath(); c.arc(x, B + 6, 20 + (x * 7 % 9), 0, TAU); c.fill(); }
};
// ==== the places of the ten stations. A name with a country: 'street-he'
const COUNTRY = {
  de: { awn: ['#d8504c', '#fff7ea'], shop: 'Obst & Gemüse', ph: 'Apotheke', phk: '#d9373a', plat: 'Gleis 1', to: 'Hamburg', train: ['#ffffff', '#e6ebf0', '#b9c4ce', '#e02b34'] },
  he: { awn: ['#2f86c9', '#ffffff'], shop: 'פירות וירקות', ph: 'בית מרקחת', phk: '#1f9a63', plat: 'רציף 1', to: 'חיפה', train: ['#ffffff', '#e4edf5', '#b4c4d4', '#1f6fd0'] },
  es: { awn: ['#e09a24', '#fff6df'], shop: 'Frutas y verduras', ph: 'Farmacia', phk: '#1f9a63', plat: 'Vía 1', to: 'Sevilla', train: ['#ffffff', '#f1ecf2', '#c4bccb', '#7a3f8f'] }
};
const FONT = (z, w) => `${w || 800} ${z}px ui-rounded,"SF Pro Rounded",Nunito,Rubik,system-ui,sans-serif`;
function sign(c, s, x, y, z, col, max) { c.font = FONT(z); while (z > 12 && c.measureText(s).width > max) { z -= 2; c.font = FONT(z); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y); }
function floorTiles(c, W, H, M, y0, cols, line) { c.fillStyle = grad(c, 0, y0, 0, H + M, cols); c.fillRect(-M, y0, W + 2 * M, H); c.strokeStyle = line; c.lineWidth = 3; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(390 + i * 82, y0); c.lineTo(390 + i * 260, H + M); c.stroke(); } }
function counter(c, H, top, cam, col) { c.save(); c.translate(cam.px * 1.25, cam.py * 1.2); c.fillStyle = 'rgba(40,20,20,.26)'; c.fillRect(-120, top - 12, 1020, 16); c.fillStyle = grad(c, 0, top, 0, top + 74, col.slice(0, 3)); c.fillRect(-120, top, 1020, 74); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-120, top, 1020, 4); c.fillStyle = grad(c, 0, top + 74, 0, H + 60, col.slice(3)); c.fillRect(-120, top + 74, 1020, 260); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-120, top + 74, 1020, 5); }
const lightFall = (c, cam, rgb) => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 640 + cam.px * .2, 60, 520, rgb, .30); c.restore(); };
const clouds = (c, img, t, cam) => [[0, 34, 1, 9], [340, 96, .7, 6], [640, 10, .85, 7.5]].forEach(([x, y, k, v]) => { const q = ((x + t * v) % 1130) - 240; c.drawImage(img, q + cam.px * .2, y, 300 * k, 130 * k); });
const cloudImg = k => paint(300, 130, k, 2, c => { [[70, 84, 38], [116, 60, 48], [170, 54, 44], [218, 82, 38], [150, 88, 42]].forEach(([x, y, r]) => { c.fillStyle = grad(c, 0, y - r, 0, y + r, ['#ffffff', '#ffffff', '#dcebf7']); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }); });

// ---- the street of the country: Tel Aviv white with palms, Madrid warm with balconies
const STREET = {
  he(c, W, M, G, H) {
    const house = (x, w, y, round, tint) => { c.fillStyle = grad(c, x, 0, x + w, 0, [tint[0], tint[0], tint[1]]); c.beginPath(); c.roundRect(x, y, w, G - y + 6, round < 0 ? [46, 6, 0, 0] : round > 0 ? [6, 46, 0, 0] : 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x + 8, y + 7, w - 40, 4);
      for (let r = 0; y + 30 + r * 82 < G - 120; r++) { const Y = y + 30 + r * 82; box(c, x + 16, Y, w - 32, 34, 5, grad(c, x, Y, x + w, Y + 34, ['#8fc6dc', '#5d9dbd', '#a9d8e2'])); c.fillStyle = 'rgba(255,255,255,.8)'; for (let q = 1; q < 4; q++) c.fillRect(x + 16 + (w - 32) * q / 4 - 2, Y, 4, 34); box(c, x + 5, Y + 34, w - 10, 24, round ? 12 : 4, '#fffdf8'); c.fillStyle = 'rgba(120,96,80,.20)'; c.fillRect(x + 8, Y + 58, w - 16, 6); if (r % 2 === 0) for (let q = 0; q < 6; q++) { c.fillStyle = ['#5da35a', '#e4568c', '#77b865', '#f07fae'][q % 4]; c.beginPath(); c.arc(x + 20 + q * 9, Y + 35 + (q % 3) * 6, 8, 0, TAU); c.fill(); } } };
    house(-84, 146, H * .20, -1, ['#fffaf0', '#e3d8c8']); house(64, 118, H * .13, 0, ['#f6efe2', '#d8cbb8']); house(184, 150, H * .25, 1, ['#ffffff', '#e2dccf']); house(336, 116, H * .16, 0, ['#fdf1dc', '#e2cfae']); house(454, 142, H * .22, -1, ['#ffffff', '#dfd9cd']); house(598, 112, H * .12, 0, ['#f3ece0', '#d5c8b5']); house(712, 170, H * .23, 1, ['#fffaf0', '#e3d8c8']);
    shops(c, G, ['#2f86c9', '#f2705f', '#25a08e', '#efae35'], ['#e8f3f6', '#9ed0de']);
  },
  es(c, W, M, G, H) {
    const house = (x, w, y, col) => { c.fillStyle = grad(c, x, 0, x + w, 0, [col[0], col[0], col[1]]); c.fillRect(x, y, w, G - y + 6); c.fillStyle = '#b85a3c'; c.beginPath(); c.moveTo(x - 9, y + 3); c.lineTo(x + 8, y - 26); c.lineTo(x + w - 8, y - 26); c.lineTo(x + w + 9, y + 3); c.fill(); c.strokeStyle = 'rgba(255,220,190,.35)'; c.lineWidth = 3; for (let q = x + 8; q < x + w; q += 13) { c.beginPath(); c.moveTo(q, y - 24); c.lineTo(q - 2, y); c.stroke(); } c.fillStyle = '#fff4df'; c.fillRect(x - 4, y + 3, w + 8, 7); const n = w > 130 ? 3 : 2, gap = w / n;
      for (let r = 0; y + 34 + r * 88 < G - 112; r++) for (let i = 0; i < n; i++) { const wx = x + gap * (i + .5) - 16, wy = y + 30 + r * 88; box(c, wx - 5, wy - 6, 42, 66, 4, '#fff4df'); c.fillStyle = grad(c, wx, wy, wx + 32, wy + 56, ['#86bcd2', '#4f86a3', '#f6d79a']); c.fillRect(wx, wy, 32, 58); c.fillStyle = '#4f7d5e'; c.fillRect(wx - 13, wy - 2, 12, 60); c.fillRect(wx + 33, wy - 2, 12, 60); c.strokeStyle = '#3c3338'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(wx - 12, wy + 38); c.lineTo(wx + 44, wy + 38); for (let q = 0; q <= 8; q++) { c.moveTo(wx - 12 + q * 7, wy + 38); c.lineTo(wx - 12 + q * 7, wy + 60); } c.moveTo(wx - 12, wy + 60); c.lineTo(wx + 44, wy + 60); c.stroke(); if ((r + i) % 2) for (let q = 0; q < 6; q++) { c.fillStyle = ['#e0344a', '#ff7a6b', '#5da35a'][q % 3]; c.beginPath(); c.arc(wx - 6 + q * 9, wy + 37 - (q % 2) * 4, 5.5, 0, TAU); c.fill(); } } };
    house(-84, 134, H * .20, ['#f7c884', '#dda35c']); house(50, 120, H * .13, ['#f2a78a', '#d8836a']); house(170, 152, H * .23, ['#ffe2a8', '#e6bf7b']); house(322, 118, H * .16, ['#eeb87c', '#d2945a']); house(440, 146, H * .22, ['#f6b9a0', '#dc927a']); house(586, 116, H * .14, ['#ffd98f', '#e6b362']); house(702, 180, H * .21, ['#f0a884', '#d48362']);
    shops(c, G, ['#c5384a', '#2f8a73', '#e09a24', '#3f6fb8'], ['#ffe9b6', '#c98f4f']);
  }
};
function shops(c, G, col, gl) { [[-60, 0], [178, 1], [452, 2], [706, 3]].forEach(([x, i]) => { box(c, x, G - 92, 122, 96, 6, '#5d3a30'); box(c, x + 10, G - 68, 66, 72, 4, gl[0]); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 18, G - 60, 8, 56); box(c, x + 84, G - 68, 28, 72, 4, '#f7f0df'); for (let q = 0; q < 6; q++) { c.fillStyle = q % 2 ? '#fff7ea' : col[i]; c.beginPath(); c.moveTo(x - 5 + q * 22, G - 98); c.lineTo(x + 17 + q * 22, G - 98); c.lineTo(x + 17 + q * 22, G - 74); c.arc(x + 6 + q * 22, G - 74, 11, 0, Math.PI); c.closePath(); c.fill(); } }); }
function streetOf(cc) {
  return (H, k) => {
    if (cc === 'de') return PLACES.street(H, k); const W = 780, M = 90, G = H * .70;
    const skyp = paint(W + M * 2, H + M * 2, k * .6, 0, c => { c.translate(M, M); c.fillStyle = grad(c, 0, -M, 0, H * .74, cc === 'he' ? ['#2f93df', '#6fc2ef', '#c4ecf0', '#fff0cc'] : ['#3f97de', '#86c8f0', '#d3ecee', '#ffe3b4']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); glow(c, 610, 110, 340, '255,246,205', 1); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(610, 110, 44, 0, TAU); c.fill(); });
    const row = paint(W + M * 2, H + M * 2, k, 2.2, c => { c.translate(M, M); STREET[cc](c, W, M, G, H); c.fillStyle = grad(c, 0, G, 0, H + M, cc === 'he' ? ['#f3e6cf', '#dcc8a8', '#b59b80'] : ['#e9c9a2', '#cfa17a', '#a4735a']); c.fillRect(-M, G, W + 2 * M, H); c.fillStyle = 'rgba(255,250,235,.8)'; c.fillRect(-M, G, W + 2 * M, 6); for (let r = 0; r < 11; r++) { const y = G + 14 + r * r * 2.1 + r * 9, s = 34 + r * 7; for (let x = -M - (r % 2) * s / 2; x < W + M; x += s) box(c, x + 2, y, s - 4, 8 + r * 2.2, 3, (Math.floor(x * 3 + r * 7) % 3) ? 'rgba(255,255,255,.17)' : 'rgba(110,70,50,.12)'); } });
    const cl = cloudImg(k);
    const orange = (c, x, y, z, t) => { c.save(); c.translate(x, y); c.scale(z, z); c.rotate(Math.sin(t * .9) * .012); c.strokeStyle = '#7a4d34'; c.lineCap = 'round'; c.lineWidth = 18; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -90, 0, -160); c.stroke(); [[-48, -186, 52], [46, -190, 54], [0, -240, 62], [-30, -228, 46], [32, -232, 46], [0, -178, 50]].forEach(([a, b, r], i) => { const q = Math.sin(t * 1.2 + i) * 3; c.fillStyle = grad(c, a + r * .5, b - r, a - r * .5, b + r, ['#8fcb6a', '#549c4c', '#2f6f3d']); c.beginPath(); c.arc(a + q, b, r, 0, TAU); c.fill(); }); [[-60, -200], [-22, -250], [26, -262], [58, -206], [12, -190], [-34, -176], [44, -236]].forEach(([a, b]) => { c.fillStyle = grad(c, a - 8, b - 8, a + 8, b + 8, ['#ffc25a', '#f0811f']); c.beginPath(); c.arc(a, b, 10, 0, TAU); c.fill(); }); c.restore(); };
    return { M, top: H, back(c, t, cam) { c.drawImage(skyp, -M + cam.px * .12, -M + cam.py * .1, W + 2 * M, H + 2 * M); clouds(c, cl, t, cam); c.drawImage(row, -M + cam.px * .42, -M + cam.py * .4, W + 2 * M, H + 2 * M); if (cc === 'he') { palm(c, 396 + cam.px * .62, G + 30, 1.5, Math.sin(t * .8) * .05); palm(c, 24 + cam.px * .55, G + 12, 1.05, Math.sin(t * .9 + 2) * .05); } else orange(c, 392 + cam.px * .62, G + 34, 1.02, t); }, front(c, t, cam) { lightFall(c, cam, '255,226,160'); c.fillStyle = grad(c, 0, H - 170, 0, H, ['rgba(90,40,60,0)', 'rgba(90,40,60,.28)']); c.fillRect(-120, H - 170, W + 240, 200); }, dust: '255,238,190' };
  };
}
// ---- a terrace over the city
function viewOf(cc) {
  return (H, k) => { const W = 780, M = 90, B = H * .60, rail = H * .74;
    const bg = paint(W + M * 2, H + M * 2, k * .7, 0, c => { c.translate(M, M); c.fillStyle = grad(c, 0, -M, 0, B, cc === 'de' ? ['#5a9fe0', '#a4c9ee', '#ffd9b8', '#ffb98c'] : cc === 'he' ? ['#3c8fdc', '#86bdeb', '#ffdcb0', '#ff9f7a'] : ['#4a8fd6', '#a9c4ea', '#ffd1a0', '#ff9a6b']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); glow(c, 400, B - 70, 420, '255,226,160', .95); });
    const city = paint(W + M * 2, H + M * 2, k, 1.9, c => { c.translate(M, M); skyline(c, cc, B); c.fillStyle = grad(c, 0, B, 0, rail + 30, cc === 'he' ? ['#f2d7a0', '#e2bd80'] : ['#86b676', '#5f9560']); c.fillRect(-M, B + 4, W + 2 * M, H); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = grad(c, 0, B - 340, 0, B, ['rgba(255,170,120,.05)', 'rgba(255,160,110,.30)']); c.fillRect(-M, B - 460, W + 2 * M, 470); c.restore(); });
    const wall = paint(W + M * 2, 330, k, 1.2, c => { c.translate(M, 0); box(c, -M, 20, W + 2 * M, 22, 6, '#fff6e8'); c.fillStyle = 'rgba(120,70,60,.25)'; c.fillRect(-M, 42, W + 2 * M, 7); for (let x = -80; x < W + 80; x += 44) { c.fillStyle = grad(c, x, 0, x + 22, 0, ['#fff3e0', '#e4cdb2']); c.beginPath(); c.moveTo(x + 4, 48); c.bezierCurveTo(x - 6, 86, x + 28, 96, x + 16, 148); c.lineTo(x + 6, 148); c.bezierCurveTo(x - 6, 100, x + 26, 88, x + 18, 48); c.fill(); c.beginPath(); c.ellipse(x + 11, 98, 13, 36, 0, 0, TAU); c.fill(); } box(c, -M, 146, W + 2 * M, 18, 4, '#f4e3cc'); c.fillStyle = grad(c, 0, 164, 0, 330, ['#d9b492', '#a87a66']); c.fillRect(-M, 164, W + 2 * M, 170); });
    const cl = cloudImg(k); return { M, top: H, back(c, t, cam) { c.drawImage(bg, -M + cam.px * .1, -M + cam.py * .1, W + 2 * M, H + 2 * M); c.globalAlpha = .85; clouds(c, cl, t, cam); c.globalAlpha = 1; c.drawImage(city, -M + cam.px * .3, -M + cam.py * .3, W + 2 * M, H + 2 * M); c.drawImage(wall, -M + cam.px * .6, rail - 30 + cam.py * .5, W + 2 * M, 330); plant(c, 392 + cam.px * .62, rail - 26, .8, ['#8ccf6a', '#5aa650', '#2f6d3a']); }, front(c, t, cam) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 400 + cam.px * .2, B - 40, 560, '255,190,120', .30); c.restore(); c.fillStyle = grad(c, 0, H - 170, 0, H, ['rgba(90,40,60,0)', 'rgba(90,40,60,.28)']); c.fillRect(-120, H - 170, W + 240, 200); }, dust: '255,224,170' }; };
}
// ---- the market stall
function marketOf(cc) {
  return (H, k) => { const C = COUNTRY[cc], W = 780, M = 80, top = H - Math.min(150, H * .20), st = streetOf(cc)(H, k * .7), FR = [['#ff6b57', '#d8362f', '#a82024'], ['#ffd25a', '#f2a61f', '#c97a10'], ['#a6d95f', '#69ab38', '#3f7a26'], ['#ffab4f', '#f07c1c', '#bf5511'], ['#c98be0', '#8f4bb5', '#5f2b80']];
    const fruit = (c, x, y, r, f) => { c.fillStyle = grad(c, x - r * .6, y - r, x + r * .6, y + r, FR[f]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - r * .32, y - r * .4, r * .26, r * .17, -.6, 0, TAU); c.fill(); if (f === 0) { c.fillStyle = '#4f9142'; c.beginPath(); c.ellipse(x, y - r * .8, r * .4, r * .16, 0, 0, TAU); c.fill(); } };
    const crate = (c, x, y, w, f, r) => { for (let row = 0; row < 3; row++) for (let i = 0; i < Math.floor(w / (r * 1.7)) - row * .5; i++) fruit(c, x + r * 1.1 + i * r * 1.75 + row * r * .9, y - row * r * 1.05, r, f); box(c, x - 4, y + r * .1, w + 8, 34, 5, grad(c, 0, y, 0, y + 40, ['#d99a5c', '#a8683a'])); c.fillStyle = 'rgba(90,45,20,.35)'; c.fillRect(x - 4, y + r * .1 + 16, w + 8, 3); };
    const mid = paint(W + M * 2, H + M * 2, k, 1.3, c => { c.translate(M, M); [-34, 786].forEach(x => { c.fillStyle = grad(c, x, 0, x + 18, 0, ['#e2ac72', '#9c6236']); c.fillRect(x, 60, 18, H); }); const y0 = H * .56; [[-10, y0, 170, 2], [176, y0, 180, 3], [372, y0, 180, 4], [568, y0, 190, 1]].forEach(([x, y, w, f]) => crate(c, x, y, w, f, 20)); });
    const awn = paint(W + M * 2, 240, k, .8, c => { c.translate(M, 0); const n = 12, w = (W + 2 * M) / n; for (let i = 0; i < n; i++) { c.fillStyle = C.awn[i % 2]; const x = -M + i * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w, 128); c.arc(x + w / 2, 128, w / 2, 0, Math.PI); c.closePath(); c.fill(); } c.fillStyle = grad(c, 0, 0, 0, 170, ['rgba(255,255,255,.18)', 'rgba(60,20,40,.24)']); c.fillRect(-M, 0, W + 2 * M, 128); });
    return { M, top, back(c, t, cam) { st.back(c, t, cam); c.fillStyle = 'rgba(255,238,214,.22)'; c.fillRect(-100, -100, 1000, H + 200); c.drawImage(mid, -M + cam.px * .7, -M + cam.py * .6, W + 2 * M, H + 2 * M); c.drawImage(awn, -M + cam.px * .85, -74 + Math.sin(t * .8) * 1.6, W + 2 * M, 240); }, front(c, t, cam, s) { lightFall(c, cam, '255,226,160'); counter(c, H, top, cam, ['#f0c084', '#dca064', '#bf7d45', '#a5633a', '#6b3a24']); box(c, 96, top + 88, 230, 46, 9, '#fff8ea'); sign(c, C.shop, 211, top + 112, 26, '#7a3b22', 208);
      c.translate(-22, 0); box(c, 336, top - 30, 96, 26, 7, '#dfe6ec'); box(c, 324, top - 40, 120, 12, 6, '#f8fbfd'); box(c, 358, top - 24, 52, 15, 3, '#1f3a35'); if (s.item > .01) { const x = 384, q = s.item; c.save(); c.translate(x, top - 40 + (1 - q) * -60); c.scale(q, q); c.fillStyle = 'rgba(40,20,20,.2)'; c.beginPath(); c.ellipse(0, 2, 50, 8, 0, 0, TAU); c.fill(); [[-26, -96], [0, -106], [25, -95], [-12, -88], [14, -86]].forEach(([a, b]) => fruit(c, a, b, 19, 0)); c.fillStyle = grad(c, -44, 0, 44, 0, ['#e9c08a', '#d3a063', '#b5824a']); c.beginPath(); c.moveTo(-44, -84); for (let i = 0; i <= 8; i++) c.lineTo(-44 + i * 11, -84 + (i % 2) * 8); c.lineTo(38, 2); c.lineTo(-38, 2); c.closePath(); c.fill(); c.restore(); } c.restore(); }, dust: '255,238,190' }; };
}
// ---- the platform: the train comes when it is called
function platformOf(cc) {
  return (H, k) => { const C = COUNTRY[cc], W = 780, M = 90, y = H * .76, B = H * .52;
    const bg = paint(W + M * 2, H + M * 2, k * .8, 1.8, c => { c.translate(M, M); c.fillStyle = grad(c, 0, -M, 0, B, cc === 'de' ? ['#6db1ea', '#b6dcf4', '#fff0d2'] : ['#3f9fe4', '#9ad6f1', '#ffeac0']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); glow(c, 600, 120, 330, '255,246,205', .95); skyline(c, cc, B); c.fillStyle = cc === 'he' ? '#e8cf9a' : '#86b676'; c.fillRect(-M, B + 4, W + 2 * M, H * .16); });
    const st = paint(W + M * 2, H + M * 2, k, .7, c => { c.translate(M, M); c.fillStyle = grad(c, 0, H * .64, 0, y, ['#8f8a90', '#5f5a64']); c.fillRect(-M, H * .64, W + 2 * M, y - H * .64 + 30); c.fillStyle = '#4b4650'; for (let x = -M; x < W + M; x += 40) c.fillRect(x, H * .69, 22, 9); c.fillStyle = '#cfd6de'; c.fillRect(-M, H * .675, W + 2 * M, 5); c.fillRect(-M, H * .715, W + 2 * M, 6); });
    const roof = paint(W + M * 2, 220, k, .6, c => { c.translate(M, 0); c.fillStyle = grad(c, 0, 0, 0, 96, ['#eef3f7', '#b9c6d3']); c.fillRect(-M, 0, W + 2 * M, 74); c.fillStyle = '#7f90a3'; c.fillRect(-M, 74, W + 2 * M, 11); for (let i = -1; i < 7; i++) { c.fillStyle = 'rgba(80,100,125,.28)'; c.fillRect(i * 134, 0, 8, 74); } box(c, 236, 92, 308, 92, 14, '#1e3a6b'); box(c, 244, 100, 292, 76, 9, '#24478a'); box(c, 254, 110, 64, 56, 9, '#fff'); sign(c, C.plat.match(/\d/)[0], 286, 140, 42, '#1e3a6b', 60); sign(c, C.to, 426, 140, 40, '#fff', 200); [262, 510].forEach(x => { c.fillStyle = '#7f90a3'; c.fillRect(x, 82, 7, 14); }); });
    return { M, top: H, back(c, t, cam, s) { const q = clamp(s ? s.train : 0, 0, 1.02); c.drawImage(bg, -M + cam.px * .3, -M + cam.py * .3, W + 2 * M, H + 2 * M); c.drawImage(st, -M + cam.px * .55, -M + cam.py * .5, W + 2 * M, H + 2 * M); if (q > .005) { c.save(); c.translate(cam.px * .6, cam.py * .5); drawTrain(c, lerp(1100, -43, q), H * .735, Math.min(330, H * .44), C, t, smooth((s.train - .93) / .06)); c.restore(); }
      c.save(); c.translate(cam.px * .75, cam.py * .6); floorTiles(c, W, H, M, y - 12, ['#e9e4de', '#cfc6be', '#9d9298'], 'rgba(100,80,90,.14)'); c.fillStyle = '#ffd34f'; c.fillRect(-M, y, W + 2 * M, 12); c.fillStyle = '#fff'; c.fillRect(-M, y - 12, W + 2 * M, 5); c.restore(); c.drawImage(roof, -M + cam.px * .8, -52, W + 2 * M, 220); }, front(c, t, cam) { lightFall(c, cam, '255,232,180'); c.fillStyle = grad(c, 0, H - 170, 0, H, ['rgba(60,40,80,0)', 'rgba(60,40,80,.28)']); c.fillRect(-120, H - 170, W + 240, 200); }, dust: '255,246,220' }; };
}
// ---- the pharmacy
function pharmacyOf(cc) {
  return (H, k) => { const C = COUNTRY[cc], W = 780, M = 70, top = H - Math.min(150, H * .20), K = [['#ff8d7a', '#e25a4d'], ['#7fc6ee', '#3f8fc9'], ['#ffd36b', '#eba62f'], ['#93d8b0', '#46a579'], ['#c5b0ee', '#8b6fce'], ['#ffffff', '#dbe5ec']];
    const far = paint(W + M * 2, H + M * 2, k, 2, c => { c.translate(M, M); c.fillStyle = grad(c, 0, -M, 0, H, ['#dff3ee', '#f2fbf6', '#cfe9e2']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      [[-50, 380], [470, 380]].forEach(([x, w], s) => { box(c, x, 60, w, H, 12, '#ffffff'); for (let r = 0; r < 6; r++) { const y = 84 + r * 92; box(c, x + 12, y, w - 24, 78, 6, grad(c, 0, y, 0, y + 78, ['#d6ebe4', '#eaf6f1'])); let q = x + 20, i = r * 3 + s; while (q < x + w - 46) { const bw = 22 + (i * 13 % 26), bh = 34 + (i * 17 % 30), z = K[i % 6]; box(c, q, y + 78 - bh, bw, bh, i % 4 === 1 ? 9 : 3, grad(c, q, 0, q + bw, 0, z)); c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(q + 4, y + 78 - bh * .62, bw - 8, bh * .24); q += bw + 7; i++; } c.fillStyle = 'rgba(80,130,115,.25)'; c.fillRect(x + 12, y + 78, w - 24, 6); } });
      // the lit sign with the cross
      box(c, 258, 30, 266, 96, 22, C.phk); box(c, 268, 40, 246, 76, 15, 'rgba(255,255,255,.14)'); c.fillStyle = '#fff'; box(c, 284, 70, 42, 15, 3, '#fff'); box(c, 297.5, 56, 15, 42, 3, '#fff'); sign(c, C.ph, 420, 79, 31, '#fff', 168); });
    return { M, top, back(c, t, cam) { c.drawImage(far, -M + cam.px * .55, -M + cam.py * .5, W + 2 * M, H + 2 * M); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 390 + cam.px * .55, 78, 260, cc === 'de' ? '255,150,140' : '140,240,190', .28 + Math.sin(t * 1.6) * .05); c.restore(); }, front(c, t, cam, s) { counter(c, H, top, cam, ['#ffffff', '#eef6f3', '#cfe2dc', '#a5d3c4', '#5f9f8d']); plant(c, 60, top - 38, .7, ['#8ccf6a', '#5aa650', '#2f6d3a']); if (s.item > .01) { const q = s.item; c.save(); c.translate(lerp(150, 392, q), top + 26); c.fillStyle = 'rgba(30,60,60,.2)'; c.beginPath(); c.ellipse(6, 2, 62, 9, 0, 0, TAU); c.fill(); box(c, -50, -64, 100, 66, 6, '#fff'); box(c, -50, -64, 100, 20, [6, 6, 0, 0], '#4f9fe0'); c.fillStyle = '#e2504a'; c.fillRect(-36, -30, 22, 7); c.fillRect(-28.5, -37.5, 7, 22); c.fillStyle = '#b8c7d2'; c.fillRect(-4, -34, 42, 6); c.fillRect(-4, -22, 30, 6); c.restore(); c.save(); c.globalCompositeOperation = 'screen'; glow(c, lerp(150, 392, q), top, 120, '255,250,210', .22 * q); c.restore(); } c.restore(); }, dust: '235,255,245' }; };
}
function billOn(c, top, q) { c.save(); c.translate(lerp(-160, 380, q), top + 34); c.fillStyle = 'rgba(40,14,6,.28)'; c.beginPath(); c.ellipse(4, 6, 82, 13, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, -70, 0, 70, 0, ['#6b3a4a', '#4a2335']); c.beginPath(); c.ellipse(0, 0, 76, 14, 0, 0, TAU); c.fill(); c.rotate(-.05); c.fillStyle = '#fffdf6'; c.beginPath(); c.moveTo(-32, -82); c.lineTo(34, -86); c.lineTo(38, -4); for (let i = 0; i < 7; i++) c.lineTo(38 - i * 11, -4 + (i % 2 ? 5 : 0)); c.closePath(); c.fill(); c.fillStyle = '#8b94a1'; [-70, -57, -44].forEach((y, i) => { c.fillRect(-22, y, [26, 32, 22][i], 5); c.fillRect(16, y, 12, 5); }); c.fillStyle = '#2b333f'; c.fillRect(-22, -26, 24, 8); c.fillRect(8, -26, 20, 8); c.restore(); }
function cafeOf(cc) { return (H, k) => { const P = PLACES.cafe(H, k), f = P.front;
  if (cc !== 'de') { const c = P.far.getContext('2d'); c.save(); c.setTransform(k, 0, 0, k, P.M * k, P.M * k); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; const w = paint(272, 272, k, 1.4, c => { c.fillStyle = grad(c, 0, 0, 0, 272, ['#6fc0ea', '#c3e8ee', '#ffe6b6']); c.fillRect(0, 0, 272, 272); glow(c, 200, 60, 150, '255,244,200', .9); c.translate(cc === 'he' ? -330 : -200, 0); c.scale(.86, .86); skyline(c, cc, 330); }); c.beginPath(); c.roundRect(512, 40, 272, 272, 12); c.clip(); c.drawImage(w, 512, 40, 272, 272); c.fillStyle = '#5e3226'; c.fillRect(642, 40, 12, 272); c.fillRect(512, 160, 272, 11); c.restore(); } P.front = (c, t, cam, s) => { f(c, t, cam, s); if (s.item > .01) { c.save(); c.translate(cam.px * 1.25, cam.py * 1.2); billOn(c, P.top, s.item); c.restore(); } }; return P; }; }
// ---- a park by the water
const bush = (c, x, y, r, k) => { [[-.7, .1, .62], [.7, .12, .6], [0, -.35, .8], [-.35, -.05, .7], [.38, -.02, .7]].forEach(([a, b, q]) => { c.fillStyle = grad(c, x + a * r, y + b * r - q * r, x + a * r - 10, y + b * r + q * r, k); c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, TAU); c.fill(); }); };
function parkOf(cc) {
  return (H, k) => { const W = 780, M = 90, B = H * .47, G = H * .62, he = cc === 'he';
    const bg = paint(W + M * 2, H + M * 2, k * .8, 1.6, c => { c.translate(M, M); c.fillStyle = grad(c, 0, -M, 0, B, ['#58ade9', '#a3daf5', '#eef8ee']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); glow(c, 160, 100, 340, '255,250,215', .95); c.save(); c.globalAlpha = .8; c.translate(390, B); c.scale(.72, .72); c.translate(-390, 0); skyline(c, cc, 0); c.restore(); });
    const land = paint(W + M * 2, H + M * 2, k, 1.2, c => { c.translate(M, M); for (let x = -80; x < W + 90; x += 74) bush(c, x, B + 2, 46 + (x * 7 % 13), ['#a7d57c', '#6fb25c', '#4b8f4c']); c.fillStyle = grad(c, 0, B + 16, 0, G + 10, ['#7cc9e4', '#4aa6d0', '#3a8fbd']); c.fillRect(-M, B + 18, W + 2 * M, G - B); c.fillStyle = grad(c, 0, G, 0, H + M, ['#a9d873', '#7dbb55', '#4f8f43']); c.beginPath(); c.moveTo(-M, G + 14); c.bezierCurveTo(160, G - 26, 420, G + 30, W + M, G - 12); c.lineTo(W + M, H + M); c.lineTo(-M, H + M); c.fill(); c.fillStyle = grad(c, 0, G + 40, 0, H + M, ['#f3e0ba', '#dcbf92']); c.beginPath(); c.moveTo(360, G + 6); c.bezierCurveTo(320, G + 90, 60, H * .86, -40, H + M); c.lineTo(820, H + M); c.bezierCurveTo(700, H * .86, 470, G + 90, 404, G + 6); c.fill();
      for (let i = 0; i < 46; i++) { const x = (i * 173) % 900 - 60, y = G + 30 + (i * 97) % Math.max(60, H * .3); if (x > 250 && x < 540) continue; c.fillStyle = ['#fff', '#ffd95e', '#ff8fa8'][i % 3]; c.beginPath(); c.arc(x, y, 4.4, 0, TAU); c.fill(); } });
    const tree = (c, x, y, z, t, f) => { if (he) return palm(c, x, y, z * 1.35, Math.sin(t * .8 + f) * .05); c.save(); c.translate(x, y); c.scale(z, z); c.rotate(Math.sin(t * .8 + f) * .012); c.fillStyle = grad(c, -20, 0, 20, 0, ['#9a6a48', '#6d452e']); c.beginPath(); c.moveTo(-20, 4); c.quadraticCurveTo(-8, -90, -12, -190); c.lineTo(12, -190); c.quadraticCurveTo(8, -90, 22, 4); c.fill(); bush(c, 0, -262, 118, ['#b8e07f', '#74b557', '#3f8446']); c.restore(); };
    const cl = cloudImg(k); return { M, top: H, back(c, t, cam) { c.drawImage(bg, -M + cam.px * .12, -M + cam.py * .1, W + 2 * M, H + 2 * M); clouds(c, cl, t, cam); c.drawImage(land, -M + cam.px * .42, -M + cam.py * .4, W + 2 * M, H + 2 * M);
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = (i * 113 + t * 5) % 860 - 40 + cam.px * .42, y = B + 34 + (i * 29) % (H * .1); c.globalAlpha = .35 + .35 * Math.sin(t * 1.6 + i * 2); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40, y); c.stroke(); } c.globalAlpha = 1;
      const s = 390 + Math.sin(t * .12) * 120 + cam.px * .42, u = B + H * .085; c.fillStyle = 'rgba(20,70,100,.2)'; c.fillRect(s - 44, u + 8, 96, 5); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(s, u - 4); c.lineTo(s, u - 74); c.quadraticCurveTo(s + 44, u - 40, s + 40, u - 4); c.fill(); c.fillStyle = '#ff7b5f'; c.beginPath(); c.moveTo(s - 6, u - 4); c.lineTo(s - 6, u - 60); c.lineTo(s - 34, u - 4); c.fill(); c.fillStyle = '#8b5636'; c.beginPath(); c.moveTo(s - 46, u); c.lineTo(s + 52, u); c.lineTo(s + 36, u + 16); c.lineTo(s - 32, u + 16); c.fill();
      tree(c, -6 + cam.px * .62, G + 40, 1.05, t, 0); tree(c, 792 + cam.px * .62, G + 46, 1.12, t, 2); }, front(c, t, cam) { lightFall(c, cam, '255,244,190'); c.fillStyle = grad(c, 0, H - 170, 0, H, ['rgba(40,70,40,0)', 'rgba(40,70,40,.25)']); c.fillRect(-120, H - 170, W + 240, 200); }, dust: '255,255,215' }; };
}
// ---- the square: signs to the toilet, the station and the hotel
const PLACE_WORDS = { de: ['WC', 'Bahnhof', 'Hotel'], he: ['שירותים', 'תחנה', 'מלון'], es: ['Baño', 'Estación', 'Hotel'] };
function squareOf(cc) {
  return (H, k) => { const st = streetOf(cc)(H, k), W = 780, M = 90, G = H * .70, D = PLACE_WORDS[cc];
    const over = paint(W + M * 2, H + M * 2, k, 1.4, c => { c.translate(M, M); const y = G - H * .61;
      // the station with its clock
      c.fillStyle = grad(c, 470, 0, 870, 0, ['#f7dcb2', '#e2b987']); c.fillRect(486, y + 40, 400, G - y - 36); c.fillStyle = '#b0563f'; c.beginPath(); c.moveTo(470, y + 44); c.lineTo(520, y - 4); c.lineTo(900, y - 4); c.lineTo(900, y + 44); c.fill(); c.fillStyle = '#fff3dc'; c.fillRect(478, y + 40, 420, 9); for (let i = 0; i < 4; i++) { const x = 508 + i * 96; c.fillStyle = grad(c, 0, y + 110, 0, G, ['#7fb6d2', '#4c7f9f', '#ffdf9f']); c.beginPath(); c.moveTo(x, G); c.lineTo(x, y + 150); c.arc(x + 32, y + 150, 32, Math.PI, 0); c.lineTo(x + 64, G); c.fill(); c.strokeStyle = '#fff3dc'; c.lineWidth = 7; c.stroke(); }
      box(c, 520, y - 14, 270, 50, 10, '#24478a'); sign(c, D[1], 655, y + 12, 32, '#fff', 240);
      // the hotel
      c.fillStyle = grad(c, 250, 0, 440, 0, ['#ef9d86', '#d3745f']); c.fillRect(306, y + 60, 176, G - y - 56); c.fillStyle = '#fff3dc'; c.fillRect(296, y + 50, 196, 13); for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) box(c, 324 + a * 52, y + 138 + b * 62, 34, 42, 4, (a + b) % 2 ? '#ffe7a6' : '#8fc3dc'); box(c, 326, y + 76, 136, 46, 9, '#6b2438'); sign(c, D[2], 394, y + 100, 29, '#ffd98a', 120); });
    return Object.assign(st, { back: (b => (c, t, cam) => { b(c, t, cam); c.drawImage(over, -M + cam.px * .5, -M + cam.py * .45, W + 2 * M, H + 2 * M);
      // the post on the left: this way to the toilet
      const x = 100 + cam.px * .7, y = H * .075; c.fillStyle = grad(c, x - 7, 0, x + 7, 0, ['#8894a5', '#515c6d']); c.fillRect(x - 7, y - 16, 14, H); c.save(); c.translate(x, y); box(c, -54, -4, 196, 62, 12, '#1f6fb5'); c.translate(20, 0); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-62, 27); c.lineTo(-40, 8); c.lineTo(-40, 20); c.lineTo(-22, 20); c.lineTo(-22, 34); c.lineTo(-40, 34); c.lineTo(-40, 46); c.fill(); sign(c, D[0], 46, 29, 31, '#fff', 118); c.restore(); })(st.back), leaves: 0 }); };
}
// ---- a garden in the evening, lamps on a string
function gardenOf(cc) {
  return (H, k) => { const W = 780, M = 90, G = H * .66, he = cc === 'he', WALL = { de: ['#c98b74', '#8f5a58'], he: ['#e9d2b8', '#a98b8c'], es: ['#e0a06a', '#a5625a'] }[cc];
    const bg = paint(W + M * 2, H + M * 2, k, 1.8, c => { c.translate(M, M); c.fillStyle = grad(c, 0, -M, 0, G, ['#2d2f6b', '#6a4d94', '#d9788b', '#ffb98a']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,250,220,${.35 + (i % 4) * .15})`; c.beginPath(); c.arc((i * 211) % 900 - 50, (i * 67) % (H * .26), 1.6 + i % 3 * .7, 0, TAU); c.fill(); } c.save(); c.translate(390, G - H * .16); c.scale(.7, .7); c.translate(-390, 0); c.globalAlpha = .55; skyline(c, cc, 0); c.restore(); c.fillStyle = 'rgba(70,40,100,.35)'; c.fillRect(-M, -M, W + 2 * M, G);
      c.fillStyle = grad(c, 0, G - H * .17, 0, G, WALL); c.fillRect(-M, G - H * .17, W + 2 * M, H * .18); c.fillStyle = mixHex(WALL[0], '#ffffff', .35); c.fillRect(-M, G - H * .17 - 10, W + 2 * M, 14); for (let r = 0; r < 4; r++) for (let x = -M - (r % 2) * 34; x < W + M; x += 68) box(c, x + 3, G - H * .17 + 14 + r * 33, 60, 25, 5, 'rgba(255,220,190,.10)'); [[-10, 1], [180, .8], [610, .85], [800, 1.05]].forEach(([x, z]) => { bush(c, x, G - 34, 74 * z, ['#7fae6a', '#4d8054', '#2c5545']); for (let i = 0; i < 9; i++) { c.fillStyle = ['#ff9fb4', '#fff0c8', '#ff7f7a'][i % 3]; c.beginPath(); c.arc(x - 60 + (i * 37) % 122, G - 74 + (i * 23) % 76, 6, 0, TAU); c.fill(); } });
      c.fillStyle = grad(c, 0, G, 0, H + M, ['#c98f78', '#8f5d62', '#5a3a50']); c.fillRect(-M, G, W + 2 * M, H); for (let r = 0; r < 10; r++) { const y = G + 10 + r * r * 2.4 + r * 10, s = 48 + r * 9; for (let x = -M - (r % 2) * s / 2; x < W + M; x += s) box(c, x + 2, y, s - 4, 11 + r * 2.4, 4, (x * 3 + r) % 5 < 2 ? 'rgba(255,215,170,.18)' : 'rgba(255,215,170,.09)'); } });
    const rope = [[-60, 40, 400, 120], [380, 58, 860, 24], [-60, 132, 860, 96]];
    return { M, top: H, back(c, t, cam) { c.drawImage(bg, -M + cam.px * .4, -M + cam.py * .4, W + 2 * M, H + 2 * M); if (he) palm(c, 392 + cam.px * .5, G - 6, 1.35, Math.sin(t * .8) * .05); rope.forEach(([a, b, d, e], j) => { const n = j === 2 ? 11 : 6, X = cam.px * (.7 + j * .08), at = q => [lerp(a, d, q) + X, lerp(b, e, q) + Math.sin(q * Math.PI) * 56 + Math.sin(t * .9 + j + q * 3) * 3]; c.strokeStyle = 'rgba(40,20,50,.75)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...at(i / 20)); c.stroke(); for (let i = 0; i < n; i++) { const [x, y] = at((i + .5) / n), f = .8 + .2 * Math.sin(t * 1.7 + i * 2.1 + j); c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, y + 14, 64, '255,206,120', .62 * f); c.restore(); c.fillStyle = '#3a2440'; c.fillRect(x - 4, y - 1, 8, 8); c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(x, y + 15, 8.5, 11, 0, 0, TAU); c.fill(); } }); }, front(c, t, cam) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, 390, 60, 560, '255,190,120', .26); c.restore(); c.fillStyle = grad(c, 0, H - 190, 0, H, ['rgba(50,20,60,0)', 'rgba(50,20,60,.4)']); c.fillRect(-120, H - 190, W + 240, 220); }, dust: '255,214,140' }; };
}
['de', 'he', 'es'].forEach(cc => Object.entries({ street: streetOf, park: parkOf, square: squareOf, garden: gardenOf, view: viewOf, market: marketOf, platform: platformOf, pharmacy: pharmacyOf, cafe: cafeOf }).forEach(([n, f]) => { PLACES[n + '-' + cc] = f(cc); }));
// ==== the places of B1 and B2 (Spanish): a shop, a flat, a doctor's, two phone calls, restaurants, offices, a flea market, rain, the sea, a home
const layer = (W, H, M, k, soft, f) => paint(W + M * 2, H + M * 2, k, soft, c => { c.translate(M, M); f(c); });
const lay = (c, img, W, H, M, cam, a, b) => c.drawImage(img, -M + cam.px * a, -M + cam.py * (b === undefined ? a : b), W + 2 * M, H + 2 * M);
const lit = (c, f) => { c.save(); c.globalCompositeOperation = 'screen'; f(); c.restore(); };
const dim = (c, H, rgb, a) => { c.fillStyle = grad(c, 0, H - 180, 0, H, [`rgba(${rgb},0)`, `rgba(${rgb},${a})`]); c.fillRect(-120, H - 180, 1020, 210); };
const nearly = (c, cam, f) => { c.save(); c.translate(cam.px * 1.25, cam.py * 1.2); f(); c.restore(); };
const flat = (c, x, y, r, a) => { c.fillStyle = `rgba(40,20,30,${a || .24})`; c.beginPath(); c.ellipse(x, y, r, r * .16, 0, 0, TAU); c.fill(); };
// a window with a world behind it
function pane(c, x, y, w, h, r, frame, bars, f) { box(c, x - 12, y - 12, w + 24, h + 24, r + 8, frame[1]); box(c, x - 8, y - 9, w + 16, h + 16, r + 6, frame[0]); c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); f(); c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.moveTo(x + w * .1, y); c.lineTo(x + w * .34, y); c.lineTo(x + w * .04, y + h); c.lineTo(x - w * .2, y + h); c.fill(); c.beginPath(); c.moveTo(x + w * .46, y); c.lineTo(x + w * .54, y); c.lineTo(x + w * .24, y + h); c.lineTo(x + w * .16, y + h); c.fill(); c.restore(); c.fillStyle = frame[0]; for (let i = 1; i < bars[0]; i++) c.fillRect(x + w * i / bars[0] - 5, y, 10, h); for (let i = 1; i < bars[1]; i++) c.fillRect(x, y + h * i / bars[1] - 5, w, 10); }
const madrid = (c, x, y, w, h, sky, z, B) => { c.fillStyle = grad(c, 0, y, 0, y + h, sky); c.fillRect(x, y, w, h); c.save(); c.translate(x + w / 2, y + h * (B || .92)); c.scale(z, z); c.translate(-390, 0); skyline(c, 'es', 0); c.restore(); };
const books = (c, x, y, w, seed, hs) => { let q = x, i = seed; const K = ['#e0634f', '#3f9f8f', '#f2b340', '#4f7fcf', '#9a6bc0', '#f4e3c8', '#d9778f', '#5b8f55']; while (q < x + w - 12) { const bw = 11 + (i * 7 % 10), bh = hs * (.68 + (i * 13 % 30) / 100), z = K[(i * 5) % 8]; if (i % 7 === 5) { c.save(); c.translate(q + 6, y); c.rotate(.2); box(c, 0, -bh, bw, bh, 2, z); c.restore(); q += bw + 12; } else { box(c, q, y - bh, bw, bh, 2, z); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(q + 2, y - bh * .78, bw - 4, 4); q += bw + 2; } i++; } };
const frameOn = (c, x, y, w, h, col, f) => { c.fillStyle = 'rgba(60,20,30,.2)'; c.fillRect(x + 6, y + 8, w, h); box(c, x, y, w, h, 4, col); c.save(); c.beginPath(); c.rect(x + 8, y + 8, w - 16, h - 16); c.clip(); f(x + 8, y + 8, w - 16, h - 16); c.restore(); };
const hills = (c, x, y, w, h) => { c.fillStyle = grad(c, 0, y, 0, y + h, ['#ffd9a0', '#ff9f7f']); c.fillRect(x, y, w, h); c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(x + w * .68, y + h * .36, h * .14, 0, TAU); c.fill(); [['#c06b86', .55], ['#7f4f86', .7], ['#4b3a72', .84]].forEach(([k, q], i) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * q); c.quadraticCurveTo(x + w * (.25 + i * .1), y + h * (q - .22), x + w * .55, y + h * q); c.quadraticCurveTo(x + w * .8, y + h * (q - .16), x + w, y + h * (q - .02)); c.lineTo(x + w, y + h); c.fill(); }); };
function lampOn(c, x, y, k, t, on, shade) {   // a table lamp; on: 0 to 1
  c.save(); c.translate(x, y); c.scale(k, k); flat(c, 0, 0, 56); c.fillStyle = grad(c, -34, 0, 34, 0, ['#7fd0c8', '#2f9a94', '#1c625f']); c.beginPath(); c.moveTo(-22, 0); c.bezierCurveTo(-58, -40, -34, -84, -10, -96); c.lineTo(10, -96); c.bezierCurveTo(34, -84, 58, -40, 22, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-20, -52, 6, 20, .25, 0, TAU); c.fill(); c.fillStyle = '#e7bd5c'; c.fillRect(-14, -102, 28, 8); c.fillRect(-4, -126, 8, 28); c.fillRect(-26, -5, 52, 8);
  if (on > .01) lit(c, () => { glow(c, 0, -160, 230, '255,196,104', .42 * on * (1 + Math.sin(t * 2.3) * .03)); });
  c.fillStyle = grad(c, 0, -214, 0, -120, [mixHex(shade[0], '#fff3c8', on * .7), mixHex(shade[1], '#ffdf98', on * .75)]); c.beginPath(); c.moveTo(-34, -214); c.lineTo(34, -214); c.lineTo(74, -122); c.quadraticCurveTo(0, -106, -74, -122); c.closePath(); c.fill(); c.strokeStyle = 'rgba(120,50,30,.18)'; c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 9, -213); c.lineTo(i * 20, -118 + Math.abs(i) * -1); c.stroke(); } c.strokeStyle = '#e7bd5c'; c.lineWidth = 5; c.beginPath(); c.moveTo(-74, -121); c.quadraticCurveTo(0, -105, 74, -121); c.stroke(); for (let i = -6; i <= 6; i++) { c.fillStyle = '#e7bd5c'; c.beginPath(); c.arc(i * 11.6, -106 - Math.abs(i) * Math.abs(i) * .38 + 4, 3.4, 0, TAU); c.fill(); }
  c.restore();
}
function drier(c, x, y, k, a) { c.save(); c.translate(x, y); c.scale(k, k); c.rotate(a); c.fillStyle = grad(c, 0, 0, 40, 0, ['#ff9fb6', '#e2577d', '#a92f58']); c.beginPath(); c.moveTo(2, -8); c.lineTo(38, -8); c.lineTo(30, 72); c.quadraticCurveTo(18, 82, 4, 72); c.closePath(); c.fill(); box(c, 10, 14, 12, 22, 5, '#fff'); box(c, 12, 16, 8, 9, 3, '#ff8b6a'); c.fillStyle = grad(c, 0, -66, 0, 4, ['#ffc0cf', '#f0708f', '#b93a63']); c.beginPath(); c.moveTo(-60, -50); c.lineTo(8, -62); c.bezierCurveTo(62, -68, 64, 4, 8, -2); c.lineTo(-60, -14); c.closePath(); c.fill(); c.fillStyle = '#4a3650'; c.beginPath(); c.roundRect(-82, -56, 26, 48, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-14, -50, 28, 4.5, -.14, 0, TAU); c.fill(); c.strokeStyle = 'rgba(90,20,50,.5)'; c.lineWidth = 3.5; [-14, -4, 6].forEach(r => { c.beginPath(); c.arc(28, -32, 15 + r * .5, -.9, .9); c.stroke(); }); c.restore(); }
// ---- the shop
function storeOf() {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(150, H * .20);
    const far = layer(W, H, M, k, 2, c => { c.fillStyle = grad(c, 0, -M, 0, H, ['#ffe9d0', '#fff5e6', '#ffd9b4']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      [[-60, 400], [440, 400]].forEach(([x, w], s) => { box(c, x, 40, w, H, 14, '#d98a52'); box(c, x + 12, 52, w - 24, H, 8, '#fff1dc'); for (let r = 0; r < 6; r++) { const y = 72 + r * 112; c.fillStyle = grad(c, 0, y - 20, 0, y + 96, ['#ffdca8', '#ffeccd', '#fff6e4']); c.fillRect(x + 14, y - 12, w - 28, 102); glow(c, x + w / 2, y - 14, 170, '255,236,180', .8); box(c, x + 8, y + 88, w - 16, 14, 4, '#c97a45'); c.fillStyle = 'rgba(90,40,20,.18)'; c.fillRect(x + 14, y + 102, w - 28, 9);
        for (let q = 0; q < 4; q++) { const X = x + 58 + q * 94, i = (r * 4 + q + s * 3) % 7, Y = y + 88; if (i === 0) { box(c, X - 32, Y - 52, 64, 50, 12, grad(c, 0, Y - 52, 0, Y, ['#f7f9fb', '#b9c6d2'])); box(c, X - 20, Y - 60, 16, 12, 3, '#dba05a'); box(c, X + 4, Y - 62, 16, 14, 3, '#dba05a'); box(c, X + 18, Y - 30, 8, 14, 3, '#e2504a'); }
          else if (i === 1) { c.fillStyle = grad(c, X - 28, 0, X + 28, 0, ['#ff8a73', '#d8443f']); c.beginPath(); c.moveTo(X - 28, Y); c.lineTo(X - 20, Y - 58); c.quadraticCurveTo(X, Y - 74, X + 20, Y - 58); c.lineTo(X + 28, Y); c.fill(); c.strokeStyle = '#4a3340'; c.lineWidth = 8; c.beginPath(); c.moveTo(X - 14, Y - 62); c.bezierCurveTo(X - 14, Y - 88, X + 34, Y - 86, X + 30, Y - 42); c.stroke(); }
          else if (i === 2) { c.fillStyle = '#ffd978'; c.beginPath(); c.moveTo(X - 14, Y - 76); c.lineTo(X + 14, Y - 76); c.lineTo(X + 30, Y - 38); c.lineTo(X - 30, Y - 38); c.fill(); box(c, X - 4, Y - 38, 8, 34, 2, '#8a5a40'); box(c, X - 18, Y - 7, 36, 7, 3, '#8a5a40'); }
          else if (i === 3) { box(c, X - 36, Y - 48, 72, 46, 9, '#3f8f8a'); c.fillStyle = '#d9f0e8'; c.beginPath(); c.arc(X - 14, Y - 25, 14, 0, TAU); c.fill(); c.fillStyle = '#2a5f5c'; c.beginPath(); c.arc(X - 14, Y - 25, 6, 0, TAU); c.fill(); box(c, X + 8, Y - 38, 20, 9, 3, '#ffe2a0'); box(c, X + 8, Y - 22, 20, 5, 2, '#d9f0e8'); }
          else if (i === 4) drier(c, X - 4, Y - 30, .62, 0); else if (i === 5) { c.strokeStyle = '#33405a'; c.lineWidth = 9; c.beginPath(); c.arc(X, Y - 34, 24, Math.PI, 0); c.stroke(); box(c, X - 32, Y - 38, 16, 32, 7, '#5f86d0'); box(c, X + 16, Y - 38, 16, 32, 7, '#5f86d0'); }
          else { box(c, X - 30, Y - 62, 60, 60, 6, '#8b6fce'); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(X - 20, Y - 46, 40, 18); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(X - 30, Y - 62, 9, 60); }
          box(c, X - 17, Y + 1, 34, 12, 2, '#fff'); c.fillStyle = '#d8443f'; c.fillRect(X - 10, Y + 5, 20, 4); } } });
      box(c, 232, 16, 316, 74, 20, '#c94f2c'); box(c, 240, 23, 300, 60, 15, '#ee7a45'); sign(c, 'Cambios y devoluciones', 390, 54, 27, '#fff8ea', 274); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .55, .5); lit(c, () => [130, 650].forEach((x, i) => glow(c, x + cam.px * .6, 40, 260, '255,226,160', .3 + Math.sin(t * 1.1 + i * 2) * .03))); },
      front(c, t, cam, s) { counter(c, H, top, cam, ['#fff3e2', '#f6d9b6', '#dfae7c', '#d9743f', '#8f3d22']);
        flat(c, 96, top + 34, 92); box(c, 26, top - 38, 142, 70, 12, grad(c, 0, top - 38, 0, top + 32, ['#59657c', '#333d50'])); c.save(); c.translate(98, top - 44); c.rotate(-.06); box(c, -58, -58, 116, 66, 9, '#2a3344'); box(c, -50, -51, 100, 50, 5, grad(c, 0, -51, 0, 0, ['#b9f0e2', '#6fc9c2'])); c.fillStyle = '#1f5a5a'; c.font = FONT(25); c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText('24,90', 42, -25); c.restore(); for (let i = 0; i < 9; i++) box(c, 40 + (i % 3) * 22, top - 26 + Math.floor(i / 3) * 16, 16, 11, 3, i === 8 ? '#6fd49a' : '#dfe5ee'); box(c, 118, top - 22, 36, 42, 5, '#1f2735'); c.fillStyle = '#fff'; c.fillRect(110, top - 48, 30, 14);
        if (s.item > .01) { const q = s.item; c.translate(-92, 0); flat(c, 398, top + 34, 86 * clamp(q), .26); drier(c, lerp(760, 404, q), top - 6 - Math.sin(clamp(q) * Math.PI) * 70, 1.05, 1.32 - .1 * q); c.strokeStyle = '#4a3650'; c.lineWidth = 6; c.lineCap = 'round'; c.globalAlpha = clamp(q * 2 - 1); c.beginPath(); c.moveTo(328, top + 18); c.bezierCurveTo(286, top + 40, 300, top + 60, 334, top + 52); c.bezierCurveTo(372, top + 44, 360, top + 66, 324, top + 64); c.stroke(); c.globalAlpha = 1; c.translate(92, 0); } c.restore(); }, dust: '255,240,205' }; };
}
// ---- an empty flat full of light, and who lives there already
function flatOf() {
  return (H, k) => { const W = 780, M = 80, G = H * .76, wy = Math.min(52, H * .06), wh = G - wy - H * .10;
    const far = layer(W, H, M, k, 1.4, c => { c.fillStyle = grad(c, 0, -M, W, H, ['#fff6ea', '#fdebd8', '#f2d3bb']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.strokeStyle = 'rgba(190,140,110,.35)'; c.lineWidth = 3; [[-40, 150], [630, 190]].forEach(([x, w]) => { c.strokeRect(x, wy, w, wh); c.strokeRect(x + 12, wy + 12, w - 24, wh - 24); });
      pane(c, 150, wy, 440, wh, 8, ['#ffffff', '#d9c4b4'], [2, 1], () => { madrid(c, 150, wy, 440, wh, ['#4fa8e8', '#a5dcf4', '#e9f5ec', '#ffe7bf'], .62, .84); glow(c, 520, wy + 46, 190, '255,248,210', 1); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(520, wy + 50, 24, 0, TAU); c.fill(); const y = wy + wh * .80; c.strokeStyle = '#3f3a48'; c.lineWidth = 5; c.beginPath(); c.moveTo(150, y); c.lineTo(590, y); c.moveTo(150, wy + wh - 8); c.lineTo(590, wy + wh - 8); c.stroke(); c.lineWidth = 3; for (let x = 158; x < 590; x += 20) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, wy + wh); c.stroke(); } for (let i = 0; i < 26; i++) { c.fillStyle = ['#f2566b', '#ffd05a', '#ff8fa8', '#6fb35c'][i % 4]; c.beginPath(); c.arc(160 + i * 17, y - 4 - (i * 7 % 13), 8, 0, TAU); c.fill(); } }); c.fillStyle = '#e9d9c9'; [[352, 14], [374, 14]].forEach(([x]) => box(c, x, wy + wh * .55, 9, 34, 4, '#d9a64e'));
      c.fillStyle = grad(c, 0, G, 0, H + M, ['#e7b27c', '#cf9058', '#9d6238']); c.fillRect(-M, G, W + 2 * M, H); box(c, -M, G - 26, W + 2 * M, 28, 2, '#ffffff'); c.fillStyle = 'rgba(120,70,40,.2)'; c.fillRect(-M, G + 2, W + 2 * M, 8); for (let r = 0; r < 9; r++) { const y = G + 6 + r * r * 3 + r * 10, h = 14 + r * 6; for (let x = -M - (r % 3) * 60; x < W + M; x += 150 + r * 14) { c.fillStyle = ['rgba(255,226,180,.20)', 'rgba(110,55,25,.13)', 'rgba(255,240,210,.10)'][(r + Math.floor(x / 90) + 9) % 3]; c.fillRect(x, y, 146 + r * 14, h); } c.fillStyle = 'rgba(100,50,25,.22)'; c.fillRect(-M, y, W + 2 * M, 2); }
      c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = 'rgba(255,230,170,.55)'; [[230, 150], [420, 160]].forEach(([x, w]) => { c.beginPath(); c.moveTo(x, G + 6); c.lineTo(x + w, G + 6); c.lineTo(x + w - 60, H + M); c.lineTo(x - 150, H + M); c.fill(); }); c.restore();
      frameOn(c, 652, wy + wh * .16, 104, 134, '#d9a64e', (x, y, w, h) => hills(c, x, y, w, h)); });
    const carton = (c, x, y, w, h, s) => { flat(c, x + w / 2, y, w * .62); box(c, x, y - h, w, h, 5, grad(c, x, 0, x + w, 0, ['#e6b27a', '#cf9257', '#a86c3a'])); c.fillStyle = '#f0cc9c'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - 20, y - h - 22); c.lineTo(x + w * .5, y - h - 14); c.lineTo(x + w * .5, y - h); c.fill(); c.fillStyle = '#d9a66c'; c.beginPath(); c.moveTo(x + w, y - h); c.lineTo(x + w + 20, y - h - 20); c.lineTo(x + w * .5, y - h - 14); c.lineTo(x + w * .5, y - h); c.fill(); c.fillStyle = 'rgba(255,240,205,.6)'; c.fillRect(x + w * .42, y - h, w * .16, h * .55); if (s) sign(c, s, x + w / 2, y - h * .26, 23, 'rgba(110,55,25,.75)', w - 18); };
    const curtain = (c, x, s, t) => { c.save(); c.translate(x, wy - 34); const w = 92, n = 6, sw = q => Math.sin(t * .9 + q * 2 + (s > 0 ? 0 : 1.5)) * 11 * q; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * w, 0); c.bezierCurveTo(s * w, wh * .4, s * (w - 14) + sw(.6), wh * .7, s * (w + 10) + sw(1), wh + 30); c.lineTo(s * -14 + sw(1) * 1.4, wh + 34); c.bezierCurveTo(sw(.6), wh * .7, 0, wh * .4, 0, 0); c.fillStyle = grad(c, 0, 0, s * w, 0, ['rgba(255,255,255,.72)', 'rgba(255,248,238,.93)', 'rgba(255,240,226,.96)']); c.fill(); c.strokeStyle = 'rgba(205,165,140,.4)'; c.lineWidth = 4; for (let i = 1; i < n; i++) { const X = s * w * i / n; c.beginPath(); c.moveTo(X, 4); c.bezierCurveTo(X, wh * .4, X + sw(.6), wh * .7, X + sw(1), wh + 28); c.stroke(); } c.restore(); };
    const cat = (c, x, y, z, col, t, f, q) => { if (q < .02) return; c.save(); c.translate(x, y + (1 - q) * 70); c.scale(z, z); const nod = Math.sin(t * .9 + f) * .07; c.strokeStyle = col[1]; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, -8); c.bezierCurveTo(56, -8, 56 + Math.sin(t * 1.6 + f) * 10, -40, 46 + Math.sin(t * 1.6 + f) * 16, -58); c.stroke(); c.fillStyle = grad(c, 0, -60, 0, 0, col); c.beginPath(); c.moveTo(-28, 0); c.bezierCurveTo(-34, -40, -16, -60, 0, -60); c.bezierCurveTo(18, -60, 36, -36, 30, 0); c.fill(); c.translate(-2, -66); c.rotate(nod); c.beginPath(); c.moveTo(-25, -8); c.lineTo(-24, -38); c.lineTo(-7, -24); c.lineTo(8, -24); c.lineTo(24, -38); c.lineTo(25, -8); c.bezierCurveTo(28, 20, -28, 20, -25, -8); c.fill(); const b = Math.sin(t * .7 + f * 2) > .96 ? .1 : 1; c.fillStyle = '#fff4c0'; [-10, 10].forEach(e => { c.beginPath(); c.ellipse(e, -6, 5.4, 6 * b, 0, 0, TAU); c.fill(); }); c.fillStyle = '#22141c'; [-10, 10].forEach(e => { c.beginPath(); c.ellipse(e, -6, 2.4, 5.2 * b, 0, 0, TAU); c.fill(); }); c.fillStyle = '#ff9aa6'; c.beginPath(); c.ellipse(0, 2, 3.6, 2.4, 0, 0, TAU); c.fill(); c.restore(); };
    const cl = cloudImg(k); return { M, top: H, back(c, t, cam, s) { lay(c, far, W, H, M, cam, .5); c.save(); c.beginPath(); c.rect(156 + cam.px * .5, wy + cam.py * .5, 428, wh * .42); c.clip(); c.globalAlpha = .9; clouds(c, cl, t * 1.3, cam); c.restore(); c.save(); c.translate(cam.px * .55, cam.py * .5); curtain(c, 138, 1, t); curtain(c, 602, -1, t); const q = clamp(s.item, 0, 1.1); c.save(); c.beginPath(); c.rect(150, 0, 440, wy + wh - 2); c.clip(); cat(c, 350, wy + wh - 4, .92, ['#ffb566', '#e07f34'], t, 0, q); cat(c, 412, wy + wh - 4, .8, ['#5b5568', '#322d3c'], t, 2, clamp(q * 1.3 - .3)); cat(c, 462, wy + wh - 4, .86, ['#ffffff', '#d5d3dd'], t, 4, clamp(q * 1.6 - .6)); c.restore(); c.restore();
        c.save(); c.translate(cam.px * .8, cam.py * .7); carton(c, -40, G + 40, 128, 96); carton(c, -20, G - 56, 92, 66); carton(c, 694, G + 52, 140, 104, 'cocina'); plant(c, 392, G + 8, .74, ['#8ccf6a', '#5aa650', '#2f6d3a']); c.restore(); },
      front(c, t, cam) { lit(c, () => { const g = c.createLinearGradient(560, 0, 160, H); g.addColorStop(0, 'rgba(255,236,190,.34)'); g.addColorStop(1, 'rgba(255,220,160,0)'); c.fillStyle = g; [[0, 150], [210, 110]].forEach(([o, w]) => { c.beginPath(); c.moveTo(620 - o + cam.px, -40); c.lineTo(620 - o + w + cam.px, -40); c.lineTo(300 - o + w, H); c.lineTo(110 - o, H); c.fill(); }); }); dim(c, H, '120,60,40', .26); }, dust: '255,244,210' }; };
}
// ---- the doctor's room
function clinicOf() {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(150, H * .20);
    const far = layer(W, H, M, k, 2, c => { c.fillStyle = grad(c, 0, -M, 0, H, ['#d6f0f2', '#eefaf8', '#bfe3e4']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.fillStyle = 'rgba(90,170,175,.28)'; c.fillRect(-M, H * .62, W + 2 * M, H); c.fillStyle = '#fff'; c.fillRect(-M, H * .62 - 8, W + 2 * M, 9);
      pane(c, 500, 40, 300, H * .42, 10, ['#ffffff', '#a9cfd2'], [2, 1], () => { c.fillStyle = grad(c, 0, 40, 0, 40 + H * .42, ['#8fd0f0', '#d8f1f0', '#fff3d2']); c.fillRect(500, 40, 300, H * .42); [[520, .7], [620, 1], [740, .85]].forEach(([x, z], i) => bush(c, x, 40 + H * .40, 74 * z, ['#a9dc8b', '#6cb566', '#418a55'])); c.fillStyle = 'rgba(255,255,255,.62)'; for (let y = 40; y < 40 + H * .20; y += 17) c.fillRect(500, y, 300, 11); });
      // letters to read, a poster of a heart
      box(c, 330, 34, 116, 190, 8, '#ffffff'); c.fillStyle = 'rgba(40,90,100,.16)'; c.fillRect(330, 224, 116, 6); ['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'].forEach((s, i) => sign(c, s, 388, 64 + i * 36 - i * i * 2, [42, 30, 23, 17, 13][i], '#2f4a58', 100));
      box(c, -46, 40, 190, 230, 10, '#fff'); c.save(); c.translate(49, 156); c.fillStyle = grad(c, -50, -60, 50, 70, ['#ff9a90', '#e14f58', '#a92d44']); c.beginPath(); c.moveTo(0, 66); c.bezierCurveTo(-92, 6, -66, -66, -26, -58); c.bezierCurveTo(-8, -56, 0, -42, 0, -34); c.bezierCurveTo(0, -42, 10, -58, 28, -58); c.bezierCurveTo(68, -62, 90, 8, 0, 66); c.fill(); c.strokeStyle = '#7fb4e0'; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, -40); c.bezierCurveTo(-6, -84, 34, -90, 42, -66); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-46, -22); c.quadraticCurveTo(-52, 4, -30, 26); c.stroke(); c.restore(); c.fillStyle = '#b7d3d6'; [[250, 90], [84, 0]].forEach(([y, w], i) => i || c.fillRect(0, y, w, 6));
      box(c, 172, H * .34, 150, 14, 4, '#ffffff'); c.fillStyle = 'rgba(40,90,100,.18)'; c.fillRect(172, H * .34 + 14, 150, 8); [['#ff8d7a', 182, 40], ['#7fc6ee', 214, 54], ['#ffd36b', 246, 36], ['#93d8b0', 280, 48]].forEach(([z, x, h]) => { box(c, x, H * .34 - h, 26, h, 6, z); box(c, x + 3, H * .34 - h - 8, 20, 11, 3, '#fff'); }); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .55, .5); lit(c, () => glow(c, 660 + cam.px * .6, 120, 330, '255,250,220', .28)); },
      front(c, t, cam, s) { counter(c, H, top, cam, ['#ffffff', '#ecf6f6', '#c7dfe1', '#7fbfc3', '#437f88']); flat(c, 82, top + 36, 96); box(c, 60, top - 8, 46, 40, 4, '#c5d3da'); box(c, -8, top - 122, 180, 122, 13, '#33475a'); box(c, 2, top - 112, 160, 98, 6, '#0f2b36');   // the heart, drawn as it beats
        c.save(); c.beginPath(); c.rect(2, top - 112, 160, 98); c.clip(); c.strokeStyle = 'rgba(120,230,210,.14)'; c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(2 + i * 20, top - 112); c.lineTo(2 + i * 20, top); c.moveTo(2, top - 108 + i * 16); c.lineTo(162, top - 108 + i * 16); c.stroke(); } const p = (t * 62) % 190, beat = x => { const q = ((x % 78) + 78) % 78; return q < 6 ? -4 : q < 10 ? 6 : q < 15 ? -40 : q < 20 ? 17 : q < 30 ? 0 : q < 42 ? -8 * Math.sin((q - 30) / 12 * Math.PI) : 0; }; c.lineJoin = 'round'; c.lineWidth = 4; for (let i = 0; i < 80; i++) { const d = p - i * 2; if (d < 0 || d > 162) continue; c.strokeStyle = `rgba(110,245,200,${(1 - i / 80)})`; c.beginPath(); c.moveTo(2 + d, top - 58 + beat(d)); c.lineTo(4 + d, top - 58 + beat(d + 2)); c.stroke(); } if (p < 162) { c.fillStyle = '#d8ffef'; c.beginPath(); c.arc(2 + p, top - 58 + beat(p), 5, 0, TAU); c.fill(); } c.restore();
        flat(c, 394, top + 36, 76); c.save(); c.translate(392, top + 24); box(c, -56, -14, 112, 20, 6, '#f2b45a'); box(c, -50, -20, 100, 12, 3, '#fff'); c.rotate(-.2); box(c, 0, -34, 70, 8, 4, '#3f7fcf'); c.restore(); plant(c, 246, top - 8, .56, ['#a5dc8a', '#5fae5f', '#2f7a4a']); c.restore(); }, dust: '225,255,250' }; };
}
// ---- on the phone: two rooms, a slanted line between them
const SPLIT = [404, 376];
const half = (c, i, H, x) => { c.beginPath(); if (i) { c.moveTo(SPLIT[0] + x, -200); c.lineTo(1100, -200); c.lineTo(1100, H + 200); c.lineTo(SPLIT[1] + x, H + 200); } else { c.moveTo(-300, -200); c.lineTo(SPLIT[0] + x, -200); c.lineTo(SPLIT[1] + x, H + 200); c.lineTo(-300, H + 200); } c.closePath(); };
function seam(c, H, x, t) {   // the line between them hums along
  c.save(); lit(c, () => { c.lineCap = 'round'; c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 34; c.beginPath(); c.moveTo(SPLIT[0] + x, -60); c.lineTo(SPLIT[1] + x, H + 60); c.stroke(); }); c.strokeStyle = '#fffaf0'; c.lineWidth = 11; c.beginPath(); c.moveTo(SPLIT[0] + x, -200); c.lineTo(SPLIT[1] + x, H + 200); c.stroke();
  c.save(); half(c, 0, H, x - 22); c.restore(); for (let i = 0; i < 7; i++) { const q = ((t * .13 + i / 7) % 1), y = H * (1.05 - q * 1.1), X = lerp(SPLIT[0], SPLIT[1], clamp((y + 200) / (H + 400))) + x + Math.sin(t * 2 + i * 1.7) * 3, a = Math.sin(q * Math.PI); c.globalAlpha = a; lit(c, () => glow(c, X, y, 30, i % 2 ? '255,190,120' : '140,215,255', .8)); c.fillStyle = i % 2 ? '#ffb56a' : '#7cc7f0'; c.beginPath(); c.arc(X, y, 5.5, 0, TAU); c.fill(); } c.restore();
}
const nook = (c, W, H, M) => {   // his living room in the morning
  c.fillStyle = grad(c, 0, -M, 0, H, ['#ffd9a8', '#ffc58c', '#e88f68']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); for (let x = -60; x < 420; x += 44) { c.fillStyle = 'rgba(255,244,214,.24)'; c.fillRect(x, -M, 20, H + 2 * M); }
  [[60, 1], [186, 2], [312, 3]].forEach(([y, s]) => { box(c, -50, y + 20, 196, 13, 4, '#9a5a3c'); c.fillStyle = 'rgba(90,40,30,.2)'; c.fillRect(-46, y + 33, 188, 9); books(c, -44, y + 20, 160 - s * 18, s * 3, 74); }); plant(c, 124, 176, .42, ['#8ccf6a', '#5aa650', '#2f6d3a']); frameOn(c, 268, 36, 104, 128, '#fff6e6', (x, y, w, h) => hills(c, x, y, w, h));
  box(c, -70, H * .60, 520, H, 40, grad(c, 0, H * .6, 0, H, ['#4fa49c', '#2c7a78', '#1c5456'])); box(c, -50, H * .60 + 16, 480, 60, 26, 'rgba(255,255,255,.12)'); };
const desk = (c, W, H, M) => {   // her desk by the window, the city behind
  c.fillStyle = grad(c, 0, -M, 0, H, ['#a9c6e8', '#c9dcf2', '#8fa9d3']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); pane(c, 452, 30, 380, H * .46, 10, ['#f7fafe', '#8ea6c9'], [2, 1], () => { madrid(c, 452, 30, 380, H * .46, ['#58aeec', '#b5e0f4', '#fff0cd'], .74, .96); }); box(c, -M, H * .60, W + 2 * M, H, 0, grad(c, 0, H * .6, 0, H, ['#7f94c4', '#576a9c'])); c.fillStyle = '#eaf1fb'; c.fillRect(-M, H * .60, W + 2 * M, 9); };
const hall = (c, W, H, M) => {   // the call centre: others at work, clocks
  c.fillStyle = grad(c, 0, -M, 0, H, ['#bfe9ee', '#e2f7f5', '#8fcfd6']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); [[24, 78, 'Madrid', 9.4], [156, 70, 'Lima', 3.4], [282, 78, 'México', 2.4]].forEach(([x, y, n, a]) => { c.fillStyle = 'rgba(20,90,100,.2)'; c.beginPath(); c.arc(x + 4, y + 7, 42, 0, TAU); c.fill(); c.fillStyle = '#2f97ae'; c.beginPath(); c.arc(x, y, 42, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 34, 0, TAU); c.fill(); c.strokeStyle = '#24414d'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20, y - 16); c.stroke(); sign(c, n, x, y + 60, 18, '#1b6478', 90); });
  [[-20, H * .40, .8], [330, H * .38, .72]].forEach(([x, y, z], i) => { c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = ['#5a3527', '#a5552f'][i]; c.beginPath(); c.arc(0, -30, 46, 0, TAU); c.fill(); c.fillStyle = '#ffd8bb'; c.beginPath(); c.ellipse(4, -20, 36, 42, 0, 0, TAU); c.fill(); c.strokeStyle = '#23303f'; c.lineWidth = 9; c.beginPath(); c.arc(0, -30, 50, Math.PI, 0); c.stroke(); c.fillStyle = '#2f97ae'; c.beginPath(); c.roundRect(-74, 22, 148, 200, 50); c.fill(); box(c, -10, 60, 150, 104, 9, '#33475a'); box(c, -2, 68, 134, 82, 5, '#9fe6ea'); c.restore(); }); c.fillStyle = grad(c, 0, H * .56, 0, H, ['#4aa9b4', '#1f6f80']); c.fillRect(-M, H * .56, W + 2 * M, H); c.fillStyle = '#e8fbfa'; c.fillRect(-M, H * .56, W + 2 * M, 9); };
const loft = (c, W, H, M) => {   // his room in the evening
  c.fillStyle = grad(c, 0, -M, 0, H, ['#6b5a9e', '#8a6aa8', '#5a4586']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); pane(c, 640, 34, 210, H * .40, 10, ['#f3e4d6', '#7a5a8c'], [2, 2], () => { c.fillStyle = grad(c, 0, 34, 0, 34 + H * .4, ['#2a2c66', '#6b4a92', '#e98a86']); c.fillRect(640, 34, 210, H * .4); for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,248,220,.8)'; c.beginPath(); c.arc(646 + (i * 53) % 200, 42 + (i * 29) % (H * .2), 1.8, 0, TAU); c.fill(); } }); frameOn(c, 448, 34, 88, 112, '#f3e4d6', (x, y, w, h) => hills(c, x, y, w, h)); box(c, 420, 214, 150, 12, 4, '#d99a5c'); books(c, 428, 214, 130, 4, 58); glow(c, 470, 330, 320, '255,196,120', .5); c.fillStyle = grad(c, 0, H * .62, 0, H, ['#d98a5a', '#8d4c3e']); c.fillRect(-M, H * .62, W + 2 * M, H); };
function phoneOf(two) {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(120, H * .16), A = layer(W, H, M, k, 2.2, c => (two ? hall : nook)(c, W, H, M)), B = layer(W, H, M, k, 2.2, c => (two ? loft : desk)(c, W, H, M));
    const strip = (c, i, H, col, cam, f) => { c.save(); half(c, i, H, cam.px * .3); c.clip(); nearly(c, cam, () => { c.fillStyle = 'rgba(40,20,30,.24)'; c.fillRect(-140, top - 12, 1060, 14); c.fillStyle = grad(c, 0, top, 0, top + 56, [col[0], col[1]]); c.fillRect(-140, top, 1060, 56); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-140, top, 1060, 4); c.fillStyle = grad(c, 0, top + 56, 0, H + 40, [col[2], col[3]]); c.fillRect(-140, top + 56, 1060, 240); f(); }); c.restore(); };
    return { M, top, clip: (c, i, cam) => { half(c, i, H, cam.px * .3); c.clip(); }, back(c, t, cam) { [A, B].forEach((im, i) => { c.save(); half(c, i, H, cam.px * .3); c.clip(); lay(c, im, W, H, M, cam, .5); if (!two && !i) lit(c, () => glow(c, 380, 60, 360, '255,240,190', .4)); c.restore(); }); },
      front(c, t, cam, s) {
        if (two) { strip(c, 0, H, ['#ffffff', '#cfe9ec', '#5fb4c0', '#2f7f90'], cam, () => { box(c, 30, top - 66, 120, 78, 9, '#33475a'); box(c, 84, top + 8, 14, 16, 2, '#33475a'); flat(c, 90, top + 24, 60); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(42, top - 54, 60, 6); });
          strip(c, 1, H, ['#e0a06a', '#b87342', '#8d4c3e', '#5a2c30'], cam, () => { const q = clamp(s.item), y = top + 26; flat(c, 590, y + 4, 120, .3); if (q > .01) lit(c, () => glow(c, 590, top - 40, 300, '150,225,255', .55 * q)); c.save(); c.translate(590, y); c.fillStyle = grad(c, 0, -104, 0, 0, ['#e9eef4', '#aab7c6']); c.beginPath(); c.roundRect(-96, -112, 192, 116, 11); c.fill(); c.fillStyle = 'rgba(80,100,125,.35)'; c.beginPath(); c.arc(0, -54, 12, 0, TAU); c.fill(); if (q > .01) { c.fillStyle = `rgba(200,245,255,${q * .9})`; c.beginPath(); c.arc(0, -54, 12, 0, TAU); c.fill(); lit(c, () => glow(c, 0, -54, 60, '160,235,255', q)); } box(c, -112, -2, 224, 12, 6, '#c9d3de'); c.restore(); }); }
        else { strip(c, 0, H, ['#c98a5a', '#a5653c', '#7d4630', '#4f2a24'], cam, () => drawCup(c, 90, top + 10, .82, t, 1)); strip(c, 1, H, ['#ffffff', '#d9e4f4', '#8fa6d6', '#5a70a6'], cam, () => { flat(c, 700, top + 30, 74); box(c, 646, top + 2, 110, 24, 4, '#f2b45a'); box(c, 652, top - 8, 98, 14, 3, '#fff'); box(c, 658, top - 20, 88, 14, 3, '#e9768a'); plant(c, 470, top - 18, .5, ['#a5dc8a', '#5fae5f', '#2f7a4a']); }); }
        seam(c, H, cam.px * .3, t); dim(c, H, '50,30,60', .26); }, dust: '255,240,215' }; };
}
// ---- the restaurant in the evening. 1: a cold soup and an icy bread; 2: friends at the table
function restaurantOf(v) {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(160, H * .17), G = H * .62;
    const far = layer(W, H, M, k, 2.4, c => { c.fillStyle = grad(c, 0, -M, 0, H, v === 1 ? ['#4a2333', '#8d4440', '#c9785a', '#7a3a38'] : ['#1f3b4a', '#2f6468', '#c08a5c', '#6d3f3a']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); for (let r = 0; r < 26; r++) for (let q = -2; q < 14; q++) { const x = q * 66 + (r % 2 ? 33 : 0); if ((q * 7 + r * 5 + 60) % 3) box(c, x, r * 32 - 40, 60, 26, 4, ['rgba(255,190,140,.12)', 'rgba(60,10,20,.14)', 'rgba(255,214,170,.17)'][(q * 5 + r * 3 + 60) % 3]); }
      // the wine wall
      const wx = v === 1 ? -52 : 566; box(c, wx, 40, 262, H * .46, 10, '#4a241d'); for (let r = 0; r < Math.floor(H * .46 / 62); r++) for (let q = 0; q < 4; q++) { const x = wx + 36 + q * 62, y = 76 + r * 62; c.fillStyle = '#2c1412'; c.beginPath(); c.arc(x, y, 25, 0, TAU); c.fill(); if ((q + r * 3) % 5 !== 2) { c.fillStyle = ['#3f7a55', '#7d2440', '#2f5a48', '#8d5a2c'][(q + r) % 4]; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); c.fillStyle = ['#e8c56d', '#e0463f', '#fff0d0'][(q * 2 + r) % 3]; c.beginPath(); c.arc(x, y, 8, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(x - 8, y - 9, 4, 0, TAU); c.fill(); } }
      const px = v === 1 ? 500 : -40; pane(c, px, 48, 300, H * .40, 12, ['#6b3a2c', '#3f1d1a'], [2, 1], () => { madrid(c, px, 48, 300, H * .40, ['#191f52', '#4a3a86', '#d8747c', '#ffb27d'], .62, .97); c.fillStyle = 'rgba(40,24,80,.46)'; c.fillRect(px, 48, 300, H * .4); for (let i = 0; i < 34; i++) { c.fillStyle = ['#ffe3a0', '#ffd070', '#fff3cf'][i % 3]; c.fillRect(px + (i * 61) % 296, 48 + H * .24 + (i * 37) % (H * .15), 5, 7); } c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(px + 236, 96, 19, 0, TAU); c.fill(); });
      if (v === 1) { box(c, 262, 44, 188, 158, 10, '#5a3024'); box(c, 272, 54, 168, 138, 5, '#22382f'); sign(c, 'Hoy', 356, 80, 27, '#ffe6ad', 140); ['Sopa', 'Paella', 'Tarta'].forEach((s, i) => { sign(c, s, 322, 114 + i * 28, 20, '#f2f7ee', 90); c.fillStyle = 'rgba(242,247,238,.6)'; c.fillRect(372, 112 + i * 28, 42, 3); }); } else { frameOn(c, 300, 44, 180, 124, '#e8c56d', (x, y, w, h) => { c.fillStyle = grad(c, 0, y, 0, y + h, ['#ffe9c8', '#ffc9b0']); c.fillRect(x, y, w, h); [[62, '#3a4260'], [104, '#ffffff']].forEach(([d, z], i) => { c.fillStyle = z; c.beginPath(); c.roundRect(x + d - 21, y + 58, 42, 70, 14); c.fill(); c.fillStyle = '#ffd8bb'; c.beginPath(); c.arc(x + d, y + 42, 17, 0, TAU); c.fill(); c.fillStyle = i ? '#8d4a2c' : '#3a2420'; c.beginPath(); c.arc(x + d, y + 36, 17, Math.PI, 0); c.fill(); }); }); }
      c.fillStyle = grad(c, 0, G, 0, H, ['#7d3a33', '#3f1c22']); c.fillRect(-M, G, W + 2 * M, H); box(c, -M, G - 10, W + 2 * M, 14, 2, '#b5694a'); });
    const bulbs = [[120, 34, 1, 0], [392, 8, 1.12, 1.7], [664, 40, .95, 3.1]];
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); bulbs.forEach(([x, y, z, f], i) => { c.save(); c.translate(x + cam.px * (.7 + i * .05), -60); c.rotate(Math.sin(t * .6 + f) * .02); c.strokeStyle = '#2a1418'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y + 46); c.stroke(); c.translate(0, y + 46); c.scale(z, z); lit(c, () => glow(c, 0, 30, 210, '255,190,100', .72 + Math.sin(t * 1.4 + f) * .03)); box(c, -9, -2, 18, 16, 4, '#d9a64e'); c.fillStyle = 'rgba(255,226,160,.42)'; c.beginPath(); c.ellipse(0, 34, 25, 29, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff0c0'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-9, 40); c.quadraticCurveTo(-7, 18, 0, 34); c.quadraticCurveTo(7, 18, 9, 40); c.stroke(); c.restore(); }); },
      front(c, t, cam, s) { nearly(c, cam, () => {
        c.fillStyle = 'rgba(30,8,14,.36)'; c.fillRect(-140, top - 16, 1060, 22); c.fillStyle = grad(c, 0, top, 0, top + 92, ['#fffaf2', '#f6e8da', '#e2c8b6']); c.fillRect(-140, top, 1060, 92); c.fillStyle = grad(c, 0, top + 92, 0, H + 40, ['#efdccb', '#c59d8d', '#9a6b68']); c.fillRect(-140, top + 80, 1060, H); c.strokeStyle = 'rgba(140,80,80,.20)'; c.lineWidth = 5; for (let x = -100; x < 900; x += 70) { c.beginPath(); c.moveTo(x, top + 96); c.quadraticCurveTo(x + 8, H, x - 4, H + 60); c.stroke(); } c.fillStyle = v === 1 ? '#d8485a' : '#2f8f8a'; c.fillRect(-140, top + 76, 1060, 7);
        // the candle in the middle
        lit(c, () => glow(c, 392, top - 34, 250, '255,196,110', .55 + Math.sin(t * 7) * .02 + Math.sin(t * 11.3) * .02)); flat(c, 392, top + 40, 46); c.fillStyle = grad(c, 362, 0, 422, 0, ['#ffcf8f', '#e2874f']); c.beginPath(); c.moveTo(364, top - 14); c.quadraticCurveTo(392, top - 6, 420, top - 14); c.lineTo(412, top + 38); c.quadraticCurveTo(392, top + 46, 372, top + 38); c.fill(); c.save(); c.translate(392, top - 14); const f = Math.sin(t * 8.1) * .05 + Math.sin(t * 13) * .04; c.transform(1, 0, f, 1, 0, 0); c.scale(1, 1 + Math.sin(t * 9) * .06); c.fillStyle = grad(c, 0, -46, 0, 2, ['#fff6cf', '#ffd35a', '#ff8f3a']); c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(15, -16, 0, 2); c.quadraticCurveTo(-15, -16, 0, -46); c.fill(); c.restore();
        if (v === 1) { bowl(c, 584, top + 42, 1.05); ice(c, 700, top + 48, 1, t); wine(c, 480, top + 40, .92, '#d8efff', t); } else { [[212, '#e2954a'], [566, '#6fae52']].forEach(([x, z], i) => { flat(c, x, top + 46, 86); c.fillStyle = grad(c, 0, top + 26, 0, top + 60, ['#ffffff', '#d9e0ea']); c.beginPath(); c.ellipse(x, top + 40, 84, 16, 0, 0, TAU); c.fill(); for (let q = 0; q < 6; q++) { c.fillStyle = i ? ['#8dbb5a', '#5f9440'][q % 2] : ['#f0b060', '#d98a3a'][q % 2]; c.beginPath(); c.ellipse(x - 46 + q * 19, top + 30 - (q % 2) * 7, 15, 11, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - 50 + q * 19, top + 25 - (q % 2) * 7, 4, 2.6, 0, 0, TAU); c.fill(); } }); wine(c, 318, top + 34, 1, '#9b2242', t); wine(c, 470, top + 34, 1, '#9b2242', t + 1); }
        if (s.cake > .01) drawCake(c, lerp(-190, v === 1 ? 278 : 392, s.cake), top + 30, 1.02, t); }); }, dust: '255,214,150', light: ['rgba(255,170,100,.08)', 'rgba(40,10,30,.38)'] }; };
}
function wine(c, x, y, k, col, t) { c.save(); c.translate(x, y); c.scale(k, k); flat(c, 0, 2, 28); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(0, 0, 24, 5, 0, 0, TAU); c.fill(); c.fillRect(-2.5, -40, 5, 40); c.fillStyle = 'rgba(255,255,255,.22)'; const g = () => { c.beginPath(); c.moveTo(-24, -106); c.bezierCurveTo(-34, -62, -22, -40, 0, -38); c.bezierCurveTo(22, -40, 34, -62, 24, -106); c.closePath(); }; g(); c.fill(); c.save(); g(); c.clip(); const w = Math.sin(t * 1.4) * 1.5; c.fillStyle = col; c.globalAlpha = .9; c.beginPath(); c.moveTo(-40, -72 + w); c.lineTo(40, -72 - w); c.lineTo(40, -30); c.lineTo(-40, -30); c.fill(); c.restore(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -106, 24, 4.5, 0, 0, TAU); c.stroke(); c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-20, -92); c.quadraticCurveTo(-24, -70, -16, -54); c.stroke(); c.restore(); }
function bowl(c, x, y, k) { c.save(); c.translate(x, y); c.scale(k, k); flat(c, 0, 6, 82); c.fillStyle = grad(c, 0, -12, 0, 14, ['#ffffff', '#cfd8e4']); c.beginPath(); c.ellipse(0, 0, 80, 14, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, -60, 0, 60, 0, ['#ffffff', '#e8edf4', '#b9c5d4']); c.beginPath(); c.moveTo(-62, -38); c.bezierCurveTo(-56, 2, -26, 6, 0, 6); c.bezierCurveTo(26, 6, 56, 2, 62, -38); c.fill(); c.fillStyle = '#f7fafd'; c.beginPath(); c.ellipse(0, -38, 62, 14, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, 0, -48, 0, -26, ['#f29a4f', '#d9682f']); c.beginPath(); c.ellipse(0, -37, 53, 10.4, 0, 0, TAU); c.fill(); [[-20, -38, 6], [6, -34, 5], [24, -40, 5.4]].forEach(([a, b, r], i) => { c.fillStyle = ['#7fbf5a', '#ffe3a8', '#5f9f45'][i]; c.beginPath(); c.ellipse(a, b, r * 1.4, r * .55, i, 0, TAU); c.fill(); }); c.strokeStyle = '#c9d3df'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(34, -40); c.lineTo(78, -82); c.stroke(); c.restore(); }
function ice(c, x, y, k, t) {   // a bread with frost on it, cold air falling from it
  c.save(); c.translate(x, y); c.scale(k, k); flat(c, 0, 4, 66); for (let i = 0; i < 6; i++) { const q = (t * .22 + i / 6) % 1; blob(c, -40 + i * 16 + Math.sin(t + i) * 6, -20 + q * 30, 16 + q * 16, 'rgba(214,240,255,A)', Math.sin(q * Math.PI) * .32); } c.fillStyle = grad(c, 0, -52, 0, 4, ['#e9b06c', '#c37d3c', '#8f5426']); c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-76, -34, -34, -56, 0, -54); c.bezierCurveTo(38, -56, 76, -32, 58, 0); c.closePath(); c.fill(); c.strokeStyle = '#f6d9a8'; c.lineWidth = 7; c.lineCap = 'round'; [-28, 0, 28].forEach(a => { c.beginPath(); c.moveTo(a - 9, -36); c.lineTo(a + 9, -20); c.stroke(); }); c.fillStyle = 'rgba(226,246,255,.85)'; c.beginPath(); c.moveTo(-50, -34); c.bezierCurveTo(-30, -58, 32, -60, 52, -32); c.lineTo(46, -18); c.lineTo(38, -32); c.lineTo(26, -12); c.lineTo(14, -36); c.lineTo(0, -20); c.lineTo(-14, -38); c.lineTo(-26, -14); c.lineTo(-36, -34); c.lineTo(-45, -20); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.6; [[-30, -44], [22, -46], [44, -30]].forEach(([a, b], i) => { const s = 7 + Math.sin(t * 2 + i * 2) * 2; for (let j = 0; j < 3; j++) { const g = j * Math.PI / 3 + .3; c.beginPath(); c.moveTo(a - Math.cos(g) * s, b - Math.sin(g) * s); c.lineTo(a + Math.cos(g) * s, b + Math.sin(g) * s); c.stroke(); } }); c.restore(); }
// ---- the office. 1: in the morning; 2: the boss's room, late in the day
function officeOf(v) {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(150, H * .20), late = v === 2;
    const far = layer(W, H, M, k, 2, c => { c.fillStyle = grad(c, 0, -M, 0, H, late ? ['#7a4a58', '#a9665c', '#5f3850'] : ['#dfe9f5', '#f4f8fc', '#c3d3e6']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); if (late) for (let x = -60; x < 860; x += 86) { c.fillStyle = 'rgba(60,20,40,.16)'; c.fillRect(x, -M, 5, H + 2 * M); }
      pane(c, 286, 26, 220, H * .50, 6, late ? ['#c98f63', '#7a4a3c'] : ['#ffffff', '#a9bbd3'], [2, 1], () => { madrid(c, 286, 26, 220, H * .50, late ? ['#4a4a96', '#b0628e', '#ff9a72', '#ffd18a'] : ['#4ea6ea', '#a9daf4', '#eef7f0'], .60, .97); if (late) { glow(c, 440, 26 + H * .34, 160, '255,214,130', .9); } });
      [[-54, 250], [574, 270]].forEach(([x, w], s) => { for (let r = 0; r < 4; r++) { const y = 118 + r * 122; box(c, x, y, w, 13, 4, late ? '#5a3040' : '#ffffff'); c.fillStyle = 'rgba(40,30,60,.16)'; c.fillRect(x + 4, y + 13, w - 8, 9); if ((r + s) % 2 === 0) { for (let i = 0; i < 6; i++) { const X = x + 14 + i * 33, z = ['#e0634f', '#3f8fc9', '#f2b340', '#3f9f8f', '#8b6fce', '#e98fa9'][(i + s * 2 + r) % 6]; box(c, X, y - 76, 28, 76, 4, z); box(c, X + 6, y - 62, 16, 24, 2, 'rgba(255,255,255,.85)'); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(X + 14, y - 18, 5, 0, TAU); c.fill(); } }
        else { books(c, x + 12, y, 92, r + s * 4, 70); if (late) { c.fillStyle = grad(c, x + 130, 0, x + 180, 0, ['#ffe39a', '#d99a2f']); c.beginPath(); c.moveTo(x + 132, y - 70); c.lineTo(x + 180, y - 70); c.quadraticCurveTo(x + 176, y - 30, x + 160, y - 26); c.lineTo(x + 160, y - 12); c.lineTo(x + 174, y - 8); c.lineTo(x + 174, y); c.lineTo(x + 138, y); c.lineTo(x + 138, y - 8); c.lineTo(x + 152, y - 12); c.lineTo(x + 152, y - 26); c.quadraticCurveTo(x + 136, y - 30, x + 132, y - 70); c.fill(); } else { c.save(); c.translate(x + 158, y); plant(c, 0, -34, .5, ['#a5dc8a', '#5fae5f', '#2f7a4a']); c.restore(); } } } }); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); // the clock runs
        const x = 122 + cam.px * .5, y = 56 + cam.py * .5; c.fillStyle = 'rgba(40,30,60,.18)'; c.beginPath(); c.arc(x + 4, y + 6, 38, 0, TAU); c.fill(); c.fillStyle = late ? '#e8c56d' : '#38435f'; c.beginPath(); c.arc(x, y, 38, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 31, 0, TAU); c.fill(); c.lineCap = 'round'; [[late ? 2.4 : -2.6, 14, 5, '#2b333f'], [late ? 1.2 : -1.57, 22, 4, '#2b333f'], [Math.floor(t) * TAU / 60 + smooth((t % 1) * 6) * TAU / 60 - 1.57, 25, 2.4, '#e0463f']].forEach(([a, l, w, z]) => { c.strokeStyle = z; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }); lit(c, () => glow(c, 396 + cam.px * .5, H * .3, late ? 380 : 300, late ? '255,170,110' : '255,250,225', late ? .42 : .3)); },
      front(c, t, cam) { counter(c, H, top, cam, late ? ['#a9664a', '#8a4a38', '#6d352e', '#5a2a2c', '#33161e'] : ['#ffffff', '#e9eef5', '#c9d4e2', '#6d83ab', '#3f5280']); const y = top + 28;
        flat(c, 96, y + 6, 112, .3); c.fillStyle = grad(c, 0, y - 104, 0, y, ['#f3f6fa', '#aeb9c8']); c.beginPath(); c.roundRect(8, y - 108, 176, 108, 10); c.fill(); c.fillStyle = 'rgba(90,110,140,.35)'; c.beginPath(); c.arc(96, y - 54, 11, 0, TAU); c.fill(); box(c, -8, y - 4, 208, 11, 5, '#d3dbe5'); c.save(); c.translate(398, y + 4); flat(c, 6, 2, 78); [[-.1, '#e9eef5'], [.05, '#ffffff']].forEach(([r, z]) => { c.save(); c.rotate(r); c.fillStyle = z; c.beginPath(); c.moveTo(-54, -10); c.lineTo(48, -14); c.lineTo(66, 8); c.lineTo(-66, 10); c.closePath(); c.fill(); c.restore(); }); c.fillStyle = '#aeb9c8'; c.fillRect(-42, -6, 72, 3); c.fillRect(-46, 1, 60, 3); c.rotate(-.3); box(c, 10, -4, 74, 8, 4, late ? '#e8c56d' : '#e0634f'); c.restore();
        if (late) lampOn(c, 268, y + 2, .60, t, 1, ['#3f9a78', '#24604c']); else { c.save(); c.translate(270, y); flat(c, 0, 0, 30); box(c, -22, -48, 44, 48, 7, '#ffcf6b'); c.strokeStyle = '#f0b040'; c.lineWidth = 7; c.beginPath(); c.arc(24, -26, 12, -1.4, 1.4); c.stroke(); [[-10, '#e0634f', -.12], [2, '#3f8fc9', .06], [12, '#3f9f68', .16]].forEach(([a, z, r]) => { c.save(); c.translate(a, -46); c.rotate(r); box(c, -3, -36, 6, 38, 2, z); c.restore(); }); c.restore(); } c.restore(); }, dust: late ? '255,214,160' : '240,248,255', light: late ? ['rgba(255,160,110,.09)', 'rgba(50,15,45,.34)'] : undefined }; };
}
// ---- the flea market
function rastroOf() {
  return (H, k) => { const W = 780, M = 80, top = H - Math.min(150, H * .20), st = streetOf('es')(H, k * .7);
    const mid = layer(W, H, M, k, 1, c => { [-30, 792].forEach(x => { c.fillStyle = grad(c, x, 0, x + 16, 0, ['#c98f5a', '#8a5432']); c.fillRect(x, 60, 16, H); }); c.fillStyle = '#8a5432'; c.fillRect(-M, 116, W + 2 * M, 11);
      // what hangs there: a guitar, frames, a mirror, bird cage, plates
      const hang = (x, y0, y) => { c.strokeStyle = 'rgba(90,50,30,.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 122); c.lineTo(x, y0 + y); c.stroke(); };
      c.save(); c.translate(38, 146); hang(0, 0, 0); c.rotate(.05); box(c, -6, 0, 12, 96, 3, '#6d3f28'); box(c, -11, -14, 22, 24, 4, '#8a5432'); c.fillStyle = grad(c, -44, 0, 44, 0, ['#ffbf6b', '#e08a36', '#a85a22']); c.beginPath(); c.ellipse(0, 114, 31, 30, 0, 0, TAU); c.ellipse(0, 156, 43, 38, 0, 0, TAU); c.fill(); c.fillStyle = '#4a2418'; c.beginPath(); c.arc(0, 128, 13, 0, TAU); c.fill(); box(c, -15, 162, 30, 7, 2, '#4a2418'); c.strokeStyle = 'rgba(255,246,220,.8)'; c.lineWidth = 1.4; [-4, 0, 4].forEach(a => { c.beginPath(); c.moveTo(a, 0); c.lineTo(a, 164); c.stroke(); }); c.restore();
      hang(366, 0, 158); frameOn(c, 324, 156, 84, 104, '#e0b04a', (x, y, w, h) => hills(c, x, y, w, h)); hang(446, 0, 150); c.fillStyle = '#d99a3a'; c.beginPath(); c.ellipse(446, 194, 36, 46, 0, 0, TAU); c.fill(); c.fillStyle = grad(c, 420, 150, 476, 240, ['#eafaff', '#a5d3e8', '#dff4fb']); c.beginPath(); c.ellipse(446, 194, 27, 37, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 6; c.beginPath(); c.moveTo(434, 208); c.lineTo(452, 176); c.stroke();
      c.save(); c.translate(742, 152); hang(0, 0, 0); c.strokeStyle = '#d9a64e'; c.lineWidth = 4; c.beginPath(); c.moveTo(-34, 96); c.lineTo(-34, 40); c.bezierCurveTo(-34, -8, 34, -8, 34, 40); c.lineTo(34, 96); c.closePath(); [-17, 0, 17].forEach(a => { c.moveTo(a, 96); c.lineTo(a, 12 + Math.abs(a) * .5); }); c.stroke(); c.fillStyle = '#4fb0e0'; c.beginPath(); c.ellipse(4, 66, 13, 10, -.4, 0, TAU); c.fill(); c.fillStyle = '#ffc04a'; c.beginPath(); c.arc(-6, 57, 7, 0, TAU); c.fill(); c.restore();
      const y = H * .60; [[176, '#3f7fcf'], [300, '#e0634f'], [470, '#3f9f8f'], [600, '#8b6fce']].forEach(([x, z], i) => { box(c, x, y - 46 - i % 2 * 16, 94, 66 + i % 2 * 16, 6, z); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + 8, y - 38 - i % 2 * 16, 78, 5); }); books(c, 304, y - 62, 80, 3, 50); });
    const awn = paint(W + M * 2, 220, k, .8, c => { c.translate(M, 0); const n = 9, w = (W + 2 * M) / n; for (let i = 0; i < n; i++) { c.fillStyle = ['#2f8f8a', '#fff4de', '#e2674a', '#fff4de'][i % 4]; const x = -M + i * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w, 112); c.quadraticCurveTo(x + w / 2, 160, x, 112); c.closePath(); c.fill(); } c.fillStyle = grad(c, 0, 0, 0, 150, ['rgba(255,255,255,.2)', 'rgba(60,20,40,.22)']); c.fillRect(-M, 0, W + 2 * M, 116); });
    return { M, top, back(c, t, cam) { st.back(c, t, cam); c.fillStyle = 'rgba(255,232,200,.26)'; c.fillRect(-100, -100, 1000, H + 200); lay(c, mid, W, H, M, cam, .7, .6); c.drawImage(awn, -M + cam.px * .85, -70 + Math.sin(t * .8) * 1.8, W + 2 * M, 220); },
      front(c, t, cam, s) { lightFall(c, cam, '255,226,160'); counter(c, H, top, cam, ['#c5485a', '#a5324c', '#7f2140', '#8f2a48', '#4f1430']); c.fillStyle = '#e8c56d'; c.fillRect(-120, top + 66, 1020, 6); for (let x = -120; x < 900; x += 18) { c.beginPath(); c.arc(x, top + 76, 5, 0, TAU); c.fill(); }
        const y = top + 34; flat(c, 82, y, 84); box(c, 14, y - 44, 134, 44, 6, grad(c, 0, y - 44, 0, y, ['#b9764a', '#7a4528'])); c.fillStyle = '#2a1c22'; c.beginPath(); c.ellipse(82, y - 46, 58, 11, 0, 0, TAU); c.fill(); c.save(); c.translate(82, y - 46); c.scale(1, .19); c.rotate(t * 2.6); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 5; [24, 38, 50].forEach(r => { c.beginPath(); c.arc(0, 0, r, .3, 1.3); c.stroke(); }); c.fillStyle = '#e0634f'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.restore(); c.strokeStyle = '#d9a64e'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, y - 48); c.bezierCurveTo(158, y - 84, 132, y - 112, 104, y - 108); c.stroke(); c.fillStyle = grad(c, 20, y - 190, 120, y - 90, ['#ffe39a', '#e5a93a', '#a86a1c']); c.beginPath(); c.moveTo(110, y - 104); c.quadraticCurveTo(76, y - 112, 34, y - 172); c.quadraticCurveTo(66, y - 192, 96, y - 176); c.quadraticCurveTo(112, y - 140, 110, y - 104); c.fill(); c.fillStyle = '#8a5418'; c.beginPath(); c.ellipse(64, y - 178, 33, 11, -.05, 0, TAU); c.fill();
        [0, 1, 2].forEach(i => { const q = (t * .4 + i / 3) % 1; c.globalAlpha = Math.sin(q * Math.PI) * .8; sign(c, i % 2 ? '♪' : '♫', 50 + Math.sin(t * 1.4 + i * 2) * 14 - q * 34, y - 200 - q * 84, 30, ['#e0634f', '#2f8f8a', '#8b6fce'][i], 60); }); c.globalAlpha = 1;
        lampOn(c, 338, y + 6, .92, t, clamp(s.item), ['#ff9a86', '#dd5a55']); c.translate(-34, 6); flat(c, 250, y, 34); c.fillStyle = grad(c, 220, 0, 280, 0, ['#ffffff', '#cfe0f2']); c.beginPath(); c.moveTo(238, y); c.bezierCurveTo(212, y - 34, 224, y - 60, 242, y - 66); c.lineTo(258, y - 66); c.bezierCurveTo(276, y - 60, 288, y - 34, 262, y); c.fill(); c.strokeStyle = '#3f7fcf'; c.lineWidth = 4; c.beginPath(); c.moveTo(224, y - 30); c.quadraticCurveTo(250, y - 18, 276, y - 30); c.stroke(); c.beginPath(); c.arc(250, y - 40, 7, 0, TAU); c.stroke(); c.restore(); }, dust: '255,238,190' }; };
}
// ---- a street in the evening rain, seen from under an awning
function rainOf() {
  return (H, k) => { const W = 780, M = 90, G = H * .66;
    const lit4 = (c, f) => [[-84, 134, .20], [50, 120, .13], [170, 152, .23], [322, 118, .16], [440, 146, .22], [586, 116, .14], [702, 180, .21]].forEach(([x, w, q], a) => { const n = w > 130 ? 3 : 2, gap = w / n, y = H * q; for (let r = 0; y + 34 + r * 88 < G - 112; r++) for (let i = 0; i < n; i++) if ((a * 5 + r * 3 + i * 7) % 5 < 2) f(x + gap * (i + .5) - 16, y + 30 + r * 88); });   // the windows with somebody at home
    const wins = layer(W, H, M, k, .9, c => lit4(c, (X, Y) => { c.fillStyle = grad(c, 0, Y, 0, Y + 38, ['#fff0c0', '#ffc566']); c.fillRect(X, Y, 32, 38); c.fillStyle = 'rgba(120,70,60,.85)'; c.fillRect(X + 14.5, Y, 3, 38); c.fillRect(X, Y + 15, 32, 2.5); }));
    const far = layer(W, H, M, k, 3, c => { c.fillStyle = grad(c, 0, -M, 0, G, ['#1f2a57', '#3d3f7f', '#7a5a94', '#c97f8e']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); STREET.es(c, W, M, G, H); c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = grad(c, 0, -M, 0, G, ['#3a4488', '#6a5f9e', '#a57a9c']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.restore(); lit(c, () => lit4(c, (X, Y) => glow(c, X + 16, Y + 26, 80, '255,150,70', .36)));
      [[-50, '#ff9a5a'], [188, '#ffd27a'], [462, '#ff8a76'], [716, '#8fd8ee']].forEach(([x, z]) => { c.save(); c.globalCompositeOperation = 'screen'; glow(c, x + 46, G - 34, 150, '255,190,110', .9); c.restore(); box(c, x, G - 72, 92, 72, 4, z); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x + 8, G - 64, 10, 56); });
      // the wet ground gives it all back
      c.fillStyle = grad(c, 0, G, 0, H + M, ['#5a4a7a', '#3a3563', '#232549']); c.fillRect(-M, G, W + 2 * M, H); c.save(); c.globalCompositeOperation = 'screen'; c.beginPath(); c.rect(-M, G, W + 2 * M, H + M); c.clip(); [[-4, '255,154,90'], [234, '255,210,122'], [508, '255,138,118'], [762, '143,216,238'], [392, '255,214,140']].forEach(([x, z]) => { c.save(); c.translate(x, G); c.scale(.3, 1); glow(c, 0, 0, (H - G) * .95, z, .95); glow(c, 0, 0, (H - G) * .95, z, .5); c.restore(); }); c.restore(); });
    const awn = paint(W + M * 2, 200, k, .7, c => { c.translate(M, 0); const n = 13, w = (W + 2 * M) / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#f5e6da' : '#b03a55'; const x = -M + i * w; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w, 100); c.arc(x + w / 2, 100, w / 2, 0, Math.PI); c.closePath(); c.fill(); } c.fillStyle = grad(c, 0, 0, 0, 150, ['rgba(30,20,70,.55)', 'rgba(40,20,70,.22)']); c.fillRect(-M, 0, W + 2 * M, 100); });
    const drops = Array.from({ length: 90 }, (_, i) => ({ x: (i * 167) % 980 - 100, y: (i * 251) % 1200, z: .5 + (i * 37 % 50) / 60 })), rain = (c, t, near) => { c.lineCap = 'round'; drops.forEach((d, i) => { if ((i % 5 === 0) !== near) return; const v = (near ? 1250 : 820) * d.z + 260, y = (d.y + t * v) % (H + 160) - 80, x = d.x - y * .10, l = (near ? 54 : 34) * d.z; c.strokeStyle = `rgba(200,222,255,${near ? .26 : .34 * d.z})`; c.lineWidth = near ? 3.4 : 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * .1, y + l); c.stroke(); }); };
    return { M, top: H, back(c, t, cam) { lay(c, far, W, H, M, cam, .4); lay(c, wins, W, H, M, cam, .4); // the lamp post
        const x = 392 + cam.px * .62; c.fillStyle = '#231d3f'; c.fillRect(x - 6, 150, 12, G - 110); box(c, x - 15, G + 26, 30, 20, 5, '#231d3f'); box(c, x - 26, 92, 52, 62, 9, '#231d3f'); lit(c, () => glow(c, x, 122, 300, '255,206,120', .85 + Math.sin(t * 3) * .02)); box(c, x - 18, 100, 36, 46, 6, '#ffeeb8'); c.fillStyle = '#231d3f'; c.beginPath(); c.moveTo(x - 34, 94); c.lineTo(x, 70); c.lineTo(x + 34, 94); c.fill();
        if (!reduced) { rain(c, t, false); rain(c, t * .94, true); } for (let i = 0; i < 12; i++) { const q = (t * 1.1 + i * .37) % 1, X = (i * 193) % 860 - 40 + cam.px * .5, y = G + 26 + (i * 71) % Math.max(40, H - G - 40); c.strokeStyle = `rgba(214,226,255,${(1 - q) * .6})`; c.lineWidth = 2.6; c.beginPath(); c.ellipse(X, y, 6 + q * 32, 1.6 + q * 7, 0, 0, TAU); c.stroke(); } },
      front(c, t, cam) { c.drawImage(awn, -M + cam.px * 1.2, -62 + Math.sin(t * .9) * 1.4, W + 2 * M, 200); for (let i = 0; i < 9; i++) { const q = (t * .8 + i * .43) % 1, X = -10 + i * 98 + cam.px * 1.2; c.fillStyle = `rgba(220,235,255,${.85 * (1 - q)})`; const y = 74 + q * q * 120; c.beginPath(); c.ellipse(X, y, 3.4, 6 + q * 5, 0, 0, TAU); c.fill(); } lit(c, () => glow(c, 392 + cam.px * .6, 120, 460, '255,190,120', .22)); dim(c, H, '20,16,56', .42); }, dust: '190,215,255', light: ['rgba(110,120,220,.12)', 'rgba(18,14,54,.40)'] }; };
}
// ---- the beach at night, the moon on the water
function beachOf() {
  return (H, k) => { const W = 780, M = 90, B = H * .46, G = H * .66;
    const sky = layer(W, H, M, k * .8, 0, c => { c.fillStyle = grad(c, 0, -M, 0, B, ['#151a4c', '#3a2f7a', '#8a4f98', '#f08a86', '#ffc58a']); c.fillRect(-M, -M, W + 2 * M, B + M + 4); glow(c, 390, B, 460, '255,190,130', .7); c.fillStyle = 'rgba(60,34,92,.75)'; c.beginPath(); c.moveTo(-M, B + 2); c.bezierCurveTo(20, B - 60, 110, B - 40, 210, B + 2); c.moveTo(610, B + 2); c.bezierCurveTo(700, B - 34, 800, B - 74, W + M, B - 60); c.lineTo(W + M, B + 2); c.fill(); for (let i = 0; i < 16; i++) { c.fillStyle = '#ffdf9a'; c.fillRect(i % 2 ? 30 + i * 9 : 680 + i * 10, B - 8 - (i * 5 % 14), 3.4, 3.4); } });
    const sand = layer(W, H, M, k, .6, c => { c.fillStyle = grad(c, 0, G, 0, H + M, ['#d9a48c', '#a5707a', '#5f3f62']); c.beginPath(); c.moveTo(-M, G + 30); c.bezierCurveTo(180, G - 14, 480, G + 34, W + M, G + 2); c.lineTo(W + M, H + M); c.lineTo(-M, H + M); c.fill(); for (let i = 0; i < 120; i++) { c.fillStyle = i % 2 ? 'rgba(255,226,196,.25)' : 'rgba(70,30,60,.16)'; c.beginPath(); c.ellipse((i * 131) % 940 - 80, G + 44 + (i * 67) % Math.max(40, H - G), 5 + i % 4, 1.8, 0, 0, TAU); c.fill(); } [[372, G + 74, .1], [404, G + 100, .3], [380, G + 134, -.1]].forEach(([x, y, r]) => { c.fillStyle = 'rgba(80,40,70,.3)'; c.beginPath(); c.ellipse(x, y, 13, 6, r, 0, TAU); c.fill(); }); });
    const stars = Array.from({ length: 46 }, (_, i) => [(i * 211) % 940 - 80, (i * 89) % (B * .72) - 10, 1.2 + (i % 4) * .6, i * 1.3]); let began = 0;
    return { M, top: H, back(c, t, cam, s) { lay(c, sky, W, H, M, cam, .1); stars.forEach(([x, y, r, f]) => { c.globalAlpha = .45 + .5 * Math.sin(t * 1.3 + f); c.fillStyle = '#fff8e0'; c.beginPath(); c.arc(x + cam.px * .1, y, r, 0, TAU); c.fill(); }); c.globalAlpha = 1;
        const mx = 396 + cam.px * .12, my = Math.max(70, B * .30); lit(c, () => glow(c, mx, my, 260, '255,240,205', .85)); c.fillStyle = grad(c, mx - 40, my - 40, mx + 40, my + 40, ['#fffdf2', '#ffeec4']); c.beginPath(); c.arc(mx, my, 41, 0, TAU); c.fill(); c.fillStyle = 'rgba(214,180,150,.35)'; [[-13, -8, 9], [12, 9, 12], [-6, 18, 6], [16, -15, 5]].forEach(([a, b, r]) => { c.beginPath(); c.arc(mx + a, my + b, r, 0, TAU); c.fill(); });
        // a falling star
        if (s.item > .02) { if (!began) began = t; const u = (t - began) % 4.6, q = u / 1.25; if (q < 1) { const x = lerp(690, 150, q) + cam.px * .1, y = lerp(16, B * .46, q * .9 + q * q * .1), a = Math.sin(q * Math.PI); lit(c, () => { const g = c.createLinearGradient(x, y, x + 190, y - B * .16); g.addColorStop(0, `rgba(255,250,220,${a})`); g.addColorStop(1, 'rgba(255,220,180,0)'); c.strokeStyle = g; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 190, y - B * .16); c.stroke(); glow(c, x, y, 90, '255,248,215', a); }); c.fillStyle = `rgba(255,255,245,${a})`; star(c, x, y, 17, t * 5); } } else began = 0;
        // the sea: its glitter under the moon, then the waves that roll in
        const X = cam.px * .3; c.fillStyle = grad(c, 0, B, 0, G + 30, ['#e88f94', '#8a5fa5', '#3d4a92', '#2c5a96']); c.fillRect(-120, B, W + 240, G - B + 60); lit(c, () => { for (let i = 0; i < 40; i++) { const q = i / 40, y = B + 5 + q * (G - B) * .95, w = (14 + q * 62) * (.55 + .45 * Math.sin(t * 2.2 + i * 1.9)), x = 396 + X + Math.sin(i * 2.7 + t * .5) * (10 + q * 54); c.fillStyle = `rgba(255,232,190,${.62 - q * .34})`; c.beginPath(); c.ellipse(x, y, w, 1.8 + q * 2.8, 0, 0, TAU); c.fill(); } });
        const b = 176 + Math.sin(t * .1) * 60 + X, by = B + 16 + Math.sin(t * 1.1) * 1.6; c.fillStyle = '#2a2150'; c.beginPath(); c.moveTo(b - 24, by); c.lineTo(b + 26, by); c.lineTo(b + 17, by + 9); c.lineTo(b - 16, by + 9); c.fill(); c.beginPath(); c.moveTo(b, by - 3); c.lineTo(b, by - 48); c.lineTo(b + 25, by - 3); c.fill(); lit(c, () => glow(c, b - 8, by - 5, 28, '255,214,130', .9));
        lay(c, sand, W, H, M, cam, .42); for (let i = 0; i < 3; i++) { const q = (t * .11 + i / 3) % 1, e = Math.sin(q * Math.PI), y = G - 40 + smooth(q) * 62; c.beginPath(); c.moveTo(-130, y); for (let x = -130; x <= W + 130; x += 26) c.lineTo(x, y + Math.sin(x * .013 + i * 2 + t * .4) * 9 + Math.sin(x * .05 + t) * 2.4); c.lineTo(W + 130, y - 42); c.lineTo(-130, y - 42); c.closePath(); c.fillStyle = grad(c, 0, y - 42, 0, y + 8, ['rgba(70,110,170,0)', `rgba(120,150,205,${.42 * e})`, `rgba(230,220,240,${.7 * e})`]); c.fill(); c.strokeStyle = `rgba(255,246,240,${.9 * e})`; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); for (let x = -130; x <= W + 130; x += 26) c.lineTo(x, y + Math.sin(x * .013 + i * 2 + t * .4) * 9 + Math.sin(x * .05 + t) * 2.4); c.stroke(); }
        palm(c, -16 + cam.px * .6, G + 62, 1.9, Math.sin(t * .7) * .06); palm(c, 806 + cam.px * .6, G + 70, 1.7, Math.sin(t * .8 + 2) * .06); },
      front(c, t, cam) { [[366, H * .955, 1.3], [428, H * .925, 1.05]].forEach(([x, y, z], i) => { c.save(); c.translate(x + cam.px * .9, y); c.scale(z, z); lit(c, () => glow(c, 0, -28, 150, '255,190,100', .5 + Math.sin(t * 6 + i * 2) * .03)); flat(c, 0, 2, 30, .3); box(c, -20, -56, 40, 56, 7, grad(c, 0, -56, 0, 0, ['#ffedb4', '#ffc56a', '#f0964a'])); box(c, -23, -62, 46, 9, 3, '#3a2447'); box(c, -23, -4, 46, 8, 3, '#3a2447'); c.fillStyle = '#fff1bd'; c.beginPath(); c.ellipse(Math.sin(t * 7 + i) * 1.4, -24, 6, 14, 0, 0, TAU); c.fill(); c.strokeStyle = '#3a2447'; c.lineWidth = 4; c.beginPath(); c.arc(0, -62, 16, Math.PI, 0); c.stroke(); c.restore(); }); dim(c, H, '30,14,60', .42); }, dust: '255,226,180', light: ['rgba(120,110,230,.12)', 'rgba(30,12,60,.36)'] }; };
}
// ---- at home: a sofa, a lamp, two mugs
function homeOf() {
  return (H, k) => { const W = 780, M = 80, top = H - Math.min(118, H * .16), sofa = H * .56;
    const far = layer(W, H, M, k, 2, c => { c.fillStyle = grad(c, 0, -M, 0, H, ['#5f8f95', '#8cb8ae', '#d9c5a0']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 4; for (let y = -30; y < H; y += 60) for (let x = -60 + (y / 60 % 2 ? 40 : 0); x < 860; x += 80) { c.beginPath(); c.arc(x, y, 20, Math.PI, 0); c.stroke(); }
      pane(c, 470, 36, 330, H * .36, 12, ['#fff3e2', '#c79a78'], [3, 1], () => { madrid(c, 470, 36, 330, H * .36, ['#3f4a94', '#a5629c', '#ff9f80', '#ffd79a'], .62, .97); glow(c, 660, 36 + H * .28, 150, '255,220,150', .9); });
      [[118, 5], [238, 9]].forEach(([y, s]) => { box(c, -50, y, 250, 13, 4, '#9a5f3f'); c.fillStyle = 'rgba(50,40,50,.2)'; c.fillRect(-46, y + 13, 242, 9); books(c, -40, y, 150, s, 72); }); c.fillStyle = grad(c, 150, 0, 190, 0, ['#ffb9a0', '#e2705a']); c.beginPath(); c.moveTo(150, 118); c.bezierCurveTo(132, 88, 146, 62, 162, 56); c.lineTo(176, 56); c.bezierCurveTo(192, 62, 204, 88, 186, 118); c.fill(); plant(c, 168, 192, .42, ['#8ccf6a', '#5aa650', '#2f6d3a']);
      frameOn(c, 256, 38, 92, 116, '#fff6e6', (x, y, w, h) => hills(c, x, y, w, h)); frameOn(c, 364, 58, 74, 92, '#d9a64e', (x, y, w, h) => { c.fillStyle = '#ffe3c2'; c.fillRect(x, y, w, h); plant(c, x + w / 2, y + h * .74, .42, ['#7fc6a0', '#3f9f7f', '#236a58']); }); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); const x = 396 + cam.px * .6, y = sofa + 60; c.fillStyle = '#7a4d34'; c.fillRect(x - 5, H * .30, 10, y - H * .30); c.save(); c.translate(x, H * .30 + 116); lit(c, () => glow(c, 0, -130, 420, '255,206,130', .6 + Math.sin(t * 1.2) * .02)); c.fillStyle = grad(c, 0, -176, 0, -92, ['#fff2cc', '#ffd48c']); c.beginPath(); c.moveTo(-34, -176); c.lineTo(34, -176); c.lineTo(58, -96); c.quadraticCurveTo(0, -84, -58, -96); c.fill(); c.restore();
        // the sofa behind them
        c.save(); c.translate(cam.px * .85, cam.py * .7); box(c, -66, sofa, 912, H, 54, grad(c, 0, sofa, 0, H, ['#f2a06a', '#d9774a', '#96442f'])); c.fillStyle = 'rgba(255,236,206,.35)'; c.beginPath(); c.roundRect(-40, sofa + 9, 860, 10, 5); c.fill(); c.strokeStyle = 'rgba(110,40,25,.32)'; c.lineWidth = 5; c.beginPath(); c.moveTo(390, sofa + 6); c.quadraticCurveTo(384, sofa + 120, 390, H); c.stroke(); [[180, sofa + 74], [604, sofa + 74], [392, sofa + 110]].forEach(([a, b]) => { c.fillStyle = 'rgba(110,40,25,.4)'; c.beginPath(); c.arc(a, b, 6, 0, TAU); c.fill(); }); [[-24, sofa + 34, -.18, '#4fa49c'], [806, sofa + 38, .2, '#ffd36b']].forEach(([a, b, r, z]) => { c.save(); c.translate(a, b); c.rotate(r); box(c, -62, -34, 124, 112, 22, z); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.moveTo(-40, 24); c.lineTo(40, 24); c.stroke(); c.restore(); }); c.restore(); },
      front(c, t, cam, s) { nearly(c, cam, () => { const q = clamp(s.cup, 0, 1.1); c.fillStyle = 'rgba(50,20,20,.28)'; c.fillRect(-140, top - 10, 1060, 14); c.fillStyle = grad(c, 0, top, 0, top + 60, ['#d9a06c', '#b87845']); c.fillRect(-140, top, 1060, 60); c.fillStyle = 'rgba(255,240,210,.6)'; c.fillRect(-140, top, 1060, 4); c.fillStyle = grad(c, 0, top + 60, 0, H + 40, ['#8d5230', '#5a2f20']); c.fillRect(-140, top + 60, 1060, 220); flat(c, 392, top + 30, 80); box(c, 326, top + 6, 126, 22, 4, '#4f7fcf'); box(c, 334, top - 10, 110, 17, 4, '#f4e3c8'); box(c, 340, top - 24, 98, 15, 4, '#e0634f'); if (q > .01) { drawCup(c, lerp(-170, 212, q), top + 14, .92, t, 1); drawCup(c, lerp(950, 574, q), top + 14, .92, t + 2, 1); } }); lit(c, () => glow(c, 396 + cam.px * .6, H * .28, 460, '255,196,120', .2)); dim(c, H, '70,30,40', .28); }, dust: '255,230,180' }; };
}
Object.entries({ store: storeOf(), flat: flatOf(), clinic: clinicOf(), phone: phoneOf(0), phone2: phoneOf(1), restaurant: restaurantOf(1), restaurant2: restaurantOf(2), office: officeOf(1), office2: officeOf(2), rastro: rastroOf(), rain: rainOf(), beach: beachOf(), home: homeOf() }).forEach(([n, f]) => { PLACES[n + '-es'] = f; });
// ==== the places of the Spanish stations' sentences: a kitchen, a classroom, a museum, a gym, an airport, a farm, the mountains, a stage, a hotel
const steamUp = (c, x, y, t, k, n) => { c.save(); c.lineCap = 'round'; for (let i = 0; i < (n || 3); i++) { const q = (t * .32 + i / (n || 3)) % 1, a = Math.sin(q * Math.PI) * .42; c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = (7 + q * 12) * k; c.beginPath(); for (let j = 0; j <= 8; j++) { const v = j / 8, X = x + (i - 1) * 16 * k + Math.sin(v * 4 + t * 1.8 + i * 2) * (5 + q * 15) * k, Y = y - (q * 74 + v * 44) * k; j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); } c.restore(); };
const round = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const poly = (c, p, f) => { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
// a strip of table or board right in front of them
const ledge = (c, H, top, cam, col) => { c.fillStyle = 'rgba(40,20,30,.26)'; c.fillRect(-140, top - 11, 1060, 14); c.fillStyle = grad(c, 0, top, 0, top + 58, [col[0], col[1]]); c.fillRect(-140, top, 1060, 58); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-140, top, 1060, 4); c.fillStyle = grad(c, 0, top + 58, 0, H + 40, [col[2], col[3]]); c.fillRect(-140, top + 58, 1060, 240); };
const potOn = (c, x, y, k, col) => { c.save(); c.translate(x, y); c.scale(k, k); flat(c, 0, 2, 74); box(c, -84, -56, 168, 13, 6, col[2]); c.fillStyle = grad(c, -62, 0, 62, 0, [col[0], col[1], col[2]]); c.beginPath(); c.moveTo(-62, -70); c.lineTo(62, -70); c.lineTo(58, -10); c.quadraticCurveTo(54, 2, 40, 2); c.lineTo(-40, 2); c.quadraticCurveTo(-54, 2, -58, -10); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-38, -38, 6, 22, .06, 0, TAU); c.fill(); c.fillStyle = grad(c, 0, -90, 0, -66, ['#fff', col[0], col[1]]); c.beginPath(); c.moveTo(-68, -68); c.quadraticCurveTo(0, -104, 68, -68); c.closePath(); c.fill(); round(c, 0, -92, 9, '#33405a'); c.restore(); };
// ---- the kitchen in the morning
function kitchenOf() {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(150, H * .19);
    const far = layer(W, H, M, k, 2, c => { c.fillStyle = grad(c, 0, -M, 0, H, ['#fff3d6', '#ffe6bd', '#f8c98d']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M);
      for (let r = 0; r < 14; r++) for (let q = 0; q < 16; q++) { const x = -70 + q * 60, y = H * .20 + r * 60; box(c, x + 2, y + 2, 56, 56, 6, (q + r) % 2 ? '#fffaf0' : '#e2f3ee'); if ((q * 3 + r * 5) % 7 === 0) { c.save(); c.translate(x + 30, y + 30); c.fillStyle = '#4fa9a0'; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.ellipse(0, -11, 6, 11, 0, 0, TAU); c.fill(); } round(c, 0, 0, 5, '#f2b340'); c.restore(); } }
      pane(c, 292, 34, 214, H * .36, 12, ['#ffffff', '#c98a5a'], [2, 1], () => madrid(c, 292, 34, 214, H * .36, ['#6bbdf0', '#c3e8f6', '#fff3d2'], .5, .96)); poly(c, [[276, 18], [522, 18], [522, 56], [276, 56]], '#ff8a6e'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff6ea' : '#ff8a6e'; c.beginPath(); c.arc(296.5 + i * 41, 56, 20.5, 0, Math.PI); c.fill(); }
      [[-70, 320], [548, 320]].forEach(([x, w], s) => { box(c, x, -60, w, H * .22 + 60, 10, grad(c, 0, -60, 0, H * .22, ['#58b0a6', '#3d9189'])); for (let i = 0; i < 2; i++) { box(c, x + 12 + i * (w / 2 - 4), -50, w / 2 - 20, H * .22 + 38, 8, 'rgba(255,255,255,.16)'); round(c, x + w / 2 + (i ? 16 : -18), H * .22 - 34, 6, '#ffe2a0'); } box(c, x, H * .33, w, 13, 4, '#b9713f'); c.fillStyle = 'rgba(90,50,30,.18)'; c.fillRect(x + 4, H * .33 + 13, w - 8, 9);
        for (let i = 0; i < 5; i++) { const X = x + 34 + i * 60, y = H * .33, z = ['#e9694f', '#f2b340', '#fff', '#7cc6a0', '#8b6fce'][(i + s * 2) % 5]; if ((i + s) % 3 === 1) plant(c, X, y - 10, .34, ['#8ccf6a', '#5aa650', '#2f6d3a']); else { box(c, X - 18, y - 46, 36, 46, 8, z); box(c, X - 20, y - 54, 40, 11, 4, '#8a5a40'); box(c, X - 11, y - 32, 22, 14, 3, 'rgba(255,255,255,.75)'); } } }); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); lit(c, () => glow(c, 400 + cam.px * .4, 90, 380, '255,240,190', .42 + Math.sin(t * .9) * .02)); [[250, 1], [530, 2]].forEach(([x, s], i) => { c.save(); c.translate(x + cam.px * .6, H * .20); c.rotate(Math.sin(t * .8 + i * 2) * .035); c.strokeStyle = '#8a5a40'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.stroke(); c.fillStyle = s === 1 ? grad(c, -22, 0, 22, 0, ['#ffb08a', '#d9653f']) : grad(c, -22, 0, 22, 0, ['#8fb8f0', '#4f7fcf']); c.beginPath(); c.arc(0, 62, 24, 0, Math.PI); c.lineTo(-24, 50); c.lineTo(24, 50); c.fill(); c.restore(); }); },
      front(c, t, cam) { nearly(c, cam, () => { ledge(c, H, top, cam, ['#fff6e8', '#eccfa6', '#b9713f', '#6f3b28']); potOn(c, 396, top + 12, 1, ['#ff9a80', '#e2593f', '#a93a30']); steamUp(c, 396, top - 86, t, 1); box(c, 20, top + 4, 176, 22, 8, '#c98a55'); box(c, 20, top + 4, 176, 8, 5, '#e3ae78'); round(c, 66, top - 14, 22, grad(c, 46, top - 30, 86, top + 6, ['#ff8f78', '#d8362f'])); round(c, 108, top - 8, 17, grad(c, 92, top - 20, 124, top + 6, ['#ff8f78', '#d8362f'])); c.fillStyle = '#4f9a4a'; [[66, -36], [108, -25]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x, top + y, 9, 4, .2, 0, TAU); c.fill(); }); c.save(); c.translate(150, top + 2); c.rotate(-.05); box(c, 0, -10, 54, 9, 3, '#dfe6ee'); box(c, 50, -11, 34, 11, 5, '#5a3a30'); c.restore();
        flat(c, 676, top + 22, 88); c.fillStyle = grad(c, 0, top - 22, 0, top + 22, ['#ffffff', '#b9d3dd']); c.beginPath(); c.moveTo(594, top - 20); c.lineTo(758, top - 20); c.quadraticCurveTo(744, top + 22, 710, top + 22); c.lineTo(642, top + 22); c.quadraticCurveTo(608, top + 22, 594, top - 20); c.fill(); [[626, -28, '#ffb02e'], [664, -36, '#7cc24f'], [704, -34, '#ff8d3a'], [736, -26, '#ffcf3f']].forEach(([x, y, z]) => { round(c, x, top + y + 6, 22, z); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - 7, top + y - 3, 5, 8, .5, 0, TAU); c.fill(); }); c.fillStyle = grad(c, 0, top - 22, 0, top + 22, ['#ffffff', '#cfe1e8']); c.beginPath(); c.moveTo(594, top - 16); c.lineTo(758, top - 16); c.quadraticCurveTo(744, top + 22, 710, top + 22); c.lineTo(642, top + 22); c.quadraticCurveTo(608, top + 22, 594, top - 16); c.fill(); }); dim(c, H, '90,40,30', .22); }, dust: '255,240,200' }; };
}
// ---- a classroom: the board, the map, books
function schoolOf() {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(140, H * .18), B = H * .40;
    const far = layer(W, H, M, k, 1.8, c => { c.fillStyle = grad(c, 0, -M, 0, H, ['#ffe9c2', '#ffdca4', '#f0b06e']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.fillStyle = '#8fc2b4'; c.fillRect(-M, B + 46, W + 2 * M, H); c.fillStyle = '#fff6e4'; c.fillRect(-M, B + 40, W + 2 * M, 9);
      box(c, 246, 14, 300, B + 6, 10, '#a5653c'); box(c, 256, 24, 280, B - 14, 6, grad(c, 0, 24, 0, B, ['#3f7f68', '#2c5f50'])); c.save(); c.globalAlpha = .85; c.strokeStyle = '#f4fbf3'; c.fillStyle = '#f4fbf3'; c.lineWidth = 4; c.lineCap = 'round'; c.font = FONT(38); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('¡Hola!', 396, 66); c.beginPath(); c.moveTo(346, 92); c.quadraticCurveTo(396, 101, 446, 90); c.stroke(); c.strokeStyle = '#ffd97a'; c.beginPath(); c.arc(302, 62, 15, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(302 + Math.cos(a) * 21, 62 + Math.sin(a) * 21); c.lineTo(302 + Math.cos(a) * 28, 62 + Math.sin(a) * 28); c.stroke(); } c.strokeStyle = '#ffb3b8'; c.beginPath(); c.moveTo(494, 78); c.bezierCurveTo(466, 58, 478, 38, 494, 52); c.bezierCurveTo(510, 38, 522, 58, 494, 78); c.stroke(); c.restore(); box(c, 250, B + 14, 292, 11, 3, '#c98a5a'); box(c, 300, B + 6, 34, 9, 3, '#fff'); box(c, 344, B + 7, 24, 8, 3, '#ffd97a'); box(c, 440, B, 46, 15, 4, '#6b7fae');
      frameOn(c, 8, 22, 206, H * .27, '#fff', (x, y, w, h) => { c.fillStyle = '#9fd6ee'; c.fillRect(x, y, w, h); c.save(); c.translate(x, y); c.scale(w / 190, h / 128); [['#7fc27a', [[20, 24], [64, 14], [78, 34], [58, 54], [50, 74], [38, 60]]], ['#8ccc7f', [[54, 78], [74, 80], [70, 108], [58, 120]]], ['#f2c25a', [[92, 28], [118, 18], [126, 36], [100, 44]]], ['#e9905a', [[92, 52], [126, 52], [128, 78], [112, 104], [98, 74]]], ['#b58fd9', [[130, 20], [178, 20], [182, 54], [150, 66], [128, 44]]], ['#f28f8f', [[152, 86], [178, 84], [176, 104], [156, 106]]]].forEach(([z, p]) => { c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = z; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.stroke(); c.fillStyle = z; c.fill(); }); c.restore(); });
      pane(c, 588, 26, 250, H * .33, 10, ['#ffffff', '#c98a5a'], [2, 2], () => { c.fillStyle = grad(c, 0, 26, 0, 26 + H * .33, ['#7cc8f3', '#d5eefb']); c.fillRect(588, 26, 250, H * .33); [[620, .98, 40], [690, 1.02, 54], [770, .98, 46]].forEach(([x, y, r]) => { round(c, x, 26 + H * .33 * y, r, '#6fb562'); round(c, x + 14, 26 + H * .33 * y - 12, r * .6, '#8ccc72'); }); });
      box(c, 560, B + 28, 300, 12, 4, '#b9713f'); books(c, 566, B + 28, 214, 6, 60); box(c, -40, B + 28, 240, 12, 4, '#b9713f'); books(c, -34, B + 28, 120, 3, 60); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); c.save(); c.translate(150 + cam.px * .6, B + 26); c.fillStyle = '#a5653c'; c.fillRect(-4, -14, 8, 10); c.beginPath(); c.ellipse(0, -2, 24, 5, 0, 0, TAU); c.fill(); round(c, 0, -46, 34, grad(c, -26, -72, 26, -16, ['#bfe9fb', '#5fb2dc', '#2f7fb0'])); c.save(); c.beginPath(); c.arc(0, -46, 34, 0, TAU); c.clip(); c.fillStyle = '#7fc27a'; for (let i = -1; i < 3; i++) { const x = ((t * 9 + i * 62) % 186) - 62; c.beginPath(); c.ellipse(x, -56, 18, 12, .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 14, -34, 10, 14, -.2, 0, TAU); c.fill(); } c.restore(); c.strokeStyle = '#e7bd5c'; c.lineWidth = 5; c.beginPath(); c.arc(0, -46, 39, -1.9, 1.2); c.stroke(); c.restore(); lit(c, () => glow(c, 690 + cam.px * .4, 100, 340, '255,246,205', .36)); },
      front(c, t, cam) { nearly(c, cam, () => { ledge(c, H, top, cam, ['#ffd9a0', '#e8a968', '#a5653c', '#5f3626']); flat(c, 396, top + 34, 96); box(c, 318, top + 16, 160, 20, 4, '#4f7fcf'); box(c, 326, top + 12, 144, 12, 2, '#fff'); box(c, 326, top - 6, 150, 20, 4, '#e9694f'); box(c, 334, top - 9, 134, 11, 2, '#fff'); round(c, 390, top - 30, 23, grad(c, 370, top - 50, 412, top - 8, ['#ff9a86', '#dd3f3c'])); c.strokeStyle = '#6b3f2c'; c.lineWidth = 5; c.beginPath(); c.moveTo(390, top - 50); c.quadraticCurveTo(392, top - 60, 398, top - 65); c.stroke(); c.fillStyle = '#6fb552'; c.beginPath(); c.ellipse(409, top - 58, 13, 6, -.4, 0, TAU); c.fill(); flat(c, 60, top + 28, 40); [['#ffcf3f', -14, -.16], ['#4f9fe0', 2, .05], ['#e9694f', 16, .22]].forEach(([z, x, r]) => { c.save(); c.translate(60 + x, top - 20); c.rotate(r); box(c, -5, -62, 10, 60, 2, z); poly(c, [[-5, -62], [5, -62], [0, -78]], '#ffe6c4'); c.restore(); }); box(c, 32, top - 36, 56, 64, 8, grad(c, 32, 0, 88, 0, ['#8fd6c8', '#4fa99a', '#2f7a70'])); c.save(); c.translate(704, top + 20); c.rotate(.07); flat(c, 0, 14, 92); box(c, -84, -18, 168, 32, 3, '#fff'); c.strokeStyle = '#a9c9ea'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-72, -9 + i * 8); c.lineTo(72, -9 + i * 8); c.stroke(); } c.restore(); }); dim(c, H, '80,40,30', .22); }, dust: '255,244,205' }; };
}
// ---- the museum
function museumOf() {
  return (H, k) => { const W = 780, M = 80, G = H * .70;
    const art = [(c, x, y, w, h) => hills(c, x, y, w, h), (c, x, y, w, h) => { c.fillStyle = grad(c, 0, y, 0, y + h, ['#1f2f63', '#3f62a8']); c.fillRect(x, y, w, h); for (let i = 0; i < 7; i++) { const X = x + (i * 53 + 18) % w, Y = y + (i * 31 + 14) % (h * .55); for (let r = 4; r > 0; r--) { c.strokeStyle = `rgba(255,220,110,${.9 - r * .17})`; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, r * 4, i, i + 5); c.stroke(); } } c.fillStyle = '#152547'; c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + w * .3, y + h * .58, x + w * .5, y + h * .78); c.quadraticCurveTo(x + w * .8, y + h * .6, x + w, y + h * .8); c.lineTo(x + w, y + h); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = '#ffd36b'; c.fillRect(x + w * .2 + i * w * .11, y + h * (.86 + (i % 2) * .04), 7, 7); } }, (c, x, y, w, h) => { c.fillStyle = '#ffe9cf'; c.fillRect(x, y, w, h); [['#e2553f', 0, 0, .46, .5], ['#2f7fc0', .5, .1, .5, .34], ['#f2b340', .08, .56, .36, .44], ['#33405a', .52, .5, .2, .5], ['#4fa99a', .76, .5, .24, .3]].forEach(([z, a, b, p, q]) => { c.fillStyle = z; c.fillRect(x + w * a, y + h * b, w * p, h * q); }); round(c, x + w * .5, y + h * .48, h * .17, '#ff8f78'); }];
    const far = layer(W, H, M, k, 1.8, c => { c.fillStyle = grad(c, 0, -M, 0, G, ['#b0525a', '#c76a62', '#a3484f']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.fillStyle = 'rgba(255,220,200,.07)'; for (let y = -40; y < G; y += 52) for (let x = -60 + (y / 52 % 2 ? 26 : 0); x < 860; x += 52) { c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 10, y); c.lineTo(x, y + 14); c.lineTo(x - 10, y); c.fill(); }
      box(c, -M, -20, W + 2 * M, 30, 0, '#f7e6cd'); c.fillStyle = 'rgba(80,20,30,.22)'; c.fillRect(-M, 10, W + 2 * M, 12); box(c, -M, G - 36, W + 2 * M, 40, 0, '#f7e6cd'); c.fillStyle = '#e0c49c'; c.fillRect(-M, G - 30, W + 2 * M, 4); floorTiles(c, W, H, M, G, ['#d9a56c', '#9a5f3f'], 'rgba(90,40,30,.25)');
      [[-46, 56, 170, H * .25, 1], [290, 34, 204, H * .27, 0], [652, 56, 170, H * .25, 2]].forEach(([x, y, w, h, i]) => { frameOn(c, x, y, w, h, '#e3b355', (...q) => art[i](c, ...q)); c.strokeStyle = '#fbe3a4'; c.lineWidth = 3; c.strokeRect(x + 3, y + 3, w - 6, h - 6); c.strokeStyle = '#a87428'; c.strokeRect(x + 8, y + 8, w - 16, h - 16); box(c, x + w / 2 - 16, y + h + 14, 32, 12, 2, '#fff8ea'); }); });
    return { M, top: H, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); lit(c, () => [[40, 0], [392, 1], [738, 2]].forEach(([x, i]) => { const X = x + cam.px * .5, a = .30 + Math.sin(t * .7 + i * 2) * .025; c.fillStyle = grad(c, 0, 0, 0, H * .5, [`rgba(255,232,180,${a})`, 'rgba(255,232,180,0)']); c.beginPath(); c.moveTo(X - 14, -10); c.lineTo(X + 14, -10); c.lineTo(X + 130, H * .5); c.lineTo(X - 130, H * .5); c.fill(); }));
        // a bust on its column, between them
        c.save(); c.translate(396 + cam.px * .8, G + 14); c.scale(.92, .92); flat(c, 0, 6, 86, .3); box(c, -46, -112, 92, 116, 4, grad(c, -46, 0, 46, 0, ['#fffaf0', '#eadcc6', '#c0a88c'])); box(c, -58, -126, 116, 20, 5, '#fff6e6'); box(c, -58, -10, 116, 18, 5, '#e2d0b4'); const m = grad(c, -40, 0, 44, 0, ['#ffffff', '#eceef2', '#b3bccb']); c.fillStyle = m; c.beginPath(); c.moveTo(-50, -126); c.quadraticCurveTo(-46, -160, -16, -164); c.lineTo(-14, -186); c.lineTo(14, -186); c.lineTo(16, -164); c.quadraticCurveTo(46, -160, 50, -126); c.fill(); c.beginPath(); c.ellipse(0, -212, 29, 37, 0, 0, TAU); c.fill(); for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8); round(c, Math.cos(a) * 29, -222 + Math.sin(a) * 25, 11, i % 2 ? '#f4f6f9' : '#dde2ea'); } c.fillStyle = 'rgba(110,125,150,.55)'; c.beginPath(); c.ellipse(-11, -212, 5, 3, 0, 0, TAU); c.ellipse(11, -212, 5, 3, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(110,125,150,.55)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -210); c.lineTo(-3, -200); c.moveTo(-8, -190); c.quadraticCurveTo(0, -185, 8, -190); c.stroke(); c.restore(); },
      front(c, t, cam) { nearly(c, cam, () => { const y = H - 62; [[40], [396], [752]].forEach(([x]) => { flat(c, x, H + 6, 34); box(c, x - 6, y - 40, 12, 130, 5, grad(c, x - 6, 0, x + 6, 0, ['#ffe9a8', '#e0ab45', '#a87428'])); round(c, x, y - 46, 13, grad(c, x - 10, y - 56, x + 10, y - 36, ['#fff2c4', '#d99f3a'])); }); c.lineCap = 'round'; [[40, 396], [396, 752]].forEach(([a, b], i) => { const s = Math.sin(t * .9 + i) * 3; c.strokeStyle = '#7a1f34'; c.lineWidth = 17; c.beginPath(); c.moveTo(a, y - 26); c.quadraticCurveTo((a + b) / 2, y + 48 + s, b, y - 26); c.stroke(); c.strokeStyle = 'rgba(255,170,170,.45)'; c.lineWidth = 5; c.beginPath(); c.moveTo(a, y - 31); c.quadraticCurveTo((a + b) / 2, y + 43 + s, b, y - 31); c.stroke(); }); }); dim(c, H, '60,16,30', .30); }, dust: '255,226,180' }; };
}
// ---- the gym
function gymOf() {
  return (H, k) => { const W = 780, M = 80, G = H * .66;
    const far = layer(W, H, M, k, 2, c => { c.fillStyle = grad(c, 0, -M, 0, G, ['#3f6fb0', '#5f9fd0', '#8cc8e2']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); poly(c, [[-M, H * .30], [W + M, H * .12], [W + M, H * .20], [-M, H * .38]], '#ffce4a'); poly(c, [[-M, H * .40], [W + M, H * .22], [W + M, H * .24], [-M, H * .42]], '#fff');
      pane(c, 270, 26, 250, H * .34, 14, ['#ffffff', '#2f5a90'], [3, 1], () => madrid(c, 270, 26, 250, H * .34, ['#63b9f0', '#bfe6f8', '#fff0cf'], .54, .97)); floorTiles(c, W, H, M, G, ['#e6b67c', '#b9793f'], 'rgba(110,60,30,.22)'); box(c, -M, G - 14, W + 2 * M, 16, 0, '#f4f8fc');
      // the wall bars and the weights
      box(c, -60, 20, 14, G - 20, 4, '#c98a55'); box(c, 100, 20, 14, G - 20, 4, '#c98a55'); for (let y = 44; y < G - 20; y += 40) box(c, -56, y, 166, 11, 5, '#e8b27a'); box(c, 636, G * .52, 260, 12, 4, '#33405a'); box(c, 636, G * .78, 260, 12, 4, '#33405a'); [[G * .52, .8], [G * .78, 1]].forEach(([y, z], r) => { for (let i = 0; i < 3; i++) { const x = 676 + i * 66, q = ['#ff7a5c', '#ffce4a', '#5fd0b4'][(i + r) % 3]; c.save(); c.translate(x, y - 15 * z); c.scale(z, z); box(c, -22, -4, 44, 8, 3, '#d9e0e8'); [-22, 22].forEach(a => box(c, a - 7, -16, 14, 32, 5, q)); c.restore(); } }); });
    return { M, top: H, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); lit(c, () => glow(c, 396 + cam.px * .4, 110, 380, '235,248,255', .34)); const x = 396 + cam.px * .7, a = Math.sin(t * 1.1) * .06; c.save(); c.translate(x, -20); c.rotate(a); c.strokeStyle = '#cdd6e0'; c.lineWidth = 6; c.setLineDash([10, 6]); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, H * .22); c.stroke(); c.setLineDash([]); c.translate(0, H * .22); box(c, -36, 0, 72, 176, 24, grad(c, -36, 0, 36, 0, ['#ff8a70', '#df4b3f', '#9c2c34'])); box(c, -36, 30, 72, 15, 0, '#fff3e6'); box(c, -36, 128, 72, 15, 0, '#fff3e6'); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-20, 86, 5, 40, 0, 0, TAU); c.fill(); c.restore(); },
      front(c, t, cam) { nearly(c, cam, () => { const b = Math.abs(Math.sin(t * 2.6)), y = H - 44; flat(c, 396, H - 8, 46 - b * 14, .3 - b * .12); c.save(); c.translate(396, y - 8 - b * 26); c.rotate(t * 1.2); round(c, 0, 0, 40, grad(c, -30, -30, 30, 34, ['#ffb468', '#ef7f33', '#b9501f'])); c.strokeStyle = '#7a3418'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, 39, 0, TAU); c.moveTo(-39, 0); c.lineTo(39, 0); c.moveTo(0, -39); c.lineTo(0, 39); c.stroke(); c.beginPath(); c.arc(-50, 0, 36, -.8, .8); c.stroke(); c.beginPath(); c.arc(50, 0, 36, Math.PI - .8, Math.PI + .8); c.stroke(); c.restore(); c.save(); c.translate(62, H - 26); flat(c, 0, 24, 100, .28); box(c, -92, -26, 184, 54, 26, grad(c, 0, -26, 0, 28, ['#8f7ae0', '#5f48b4'])); round(c, 66, 0, 24, '#a897ee'); c.strokeStyle = '#5f48b4'; c.lineWidth = 5; c.beginPath(); for (let q = 0; q < 26; q++) { const r = 3 + q * .74, z = q * .62; q ? c.lineTo(66 + Math.cos(z) * r, Math.sin(z) * r) : c.moveTo(66 + Math.cos(z) * r, Math.sin(z) * r); } c.stroke(); c.restore(); c.save(); c.translate(716, H - 20); flat(c, 0, 20, 36); box(c, -20, -74, 40, 90, 12, grad(c, -20, 0, 20, 0, ['#c9f4ff', '#6fc9e8', '#3a93b8'])); box(c, -13, -92, 26, 20, 5, '#33405a'); box(c, -20, -40, 40, 22, 0, '#fff'); c.restore(); }); dim(c, H, '40,40,80', .22); }, dust: '240,250,255' }; };
}
// ---- the airport: the big window, a plane takes off now and then
function planeOn(c, x, y, k, a) { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); poly(c, [[-118, -10], [-150, -62], [-122, -62], [-84, -14]], '#d9453f'); c.fillStyle = grad(c, 0, -26, 0, 26, ['#ffffff', '#f1f5f9', '#b8c6d4']); c.beginPath(); c.moveTo(-138, -10); c.quadraticCurveTo(-60, -26, 80, -24); c.quadraticCurveTo(136, -20, 146, 2); c.quadraticCurveTo(130, 20, 70, 22); c.lineTo(-60, 20); c.quadraticCurveTo(-120, 8, -138, -10); c.fill(); c.fillStyle = '#ffce4a'; c.fillRect(-90, 6, 200, 6); c.fillStyle = '#31506f'; for (let i = 0; i < 11; i++) { c.beginPath(); c.roundRect(-78 + i * 16, -12, 8, 11, 4); c.fill(); } c.beginPath(); c.moveTo(112, -14); c.quadraticCurveTo(130, -12, 136, -2); c.lineTo(108, -3); c.fill(); poly(c, [[-10, 8], [34, 8], [-24, 62], [-46, 62]], '#a9bacb'); poly(c, [[-124, -4], [-98, -4], [-128, 16], [-142, 16]], '#a9bacb'); c.fillStyle = '#5f7590'; c.beginPath(); c.roundRect(-6, 24, 40, 17, 8); c.fill(); c.restore(); }
function airportOf() {
  return (H, k) => { const W = 780, M = 80, G = H * .60, top = H - Math.min(140, H * .19);
    const far = layer(W, H, M, k, 1.6, c => { c.fillStyle = grad(c, 0, -M, 0, G, ['#4fa6e6', '#9ed3f2', '#fff0d4']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); [['#a9bfd8', .74, 40], ['#8fa9c6', .80, 26]].forEach(([z, q, a]) => { c.fillStyle = z; c.beginPath(); c.moveTo(-M, G); c.lineTo(-M, G * q); for (let x = -M; x <= W + M; x += 60) c.quadraticCurveTo(x + 30, G * q - a * (1 + Math.sin(x * .7)), x + 60, G * q); c.lineTo(W + M, G); c.fill(); }); box(c, 640, G * .44, 22, G * .46, 2, '#e6edf4'); poly(c, [[622, G * .44], [680, G * .44], [670, G * .33], [632, G * .33]], '#42607f'); box(c, 616, G * .43, 70, 8, 3, '#fff'); c.fillStyle = '#7f8c9c'; c.fillRect(-M, G * .88, W + 2 * M, H); c.fillStyle = '#93b56e'; c.fillRect(-M, G * .86, W + 2 * M, 9); c.fillStyle = '#fff'; for (let x = -60; x < 860; x += 74) c.fillRect(x, G * .945, 40, 4); });
    const near = layer(W, H, M, k, 0, c => { c.fillStyle = grad(c, 0, G, 0, H, ['#e4ebf2', '#b4c2d2']); c.fillRect(-M, G, W + 2 * M, H); c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 6; i++) poly(c, [[60 + i * 130, G], [92 + i * 130, G], [40 + i * 160, H + 40], [-20 + i * 160, H + 40]], 'rgba(255,255,255,.26)'); box(c, -M, G - 12, W + 2 * M, 16, 0, '#f8fbfe'); for (let x = -40; x < 860; x += 214) box(c, x, -M, 13, G + M, 0, grad(c, x, 0, x + 13, 0, ['#ffffff', '#c3d0dd'])); box(c, -M, H * .13, W + 2 * M, 9, 0, '#eef4f9');
      box(c, 226, -14, 330, 108, 12, '#1d2b3f'); box(c, 234, -8, 314, 96, 8, '#101b2b'); c.textBaseline = 'middle'; c.font = FONT(20); [['Lisboa', '09:20'], ['México', '10:05'], ['Berlín', '10:40']].forEach(([a, b], i) => { const y = 13 + i * 28; c.textAlign = 'left'; c.fillStyle = '#ffd35c'; c.fillText(a, 252, y); c.textAlign = 'right'; c.fillStyle = '#e9f3ff'; c.fillText(b, 482, y); round(c, 520, y, 7, i ? '#6fe0a0' : '#ff8f5c'); }); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .3); const q = (t * .075 + .30) % 1, u = clamp((q - .34) / .66), x = lerp(-220, 1080, q), y = lerp(G * .86, G * .86 - G * .95, u * u * (3 - 2 * u) * 1.1); planeOn(c, x + cam.px * .3, y - 18, .92, -.30 * smooth(clamp(u * 2.4))); lay(c, near, W, H, M, cam, .55); lit(c, () => glow(c, 160 + cam.px * .4, 80, 420, '255,244,214', .30)); },
      front(c, t, cam) { counter(c, H, top, cam, ['#ffffff', '#e8eff6', '#bccbd9', '#3f73ad', '#23446f']); nearly(c, cam, () => { flat(c, 88, top + 30, 88); box(c, 20, top - 88, 132, 90, 9, '#2a3a50'); box(c, 28, top - 80, 116, 70, 5, grad(c, 0, top - 80, 0, top - 10, ['#9fdcf5', '#4f9fd0'])); planeOn(c, 86, top - 44, .28, -.2); box(c, 76, top, 20, 24, 3, '#2a3a50'); flat(c, 396, top + 30, 60); c.save(); c.translate(398, top + 16); c.rotate(-.1); box(c, -52, -14, 104, 30, 5, '#fff'); box(c, -52, -14, 104, 9, 4, '#3f73ad'); box(c, 22, -14, 2, 30, 0, '#cfd9e4'); c.restore(); box(c, 350, top - 4, 62, 26, 5, '#a52f3f'); round(c, 381, top + 8, 7, '#f2c25a'); }); dim(c, H, '30,40,80', .2); }, dust: '255,250,230' }; };
}
// ---- a farm: the barn, sheep on the hill, a hen between them
const sheep = (c, x, y, k, t) => { c.save(); c.translate(x, y); c.scale(k, k); flat(c, 0, 26, 40, .2); c.fillStyle = '#4a3a40'; [-20, -8, 12, 22].forEach(a => c.fillRect(a, 8, 5, 20)); [[-22, -2, 17], [0, -9, 21], [20, -3, 17], [-8, 5, 18], [12, 6, 17]].forEach(([a, b, r]) => round(c, a, b, r, '#fffaf0')); c.save(); c.translate(-36, -4 + Math.max(0, Math.sin(t)) * 12); c.fillStyle = '#4a3a40'; c.beginPath(); c.ellipse(0, 0, 10, 13, .3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(8, -9, 8, 4, .4, 0, TAU); c.fill(); c.restore(); c.restore(); };
function hen(c, x, y, k, t) { const p = Math.max(0, Math.sin(t * 1.3)) ** 6; c.save(); c.translate(x, y); c.scale(k, k); flat(c, 0, 4, 40); c.strokeStyle = '#e39a2e'; c.lineWidth = 5; c.lineCap = 'round'; [-6, 12].forEach(a => { c.beginPath(); c.moveTo(a, -20); c.lineTo(a, 2); c.lineTo(a + 9, 3); c.moveTo(a, 2); c.lineTo(a - 7, 3); c.stroke(); }); c.fillStyle = grad(c, 0, -80, 0, -12, ['#ffffff', '#f3e6d4', '#d5bda0']); c.beginPath(); c.moveTo(-56, -84); c.quadraticCurveTo(-34, -58, 0, -60); c.quadraticCurveTo(38, -60, 40, -38); c.quadraticCurveTo(34, -12, 2, -12); c.quadraticCurveTo(-40, -14, -48, -46); c.closePath(); c.fill(); c.fillStyle = 'rgba(190,150,110,.45)'; c.beginPath(); c.ellipse(-6, -38, 24, 13, -.12, 0, TAU); c.fill(); c.save(); c.translate(28, -52); c.rotate(p * 1.35); c.fillStyle = '#fffaf2'; c.beginPath(); c.moveTo(-18, 12); c.quadraticCurveTo(-8, -34, 6, -40); c.quadraticCurveTo(24, -42, 22, -22); c.quadraticCurveTo(18, 6, 8, 16); c.fill(); c.fillStyle = '#e2493f'; [[0, -42, 7], [9, -46, 8], [18, -41, 6]].forEach(q => round(c, ...q, '#e2493f')); poly(c, [[21, -32], [38, -26], [21, -21]], '#f2a93a'); c.fillStyle = '#e2493f'; c.beginPath(); c.ellipse(20, -13, 5, 9, 0, 0, TAU); c.fill(); round(c, 12, -30, 3.4, '#33262c'); c.restore(); c.restore(); }
function farmOf() {
  return (H, k) => { const W = 780, M = 80, G = H * .52, top = H - Math.min(110, H * .15);
    const far = layer(W, H, M, k, 1.8, c => { c.fillStyle = grad(c, 0, -M, 0, G, ['#58b2ee', '#b2e0f7', '#fff3d0']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.fillStyle = '#9ccf86'; c.beginPath(); c.moveTo(-M, G); c.quadraticCurveTo(160, G * .56, 420, G * .86); c.quadraticCurveTo(620, G * .60, W + M, G * .82); c.lineTo(W + M, H); c.lineTo(-M, H); c.fill(); c.fillStyle = grad(c, 0, G * .8, 0, H, ['#86c465', '#5fa04a', '#467f3c']); c.beginPath(); c.moveTo(-M, G * .92); c.quadraticCurveTo(300, G * .76, W + M, G * 1.02); c.lineTo(W + M, H + M); c.lineTo(-M, H + M); c.fill(); for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(255,230,130,.45)'; c.lineWidth = 7; c.beginPath(); c.moveTo(520 + i * 60, G * .84 + i * 4); c.quadraticCurveTo(560 + i * 62, G * .72, 590 + i * 50, G * .68); c.stroke(); }
      // the barn
      c.save(); c.translate(392, G + 6); c.scale(.96, .96); box(c, -96, -112, 192, 126, 2, grad(c, -96, 0, 96, 0, ['#e2604c', '#c4423c', '#96302f'])); poly(c, [[-112, -106], [-74, -168], [0, -200], [74, -168], [112, -106]], '#6b3a3a'); poly(c, [[-92, -108], [-64, -158], [0, -184], [64, -158], [92, -108]], '#d9534a'); c.strokeStyle = '#fff3e2'; c.lineWidth = 7; c.strokeRect(-42, -78, 84, 90); c.beginPath(); c.moveTo(-42, -78); c.lineTo(42, 12); c.moveTo(42, -78); c.lineTo(-42, 12); c.stroke(); box(c, -20, -150, 40, 38, 3, '#fff3e2'); box(c, -14, -144, 28, 26, 2, '#4a2a30'); c.restore(); [[196, .9], [596, 1]].forEach(([x, z]) => { bush(c, x, G + 4, 42 * z, ['#5fa04a', '#7cbc5c', '#4a8540']); }); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .42); [[150, 40, .9, 7], [560, 78, .7, 5]].forEach(([x, y, z, v]) => { const X = ((x + t * v) % 1000) - 110; c.save(); c.globalAlpha = .92; [[0, 0, 30], [32, -12, 36], [68, 0, 28], [34, 8, 34]].forEach(([a, b, r]) => round(c, X + a * z + cam.px * .2, y + b * z, r * z, '#fff')); c.restore(); }); sheep(c, 40 + Math.sin(t * .1) * 22 + cam.px * .5, G + 14, .82, t * .9); sheep(c, 726 + cam.px * .5, G + 40, 1, t * .8 + 2); hen(c, 396 + Math.sin(t * .32) * 40 + cam.px * .85, H * .705, .95, t); },
      front(c, t, cam) { nearly(c, cam, () => { const y = top + 18; [y - 12, y + 40].forEach(a => { c.fillStyle = 'rgba(40,30,20,.24)'; c.fillRect(-140, a + 22, 1060, 9); box(c, -140, a, 1060, 25, 4, grad(c, 0, a, 0, a + 25, ['#fffaf0', '#e4cfae'])); }); [-30, 134, 316, 476, 648, 806].forEach(x => { box(c, x - 13, y - 40, 26, 190, 5, grad(c, x - 13, 0, x + 13, 0, ['#fffdf7', '#eedcc0', '#c2a47c'])); poly(c, [[x - 13, y - 38], [x + 13, y - 38], [x, y - 54]], '#fffdf7'); }); for (let i = 0; i < 18; i++) { const x = -60 + i * 52, s = Math.sin(t * 1.2 + i) * 4; c.strokeStyle = i % 2 ? '#5fa04a' : '#7cbc5c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, H + 20); c.quadraticCurveTo(x + 3, H - 20, x + s + 8, H - 44 - (i * 7) % 20); c.stroke(); if (i % 3 === 1) { const X = x + s + 8, Y = H - 46 - (i * 7) % 20; for (let j = 0; j < 6; j++) round(c, X + Math.cos(j * 1.05) * 9, Y + Math.sin(j * 1.05) * 9, 6, i % 2 ? '#fff' : '#ff9fb6'); round(c, X, Y, 6, '#ffce4a'); } } }); dim(c, H, '30,60,30', .16); }, dust: '255,246,200' }; };
}
// ---- the mountains, by a lake; a tent
function mountainOf() {
  return (H, k) => { const W = 780, M = 80, G = H * .50;
    const peak = (c, x, y, w, h, z) => { poly(c, [[x - w, y], [x - w * .3, y - h * .74], [x, y - h], [x + w * .36, y - h * .62], [x + w, y]], z[0]); poly(c, [[x, y - h], [x + w * .36, y - h * .62], [x + w, y], [x + w * .1, y], [x + w * .12, y - h * .5]], z[1]); poly(c, [[x - w * .3, y - h * .74], [x, y - h], [x + w * .36, y - h * .62], [x + w * .2, y - h * .68], [x + w * .06, y - h * .58], [x - w * .08, y - h * .70], [x - w * .2, y - h * .62]], '#ffffff'); };
    const pine = (c, x, y, z, q) => { c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = '#6b4432'; c.fillRect(-6, -14, 12, 16); [[0, 46], [-34, 38], [-64, 28]].forEach(([b, w], i) => poly(c, [[-w, b - 10], [0, b - 70], [w, b - 10]], q[i % 2])); c.restore(); };
    const far = layer(W, H, M, k, 1.8, c => { c.fillStyle = grad(c, 0, -M, 0, G, ['#5b9fe4', '#a7d6f5', '#ffe6cf']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); peak(c, 60, G, 250, H * .32, ['#9db2d6', '#7f97c2']); peak(c, 720, G, 260, H * .36, ['#9db2d6', '#7f97c2']); peak(c, 396, G, 300, H * .44, ['#8399c8', '#647cb0']); for (let i = 0; i < 24; i++) pine(c, -70 + i * 40, G + 6 + (i * 7) % 10, .56 + (i * 5 % 4) * .06, ['#3f7f5f', '#5a9c70']); });
    const near = layer(W, H, M, k, .8, c => { c.fillStyle = grad(c, 0, H * .72, 0, H, ['#8ccf6a', '#5aa04c', '#3c7a40']); c.beginPath(); c.moveTo(-M, H * .72); c.quadraticCurveTo(200, H * .80, 396, H * .765); c.quadraticCurveTo(620, H * .72, W + M, H * .77); c.lineTo(W + M, H + M); c.lineTo(-M, H + M); c.fill(); pine(c, -18, H * .76, 1.7, ['#2f6f4f', '#4a8f62']); pine(c, 802, H * .78, 1.9, ['#2f6f4f', '#4a8f62']); });
    return { M, top: H, back(c, t, cam) { lay(c, far, W, H, M, cam, .3); const X = cam.px * .35; c.fillStyle = grad(c, 0, G, 0, H * .78, ['#a9dcf0', '#5fb0d8', '#3f86b8']); c.fillRect(-120, G + 4, W + 240, H * .32); lit(c, () => { for (let i = 0; i < 26; i++) { const q = i / 26, y = G + 12 + q * (H * .26), a = .5 + .5 * Math.sin(t * 1.7 + i * 2.1); c.fillStyle = `rgba(255,255,255,${.42 * a * (1 - q * .4)})`; c.beginPath(); c.ellipse(((i * 167) % 820) - 20 + X + Math.sin(t * .4 + i) * 12, y, 20 + q * 42, 1.6 + q * 2, 0, 0, TAU); c.fill(); } }); const e = (t * .045) % 1.3; c.save(); c.translate(-80 + e * 960, H * .13 + Math.sin(t * .7) * 14); c.strokeStyle = '#46597c'; c.lineWidth = 5; c.lineCap = 'round'; const f = Math.sin(t * 2.2) * 9; c.beginPath(); c.moveTo(-28, -f); c.quadraticCurveTo(-12, -13, 0, 0); c.quadraticCurveTo(12, -13, 28, -f); c.stroke(); c.restore(); lay(c, near, W, H, M, cam, .6);
        c.save(); c.translate(396 + cam.px * .75, H * .76); c.scale(1.05, 1.05); flat(c, 0, 8, 120, .28); poly(c, [[-108, 6], [0, -122], [108, 6]], '#f2793f'); poly(c, [[0, -122], [108, 6], [46, 6]], '#c9552c'); poly(c, [[-38, 6], [0, -112], [38, 6]], '#4a2f3a'); poly(c, [[-38, 6], [0, -112], [-14, 6]], '#ffb072'); c.strokeStyle = '#fff3e2'; c.lineWidth = 4; c.beginPath(); c.moveTo(-126, 14); c.lineTo(0, -122); c.lineTo(126, 14); c.stroke(); lit(c, () => glow(c, 8, -24, 60, '255,206,120', .55)); c.restore(); },
      front(c, t, cam) { nearly(c, cam, () => { for (let i = 0; i < 20; i++) { const x = -60 + i * 47, s = Math.sin(t * 1.1 + i * 1.3) * 4; c.strokeStyle = i % 2 ? '#4a8f4a' : '#76b85c'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, H + 16); c.quadraticCurveTo(x + 2, H - 14, x + s + 7, H - 32 - (i * 11) % 18); c.stroke(); if (i % 4 === 2) { const X = x + s + 7, Y = H - 36 - (i * 11) % 18; for (let j = 0; j < 5; j++) round(c, X + Math.cos(j * 1.26) * 8, Y + Math.sin(j * 1.26) * 8, 6, i % 3 ? '#b79cf0' : '#fff'); round(c, X, Y, 5, '#ffce4a'); } } }); dim(c, H, '20,50,50', .2); }, dust: '255,250,225' }; };
}
// ---- a stage: curtains, lights, a guitar and a microphone
function stageOf() {
  return (H, k) => { const W = 780, M = 80, G = H * .74;
    const fold = (c, x, w, h, z) => { for (let i = 0; i < 6; i++) { const q = x + i * w / 6; c.fillStyle = grad(c, q, 0, q + w / 6, 0, z); c.beginPath(); c.moveTo(q, -M); c.lineTo(q + w / 6 + 1, -M); c.lineTo(q + w / 6 + 1, h - 8); c.quadraticCurveTo(q + w / 12, h + 12, q, h - 8); c.fill(); } };
    const far = layer(W, H, M, k, 1.8, c => { c.fillStyle = grad(c, 0, -M, 0, G, ['#2b1c4e', '#4a2c78', '#8a4a92']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); round(c, 396, G * .52, H * .27, 'rgba(255,205,120,.20)'); round(c, 396, G * .52, H * .20, 'rgba(255,215,140,.26)'); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; round(c, 396 + Math.cos(a) * H * .27, G * .52 + Math.sin(a) * H * .27, 5, '#ffe6a8'); } fold(c, -M, 270, G, ['#7a1734', '#d9354f', '#8f1c3a']); fold(c, W + M - 270, 270, G, ['#7a1734', '#d9354f', '#8f1c3a']); c.fillStyle = '#b3243f'; c.fillRect(-M, -M, W + 2 * M, M + 26); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#c92f49' : '#a81f3a'; c.beginPath(); c.ellipse(-30 + i * 106, 24, 56, 34, 0, 0, Math.PI); c.fill(); c.strokeStyle = '#f2c25a'; c.lineWidth = 5; c.beginPath(); c.ellipse(-30 + i * 106, 24, 56, 34, 0, 0, Math.PI); c.stroke(); } c.fillStyle = grad(c, 0, G, 0, H, ['#d98f55', '#8a4a35']); c.fillRect(-M, G, W + 2 * M, H); c.strokeStyle = 'rgba(70,25,30,.35)'; c.lineWidth = 3; for (let i = -6; i < 16; i++) { c.beginPath(); c.moveTo(396 + (i - 5) * 60, G); c.lineTo(396 + (i - 5) * 130, H + M); c.stroke(); } });
    return { M, top: H, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); lit(c, () => [['255,190,110', 110, 1, 0], ['140,190,255', 660, -1, 2], ['255,140,190', 390, .15, 4]].forEach(([z, x, d, f]) => { const a = d * (190 + Math.sin(t * .7 + f) * 70), X = x + cam.px * .4; c.fillStyle = grad(c, 0, 0, 0, H, [`rgba(${z},.42)`, `rgba(${z},.03)`]); c.beginPath(); c.moveTo(X - 12, -20); c.lineTo(X + 12, -20); c.lineTo(X + a + 116, H); c.lineTo(X + a - 116, H); c.fill(); }));
        // the guitar on its stand
        c.save(); c.translate(396 + cam.px * .75, G + 36); c.scale(1.02, 1.02); c.rotate(-.12); flat(c, 0, 8, 62, .32); const b = grad(c, -44, 0, 44, 0, ['#ffc777', '#e0913f', '#a55c24']); c.fillStyle = b; c.beginPath(); c.ellipse(0, -40, 48, 46, 0, 0, TAU); c.ellipse(0, -100, 36, 36, 0, 0, TAU); c.fill(); c.fillRect(-30, -90, 60, 40); round(c, 0, -84, 15, '#4a2418'); box(c, -8, -236, 16, 150, 3, '#6b3a24'); box(c, -13, -272, 26, 40, 6, '#4a2418'); c.fillStyle = '#fff'; [-264, -252, -240].forEach(y => { round(c, -15, y, 4, '#fff'); round(c, 15, y, 4, '#fff'); }); box(c, -20, -36, 40, 9, 3, '#4a2418'); c.strokeStyle = 'rgba(255,250,230,.8)'; c.lineWidth = 1.3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-5 + i * 3.4, -236); c.lineTo(-5 + i * 3.4, -32); c.stroke(); } c.restore();
        [0, 1, 2, 3].forEach(i => { const q = (t * .16 + i / 4) % 1, a = Math.sin(q * Math.PI); c.save(); c.globalAlpha = a * .9; c.translate(396 + Math.sin(q * 5 + i * 2) * 46 + (i - 1.5) * 26 + cam.px * .7, G - 170 - q * H * .34); c.rotate(Math.sin(t + i) * .2); c.fillStyle = c.strokeStyle = ['#ffe08a', '#8fe0ff', '#ffa9cf', '#b6f0a9'][i]; c.lineWidth = 5; c.beginPath(); c.ellipse(-8, 12, 10, 7, -.4, 0, TAU); c.fill(); c.beginPath(); c.moveTo(1, 9); c.lineTo(1, -26); if (i % 2) { c.lineTo(22, -30); c.lineTo(22, 4); } else c.quadraticCurveTo(14, -18, 14, -6); c.stroke(); if (i % 2) { c.beginPath(); c.ellipse(13, 7, 10, 7, -.4, 0, TAU); c.fill(); } c.restore(); }); },
      front(c, t, cam) { nearly(c, cam, () => { for (let i = 0; i < 9; i++) { const x = -20 + i * 102, a = .55 + .45 * Math.sin(t * 2.1 + i * 1.7); lit(c, () => glow(c, x, H - 18, 78, '255,214,130', .5 * a)); c.fillStyle = '#3a1c2c'; c.beginPath(); c.ellipse(x, H + 2, 32, 22, 0, Math.PI, 0); c.fill(); c.fillStyle = '#fff0c0'; c.beginPath(); c.ellipse(x, H - 6, 20, 9, 0, 0, TAU); c.fill(); } }); dim(c, H, '40,10,40', .28); }, dust: '255,220,170', light: ['rgba(150,110,230,.10)', 'rgba(40,10,50,.30)'] }; };
}
// ---- a hotel's reception
function hotelOf() {
  return (H, k) => { const W = 780, M = 70, top = H - Math.min(150, H * .19);
    const far = layer(W, H, M, k, 2, c => { c.fillStyle = grad(c, 0, -M, 0, H, ['#1f5a5c', '#2f7f7c', '#174547']); c.fillRect(-M, -M, W + 2 * M, H + 2 * M); c.strokeStyle = 'rgba(240,205,120,.28)'; c.lineWidth = 3; for (let y = -20; y < H; y += 74) for (let x = -50 + (y / 74 % 2 ? 37 : 0); x < 860; x += 74) for (let r = 12; r < 37; r += 11) { c.beginPath(); c.arc(x, y + 37, r, Math.PI, 0); c.stroke(); }
      box(c, 240, 18, 312, H * .40, 10, '#7a4a2c'); for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { const x = 252 + q * 49, y = 30 + r * (H * .40 - 24) / 4, h = (H * .40 - 24) / 4 - 7; box(c, x, y, 43, h, 4, '#4f2c1e'); if ((q * 5 + r * 3) % 4) { c.strokeStyle = '#ffd97a'; c.lineWidth = 3; c.beginPath(); c.arc(x + 21, y + 13, 6, 0, TAU); c.moveTo(x + 21, y + 19); c.lineTo(x + 21, y + h - 7); c.moveTo(x + 21, y + h - 9); c.lineTo(x + 28, y + h - 9); c.stroke(); } else { box(c, x + 9, y + h - 20, 26, 18, 2, '#fff6e2'); } }
      frameOn(c, 20, 40, 152, H * .26, '#e3b355', (x, y, w, h) => hills(c, x, y, w, h)); box(c, 616, 20, 170, H * .52, 10, '#e3b355'); box(c, 626, 30, 150, H * .52, 6, grad(c, 626, 0, 776, 0, ['#cfd8e0', '#f5f8fa', '#aab8c4'])); c.fillStyle = 'rgba(70,90,110,.6)'; c.fillRect(699, 30, 4, H * .52); round(c, 806, H * .32, 9, '#ffd97a'); });
    return { M, top, back(c, t, cam) { lay(c, far, W, H, M, cam, .5); [[214, 0], [580, 1]].forEach(([x, i]) => { const X = x + cam.px * .6; c.strokeStyle = '#e3b355'; c.lineWidth = 5; c.beginPath(); c.moveTo(X, -20); c.lineTo(X, 40); c.stroke(); lit(c, () => glow(c, X, 74, 230, '255,216,140', .5 + Math.sin(t * 1.3 + i * 2) * .03)); c.fillStyle = grad(c, X - 34, 0, X + 34, 0, ['#fff6da', '#ffe0a0', '#f2bd6a']); c.beginPath(); c.moveTo(X - 16, 38); c.lineTo(X + 16, 38); c.lineTo(X + 36, 92); c.quadraticCurveTo(X, 102, X - 36, 92); c.fill(); }); },
      front(c, t, cam) { counter(c, H, top, cam, ['#fff8ec', '#ead3ae', '#c99a5f', '#7a4a2c', '#43261a']); nearly(c, cam, () => { flat(c, 394, top + 24, 52); const r = Math.max(0, Math.sin(t * .55)) ** 40, s = Math.sin(t * 42) * r * 2; c.save(); c.translate(394 + s, top + 18); c.fillStyle = grad(c, -40, 0, 40, 0, ['#fff2c0', '#e8b548', '#a87428']); c.beginPath(); c.arc(0, 0, 38, Math.PI, 0); c.fill(); box(c, -44, -2, 88, 11, 4, '#5a3524'); round(c, 0, -42, 7, '#e8b548'); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-16, -20, 5, 11, .5, 0, TAU); c.fill(); c.restore(); flat(c, 76, top + 28, 78); box(c, 24, top - 12, 104, 38, 5, '#7a2f3c'); box(c, 30, top - 16, 92, 10, 2, '#fff'); c.save(); c.translate(76, top - 34); [['#ff8fa6', -30, 6], ['#ffd06a', 0, -10], ['#ff8fa6', 30, 4], ['#fff', -14, -26], ['#fff', 18, -24]].forEach(([z, x, y]) => { for (let j = 0; j < 6; j++) round(c, x + Math.cos(j * 1.05) * 10, y - 22 + Math.sin(j * 1.05) * 10, 8, z); round(c, x, y - 22, 6, '#e8953a'); }); box(c, -24, -14, 48, 34, 9, grad(c, -24, 0, 24, 0, ['#ffffff', '#cfe6ea', '#8fb8c0'])); c.restore(); }); dim(c, H, '30,20,20', .24); }, dust: '255,232,185' }; };
}
Object.entries({ kitchen: kitchenOf(), school: schoolOf(), museum: museumOf(), gym: gymOf(), airport: airportOf(), farm: farmOf(), mountain: mountainOf(), stage: stageOf(), hotel: hotelOf() }).forEach(([n, f]) => { PLACES[n + '-es'] = f; });
// The acting: every number of a pose hangs on a spring, so nothing jumps and everything follows through.
const MOOD = {
  watch: { smile: .95, joy: .12, pitch: .2, lean: .12, brow: .3 },   // the face and how the head is held
  calm: { smile: .7 }, warm: { smile: .95, joy: .22, brow: .1, roll: .03 }, listen: { smile: .8, roll: .07, brow: .2, lean: .1 },
  happy: { smile: 1, joy: .5, brow: .25, roll: -.03 }, laugh: { smile: 1, joy: .98, brow: .35, pitch: -.07, roll: .05, shrug: .3 },
  ask: { smile: .72, brow: .75, wide: .4, roll: .08, lean: .22, pitch: .02 }, cheeky: { smile: 1, joy: .2, browL: .9, browR: -.2, roll: -.09, lean: .2 },
  puzzled: { smile: .12, pout: .45, browL: 1, browR: -.45, worry: .35, roll: .15, lean: .16 }, aha: { smile: 1, brow: 1.1, wide: 1, pitch: -.05 }
};
const h = (x, y, a, p, o) => Object.assign({ x, y, a, p: HAND[p] }, o);
const REST = { L: h(-150, 466, .05, 'rest', { el: -1 }), R: h(150, 466, .05, 'rest', { el: -1 }) };
const DO = {   // where a hand ends up; the way there is made by the joints (el: which way the elbow bends)
  rest: {}, no: { shake: 1 },
  wave: { L: h(-190, 146, .06, 'open', { wave: 1, u: .72 }) }, waveR: { R: h(188, 152, .06, 'open', { wave: 1, u: .72 }) },
  chest: { R: h(34, 268, .1, 'chest', { el: -1 }) }, offer: { R: h(204, 268, .1, 'offer', { u: .85 }) }, both: { L: h(-220, 256, .12, 'offer', { u: .85 }), R: h(220, 256, .12, 'offer', { u: .85 }) },
  chin: { R: h(60, 158, -.35, 'hold', { el: -1 }) },
  milk: { R: h(196, 210, -.1, 'hold', { prop: 'milk', u: .8 }) }, sugar: { L: h(-196, 210, -.1, 'hold', { prop: 'sugar', u: .8 }) }, cake: { R: h(186, 244, .3, 'offer', { prop: 'cake', u: .85 }) }
};
const ARM = [138, 128], HOLD = 1.35;   // HOLD: a gesture is finished before the next one starts (seconds)
function joints(name, k, g) {   // the angles of shoulder and elbow that bring the hand there
  const p = PEOPLE[name], sd = k === 'L' ? -1 : 1, S = [sd * (p.wide - (p.cut === 'long' ? 27 : 33)), 212], [E, H] = elbow(S, [g.x, g.y], ARM[0] * (g.u || 1), ARM[1], -sd * (g.el || 1));
  let th = Math.atan2(E[1] - S[1], E[0] - S[0]); if (th < -Math.PI / 2) th += TAU; let ph = Math.atan2(H[1] - E[1], H[0] - E[0]) - th; while (ph > Math.PI) ph -= TAU; while (ph < -Math.PI) ph += TAU; return [th, ph];
}
const FACE = { yaw: 70, pitch: 90, roll: 55, lean: 40, shrug: 90, joy: 130, brow: 190, browL: 190, browR: 190, frown: 150, worry: 150, wide: 190, smile: 120, pout: 120, lid: 160, ex: 620, ey: 620, hx: 80, hy: 100 };
function Actor(name, x, scale, face) {
  const A = { name, x, scale, face, s: { mo: 0, mr: 0, mw: 1, ml: 0, mf: 0, blink: 0, br: 0, hair: 0 }, v: {}, mood: 'calm', act: 'rest', look: null, say: null, amp: 1 };
  const s = A.s; Object.keys(FACE).forEach(k => { s[k] = 0; A.v[k] = 0; }); s.smile = .7; s.yaw = face * .6;
  ['L', 'R'].forEach(k => { const r = REST[k]; const q = joints(name, k, r); s[k] = { th: q[0], ph: q[1], a: r.a, tth: q[0], tph: q[1], ta: r.a, p: { f: [...r.p.f], c: [...r.p.c], t: [...r.p.t] }, prop: null, pk: 0, vt: 0, vp: 0, va: 0, u: 1, l1: ARM[0], l2: ARM[1] }; });
  const ph = x * .013 + 1, ph0 = ph; let nextBlink = 1 + ph % 1, bl = -1, sacT = 0, sx = 0, sy = 0, hv = 0, lastYaw = 0, wIn = { L: 0, R: 0 };
  const spring = (o, k, v, to, st, z, dt) => { o[v] += ((to - o[k]) * st - o[v] * 2 * Math.sqrt(st) * z) * dt; o[k] += o[v] * dt; };
  A.step = (dt, t) => {
    const m = MOOD[A.mood], d = DO[A.act] || {}, T = {}; Object.keys(FACE).forEach(k => T[k] = (m[k] || 0) * A.amp);
    if (m.smile != null) T.smile = m.smile;
    if (d.more) for (const k in d.more) T[k] = (T[k] || 0) + d.more[k];
    const look = (A.look == null ? A.face : A.look) + (m.away ? -Math.sign(A.face) * m.away : 0);   // where the head points: a yaw
    T.yaw = look + Math.sin(t * .53 + ph) * .035 + Math.sin(t * 1.31 + ph * 3) * .014; T.pitch += Math.sin(t * .71 + ph) * .018; T.roll = T.roll * (A.face < 0 ? -1 : 1) + Math.sin(t * .43 + ph * 2) * .018;
    T.hx = look * 16 + Math.sin(t * .4 + ph) * 2.2; T.hy = 0; T.lean += Math.sin(t * .31 + ph) * .04;
    // the eyes: small quick jumps, more when thinking; they lead the head
    if (t > sacT) { sacT = t + .5 + ((Math.sin(t * 91.7 + ph) + 1) * .9); const w = Math.sin(t * 57.3 + ph); sx = Math.abs(w) > .55 ? w * .22 : 0; sy = Math.abs(w) > .8 ? -.18 : 0; }
    T.ex = clamp((look - s.yaw) * 1.8 + look * .5 + sx, -1, 1); T.ey = sy + T.pitch * -1;
    if (d.shake) T.yaw += Math.sin((t - A.at) * 13) * .17 * Math.max(0, 1 - (t - A.at) / 1.0);
    // talking: the mouth from the sounds, the head and brows on the beats
    if (m.gape && !A.say) { const q = m.gape * clamp(1.6 - (t - (A.moodAt || 0)) * .45, .3, 1); s.mo += (q - s.mo) * clamp(dt * 9); s.mr += (.62 - s.mr) * clamp(dt * 9); }
    const y = A.say, e = clamp(dt * 24, 0, 1), f = clamp(dt * 34, 0, 1); let o = 0, r = 0, w = 1, l = 0, fv = 0;
    if (y) { const q = y.clock(); if (q >= 0) { const env = y.env[Math.min(y.env.length - 1, Math.max(0, Math.floor((q + .03) * 50)))] || 0; const vs = visemeAt(y.track, q + .035); if (vs) { o = vs[0] * (.35 + env * .75); r = vs[1]; w = vs[2]; l = vs[3]; fv = vs[4]; } else o = env * .1;
      y.beats.forEach((b, i) => { if (!b.hit && q >= b.t) { b.hit = 1; A.v.pitch += b.w * .95; A.v.hy += b.w * 46; A.v.brow += b.w * 1.7; A.v.roll += (i % 2 ? 1 : -1) * b.w * .28; } }); T.brow += env * .16; T.pitch -= .02; } }
    if (y || !m.gape) { s.mo += (o - s.mo) * f; s.mr += (r - s.mr) * e; } s.mw += (w - s.mw) * e; s.ml += (l - s.ml) * e; s.mf += (fv - s.mf) * f;
    for (const k in FACE) spring2(A, k, T[k], FACE[k], k === 'ex' || k === 'ey' ? .95 : .74, dt);
    // blinks: quick down, slower up; now and then two
    if (t > nextBlink && bl < 0) { bl = 0; nextBlink = t + 1.9 + (Math.sin(t * 37 + ph) + 1) * 1.7; if (Math.sin(t * 71) > .72) nextBlink = t + .34; }
    if (bl >= 0) { bl += dt; s.blink = bl < .07 ? bl / .07 : bl < .11 ? 1 : Math.max(0, 1 - (bl - .11) / .15); if (bl > .27) { bl = -1; s.blink = 0; } }
    s.br = Math.sin(t * 1.55 + ph) * 1.0;
    const yv = (s.yaw - lastYaw) / Math.max(dt, .001); lastYaw = s.yaw; hv += ((-yv * .5 + Math.sin(t * .8 + ph) * .07 - s.hair) * 60 - hv * 7) * dt; s.hair = clamp(s.hair + hv * dt, -1, 1);
    // arms: shoulder first, then the elbow, the wrist a little late, the fingers last; each starts softly and lands softly
    if (A.next && t - A.at >= HOLD) { A.act = A.next; A.at = t; A.next = null; }
    ['L', 'R'].forEach(k => {
      const c = s[k], sd = k === 'L' ? -1 : 1; let g = A.hold && A.hold[k] || d[k] || REST[k]; const low = Math.abs(c.th - Math.PI / 2) < .42 && Math.abs(c.ph) < .75;
      if (A.hold && A.hold[k]) { if (!c.prop) { const q = joints(name, k, g); c.th = c.tth = q[0]; c.ph = c.tph = q[1]; c.a = c.ta = g.a; c.u = g.u || 1; } c.prop = 'phone'; c.pk = 1; }
      else if (c.prop && c.prop !== g.prop) g = REST[k];   // what is held goes down first, out of sight
      if (g.prop && !c.prop && !(A.hold && A.hold[k])) { if (low) { c.prop = g.prop; c.pk = 1; } else g = REST[k]; }
      if (c.prop && g === REST[k] && low && !(A.hold && A.hold[k])) { c.prop = null; c.pk = 0; }
      const [th, ph] = joints(name, k, g), up = g !== REST[k], ease = (o, z, to, r) => { o[z] += (to - o[z]) * Math.min(1, dt * r); };
      ease(c, 'tth', th, 9); ease(c, 'tph', ph, 7.5); ease(c, 'ta', g.a, 6);
      const near = up ? clamp(1 - Math.abs(c.ph - ph) * 2.2) : 0; wIn[k] += (((g.wave ? 1 : 0) * near * (t - A.at < 1.9 ? 1 : .22)) - wIn[k]) * Math.min(1, dt * 6);
      const w = Math.sin((t - A.at) * 8.6), w2 = Math.sin((t - A.at) * 8.6 - .8), idle = up ? .018 : .012;
      spring(c, 'th', 'vt', c.tth + Math.sin(t * .9 + ph0 + sd) * idle + (g.pump ? Math.sin(Math.min(Math.PI * 4, Math.max(0, t - A.at - .32) * 11)) * .11 : 0), 50, 1, dt);
      spring(c, 'ph', 'vp', c.tph + Math.sin(t * 1.15 + ph0 * 2 + sd) * idle * 1.4 + w * .15 * wIn[k], 62, .95, dt);
      spring(c, 'a', 'va', c.ta + sd * clamp(-(c.vt + c.vp) * .055, -.22, .22) + sd * w2 * .17 * wIn[k], 110, .92, dt);
      c.u += ((g.u || 1) - c.u) * Math.min(1, dt * 7);   // while it swings an arm comes towards you, so it looks shorter
      c.l1 = ARM[0] * c.u * (1 - .10 * clamp(Math.abs(c.vt) / 5)); c.l2 = ARM[1] * (1 - .36 * smooth(Math.abs(c.vp) / 6));
      const fq = Math.min(1, dt * 5.5); ['f', 'c', 't'].forEach(z => c.p[z].forEach((_, i) => c.p[z][i] += (g.p[z][i] - c.p[z][i]) * fq));
    });
  };
  A.go = (act, mood, t) => { if (act) { if (act === A.act) A.next = null; else if (A.act !== 'rest' && t - A.at < HOLD) A.next = act; else { A.act = act; A.at = t; A.next = null; } } if (mood) { if (mood !== A.mood) A.moodAt = t; A.mood = mood; } };
  A.at = -9; A.next = null; return A;
}
function spring2(A, k, to, st, z, dt) { const s = A.s, v = A.v; v[k] += ((to - s[k]) * st - v[k] * 2 * Math.sqrt(st) * z) * dt; s[k] += v[k] * dt; }

// The shapes of the mouth for a line: [open, round, width, tongue, teeth on lip]
const SHAPE = { a: [1, 0, 1, 0, 0], ä: [.75, 0, 1.08, 0, 0], e: [.55, 0, 1.14, 0, 0], i: [.36, 0, 1.24, 0, 0], y: [.36, 0, 1.2, 0, 0], o: [.72, .85, .9, 0, 0], ö: [.55, .9, .85, 0, 0], u: [.38, 1, .8, 0, 0], ü: [.34, 1, .78, 0, 0], ei: [.8, 0, 1.15, 0, 0], ai: [.8, 0, 1.15, 0, 0], ie: [.36, 0, 1.26, 0, 0], eu: [.68, .7, .9, 0, 0], au: [.85, .4, .95, 0, 0], m: [0, 0, 1, 0, 0], b: [0, .1, 1, 0, 0], p: [0, .1, 1, 0, 0], f: [.14, 0, 1, 0, 1], v: [.14, 0, 1, 0, 1], w: [.14, 0, 1, 0, 1], sch: [.26, .8, .85, 0, 0], ch: [.28, .1, 1.05, .2, 0], l: [.42, 0, 1.02, 1, 0], n: [.26, 0, 1.04, .7, 0], t: [.24, 0, 1.05, .5, 0], d: [.26, 0, 1.05, .5, 0], s: [.17, 0, 1.14, 0, 0], ß: [.17, 0, 1.14, 0, 0], z: [.17, 0, 1.14, 0, 0], h: [.5, 0, 1, 0, 0], r: [.38, .15, 1, 0, 0] };
function trackOf(words) {
  const out = []; words.forEach(([a, b, w]) => { const u = w.toLowerCase().match(/sch|ch|ei|ai|ie|eu|au|ck|[a-zäöüß]/g) || []; const wt = u.map(x => /[aeiouäöüy]/.test(x) ? 1.7 : .9), S = wt.reduce((p, q) => p + q, 0) || 1; let t = a; u.forEach((x, i) => { const d = wt[i] / S * (b - a); out.push([t, t + d, SHAPE[x] || [.3, 0, 1, 0, 0]]); t += d; }); }); return out;
}
function visemeAt(tr, t) { for (const x of tr) if (t >= x[0] && t < x[1]) return x[2]; return null; }
Object.assign(MOOD, { worried: { smile: .02, pout: .45, worry: .8, brow: .55, roll: .07, lean: .1, pitch: .04 } });
Object.assign(DO, {
  pointL: { L: h(-206, 170, .0, 'point', { u: .95 }) }, pointR: { R: h(206, 170, .0, 'point', { u: .95 }) }, point: { R: h(196, 292, .15, 'point', { u: .85 }) },
  five: { R: h(182, 158, .02, 'five', { u: .74 }) }, few: { R: h(172, 196, .0, 'pinch', { u: .76 }) }, waveup: { R: h(176, 118, .02, 'point', { u: .74 }) }, count: { R: h(170, 176, .02, 'point', { wave: 1, u: .74 }) },
  card: { R: h(190, 222, -.05, 'hold', { prop: 'card', u: .82 }) }, money: { R: h(190, 226, -.05, 'hold', { prop: 'money', u: .82 }) }, ticket: { R: h(192, 220, -.05, 'hold', { prop: 'ticket', u: .82 }) }
});
// the letters as they sound, for the mouth (Hebrew without its vowels, Spanish without its accents)
const HEB = { 'א': 'a', 'ב': 'b', 'ג': 'g', 'ד': 'd', 'ה': 'a', 'ו': 'o', 'ז': 's', 'ח': 'ch', 'ט': 't', 'י': 'i', 'כ': 'k', 'ך': 'ch', 'ל': 'l', 'מ': 'm', 'ם': 'm', 'נ': 'n', 'ן': 'n', 'ס': 's', 'ע': 'a', 'פ': 'p', 'ף': 'f', 'צ': 's', 'ץ': 's', 'ק': 'k', 'ר': 'r', 'ש': 'sch', 'ת': 't' };
const heb = w => { const L = Array.from(w); return L.map((x, i) => (HEB[x] || x) + (HEB[x] && !/[אהוי]/.test(x) && L[i + 1] && !/[אהועי]/.test(L[i + 1]) ? (i % 2 ? 'e' : 'a') : '')).join(''); };
const sound = (w, c) => c === 'he' ? heb(w) : c === 'es' ? w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f¿¡]/g, '').replace(/ll/g, 'i').replace(/qu/g, 'k').replace(/^h/, '') : w;
// each gesture of one hand also for the other (~): the one on the right does it with the hand that is seen
Object.keys(DO).forEach(k => { const d = DO[k], one = !!d.L !== !!d.R; if (!one || /^point[LR]$/.test(k)) return; const f = d.L || d.R; DO[k + '~'] = { [d.L ? 'R' : 'L']: Object.assign({}, f, { x: -f.x }) }; });
const side = (a, right) => right && DO[a + '~'] ? a + '~' : a;
// The stage both the sentence cards (cards.js) and the talk (talk.js) are drawn on: a place, two people, a camera that breathes, light and dust.
const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const CO = (window.KW_COURSE || {}).id || 'de', DATA = (window.KW_TALKS || {})[CO] || null, MORE = DATA && window.KW_SCENES || null;   // MORE: scenes with no talk of their own (scenes-es.js)
if (MORE) Object.assign(DATA.v, MORE.v);
const LIGHT = ['rgba(255,214,140,.07)', 'rgba(60,30,80,.14)'];
const REACT = { ask: 'listen', happy: 'happy', laugh: 'laugh', warm: 'warm', puzzled: 'listen', worried: 'worried', cheeky: 'laugh', aha: 'aha' };   // the other one's face, by the one who speaks
const COUNTER = { cafe: 1, market: 1, pharmacy: 1, store: 1, clinic: 1, office: 1, office2: 1, rastro: 1, airport: 1, hotel: 1 };   // the one on the right stands in front of it, the one on the left behind
const SEATS = { restaurant: [-26, 6], restaurant2: [-6, -6], home: [10, 10] };   // who sits is a little lower
const ITEMS = ['cup', 'cake', 'item'];
const motes = Array.from({ length: 24 }, (_, i) => ({ x: (i * 197) % 780, y: (i * 331) % 900, r: 1.6 + (i % 5) * .8, v: 6 + (i % 7) * 2, f: i * 1.7 }));
const leaves = Array.from({ length: 7 }, (_, i) => ({ x: i * 125, y: i * 170, v: 46 + i * 5, f: i * 2.1, k: .7 + (i % 3) * .22 }));
// a place painted for a size: the last few are kept
const placed = {};
function placeOf(n, H, k) { const id = n + Math.round(H / 12) + '/' + k.toFixed(1); if (!placed[id]) { const q = Object.keys(placed); if (q.length > 3) delete placed[q[0]]; placed[id] = PLACES[n](H, k); } return placed[id]; }
function cast(D, H, fit, y) {
  const shop = !!COUNTER[D.place.split('-')[0]];
  return [[D.L, 212, shop ? .9 : .96, .4], [D.R, shop ? 590 : 582, shop ? 1 : .96, -.4]].map((p, i) => { const a = Actor(dressed(...p[0]), p[1], p[2] * fit, p[3]); a.front = shop && i === 1; a.y = y + (shop ? (i ? 22 : -14) : 0); const sit = SEATS[D.place.split('-')[0]]; if (sit) a.y += sit[i]; if ((HOLDS[D.place.split('-')[0]] || [])[i]) a.hold = i ? { R: CALL.R } : { L: CALL.L }; return a; });
}
function sceneNew(D, w, h, k, fit, y) {   // k: canvas pixels for a pixel
  const S = w / 780, H = h / S; const on = Object.assign({ cup: 0, cake: 0, item: 0, train: 0 }, D.set);
  return { D, S, H, w, h, place: placeOf(D.place, H, Math.min(2, S * k * 1.05)), people: cast(D, H, fit(H), y(H)), cam: { x: 0, y: 0, z: 1, vx: 0, vy: 0, vz: 0 }, to: { x: 0, y: 0, z: 1 }, st: Object.assign({ v: {} }, on), want: Object.assign({}, on), sparks: [] };
}
function sceneStep(g, dt, T) {
  g.people.forEach(a => a.step(dt, T));
  [['x', 11], ['y', 11], ['z', 9]].forEach(([k, st]) => { const v = 'v' + k; g.cam[v] += ((g.to[k] - g.cam[k]) * st - g.cam[v] * 2 * Math.sqrt(st) * .95) * dt; g.cam[k] += g.cam[v] * dt; });
  ITEMS.forEach(k => { const v = g.st.v; v[k] = v[k] || 0; v[k] += ((g.want[k] - g.st[k]) * 34 - v[k] * 8.6) * dt; g.st[k] += v[k] * dt; });
  if (g.want.train) { const d = 1 - g.st.train; g.st.train = d < .002 ? 1 : g.st.train + Math.min(.42, d * 1.5 + .004) * dt; } else g.st.train = 0;   // the train rolls in and brakes
  g.sparks = g.sparks.filter(p => (p.t += dt) < p.l); g.sparks.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.vx *= 1 - dt * .8; });
}
function sceneDraw(c, g, t, k) {   // k: canvas pixels for a unit (780 across)
  const { place, people, cam, H } = g, m = reduced ? 0 : 1, P = { px: cam.x + Math.sin(t * .37) * 5 * m, py: cam.y + Math.sin(t * .29 + 1) * 3 * m }, light = place.light || LIGHT;
  c.setTransform(k, 0, 0, k, 0, 0); c.save(); c.translate(390, H * .42); c.scale(cam.z, cam.z); c.translate(-390, -H * .42);
  const who = a => { c.save(); if (place.clip) place.clip(c, people.indexOf(a), P); c.translate(a.x + P.px * (a.front ? 1.4 : 1), a.y + P.py); c.scale(a.scale, a.scale); drawPerson(c, a.name, a.s, t); c.restore(); };
  place.back(c, t, P, g.st); leaf(c, g, t, 0);
  people.filter(a => !a.front).forEach(who); place.front(c, t, P, g.st); people.filter(a => a.front).forEach(who); leaf(c, g, t, 1);
  c.save(); c.globalCompositeOperation = 'screen';
  motes.forEach(q => { const x = ((q.x + Math.sin(t * .3 + q.f) * 40 + t * q.v * .4) % 860) - 40, y = H - ((q.y + t * q.v) % (H + 40)), a = (.5 + .5 * Math.sin(t * 1.1 + q.f)) * .5; blob(c, x + P.px * 1.3, y, q.r * 3.2, `rgba(${place.dust},A)`, a); });
  g.sparks.forEach(p => { if (p.t < 0) return; const q = p.t / p.l, a = Math.sin(Math.min(1, q * 4) * Math.PI / 2) * (1 - q); c.fillStyle = `rgba(${p.c},${a})`; star(c, p.x + P.px, p.y, p.r * (1 - q * .4), t * 2 + p.x); blob(c, p.x + P.px, p.y, p.r * 3, `rgba(${p.c},A)`, a * .5); });
  c.restore(); c.restore();
  c.fillStyle = grad(c, 0, 0, 0, H, [light[0], 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', light[1]]); c.fillRect(0, 0, 780, H);
}
function star(c, x, y, r, a) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = a + i * Math.PI / 4, u = i % 2 ? r * .36 : r; c.lineTo(x + Math.cos(q) * u, y + Math.sin(q) * u); } c.closePath(); c.fill(); }
function leaf(c, g, t, near) { if (!g.place.leaves || reduced) return; leaves.forEach((q, i) => { if ((i % 5 === 0 ? 1 : 0) !== near) return; const y = ((q.y + t * q.v) % (g.H + 120)) - 60, x = ((q.x + t * 22 + Math.sin(t * 1.1 + q.f) * 46) % 900) - 60, k = q.k * (near ? 1.5 : 1); c.save(); c.translate(x + g.cam.x * (near ? 1.4 : .7), y); c.rotate(Math.sin(t * 1.4 + q.f) * 1.1 + q.f); c.scale(k * Math.cos(t * 2 + q.f), k); c.fillStyle = ['#f2a23e', '#e0703a', '#ffcf6b'][i % 3]; c.beginPath(); c.moveTo(0, -15); c.quadraticCurveTo(12, -4, 0, 15); c.quadraticCurveTo(-12, -4, 0, -15); c.fill(); c.restore(); }); }
function sparks(g, n, wide) { const col = g.D.place.startsWith('cafe') ? ['255,206,120', '255,160,110', '255,240,210'] : ['255,220,120', '150,215,255', '255,250,225'], z = g.H / 840; for (let i = 0; i < n; i++) g.sparks.push({ x: 390 + (Math.random() - .5) * wide, y: g.H * (.5 + Math.random() * .55), vx: (Math.random() - .5) * 90, vy: (-170 - Math.random() * 230) * z, r: 5 + Math.random() * 9, l: 1.1 + Math.random() * 1.1, t: -Math.random() * .25, c: col[i % 3] }); }
// a line's voice: how loud it is (the mouth opens), its sounds (the shapes), its strong words (the head nods)
const voiceOf = t => { const v = DATA && DATA.v[t]; return v ? { d: v[0], env: Array.from(v[1]).map(x => (x.charCodeAt(0) - 48) / 40), w: v[2] } : null; };
const speaks = (v, clock) => ({ clock, env: v.env, track: trackOf(v.w.map(w => [w[0], w[1], sound(w[2], CO)])), beats: v.w.filter(w => w[2].length > 2 || v.w.length < 4).map(w => ({ t: w[0] + .02, w: Math.min(1.2, .45 + w[2].length * .09) })) });
// the game's player (app.js): what it says now, and how far it is (a phone tells the time only now and then: counted on in between)
const L = window.KW_LIVE = { player: null, host: null, seen: 0, q: 1, talking: false }, srcText = {}, clean = document.createElement('a');
const urlOf = u => { clean.href = u; return clean.href.split('?')[0]; };
L.src = (url, text) => { srcText[urlOf(url)] = text; };   // app.js: this address says that text
const saysNow = () => { const p = L.player; return p && !p.paused && !p.ended ? srcText[urlOf(p.currentSrc || p.src)] || '' : ''; };
let ctWas = -1, ctAt = 0;
function clock() { const p = L.player, c = p.currentTime, n = performance.now(); if (c !== ctWas) { ctWas = c; ctAt = n; } return p.paused ? c : c + Math.min(.28, (n - ctAt) / 1000); }
// a text of the talks: its own recording, in the voice of the one who says it (app.js sentUrl)
L.file = text => DATA && DATA.v[text] ? 't-' + CO + '-' : '';
const dprOf = () => Math.min(2.5, window.devicePixelRatio || 1) * L.q;
let slow = 0; const slowly = dt => { slow += ((dt > .026 ? 1 : 0) - slow) * .02; if (slow > .6 && L.q > .55) { L.q *= .78; slow = 0; } };   // a slow phone gets fewer pixels, never fewer pictures
// ==== B1 and B2: stronger feelings, and the gestures of a real talk
Object.assign(MOOD, {
  sad: { smile: .0, pout: .62, worry: 1, brow: .15, lid: .16, pitch: .13, roll: .08, lean: -.06 }, annoyed: { smile: .0, pout: .42, frown: 1.05, brow: -.55, lean: .16, pitch: .05 },
  shy: { smile: .6, joy: .16, worry: .55, brow: .3, pitch: .13, roll: .11, blush: 1, away: .22, shrug: .25 }, proud: { smile: 1, joy: .34, brow: .3, pitch: -.12, roll: -.05, lean: -.05 },
  shocked: { smile: .1, pout: .1, brow: 1.45, wide: 1.5, pitch: -.05, lean: -.14, gape: .34 }
});
FACE.blush = 60;
Object.assign(REACT, { sad: 'worried', annoyed: 'worried', shy: 'warm', proud: 'happy', shocked: 'shocked', calm: 'listen' });
Object.assign(DO, {
  shrug: { L: h(-214, 262, .35, 'offer', { u: .8 }), R: h(214, 262, .35, 'offer', { u: .8 }), more: { shrug: 1.25, roll: .07 } }, stop: { R: h(158, 186, .02, 'stop', { u: .74 }) },
  think: { R: h(58, 192, -.3, 'hold', { el: -1 }) },
  fist: { R: h(172, 156, .0, 'fist', { u: .74, pump: 1 }) }, palm: { R: h(64, -34, -.55, 'stop', { u: .98 }), more: { pitch: .10, lid: .55 } },
  paper: { R: h(190, 246, -.05, 'hold', { prop: 'paper', u: .82 }) }, keys: { R: h(186, 176, .1, 'hold', { prop: 'keys', u: .78 }) }
});
['think', 'stop', 'fist', 'palm', 'paper', 'keys'].forEach(k => { const f = DO[k].R; DO[k + '~'] = Object.assign({}, DO[k], { R: undefined, L: Object.assign({}, f, { x: -f.x }) }); });
// a phone at the ear, held all through the call (the outer hand; the other one talks): for each place, who holds one
const CALL = { L: h(-124, 44, .35, 'ear', { u: 1 }), R: h(124, 44, .35, 'ear', { u: 1 }) }, HOLDS = { phone: [1, 1], phone2: [0, 1] };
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
// how the talk looks (the game's own light and dark)
const FRAME_CSS = '.kb-scn .kb-fr{position:absolute;inset:0;overflow:hidden;opacity:0}.kb-scn .kb-fr.on,.kb-scn-go .kb-fr{opacity:1}.kb-scn .kb-fr>img{opacity:1}.kb-scn .kb-fr>canvas{position:absolute;left:0;top:0;display:none}.kb-scn .kb-fr.live>canvas{display:block}.kb-scn .kb-fr.live>img{display:none}.kb-scn:has(.live.on)::after{background:linear-gradient(rgba(14,16,22,.3),rgba(14,16,22,0) 9%)}';
const CSS = `
.kwg.kwg-talk{background:var(--bg);color:var(--ink)}.kwg-talk::before{display:none}
.kwg-talk .kwg-x{border:0;background:rgba(128,120,140,.14);color:var(--muted);box-shadow:none;border-radius:50%;font-weight:500;font-size:17px}
.lv{--hue:var(--huel);--mine:var(--minel);--on:#fff;--li:#23201f;--lm:#6d675f;--serif:ui-serif,"New York",Georgia,"Times New Roman",serif;position:absolute;inset:0;background:var(--rooml);color:var(--li);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
@media(prefers-color-scheme:dark){.lv{--hue:var(--hued);--mine:var(--mined);--on:#1a151c;--li:#f3eee8;--lm:#b0a8a6;background:var(--roomd)}}
.lv-in{position:relative;max-width:480px;height:100%;margin:0 auto;display:flex;flex-direction:column;padding-top:max(10px,env(safe-area-inset-top));box-sizing:border-box}
.lv button{font:inherit;border:0;padding:0;margin:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.lv button:focus-visible{outline:3px solid var(--hue);outline-offset:3px}
.lv-dots{flex:none;display:flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 60px}.lv-dots i{width:7px;height:7px;border-radius:9px;background:var(--hue);opacity:.22;transition:width .45s cubic-bezier(.3,1.5,.5,1),opacity .4s}.lv-dots .m{background:var(--mine)}.lv-dots .d{opacity:.85}.lv-dots .n{width:22px;opacity:1}
.lv-talk{position:relative;flex:1 1 0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(4px,1.8vh,18px);padding:0 22px 8px}
.lv-stage{display:block;width:100%;height:min(51%,calc(100% - 436px - env(safe-area-inset-top)));min-height:240px;border-radius:32px 32px 0 0;flex:none;transform:translateY(60px);opacity:0}
.lv.up .lv-stage{transform:none;opacity:1;transition:transform .9s cubic-bezier(.16,1,.3,1),opacity .5s}
.lv-line{position:relative;display:flex;flex-direction:column;align-items:center;width:100%;max-width:380px;text-align:center;color:var(--hue);cursor:pointer;opacity:0;transform:translateY(16px) scale(.96);transition:opacity .4s,transform .6s cubic-bezier(.2,1.2,.3,1);border-radius:20px;padding:4px 0}
.lv-line.in{opacity:1;transform:none}.lv-line.mine{color:var(--mine)}.lv-line.swap .lv-wave{animation:lvOpen .55s cubic-bezier(.2,1.4,.4,1)}
@keyframes lvOpen{from{transform:scaleX(.3) scaleY(.7);opacity:0}}
.lv-wave{width:190px;height:72px;transition:width .5s cubic-bezier(.2,1,.3,1),height .5s cubic-bezier(.2,1,.3,1)}
.de1 .lv-wave,.en1 .lv-wave{width:120px;height:34px}
.lv-fold{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .45s cubic-bezier(.2,1,.3,1),opacity .35s}.lv-fold>div{overflow:hidden}
.de1 .t1,.en1 .t2,.written .wr{grid-template-rows:1fr;opacity:1}
.lv-de{margin:0;padding:4px 0 3px;font:600 clamp(24px,7.4vw,31px)/1.2 var(--serif);color:var(--li);letter-spacing:-.005em;text-wrap:balance}
.lv-de span{transition:color .18s}.lv-line.on .lv-de span{color:color-mix(in srgb,var(--li) 42%,transparent)}.lv-line.on .lv-de .past{color:var(--li)}.lv-line.on .lv-de .now{color:var(--hue)}.lv-line.mine.on .lv-de .now{color:var(--mine)}
.lv-en{margin:0;padding:1px 0 3px;font-size:17px;color:var(--lm);text-wrap:balance}
.lv-keys{display:flex;justify-content:center;gap:8px;margin-top:10px}
.lv .lv-keys button{position:relative;height:34px;min-width:44px;padding:0 14px;border-radius:17px;font-size:15px;font-weight:500;color:var(--li);background:color-mix(in srgb,var(--li) 9%,transparent);transition:background .25s,color .25s,transform .15s;display:grid;place-items:center}
.lv-keys button::before{content:'';position:absolute;inset:-6px -3px}
.lv-keys button:active{transform:scale(.94)}
.lv .lv-line .lv-keys [aria-pressed=true]{background:var(--hue);color:var(--on)}.lv .lv-line.mine .lv-keys [aria-pressed=true]{background:var(--mine)}
.lv .lv-keys .again{padding:0 10px}.again svg{width:21px;fill:currentColor;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.again path+path{fill:none}
.lv .lv-line.on .again{color:var(--hue)}.lv .lv-line.mine.on .again{color:var(--mine)}
.lv-line.old .lv-wave{height:0;opacity:0;transition:height .4s,opacity .2s}.lv-line.old .lv-de{font-size:20px}.lv-line.old .lv-en{font-size:15px}.lv-line.old .lv-keys{margin-top:5px}
.lv-line.mine,.lv-turn{min-height:226px;justify-content:center}
.lv-talk .gone{opacity:0;transform:translateY(-22px) scale(.97);transition:opacity .28s,transform .4s;position:absolute;pointer-events:none}.lv-talk .lv-line.gone{position:relative}
.lv-turn{display:flex;flex-direction:column;align-items:center;gap:8px;opacity:0;transform:translateY(20px);transition:opacity .45s,transform .7s cubic-bezier(.2,1.2,.3,1)}.lv-turn.in{opacity:1;transform:none}
.lv-cue{margin:0 0 6px;font:600 clamp(21px,6.1vw,26px)/1.2 var(--serif);text-align:center;text-wrap:balance;transition:color .3s}
.lv-tip{margin:0;font-size:14px;color:var(--lm)}.lv-tip:empty{display:none}
.lv-turn .lv-keys{margin-top:4px}.lv .lv-keys .skip{background:none;color:var(--lm)}
.wr .lv-de{font-size:clamp(22px,6.6vw,28px);color:var(--mine);text-align:center;padding-bottom:8px}.wr span{opacity:0;transition:opacity .3s}.written .wr span{opacity:1}
.written .lv-cue{font:500 16px/1.25 system-ui,-apple-system,sans-serif;color:var(--lm);margin:0}.written .lv-tip,.lv .written .write{display:none}
.lv .lv-ring{position:relative;width:92px;height:92px;border-radius:50%;color:var(--mine);display:grid;place-items:center;transition:transform .2s}
.lv-ring:active{transform:scale(.92)}
.lv-ring::before{content:'';position:absolute;inset:-26px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--mine) 42%,transparent),transparent);animation:lvBreath 2.8s ease-in-out infinite;pointer-events:none}
@keyframes lvBreath{0%,100%{transform:scale(.86);opacity:.45}50%{transform:scale(1.08);opacity:.95}}
.lv-ring svg{position:absolute;inset:0;fill:none;stroke:currentColor;stroke-width:3}
.lv-ring>span{position:relative;width:83%;height:83%;border-radius:50%;background:var(--mine);display:flex;align-items:center;justify-content:center;gap:5px}
.lv-ring i{width:5px;height:24px;border-radius:4px;background:var(--on);animation:lvBar 1.3s ease-in-out infinite}.lv-ring i:nth-child(1){height:14px;animation-delay:-.5s}.lv-ring i:nth-child(2){animation-delay:-.2s}.lv-ring i:nth-child(3){height:32px;animation-delay:-.9s}.lv-ring i:nth-child(4){height:18px;animation-delay:-.7s}
@keyframes lvBar{0%,100%{transform:scaleY(.6)}50%{transform:scaleY(1)}}
.lv-ring b{position:absolute;inset:0;border-radius:50%;border:3px solid currentColor;opacity:0}
.said .lv-ring b{animation:lvOut .75s cubic-bezier(.1,.7,.3,1) forwards}.said .lv-ring b+b{animation-delay:.11s}@keyframes lvOut{from{opacity:.9;transform:none}to{opacity:0;transform:scale(2.5)}}
.said .lv-ring>span{animation:lvPop .26s cubic-bezier(.4,0,.2,1) forwards}@keyframes lvPop{40%{transform:scale(1.14)}to{transform:scale(1.5,.35);opacity:0}}
.said .lv-ring svg,.said .lv-ring::before,.said .lv-cue,.said .lv-tip,.said .lv-keys,.said .wr{opacity:0;transition:opacity .2s;animation:none}.said{pointer-events:none}.quiet .lv-ring b{animation:none}
.lv-end{display:flex;flex-direction:column;align-items:center;gap:30px;opacity:0;transform:translateY(18px) scale(.95);transition:opacity .5s,transform .8s cubic-bezier(.2,1.3,.3,1)}.lv-end.in{opacity:1;transform:none}
.lv-end h2{margin:0;font:600 clamp(30px,9.4vw,40px)/1.08 var(--serif);text-align:center;letter-spacing:-.015em;text-wrap:balance}
.lv-acts{display:flex;gap:24px}.lv .lv-acts button{display:flex;flex-direction:column;align-items:center;gap:8px;font-size:15px;color:var(--lm);min-width:76px}.lv-acts span{position:relative;width:60px;height:60px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--hue) 17%,transparent);color:var(--hue);transition:transform .2s}.lv-acts button:active span{transform:scale(.9)}.lv-acts button:last-child span{background:var(--mine);color:var(--on)}.lv-acts svg{width:28px;fill:currentColor}.lv-acts .s{fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.lv-acts .lv-go{position:absolute;inset:-6px;width:72px;height:72px;transform:rotate(-90deg);fill:none;stroke:var(--mine);stroke-width:3}.lv-go circle{stroke-dasharray:202;stroke-dashoffset:202;animation:lvGo 5.6s linear .4s forwards}@keyframes lvGo{to{stroke-dashoffset:0}}
@media(max-height:700px){.lv-stage{height:calc(100% - 372px);min-height:190px}.lv-line.mine,.lv-turn{min-height:186px}.lv-keys{margin-top:5px}.lv-turn{gap:3px}.lv-cue{margin:0 0 2px;font-size:20px}.lv-talk{gap:2px}.lv .lv-ring{width:68px;height:68px}.lv-wave{height:58px}}
@media(prefers-reduced-motion:reduce){.lv *,.lv ::before{animation-duration:.01s!important;animation-iteration-count:1!important}.lv .lv-go circle{animation:none}}`;
// ---- the talk (the owner): a station's last step. Two people talk, drawn alive below; above, one line at a time: first only heard, its
// buttons show the words and what they mean. Your lines: say them out loud (nothing listens), or have them written, or skip. A game of
// the host (app.js KW_GAME_HOST), so it opens, closes and ends as the others do.
const HUE = { de: ['#2f6fc0', '#7db8f5'], he: ['#1b7fa8', '#6fcbee'], es: ['#b0422f', '#ff9d86'] }, MINE = { de: ['#c07a08', '#ffc64d'], he: ['#b5591c', '#ffb072'], es: ['#7a4fc0', '#c3a4ff'] };
const ROOM = { park: ['#edf6ea', '#152319'], square: ['#eef4fa', '#17212e'], garden: ['#f6eef6', '#221a2e'], street: ['#eef4fa', '#17212e'], view: ['#fbeee6', '#271a20'], cafe: ['#faf1e6', '#241815'], market: ['#fbf2e2', '#251b13'], platform: ['#eaf2f8', '#161f2b'], pharmacy: ['#eaf6f1', '#12231f'],
  store: ['#fdf0e2', '#271a14'], flat: ['#fbf3ea', '#241c17'], clinic: ['#e8f5f6', '#122326'], phone: ['#fbf0e4', '#1f1c2b'], phone2: ['#e8f5f6', '#1b1a2b'], restaurant: ['#f9ece4', '#261418'], restaurant2: ['#eef3f1', '#14211f'],
  office: ['#edf2f9', '#171e2c'], office2: ['#f8ebe6', '#25161d'], rastro: ['#fbf1e4', '#251a16'], rain: ['#ebecf7', '#15172c'], beach: ['#f3ebf6', '#19152e'], home: ['#f8f0e5', '#1f1d1a'] };
const KT = window.KW_T || (s => s), wait = ms => new Promise(r => setTimeout(r, ms / (window.KW_LIVE_SPEED || 1)));   // KW_LIVE_SPEED: tests
const SPK = '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5z"/><path d="M15.4 9a4.2 4.2 0 0 1 0 6M17.9 6.4a7.8 7.8 0 0 1 0 11.2"/></svg>';
let toldTap = false;   // "say it out loud, then tap": the first time only
L.talkOf = id => DATA && DATA.talks.find(x => x.id === id) || null;
function tone(f, at, len, vol) { const S = window.KW_SND, H = L.host; if (!S || !H || !H.sound()) return; const a = S.live(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(S.out(a)); o.start(t); o.stop(t + len + .05); }
const FX = { said: () => { [659.3, 987.8].forEach((f, i) => { tone(f, i * .075, .7, .085); tone(f * 2, i * .075, .35, .022); }); }, turn: () => tone(523.3, 0, .4, .035), end: () => [523.3, 659.3, 784, 1046.5].forEach((f, i) => { tone(f, i * .09, 1.5, .07); tone(f * 2, i * .09, .8, .016); }) };

function start(host) {
  const D = L.talkOf(host.opts.id), rtl = CO === 'he' ? 'rtl' : 'ltr', spot = D.place.split('-')[0];
  if (!document.getElementById('lvCss')) { const st = document.createElement('style'); st.id = 'lvCss'; st.textContent = CSS; document.head.append(st); }
  const box = document.createElement('div'), pair = (k, v) => { box.style.setProperty(k + 'l', v[0]); box.style.setProperty(k + 'd', v[1]); }; box.className = 'lv'; pair('--room', ROOM[spot]); pair('--hue', HUE[CO]); pair('--mine', MINE[CO]);
  box.innerHTML = '<div class="lv-in"><div class="lv-dots"></div><div class="lv-talk"></div><canvas class="lv-stage"></canvas></div>'; host.root.append(box); host.root.parentNode.setAttribute('aria-label', KT('The talk'));
  const $ = s => box.querySelector(s), top = $('.lv-talk'), cv = $('.lv-stage'); let run = 1, t = 1, was = 0, live = null, touched = 0, busy = false;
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
  // one line: only heard at first; its buttons show the words and what they mean (a tap on the line: one after the other)
  function lineEl(i, mine, open) {
    const l = D.lines[i], el = document.createElement('div'); el.className = 'lv-line' + (mine ? ' mine' : '') + (open ? ' de1' : '');
    el.innerHTML = `<canvas class="lv-wave"></canvas><div class="lv-fold t1"><div><p class="lv-de" lang="${CO}" dir="${rtl}"></p></div></div><div class="lv-fold t2"><div><p class="lv-en"></p></div></div><div class="lv-keys"><button type="button" class="again" aria-label="${KT('Hear it again')}">${SPK}</button><button type="button" class="k1" aria-pressed="${!!open}">${KT('Text')}</button><button type="button" class="k2" aria-pressed="false">${KT('English')}</button></div>`;
    el.querySelector('.lv-de').innerHTML = l.t.split(' ').map(w => `<span>${w}</span>`).join(' '); el.querySelector('.lv-en').textContent = l.en;
    const show = (de, en) => { touched = performance.now(); el.classList.toggle('de1', de); el.classList.toggle('en1', en); el.querySelector('.k1').setAttribute('aria-pressed', de); el.querySelector('.k2').setAttribute('aria-pressed', en); };
    el.onclick = e => { const de = el.classList.contains('de1'), en = el.classList.contains('en1'), b = e.target.closest('button');
      if (!b) return de && en ? show(false, false) : de ? show(true, true) : show(true, en);
      if (b.classList.contains('k1')) show(!de, en); else if (b.classList.contains('k2')) show(de, !en); else { touched = performance.now(); if (!busy) say(i, el, true); } };
    return el;
  }
  async function say(i, el, again) {   // a line is heard, and acted
    const my = run, G = g.now, l = D.lines[i], v = voiceOf(l.t) || { d: 1.5, env: [], w: [] }, mine = l.w === 1, a = G.people[l.w], b = G.people[1 - l.w], cue = side(l.a, mine), words = [...el.querySelectorAll('.lv-de span')];
    let quiet = 0, ended = false, begun = false; busy = true; if (L.host) L.host.hush();
    // no sound (muted, or it will not play): the line is acted all the same, in its own time
    const silent = () => { if (!quiet) quiet = performance.now(); }, ck = () => quiet ? (performance.now() - quiet) / 1000 * (window.KW_LIVE_SPEED || 1) : saysNow() === l.t && L.player.currentTime > 0 ? (begun = true, clock()) : begun ? v.d : -1;
    if (L.host && !window.KW_LIVE_SPEED) L.host.say(l.t).then(ok => { if (ok === false) silent(); else ended = true; }, silent); else silent();
    setTimeout(() => { if (!begun && !ended) silent(); }, 3500);
    live = { el: el.querySelector('.lv-wave'), env: v.env, clock: ck }; el.classList.add('on'); a.say = speaks(v, ck);
    if (!again && mine) b.go(null, 'listen', t);
    await new Promise(done => { let nod = 0, on = again; (function tick() {
      if (!alive(my)) return done(); const q = ended ? v.d : ck();
      if (!on && q >= 0) { on = 1; a.go(cue, l.m, t); if (l.s && !mine) G.want[l.s] = 1; }
      words.forEach((w, j) => { const x = v.w[j]; w.className = x && q >= x[0] - .03 ? (q < x[1] + .05 ? 'now' : 'past') : ''; });
      if (mine && !nod && q > v.d * .55) { nod = 1; b.go('rest', REACT[l.m] || 'warm', t); b.v.pitch += 1.5; }
      if (q >= v.d) return done(); requestAnimationFrame(tick);
    })(); });
    busy = false; if (!alive(my)) return; if (l.s && mine) G.want[l.s] = 1; a.say = null; el.classList.remove('on'); words.forEach(w => { w.className = ''; }); if (live && live.el === el.querySelector('.lv-wave')) live = null;
  }
  function camTo(i, close) { const G = g.now; Object.assign(G.to, { x: (390 - G.people[i].x) * (close ? .36 : .25), y: close ? 12 : 4, z: close ? 1.12 : 1.04 }); }
  function dots(i) { $('.lv-dots').innerHTML = D.lines.map((l, j) => `<i class="${l.w ? 'm' : ''} ${j < i ? 'd' : j === i ? 'n' : ''}"></i>`).join(''); }
  function flip(f) { const k = [...top.children].filter(x => !x.classList.contains('gone')), a = k.map(x => x.getBoundingClientRect()); f(); if (reduced) return; k.forEach((x, i) => { if (!x.isConnected || !x.animate) return; const dy = a[i].top - x.getBoundingClientRect().top; if (Math.abs(dy) > 1) x.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: 620, easing: 'cubic-bezier(.2,1,.3,1)' }); }); }
  function put(el, off) { flip(() => { if (off) off.remove(); [...top.children].forEach(x => { if (x.classList.contains('lv-line') && x !== el) x.classList.add('old'); }); top.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); }); }
  async function clear() { const k = [...top.children]; k.forEach(x => { x.classList.add('gone'); setTimeout(() => x.remove(), 420); }); await wait(k.length ? 300 : 0); }
  async function settle(ms) { const my = run; await wait(ms); while (alive(my) && touched && performance.now() - touched < 2200 / (window.KW_LIVE_SPEED || 1)) await wait(120); }
  function turn(i) {   // your turn: what to say, and a circle to tap once you said it
    const l = D.lines[i], el = document.createElement('div'); el.className = 'lv-turn';
    el.innerHTML = `<p class="lv-cue"></p><div class="lv-fold wr"><div><p class="lv-de" lang="${CO}" dir="${rtl}"></p></div></div><button type="button" class="lv-ring" aria-label="${KT('I said it')}"><b></b><b></b><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="45"/></svg><span><i></i><i></i><i></i><i></i></span></button><p class="lv-tip">${toldTap ? '' : KT('Say it out loud, then tap')}</p><div class="lv-keys"><button type="button" class="write">${KT('Write it for me')}</button><button type="button" class="skip">${KT('Skip')}</button></div>`; el.querySelector('.lv-cue').textContent = l.cue; put(el);
    el.querySelector('.lv-de').innerHTML = l.t.split(' ').map((w, k) => `<span style="transition-delay:${120 + k * 130}ms">${w}</span>`).join(' ');
    el.querySelector('.write').onclick = () => flip(() => el.classList.add('written'));
    return new Promise(r => { el.querySelector('.lv-ring').onclick = () => { toldTap = true; el.classList.add('said'); FX.said(); sparks(g.now, 18, 700); try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* no buzz */ } r(el); }; el.querySelector('.skip').onclick = () => { el.classList.add('said', 'quiet'); r(el); }; });
  }
  async function talk(hearOnly) {
    const my = ++run, G = g.now, [him, me] = G.people; if (L.host) L.host.hush(); live = null; busy = false; touched = 0; G.people.forEach(a => { a.say = null; a.look = null; a.go('rest', 'calm', t); }); Object.assign(G.want, { cup: 0, cake: 0, item: 0, train: 0 }); G.to.z = 1; top.innerHTML = ''; dots(0); await wait(hearOnly ? 350 : 750);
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
L.kit = { TAU, smooth, mix, mixHex, clamp, lerp, grad, blob, paint, glow, Actor, trackOf, sound, drawPerson, reduced };   // for the landing (landing.js)
if (DATA) { const st = document.createElement('style'); st.textContent = FRAME_CSS; document.head.append(st); }
})();
