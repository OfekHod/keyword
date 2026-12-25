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
PEOPLE['daniel/home'] = Object.assign({}, PEOPLE.daniel, { wear: 'shirt' });   // (his apron only where he works)
function dressed(who, o) { if (who === 'daniel' && !o) return 'daniel/home'; const k = o ? who + '/' + o : who; if (!PEOPLE[k]) PEOPLE[k] = Object.assign({}, PEOPLE[who], OUTFIT[o]); return k; }
Object.assign(HAND, { point: { f: [-.03, .10, .2, .3], c: [0, .95, .97, .98], t: [-.5, .7] }, five: { f: [-.34, -.1, .14, .42], c: [0, 0, 0, 0], t: [-1.15, 1.05] }, pinch: { f: [-.06, .04, .13, .22], c: [.55, .62, .68, .74], t: [-.3, .95] } });
const PROP2 = {
  card(c) { c.rotate(-.14); c.fillStyle = 'rgba(40,20,30,.25)'; c.beginPath(); c.roundRect(-38, -46, 84, 56, 9); c.fill(); c.fillStyle = grad(c, -40, -50, 44, 6, ['#4f8df0', '#3a5fd0', '#5a3fb0']); c.beginPath(); c.roundRect(-42, -52, 84, 56, 9); c.fill(); c.fillStyle = '#ffd56a'; c.beginPath(); c.roundRect(-32, -38, 17, 13, 3); c.fill(); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) c.fillRect(-32 + i * 16, -14, 11, 4); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(4, -52); c.lineTo(24, -52); c.lineTo(-2, 4); c.lineTo(-22, 4); c.fill(); },
  money(c) { c.rotate(-.1); [['#f6b59b', -7], ['#ef8f74', 0]].forEach(([k, d], i) => { c.save(); c.rotate(d * .02); c.fillStyle = k; c.beginPath(); c.roundRect(-46, -54 + d, 92, 50, 5); c.fill(); if (i) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.strokeRect(-40, -48, 80, 38); c.fillStyle = '#fff4ea'; c.beginPath(); c.arc(0, -29, 14, 0, TAU); c.fill(); c.fillStyle = '#b4523b'; c.font = '800 17px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', 0, -28); } c.restore(); }); },
  ticket(c) { c.rotate(.1); c.fillStyle = 'rgba(40,20,30,.22)'; c.beginPath(); c.roundRect(-26, -72, 60, 92, 6); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.roundRect(-30, -78, 60, 92, 6); c.fill(); c.fillStyle = '#e0463f'; c.beginPath(); c.roundRect(-30, -78, 60, 20, [6, 6, 0, 0]); c.fill(); c.fillStyle = '#8a94a3'; [-46, -34, -22].forEach((y, i) => c.fillRect(-20, y, [40, 28, 34][i], 5)); c.fillStyle = '#28303c'; for (let i = 0; i < 9; i++) c.fillRect(-20 + i * 4.6, -8, i % 3 ? 2 : 3.4, 14); }
};
