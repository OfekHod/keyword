// ==== the acting. As in the game every number hangs on a spring; here the targets change with the words (tale.js), and quick things
// (a shiver, a rub, a laugh, a fanning hand) are laid over the springs
const P0 = (x, y, a, p, o) => h(x, y, a, p, Object.assign({ el: -1, u: 1 }, o)), two = (x, y, a, p, o) => ({ R: h(x, y, a, p, o), L: h(-x, y, a, p, o) }), one = (x, y, a, p, o) => two(x, y, a, p, Object.assign({ el: -1, u: 1 }, o)), out = two;
const POSE = {   // both hands of each: x, y of the wrist from the head's middle, the hand's own turn, its shape
  rest: REST, secret: out(132, 132, -.52, 'flat', { u: .78 }), chest: one(38, 268, .08, 'chest'), heart: one(10, 262, .04, 'chest'), offer: out(206, 262, .10, 'offer', { u: .85 }), offerUp: out(210, 210, .06, 'wide', { u: .86 }), give: out(224, 288, .0, 'offer', { u: .95 }),
  clasp: one(30, 196, -.30, 'clasp'), claspIn: one(24, 170, -.30, 'clasp', { u: .75 }), chin: one(62, 164, -.30, 'hold', { u: .7 }), hug: { R: P0(-80, 296, .10, 'hug'), L: P0(82, 322, .10, 'hug') }, fist: out(152, 398, .0, 'fist', { el: -1, u: .92 }), fistUp: out(168, 236, .0, 'fist', { u: .78 }), stiff: out(150, 452, .0, 'fist', { el: -1 }),
  reach: out(170, 420, -.2, 'nip', { u: 1 }), hold: out(158, 262, .0, 'nip', { u: .82 }), pull: { R: P0(-86, 256, .0, 'nip'), L: P0(86, 256, .0, 'nip') }, show: out(160, 118, .0, 'nip', { u: .78 }), near: out(128, 118, -.2, 'nip', { u: .78 }), palm: one(70, 262, .2, 'offer'), poof: out(186, 178, .0, 'wide', { u: .80 }), few: out(158, 170, .0, 'little', { u: .78 }), no: out(166, 190, .0, 'stop', { u: .76 }), index: out(146, 168, -.06, 'point', { u: .76 }),
  leaf: out(116, 268, -.2, 'hug', { u: .9 }), mouth: one(36, 152, -.22, 'flat', { u: .62 }), mouthIn: one(26, 148, -.22, 'cover', { u: .62 }), accuse: out(236, 246, .0, 'point', { u: .98 }), aim: out(214, 214, .0, 'point', { u: .92 }), take: out(104, 406, .0, 'grip', { el: -1, u: .96 }), glassMe: out(150, 258, .0, 'grip', { u: .82 }), glassUp: out(236, 128, -.1, 'grip', { u: .98 }), glassOver: out(270, 84, -.1, 'grip', { u: 1.06 }), glassLow: out(150, 392, .0, 'grip', { u: .95 }),
  coverIn: one(64, 200, -.1, 'cover', { u: .5 }), cover: one(46, 106, -.10, 'cover', { u: .45 }), peek: one(51, 104, -.10, 'peek', { u: .45 }), fan: out(128, 132, -.40, 'flat', { u: .76 }), ring: out(140, 176, -.1, 'open', { u: .76 }), clap: one(32, 246, .15, 'flat'), ear: out(118, 92, -.28, 'pinch', { u: .3 }), wipe: one(44, 120, -.2, 'flat', { u: .55 }), hi: out(176, 166, .02, 'wide', { u: .76 }), scratch: out(98, 118, -.5, 'flat', { u: .34 }),
  phone: one(58, 268, -.05, 'hold'), hide: out(158, 392, .5, 'hold', { u: .86 }), tableHand: out(142, 308, .10, 'hug', { u: .9 }), tableGive: out(134, 324, .0, 'hug', { u: .9 }), tableNear: out(84, 320, -.3, 'hug', { u: .9 }), tableRest: one(62, 330, .1, 'hug', { u: .84 }), knee: one(74, 306, .1, 'hug'), box: out(164, 226, -.2, 'offer', { u: .88 }), boxOut: out(182, 236, -.2, 'offer', { u: .86 }), lid: { L: P0(72, 208, .0, 'pinch'), R: P0(-72, 208, .0, 'pinch') }, tray: out(196, 196, .2, 'offer', { u: .84 }), fork: one(78, 236, -.2, 'nip')
};
function Body(name, face) {
  const B = Actor(name, 300, 1, 0), s = B.s, v = B.v, ph0 = name.length * 1.7; let nb = 1.2, bl = -1, st = 0, sx = 0, sy = 0, hv = 0, ly = 0; B.name = name;
  const c0 = { L: Object.assign({}, s.L), R: Object.assign({}, s.R) }; ['L', 'R'].forEach(k => { c0[k].p = s[k].p; });
  const spr = (o, k, vk, to, q, z, dt) => { o[vk] += ((to - o[k]) * q - o[vk] * 2 * Math.sqrt(q) * z) * dt; o[k] += o[vk] * dt; };
  B.step = (dt, w, T) => {   // w: the time that always goes on; T: what the tale wants now
    const m = T.mood, X = {}; Object.keys(FACE).forEach(k => X[k] = (m[k] || 0)); if (T.add) for (const k in T.add) X[k] += T.add[k];
    X.yaw = T.yaw + Math.sin(w * .53 + ph0) * .03 + Math.sin(w * 1.31 + ph0 * 3) * .012; X.pitch += T.pitch + Math.sin(w * .71 + ph0) * .016; X.roll += Math.sin(w * .43 + ph0 * 2) * .016; X.hx = T.yaw * 16 + Math.sin(w * .4 + ph0) * 2; X.lean += T.lean + Math.sin(w * .31 + ph0) * .03;
    if (w > st) { st = w + .5 + ((Math.sin(w * 91.7 + ph0) + 1) * .9); const q = Math.sin(w * 57.3 + ph0); sx = Math.abs(q) > .55 ? q * .18 : 0; sy = Math.abs(q) > .8 ? -.14 : 0; }
    X.ex = clamp((T.eyaw - s.yaw) * 1.9 + T.eyaw * .5 + sx, -1, 1); X.ey = clamp(sy + T.epitch * 2.6 + (T.epitch - T.pitch) * 1.5, -1, 1);
    const y = T.say, e = clamp(dt * 24), f = clamp(dt * 34); let o = 0, r = 0, wd = 1, l = 0, fv = 0;
    if (y) { const q = y.q, en = y.env; const vs = visemeAt(y.track, q + .035); if (vs) { o = vs[0] * (.35 + en * .75); r = vs[1]; wd = vs[2]; l = vs[3]; fv = vs[4]; } else o = en * .1; X.brow += en * .16;
      y.beats.forEach((b, i) => { if (b.hit !== y.run && q >= b.t && q < b.t + .2) { b.hit = y.run; v.pitch += b.w * .85; v.hy += b.w * 42; v.brow += b.w * 1.5; v.roll += (i % 2 ? 1 : -1) * b.w * .26; } }); }
    if (T.mouth) { const M = T.mouth, z = M.k; o = lerp(o, M.o, z); r = lerp(r, M.r || 0, z); wd = lerp(wd, M.w == null ? 1 : M.w, z); l = lerp(l, M.l || 0, z); }
    const slowM = T.mouth && T.mouth.k > .5 ? .35 : 1; s.mo += (o - s.mo) * f * slowM; s.mr += (r - s.mr) * e * slowM; s.mw += (wd - s.mw) * e; s.ml += (l - s.ml) * e; s.mf += (fv - s.mf) * f; s.grit = (s.grit || 0) + ((T.mouth && T.mouth.g || 0) * (T.mouth ? T.mouth.k : 0) - (s.grit || 0)) * f * .6;
    for (const k in FACE) spring2(B, k, X[k], FACE[k] * (1 + 2.2 * (T.quick || 0)), k === 'ex' || k === 'ey' ? .95 : .78, dt);
    if (w > nb && (s.wide > .75 || T.stare)) nb = w + .5; if (w > nb && bl < 0) { bl = 0; const two = !B.two && Math.sin(w * 71) > .8; B.two = two; nb = two ? w + .34 : w + 2.3 + (Math.sin(w * 37 + ph0) + 1) * 1.4; } if (T.blink && bl < 0) bl = 0;
    if (bl >= 0) { bl += dt; s.blink = bl < .07 ? bl / .07 : bl < .11 ? 1 : Math.max(0, 1 - (bl - .11) / .15); if (bl > .27) { bl = -1; s.blink = 0; } }
    s.br = Math.sin(w * 1.55 + ph0) + T.jig * Math.sin(w * 47) * .5 - T.bob * 5; const yv = (s.yaw - ly) / Math.max(dt, .001); ly = s.yaw; hv += ((-yv * .5 + Math.sin(w * .8 + ph0) * .07 + T.jig * Math.sin(w * 40) * .2 - s.hair) * 60 - hv * 7) * dt; s.hair = clamp(s.hair + hv * dt, -1, 1);
    // what trembles: on top of the springs, taken off again before the next step
    ['L', 'R'].forEach(k => { const c = c0[k], g = T[k], sd = k === 'L' ? -1 : 1, q = T.fast && T.fast[k] || 1, [th, ph0_] = joints(name, k, g), ph = ph0_ + TAU * Math.round((c.tph - ph0_) / TAU); const ease = (z, to, rr) => { c[z] += (to - c[z]) * Math.min(1, dt * rr); };
      ease('tth', th, 9 * q); ease('tph', ph, 7.5 * q); ease('ta', g.a, 6.5 * q); const A = T.over && T.over[k] || [0, 0, 0], up = g === REST[k] ? .012 : .017;
      spr(c, 'th', 'vt', c.tth + Math.sin(w * .9 + ph0 + sd) * up, 50 * q * q, 1, dt); spr(c, 'ph', 'vp', c.tph + Math.sin(w * 1.15 + ph0 * 2 + sd) * up * 1.4, 62 * q * q, .96, dt); spr(c, 'a', 'va', c.ta + sd * clamp(-(c.vt + c.vp) * .05, -.2, .2), 110 * q, .94, dt);
      c.u += ((g.u || 1) - c.u) * Math.min(1, dt * 7 * q); const d = s[k]; d.th = c.th + A[0] + T.jig * Math.sin(w * 43 + sd) * .012; d.ph = c.ph + A[1] + T.jig * Math.sin(w * 51 + sd) * .014; d.a = c.a + A[2];
      d.l1 = ARM[0] * c.u * (1 - .10 * clamp(Math.abs(c.vt) / 5)); d.l2 = ARM[1] * (1 - .30 * smooth(Math.abs(c.vp) / 6)); const fq = Math.min(1, dt * 6 * q); ['f', 'c', 't'].forEach(z => c.p[z].forEach((_, i) => c.p[z][i] += (g.p[z][i] - c.p[z][i]) * fq)); d.p = c.p; const bg = g === POSE.cover[k] || g === POSE.peek[k] ? 1.3 : 1; d.big = (d.big || 1) + (bg - (d.big || 1)) * Math.min(1, dt * 9); });
    s.hx0 = 0;
  };
  // drawn with the quick part of the head on top
  B.draw = (c, x, y, z, T, pass) => { const j = T.jig, a = s.hx, b = s.hy, q = s.shrug, pp = s.pitch; s.hx += Math.sin(TNOW * 53) * j * 2.6; s.hy += T.laugh * Math.abs(Math.sin(T.lp)) * -9; s.shrug += T.laugh * (.25 + .75 * Math.abs(Math.sin(T.lp + .5))) + j * .2 * Math.sin(TNOW * 45); s.pitch += T.shake2 || 0; const yy = s.yaw; s.yaw += T.shake || 0; c.save(); c.translate(x, y); c.scale(z, z); drawPerson(c, B.name, s, TNOW, pass); c.restore(); s.hx = a; s.hy = b; s.shrug = q; s.pitch = pp; s.yaw = yy; };
  return B;
}
