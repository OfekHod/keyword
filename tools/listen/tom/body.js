// ==== the acting. As in the game every number hangs on a spring; here the targets change with the words (tale.js), and quick things
// (a shiver, a rub, a laugh, a fanning hand) are laid over the springs
const P0 = (x, y, a, p, o) => h(x, y, a, p, Object.assign({ el: -1, u: 1 }, o));
const POSE = {   // [left hand of the picture, right hand]: x, y of the wrist from the head's middle, the hand's own turn, its shape
  rest: { L: REST.L, R: REST.R },
  wave: { R: h(188, 128, .05, 'wide', { u: .74 }), L: h(-176, 120, .05, 'wide', { u: .74 }) }, hey: { R: h(196, 214, .05, 'wide', { u: .72 }) },
  chest: { R: P0(40, 268, .08, 'chest'), L: P0(-40, 268, .08, 'chest') }, offer: { R: h(206, 262, .10, 'offer', { u: .85 }), L: h(-206, 262, .10, 'offer', { u: .85 }) }, up: { R: h(214, 150, .02, 'offer', { u: .92 }) },
  hug: { R: P0(-80, 296, .10, 'hug'), L: P0(82, 322, .10, 'hug') },
  heart: { R: P0(10, 262, .04, 'chest') }, scratch: { R: h(150, 6, .1, 'pinch', { u: .9 }) }, droop: { R: h(158, 474, .05, 'rest', { el: -1 }) }, tongue: { R: h(86, 150, -.1, 'flat', { u: .8 }) }, yawn: { R: h(30, 156, -.25, 'flat', { el: -1, u: .95 }), L: h(-206, 96, -.1, 'fist', { u: .86 }) },
  show: { R: h(190, 96, .04, 'point', { u: .92 }) }, tree: { R: h(206, 112, .02, 'offer', { u: .94 }) }, there: { R: h(214, 214, .0, 'point', { u: .95 }) }, down: { R: h(206, 330, .12, 'offer', { u: .9 }), L: h(-206, 330, .12, 'offer', { u: .9 }) },
  fan: { R: h(150, 116, -.55, 'flat', { u: .82 }) }, thumb: { R: h(196, 238, .02, 'thumb', { u: .84 }) }, stop: { R: h(172, 214, .0, 'stop', { u: .74 }) }, point: { R: h(70, 300, -.12, 'point', { el: -1 }), L: h(-120, 336, .2, 'point', { u: .9 }) },
  pet: { R: h(224, 274, .7, 'pet', { u: .8 }) },
  over: { L: h(-150, 322, .0, 'open', { el: -1, u: .95 }) }, reach: { L: h(-161, 370, .0, 'grip', { el: -1, u: .95 }) },
  cup: { L: P0(-92, 300, -.05, 'grip') }, cupUp: { L: P0(-78, 226, -.05, 'grip') }, cupLip: { L: P0(-56, 158, .02, 'grip') }, cupOut: { L: h(-172, 250, .02, 'grip', { u: .84 }) }, cupHigh: { L: h(-162, 150, .02, 'grip', { u: .76 }) }, cupLow: { L: P0(-84, 338, -.05, 'grip') }, cupGive: { L: P0(-30, 318, .1, 'grip') }, cupMe: { L: P0(-62, 276, -.05, 'grip') },
  wrap: { R: P0(48, 292, -.02, 'hug') }, wrapUp: { R: P0(52, 226, -.02, 'hug') }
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
    if (w > nb && s.wide > .75) nb = w + .5; if (w > nb && bl < 0) { bl = 0; const two = !B.two && Math.sin(w * 71) > .8; B.two = two; nb = two ? w + .34 : w + 2.3 + (Math.sin(w * 37 + ph0) + 1) * 1.4; } if (T.blink && bl < 0) bl = 0;
    if (bl >= 0) { bl += dt; s.blink = bl < .07 ? bl / .07 : bl < .11 ? 1 : Math.max(0, 1 - (bl - .11) / .15); if (bl > .27) { bl = -1; s.blink = 0; } }
    s.br = Math.sin(w * 1.55 + ph0) + T.jig * Math.sin(w * 47) * .5 - T.bob * 5; const yv = (s.yaw - ly) / Math.max(dt, .001); ly = s.yaw; hv += ((-yv * .5 + Math.sin(w * .8 + ph0) * .07 + T.jig * Math.sin(w * 40) * .2 - s.hair) * 60 - hv * 7) * dt; s.hair = clamp(s.hair + hv * dt, -1, 1);
    // what trembles: on top of the springs, taken off again before the next step
    ['L', 'R'].forEach(k => { const c = c0[k], g = T[k], sd = k === 'L' ? -1 : 1, q = T.fast && T.fast[k] || 1, [th, ph0_] = joints(name, k, g), ph = ph0_ + TAU * Math.round((c.tph - ph0_) / TAU); const ease = (z, to, rr) => { c[z] += (to - c[z]) * Math.min(1, dt * rr); };
      ease('tth', th, 9 * q); ease('tph', ph, 7.5 * q); ease('ta', g.a, 6.5 * q); const A = T.over && T.over[k] || [0, 0, 0], up = g === REST[k] ? .012 : .017;
      spr(c, 'th', 'vt', c.tth + Math.sin(w * .9 + ph0 + sd) * up, 50 * q * q, 1, dt); spr(c, 'ph', 'vp', c.tph + Math.sin(w * 1.15 + ph0 * 2 + sd) * up * 1.4, 62 * q * q, .96, dt); spr(c, 'a', 'va', c.ta + sd * clamp(-(c.vt + c.vp) * .05, -.2, .2), 110 * q, .94, dt);
      c.u += ((g.u || 1) - c.u) * Math.min(1, dt * 7 * q); const d = s[k]; d.th = c.th + A[0] + T.jig * Math.sin(w * 43 + sd) * .012; d.ph = c.ph + A[1] + T.jig * Math.sin(w * 51 + sd) * .014; d.a = c.a + A[2];
      d.l1 = ARM[0] * c.u * (1 - .10 * clamp(Math.abs(c.vt) / 5)); d.l2 = ARM[1] * (1 - .30 * smooth(Math.abs(c.vp) / 6)); const fq = Math.min(1, dt * 6 * q); ['f', 'c', 't'].forEach(z => c.p[z].forEach((_, i) => c.p[z][i] += (g.p[z][i] - c.p[z][i]) * fq)); d.p = c.p; });
    s.hx0 = 0;
  };
  // drawn with the quick part of the head on top
  B.draw = (c, x, y, z, T, pass) => { const j = T.jig, a = s.hx, b = s.hy, q = s.shrug, pp = s.pitch; s.hx += Math.sin(TNOW * 53) * j * 2.6; s.hy += T.laugh * Math.abs(Math.sin(T.lp)) * -9; s.shrug += T.laugh * (.25 + .75 * Math.abs(Math.sin(T.lp + .5))) + j * .2 * Math.sin(TNOW * 45); s.pitch += T.shake2 || 0; const yy = s.yaw; s.yaw += T.shake || 0; c.save(); c.translate(x, y); c.scale(z, z); drawPerson(c, B.name, s, TNOW, pass); c.restore(); s.hx = a; s.hy = b; s.shrug = q; s.pitch = pp; s.yaw = yy; };
  return B;
}
