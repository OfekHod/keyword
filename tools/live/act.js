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
