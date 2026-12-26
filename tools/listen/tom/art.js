// ==== what this story adds to the game's people: winter clothes, the mug, new shapes of the hand, the dog
Object.assign(HAND, {
  grip: { f: [-.06, .0, .06, .12], c: [.50, .52, .54, .58], t: [-.62, .85] }, thumb: { f: [.03, .05, .07, .09], c: [.95, .97, .97, .95], t: [-1.62, 1.16] },
  flat: { f: [-.09, -.02, .05, .13], c: [.10, .06, .08, .14], t: [-.62, .7] }, hug: { f: [-.10, -.01, .08, .18], c: [.2, .2, .22, .28], t: [-.7, .8] }, wide: { f: [-.36, -.10, .16, .42], c: [0, 0, 0, .02], t: [-1.12, 1.02] },
  pet: { f: [-.14, -.03, .08, .2], c: [.22, .2, .22, .28], t: [-.7, .85] }
});
Object.assign(PEOPLE, {
  tomW: Object.assign({}, PEOPLE.tom, { scarf: ['#ffd36a', '#f2a72e', '#c0731a'], beanie: ['#f0705c', '#d3443f', '#9b2a33'] }),
  miaW: Object.assign({}, PEOPLE.mia, { nobag: 1, top: ['#8fd0c0', '#46a08f', '#28695f'], scarf: ['#fff6e8', '#f1dcc0', '#c9a47f'], beanie: ['#ffffff', '#efe6f2', '#c0aecb'] })
});
let TNOW = 0; const MUG = { tilt: 0, full: 1, hot: 1, blow: 0 };
const knit = (c, x0, x1, y0, y1, n, col) => { c.strokeStyle = col; c.lineWidth = 3; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); } };
function scarfOn(c, p, s, sh, girl) {
  const C = p.scarf, nx = s.hx * .5, sw = s.hair * 26 + s.lean * 14, w = girl ? .86 : 1;
  // the end that hangs down, swinging a little late
  c.save(); c.translate(-46 * w, 196 + sh); c.rotate(sw * .006);
  c.fillStyle = 'rgba(40,20,40,.16)'; c.beginPath(); c.moveTo(-26, 0); c.lineTo(38, 0); c.lineTo(44 + sw, 182); c.lineTo(-24 + sw, 188); c.closePath(); c.fill();
  c.fillStyle = grad(c, -30, 0, 34, 170, C); c.beginPath(); c.moveTo(-30, -14); c.lineTo(32, -12); c.quadraticCurveTo(30, 90, 36 + sw, 168); c.quadraticCurveTo(4 + sw, 178, -30 + sw, 170); c.quadraticCurveTo(-34, 90, -30, -14); c.closePath(); c.fill();
  c.save(); c.clip(); c.globalAlpha = .5; c.fillStyle = '#fff8ea'; [[104, 10], [128, 10]].forEach(q => c.fillRect(-60, q[0], 140, q[1])); c.globalAlpha = .2; knit(c, -26, 30, -10, 180, 5, C[2]); c.restore();
  c.strokeStyle = C[1]; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-25 + i * 11.4 + sw, 168); c.lineTo(-27 + i * 12.2 + sw * 1.25, 190); c.stroke(); } c.restore();
  // round the neck, in two folds
  const fold = (y, h, x, g) => { c.fillStyle = grad(c, -80, y - h, 80, y + h, g); c.beginPath(); c.moveTo(-x + nx, y - 6); c.bezierCurveTo(-x - 16 + nx * .5, y + h * .7, -x * .6, y + h * 1.25, nx * .3, y + h * 1.3); c.bezierCurveTo(x * .6, y + h * 1.25, x + 16 + nx * .5, y + h * .7, x + nx, y - 6); c.bezierCurveTo(x * .7 + nx, y + h * .1, -x * .7 + nx, y + h * .1, -x + nx, y - 6); c.closePath(); c.fill(); c.save(); c.clip(); c.globalAlpha = .22; c.strokeStyle = C[2]; c.lineWidth = 3; for (let i = -7; i <= 7; i++) { c.beginPath(); c.moveTo(i * x / 7 + nx * .6, y - 20); c.quadraticCurveTo(i * x / 6.4, y + h * .6, i * x / 7.4, y + h * 1.6); c.stroke(); } c.restore(); };
  fold(158 + sh, 42, 88 * w, [C[1], C[1], C[2]]); fold(134 + sh * .6, 38, 74 * w, C);
}
function beanieOn(c, p, s, Y, PT) {
  const B = p.beanie, x = Y * 20, y = PT * 26 - clamp(s.brow) * 9, sw = s.hair;
  c.fillStyle = grad(c, -40, -200, 60, -60, B); c.beginPath(); c.moveTo(-107 + x * .3, -66 + y); c.bezierCurveTo(-112, -140, -70 - sw * 4, -186 + y * .4, x * .4 - sw * 6, -188 + y * .4); c.bezierCurveTo(74 - sw * 4, -186 + y * .4, 112, -140, 107 + x * .3, -66 + y); c.quadraticCurveTo(x, -104 + y, -107 + x * .3, -66 + y); c.closePath(); c.fill();
  c.save(); c.clip(); c.globalAlpha = .3; c.strokeStyle = B[2]; c.lineWidth = 4; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 19 + x, -60 + y); c.quadraticCurveTo(i * 17 + x, -140, x * .4 - sw * 6 + i * 3, -192); c.stroke(); } c.restore();
  // the turned-up edge
  const e = () => { c.beginPath(); c.moveTo(-112 + x * .25, -74 + y); c.quadraticCurveTo(x * 1.1, -134 + y, 112 + x * .25, -74 + y); c.quadraticCurveTo(121 + x * .25, -54 + y, 108 + x * .25, -40 + y); c.quadraticCurveTo(x * 1.1, -104 + y, -108 + x * .25, -40 + y); c.quadraticCurveTo(-121 + x * .25, -54 + y, -112 + x * .25, -74 + y); c.closePath(); };
  c.fillStyle = 'rgba(70,20,30,.18)'; c.save(); c.translate(0, 6); e(); c.fill(); c.restore(); c.fillStyle = grad(c, -90, -110, 90, -40, [mixHex(B[0], '#ffffff', .22), B[0], B[1]]); e(); c.fill();
  c.save(); e(); c.clip(); c.globalAlpha = .3; knit(c, -116, 116, -130 + y, -30 + y, 19, B[2]); c.restore();
  const px = x * .4 - sw * 13, py = -204 + y * .4; c.fillStyle = grad(c, px - 20, py - 26, px + 20, py + 28, ['#ffffff', '#fbf0e2', '#dcc6b2']); c.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = i % 2 ? 24 : 31; c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.fill();
}
// ---- the mug: the same one on the table, in the hand and in the picture. Middle at 0,0; about 84 wide
function mug(c, tilt, side, full) {
  c.save(); c.rotate(tilt || 0); const M = ['#ff8a72', '#e8503f', '#a92d2f'];
  c.strokeStyle = M[2]; c.lineWidth = 15; c.beginPath(); c.arc(side * 42, 2, 21, 0, TAU); c.stroke(); c.strokeStyle = M[1]; c.lineWidth = 11; c.stroke();
  c.fillStyle = grad(c, -44, 0, 46, 0, [M[1], M[0], M[1], M[2]]); c.beginPath(); c.moveTo(-43, -44); c.lineTo(-40, 32); c.quadraticCurveTo(-38, 47, -22, 48); c.lineTo(22, 48); c.quadraticCurveTo(38, 47, 40, 32); c.lineTo(43, -44); c.closePath(); c.fill();
  c.save(); c.clip(); c.fillStyle = '#fff3e4'; c.beginPath(); c.moveTo(-60, 6); for (let i = 0; i <= 8; i++) c.lineTo(-48 + i * 12, i % 2 ? -6 : 8); c.lineTo(60, 20); for (let i = 8; i >= 0; i--) c.lineTo(-48 + i * 12, i % 2 ? 6 : 20); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.38)'; c.beginPath(); c.ellipse(-29, 0, 5, 34, 0, 0, TAU); c.fill(); c.restore();
  c.fillStyle = '#fff6ec'; c.beginPath(); c.ellipse(0, -44, 43, 12.5, 0, 0, TAU); c.fill(); c.fillStyle = '#8d3a2c'; c.beginPath(); c.ellipse(0, -43, 37, 9.6, 0, 0, TAU); c.fill();
  if (full !== 0) { c.save(); c.beginPath(); c.ellipse(0, -43, 37, 9.6, 0, 0, TAU); c.clip(); c.rotate(-(tilt || 0) * .8); c.fillStyle = grad(c, 0, -52, 0, -34, ['#5d2f17', '#9a5a30']); c.beginPath(); c.ellipse(0, -40, 42, 9.4, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,226,190,.5)'; c.beginPath(); c.ellipse(-10, -42, 14, 3, 0, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
function wisps(c, x, y, t, k, a, lean) {   // the steam: soft ribbons; lean: blown aside
  c.save(); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const q = (t * .34 + i / 3) % 1, al = Math.sin(q * Math.PI) * .5 * a; if (al < .01) continue; for (let w = 0; w < 2; w++) { c.strokeStyle = `rgba(255,255,255,${al * (w ? .8 : .32)})`; c.lineWidth = (w ? 6 : 17) * k * (.7 + q * .7); c.beginPath(); for (let j = 0; j <= 9; j++) { const v = j / 9, X = x + (i - 1) * 17 * k + Math.sin(v * 4.2 + t * 1.7 + i * 2.1) * (4 + q * 13) * k + (lean || 0) * (v + q) * (v + q) * 34 * k, Y = y - (q * 66 + v * 52) * k * (1 - Math.abs(lean || 0) * .35); j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); } } c.restore();
}
PROP2.mug = c => { c.translate(MUG.ox || 0, MUG.oy || 0); c.scale(1.12, 1.12); if (MUG.hot > .02) wisps(c, 0, -58, TNOW, 1, MUG.hot, -MUG.blow * 1.6); mug(c, MUG.tilt, MUG.side || -1, MUG.full); };

// ---- the dog: its head's middle at 0,0, about 200 wide; g: how far down the wall is
const FUR = ['#d59a63', '#a9683a', '#6d3d20'], CREAM = ['#fffaf0', '#fbe8cd', '#dbb98f'], DOGP = { hair: ['#8a5230', '#5a3019', '#34190d'], skin: [FUR[0], FUR[1], '#7d4826'], iris: ['#a5642f', '#4a2411'], brow: 1 };
function dogBack(c, d, t, g) {   // tail and body
  const br = Math.sin(t * 2.1) * 2.2;
  c.save(); c.translate(98, Math.min(g - 10, 300)); c.rotate(.42 + Math.sin(d.wagP) * .42 * d.wag + (1 - d.wag) * .32); c.fillStyle = grad(c, 0, -190, 40, 0, [CREAM[0], FUR[0], FUR[1]]); c.beginPath(); c.moveTo(-22, 12); c.bezierCurveTo(-36, -60, -26, -130, 14, -186); c.bezierCurveTo(46, -210, 66, -168, 54, -120); c.bezierCurveTo(48, -70, 34, -20, 26, 14); c.closePath(); c.fill(); c.restore();
  c.save(); c.translate(d.lean * 20, 0); c.fillStyle = grad(c, -120, 90, 120, 420, FUR); c.beginPath(); c.moveTo(-52, 60); c.bezierCurveTo(-96, 120, -138 - br, 190, -140 - br, 320); c.lineTo(-140, g + 60); c.lineTo(140, g + 60); c.lineTo(140 + br, 320); c.bezierCurveTo(138 + br, 190, 96, 120, 52, 60); c.closePath(); c.fill();
  c.fillStyle = grad(c, 0, 90, 0, 380, CREAM); c.beginPath(); c.moveTo(-54, 96); c.bezierCurveTo(-84, 170, -74, 260, -56, 320); c.lineTo(-40, 298); c.lineTo(-26, 344); c.lineTo(-6, 312); c.lineTo(12, 350); c.lineTo(30, 310); c.lineTo(50, 334); c.bezierCurveTo(76, 260, 84, 170, 54, 96); c.closePath(); c.fill();
  c.restore();
}
function dogPaws(c, d, x, k) {   // over the wall: x: where, k: how far up they are
  [[-1, d.paw || 0], [1, 0]].forEach(([s, up]) => { const at = () => { c.translate(x + s * 74 - up * 66, -70 * (1 - k) - up * 112); c.rotate(s * -.05 + up * -.42 + Math.sin((d.pawP || 0)) * .28 * up); c.scale(1.12 * k, 1.12 * k); };
    if (up > .02) { c.save(); c.beginPath(); c.rect(-400, -500, 800, 490); c.clip(); at(); c.fillStyle = grad(c, -34, 0, 34, 0, FUR); c.beginPath(); c.moveTo(-29, -8); c.lineTo(29, -8); c.quadraticCurveTo(34, 110, 44, 260); c.lineTo(-44, 260); c.quadraticCurveTo(-34, 110, -29, -8); c.fill(); c.restore(); }
    c.save(); at();
    c.fillStyle = grad(c, 0, -60, 0, 40 + up * 100, [FUR[1], FUR[0], FUR[1]]); 
    if (up < .3) { c.fillStyle = 'rgba(40,20,40,.2)'; c.beginPath(); c.ellipse(2, 23, 44, 9, 0, 0, TAU); c.fill(); } c.fillStyle = grad(c, 0, -28, 0, 26, CREAM); c.beginPath(); c.moveTo(-38, 12); c.bezierCurveTo(-42, -22, -22, -34, 0, -34); c.bezierCurveTo(22, -34, 42, -22, 38, 12); c.quadraticCurveTo(34, 25, 16, 23); c.quadraticCurveTo(0, 28, -16, 23); c.quadraticCurveTo(-34, 25, -38, 12); c.fill(); c.strokeStyle = '#c79a6d'; c.lineWidth = 4; c.lineCap = 'round'; [-13, 13].forEach(q => { c.beginPath(); c.moveTo(q, 21); c.lineTo(q * .92, 3); c.stroke(); }); c.restore(); });
}
function dogHead(c, d, t) {
  const Y = clamp(d.yaw, -.8, .8), P = d.pitch, x = Y * 40, y = P * 34, o = clamp(d.open), J = o * 46;
  c.save(); c.translate(d.lean * 46 + d.jig, d.hy); c.rotate(d.roll); c.lineCap = 'round'; c.lineJoin = 'round';
  // the red scarf
  c.fillStyle = grad(c, -70, 70, 70, 140, ['#ff7f6b', '#e24d45', '#a72f38']); c.save(); c.translate(-34, 122); c.rotate(.22 + d.hair * .1); c.beginPath(); c.moveTo(-22, -10); c.lineTo(24, -12); c.lineTo(30, 72); c.lineTo(4, 62); c.lineTo(-22, 78); c.closePath(); c.fill(); c.restore(); c.beginPath(); c.moveTo(-78, 66); c.bezierCurveTo(-92, 110, -40, 142, 0, 142); c.bezierCurveTo(40, 142, 92, 110, 78, 66); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-74, 92); c.quadraticCurveTo(0, 146, 74, 92); c.stroke();
  // ears
  [-1, 1].forEach(k => { const up = d.ear + (d.earK && k > 0 ? d.earK : 0); c.save(); c.translate(k * 74 - x * .35, -64 + y * .5); c.rotate(k * (-.10 - up * 1.15 + Math.sin(t * 1.7 + k) * .02) - d.hair * .12); c.scale(k * (1 - k * Y * .22), 1 - up * .10); c.fillStyle = grad(c, 0, -20, 30, 120, [FUR[2], '#85492a', '#552a14']); c.beginPath(); c.moveTo(-16, -14); c.bezierCurveTo(28, -34, 62, 2, 62, 52); c.bezierCurveTo(64, 104, 42, 142, 20, 138); c.bezierCurveTo(-8, 132, -20, 60, -16, -14); c.fill(); c.strokeStyle = 'rgba(255,214,170,.20)'; c.lineWidth = 6; c.beginPath(); c.moveTo(14, 4); c.quadraticCurveTo(40, 40, 28, 108); c.stroke(); c.restore(); });
  // lower jaw, mouth, tongue
  const mx = x * 1.1, my = 46 + y;
  if (o > .03) { c.fillStyle = grad(c, 0, my, 0, my + 60 + J, CREAM); c.beginPath(); c.moveTo(-46 + mx, my + 6); c.bezierCurveTo(-46 + mx, my + 44 + J, -20 + mx, my + 40 + J, mx, my + 40 + J); c.bezierCurveTo(20 + mx, my + 40 + J, 46 + mx, my + 44 + J, 46 + mx, my + 6); c.fill();
    c.fillStyle = '#6b1f28'; c.beginPath(); c.moveTo(-36 + mx, my + 8); c.bezierCurveTo(-34 + mx, my + 30 + J, -14 + mx, my + 28 + J, mx, my + 28 + J); c.bezierCurveTo(14 + mx, my + 28 + J, 34 + mx, my + 30 + J, 36 + mx, my + 8); c.fill(); }
  // skull and cheeks
  c.fillStyle = grad(c, 40, -110, -40, 80, FUR); c.beginPath(); c.moveTo(0, -106); c.lineTo(8 - d.hair * 4, -122); c.lineTo(16, -106); c.bezierCurveTo(66, -106, 100, -70, 102, -20); c.bezierCurveTo(104, 14, 96, 34, 84, 50); c.lineTo(90, 64); c.lineTo(70, 62); c.bezierCurveTo(48, 78, 24, 80, 0, 80); c.bezierCurveTo(-24, 80, -48, 78, -70, 62); c.lineTo(-90, 64); c.lineTo(-84, 50); c.bezierCurveTo(-96, 34, -104, 14, -102, -20); c.bezierCurveTo(-100, -70, -66, -106, -10, -106); c.closePath();
  c.save(); c.fill(); c.clip();
  blob(c, x - 54, 40, 60, 'rgba(255,140,110,A)', .22 + d.joy * .2); blob(c, x + 54, 40, 60, 'rgba(255,140,110,A)', .22 + d.joy * .2);
  c.fillStyle = grad(c, 0, -100, 0, 60, CREAM); c.beginPath(); c.moveTo(x * .8, -112); c.bezierCurveTo(16 + x, -70, 14 + x, -30, 36 + x, 14 + y); c.lineTo(-36 + x, 14 + y); c.bezierCurveTo(-14 + x, -30, -16 + x, -70, x * .8, -112); c.fill(); c.restore();
  // eyes, brows
  [-1, 1].forEach(k => { eye(c, DOGP, d, k, [k * 45 + x * .8, -18 + y * .8], 1 - k * Y * .32); c.save(); c.translate(k * 46 + x * .85, -58 + y * .7 - d.brow * 9 - d.worry * 3); c.rotate(k * (d.worry * .46 - .06)); c.fillStyle = CREAM[1]; c.beginPath(); c.ellipse(0, 0, 14, 7.5, 0, 0, TAU); c.fill(); c.restore(); });
  // muzzle, nose, mouth
  c.fillStyle = 'rgba(90,45,20,.20)'; c.beginPath(); c.ellipse(mx, my + 5, 58, 36, 0, 0, TAU); c.fill(); if (o > .03) { c.fillStyle = '#6b1f28'; c.beginPath(); c.moveTo(-36 + mx, my + 14); c.bezierCurveTo(-34 + mx, my + 30 + J, -14 + mx, my + 28 + J, mx, my + 28 + J); c.bezierCurveTo(14 + mx, my + 28 + J, 34 + mx, my + 30 + J, 36 + mx, my + 14); c.fill();
    const T = d.tongue; c.fillStyle = grad(c, 0, my + 10, 0, my + 80, ['#ff9a97', '#f0686f']); c.beginPath(); c.moveTo(-22 + mx, my + 14); c.bezierCurveTo(-24 + mx, my + 24 + J * .8 + T * 26, -14 + mx + d.hair * 8, my + 32 + J * .8 + T * 34, mx + d.hair * 8, my + 32 + J * .8 + T * 34); c.bezierCurveTo(14 + mx + d.hair * 8, my + 32 + J * .8 + T * 34, 24 + mx, my + 24 + J * .8 + T * 26, 22 + mx, my + 14); c.fill(); c.strokeStyle = 'rgba(170,40,60,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, my + 18); c.lineTo(mx + d.hair * 6, my + 20 + J * .7 + T * 26); c.stroke(); }
  c.fillStyle = grad(c, 0, my - 36, 0, my + 32, CREAM); c.beginPath(); c.moveTo(mx, my - 34); c.bezierCurveTo(40 + mx, my - 34, 60 + mx, my - 10, 56 + mx, my + 10); c.bezierCurveTo(52 + mx, my + 32, 14 + mx, my + 34, mx, my + 20); c.bezierCurveTo(-14 + mx, my + 34, -52 + mx, my + 32, -56 + mx, my + 10); c.bezierCurveTo(-60 + mx, my - 10, -40 + mx, my - 34, mx, my - 34); c.fill();
  c.strokeStyle = '#6d3d28'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(mx, my - 6); c.lineTo(mx, my + 16); c.moveTo(mx - 34, my + 17 - d.joy * 7); c.quadraticCurveTo(mx - 16, my + 32, mx, my + 16); c.quadraticCurveTo(mx + 16, my + 32, mx + 34, my + 17 - d.joy * 7); c.stroke();
  c.fillStyle = '#b98a62'; [[-32, 4], [-24, 13], [32, 4], [24, 13]].forEach(q => { c.beginPath(); c.arc(mx + q[0], my + q[1], 2.4, 0, TAU); c.fill(); });
  if (d.lick > .02 && o < .2) { c.fillStyle = '#f5777c'; c.beginPath(); c.ellipse(mx + Math.sin(d.lickP) * 24, my + 20 - d.lick * 14, 15, 17 * d.lick, Math.sin(d.lickP) * .5, 0, TAU); c.fill(); }
  c.fillStyle = grad(c, 0, my - 36, 0, my - 4, ['#5f4540', '#2a1614']); c.beginPath(); c.moveTo(mx * 1.12, my - 34); c.bezierCurveTo(mx * 1.12 + 28, my - 35, mx * 1.12 + 26, my - 12, mx * 1.12, my - 5); c.bezierCurveTo(mx * 1.12 - 26, my - 12, mx * 1.12 - 28, my - 35, mx * 1.12, my - 34); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(mx * 1.12 + 6, my - 28, 7, 3.4, -.2, 0, TAU); c.fill();
  c.restore();
}
