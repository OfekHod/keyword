// ==== the stage: 780 wide, as high as the phone; the tale's time is the recording's time, life goes on beside it
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = q => document.querySelector(q);
const stage = $('#stage'), cv = $('#cv'), cx2 = cv.getContext('2d', { alpha: false }); let H = 1688, K = 1, top0 = 1300, y0 = 700, SETS = {}, sizeKey = '';
const KEYW = new Set(VOICE.pics.map(p => Math.round(p[0] * 1000)));
VOICE.lines.forEach(l => { l.track = l.who === 'T' ? l.w.map(w => [w[0] + .04, w[1], [1, .1, 1.05, .2, 0]]) : trackOf(l.w.map(w => [w[0], w[1], heb(w[2])])); l.beats = l.w.filter(w => w[2].length > 2).map(w => ({ t: w[0], w: KEYW.has(Math.round(w[0] * 1000)) ? .95 : .55 })); });
const ENV = Array.from(VOICE.env, ch => (ch.charCodeAt(0) - 48) / 40); let RUN = 1;
const saying = (ls, t) => { if (BEAT.shut()) return null; for (const l of ls) if (t > l.a - .1 && t < l.b + .06) return { q: t, env: ENV[Math.max(0, Math.floor((BEAT.a + .03) * 50))] || 0, track: l.track, beats: l.beats, run: RUN }; return null; };
const WHO = { dan: 'danT', noa: 'noaT', maya: 'mayaT', savta: 'savta', saba: 'saba', doda: 'doda', saba60: 'saba60', wrong60: 'wrong60', right60: 'savta60' }; PEOPLE.wrong60 = Object.assign({}, PEOPLE.savta60, { pearls: 0 });
let B = {}, X = {}, kitty, T = 0, LIFE = 3;   // T: the tale's time; LIFE: the time that never stops
function fresh() { B = {}; X = {}; Object.keys(WHO).forEach(k => { B[k] = Body(WHO[k], 0); }); kitty = newCat(); RUN++; for (let i = 0; i < 60; i++) step(.02, -.5); }

// ---- what each one wants at this moment of the tale
const wig = (t, a, n, f) => { const q = t - a, d = n / f; return q < 0 || q > d ? 0 : Math.sin(q / d * Math.PI) * Math.sin(q * f * TAU); };
const TWITCH = t => wig(t, W('a3', 3) + .16, 3, 4.6) * .9 + wig(t, STARE + .28, 2, 5) * .8 + wig(t, LIP + .42, 1, 5.2) * 1.2 + wig(t, LIP + .62, 1, 5.2) * -1.2 + wig(t, W('n4', 0) + .75, 3, 6) * .6;
const LAUGHS = { dan: [[W('d3', 4) + .1, WE('d3') + .5], [WE('m4') + .35, END + 99]], noa: [[W('m4', 1) + .25, END + 99]], maya: [[WE('m4') + .2, END + 99]], savta: [[W('m4', 1) + .2, END + 99]], saba: [[W('g1', 3) + .4, MEM0 + .2], [W('m4') + .2, END + 99]], doda: [[W('m4', 1) + .1, END + 99]] };
const isIn = (A, t, i, o) => (A || []).reduce((m, q) => Math.max(m, ez(t, q[0], q[1], i, o)), 0);
function wants(k, t, w) {
  const d = D[k], q = CALM ? .35 : 1, e = SEE[d.see(t)], hd = SEE[d.see(t - .10)], lau = isIn(LAUGHS[k], t, .2, .4), nL = d.l(t), nR = d.r(t), say = saying(d.lines, t), get = (n, s) => (POSE[n] || {})[s] || REST[s];
  const x = { mood: d.mood(t), eyaw: e[0], epitch: e[1], yaw: hd[0], pitch: hd[1], lean: 0, jig: 0, laugh: lau * q, lp: w * (12 + k.length * .6) + k.length, bob: 0, shake: 0, L: get(nL, 'L'), R: get(nR, 'R'), say, over: { L: [0, 0, 0], R: [0, 0, 0] }, add: {}, quick: 0 }, O = x.over;
  [['L', nL], ['R', nR]].forEach(([s, n]) => { if (n === 'wavy') { const a = Math.sin(w * 9) * q; O[s][1] += a * .15; O[s][2] += Math.sin(w * 9 - .8) * .16 * q; } if (n === 'no') { O[s][1] += Math.sin(w * 13) * .10 * q; O[s][2] += Math.sin(w * 13 - .7) * .20 * q; } if (n === 'index') O[s][1] += Math.sin(w * 7) * .05; if (n === 'scratch') { O[s][1] += Math.sin(w * 20) * .035 * q; O[s][2] += Math.sin(w * 20 - .8) * .12 * q; } if (n === 'claws') O[s][1] += Math.sin(w * 11) * .06 * q; if (n === 'collar') { O[s][1] += Math.sin(w * 12) * .05 * q; } if (n === 'claspIn') { O[s][1] += Math.sin(w * 15) * .03 * q; } if (n === 'shakeR' || n === 'shakeL') { const a = ez(t, W('m1') + .36, W('m1', 3) - .1, .1, .1) * Math.sin((t - W('m1')) * 15); O[s][0] += a * .07 * q; } });
  if (lau > .05 && !say) x.mouth = { k: lau, o: .55 + .25 * Math.sin(x.lp), r: 0, w: 1.12 };
  if (k === 'dan') {
    for (let i = 0; i < 3; i++) { const a = t - (EV.open + i * .17); if (a > -.10 && a < .10) O.R[1] += Math.cos(a / .10 * Math.PI / 2) * .30; }
    const gu = [W('d1', 2) + .55, STARE + 1.02, FACEAT + .95].reduce((m, a) => Math.max(m, ez(t, a, a + .4, .1, .2)), 0); x.add.hy = gu * 8; x.add.shrug = gu * -1.2;
    const gr = Math.max(ez(t, FACEAT - .1, W('n3') + .2, .1, .2), ez(t, STARE + .72, STARE + 1.1, .1, .1), ez(t, HIGH + .55, HIGH + 1.5, .1, .2), ez(t, W('m4', 1) + .1, WE('m4') + .2, .1, .1)); if (gr > .02 && !say) x.mouth = { k: gr, o: .02, g: 1 };
    const gape = ez(t, W('m2', 3) + .35, TURN + .1, .12, .1); if (gape > .02) x.mouth = { k: gape, o: .30 + .18 * smooth((t - W('m2', 3)) / 1.5), r: .35, w: .85 };
    x.jig = Math.max(ez(t, FACEAT, CATAT, .3, .1) * .5, ez(t, STARE + .72, W('a5'), .1, .1) * .4, ez(t, HIGH + .5, HIGH + 1.4, .1, .2) * .7) * q; x.quick = Math.max(ez(t, TURN - .35, TURN + .1, .05, .1), ez(t, W('m2', 3) + .2, W('m2', 3) + .8, .05, .2)); if (t > W('m2', 3) + .2 && t < CATAT) x.stare = 1;
    const wk = ez(t, W('n2') - .2, WALK + .3, .1, .4); x.bob = wk * Math.abs(Math.sin((t - W('n2')) * 7)) * q; x.lean += wk * Math.sin((t - W('n2')) * 7) * .06; x.lean += ez(t, W('d2', 1) - .4, W('d2', 4) - .2, .3, .3) * -.22 + ez(t, W('d3') - .1, W('d3', 2) - .1, .3, .3) * -.2;
  }
  if (k === 'doda') { const s = ez(t, W('t1'), WE('t1') + .1, .15, .2); x.lean += Math.sin((t - W('t1')) * 6.4) * .10 * s; if (t > HIGH && t < WE('t1')) { x.jig = .35 * q; x.add.hy = -8; } }
  if (k === 'savta') { x.quick = ez(t, W('s2') - .3, W('s2') + .5, .05, .3); if (t > W('s2') - .16 && t < WE('s2') + .3 && !say) x.mouth = { k: ez(t, W('s2') - .16, WE('s2') + .3, .08, .15), o: .5, r: .2 }; }
  if (k === 'saba') { if (t > MEM1 - .5 && t < W('s2') - .02) { x.laugh = Math.max(x.laugh, .8 * q); x.mouth = { k: 1, o: .5 + .2 * Math.sin(x.lp), w: 1.1 }; } if (t > STARE - .2 && t < STARE + .8 || t > TURN && t < W('n4')) x.stare = 1; }
  if (k === 'saba') { const z = ez(t, W('n4', 2) + .25, W('g1') - .25, .5, .3); if (z > .02) x.mouth = { k: z, o: .42, w: 1.15 }; }
  if (k === 'maya') x.shake = ez(t, W('m1', 3) - .05, WE('m1') + .1, .1, .2) * Math.sin(t * 14) * .13 * q;
  if (k === 'noa') x.shake = 0;
  if (k === 'saba60') { const z = ez(t, KISS - .22, KISS + .3, .12, .2); if (z > .02) x.mouth = { k: z, o: .16, r: 1, w: .5 }; }
  if (k === 'right60' && t > KISS + .4) x.mouth = { k: ez(t, KISS + .4, KISS + 1.2, .1, .3), o: .75, r: .4, w: .9 };
  if (t > SNAP - .35) { x.laugh *= 1 - .7 * smooth((t - SNAP + .35) / .3); }
  return x;
}
const inShot = { door: 'dan noa', react: 'dan noa', table: 'savta saba doda', kitchen: 'dan maya noa savta saba doda', family: 'noa savta saba doda', face: 'dan', cat: '', lip: 'saba', three: 'dan noa maya', saba: 'saba', old: 'saba savta', memory: 'saba60 wrong60 right60', group: 'dan noa maya savta saba doda' }; Object.keys(inShot).forEach(k => { inShot[k] = inShot[k].split(' ').filter(Boolean); });
function step(dt, t) {
  LIFE += dt; TNOW = LIFE; const a = inShot[shotAt(t)[1]], b = inShot[shotAt(t + .7)[1]];
  Object.keys(WHO).forEach(k => { if (t > .1 && !a.includes(k) && !b.includes(k) && Math.floor(LIFE / dt) % 4) return; const d = t > .1 && !a.includes(k) && !b.includes(k) ? Math.min(dt * 4, .05) : dt; X[k] = wants(k, t, LIFE); B[k].step(d, LIFE, X[k]); });
  B.saba.s.tw = TWITCH(t); const D_ = B.dan.s; D_.L.prop = t < W('n2') - .2 ? 'flowers' : null; D_.L.pk = 1; const S_ = B.savta.s; S_.L.prop = t >= GROUP ? 'flowers' : null; S_.L.pk = .80; B.doda.s.ring = ez(t, HIGH, WE('t1') + .3, .1, .3);
  const u = { ear: .15, ex: 0 }, hurt = ez(t, WE('d3') + .12, W('m1', 3), .1, .5), si = t > TURN && t < W('d4'); if (t < W('d3', 4)) { u.slow = 1; u.lid = .25; u.ex = -.2; u.yaw = -.2; }
  if (hurt) { u.frown = .9; u.ear = -.8; u.yaw = .45; u.ex = .7; u.ey = -.4; u.pitch = -.2; u.wide = .3; u.open = ez(t, WE('d3') + .16, WE('d3') + .82, .08, .2) * .9; u.wag = 6; }
  if (t > W('m2', 1) && t < TURN) { u.yaw = t > W('m2', 3) + .1 ? .45 : -.45; u.ex = u.yaw * 1.6; u.pitch = -.25; u.ey = -.5; u.ear = .5; u.wide = .4; }
  if (si) { u.stare = 1; u.wide = .5; u.ear = .2; const q = t - CATAT; u.ex = q < .16 ? 0 : q < .46 ? -1 : 1; if (t > W('n3')) u.ex = 0; }
  if (t > GROUP) { u.ear = .3; u.lid = .3; u.slow = 1; }
  catStep(kitty, u, LIFE, dt);
}

// ---- one picture of the stage
const at = (c, k, x, y, z, pass) => B[k].draw(c, x, y, z, X[k], pass), headOf = (k, x, y, z) => { const s = B[k].s; return [x + (s.lean * 40 + s.hx) * z, y + s.hy * z]; };
function sweat(c, k, x, y, z, a) { const h = headOf(k, x, y, z), s = B[k].s; if (a <= 0) return; const q = clamp(a / 1.6), px = h[0] + (92 - Math.abs(s.yaw) * 6) * z, py = h[1] + (-72 + 96 * q * q) * z, m = Math.min(1, a * 4) * z; c.fillStyle = 'rgba(120,200,245,.95)'; c.beginPath(); c.moveTo(px, py - 24 * m); c.quadraticCurveTo(px + 17 * m, py + 2 * m, px, py + 11 * m); c.quadraticCurveTo(px - 17 * m, py + 2 * m, px, py - 24 * m); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px - 4 * m, py, 3.4 * m, 0, TAU); c.fill(); }
const notes = (c, t, x, y) => { const a = t - W('t1'); if (a < 0) return; for (let i = 0; i < 9; i++) { const s = [0, .15, .49, .62, .98, 1.15, 1.4, 1.7, 2.0][i], q = (a - s) / 1.5; if (q <= 0 || q >= 1) continue; const g = i % 2 ? 1 : -1, bad = i > 3; c.save(); c.globalAlpha = Math.min(1, (1 - q) * 2); c.translate(x + g * (120 + q * 130) + Math.sin(q * 9 + i) * 14, y - 40 - q * 190 + i * 9); c.rotate(Math.sin(q * 8 + i) * (bad ? .5 : .2)); note(c, (bad ? 1.9 : 1.5) * Math.min(1, q * 6), bad ? '#e2414c' : ['#7a5cd6', '#2f9a8e', '#e8762f'][i % 3]); c.restore(); } };
const vig = (c, rgb, a) => { const g = c.createRadialGradient(390, y0 + 40, 240, 390, y0 + 60, 900); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${a})`); c.fillStyle = g; c.fillRect(0, 0, 780, H); };
const rays = (c, x, y, a, rgb) => { if (a < .01) return; c.save(); c.globalCompositeOperation = 'screen'; c.translate(x, y); c.rotate(LIFE * .12); c.fillStyle = `rgba(${rgb},${.20 * a})`; for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(-110, -1300); c.lineTo(110, -1300); c.fill(); } glow(c, 0, 0, 640, rgb, .5 * a); c.restore(); };
const DPOS = { savta: [345, 14, .40, -150], saba: [412, -60, .43, 0], doda: [484, -14, .40, 120], noa: [398, 56, .40, 150] }, SEEN = { savta: W('d2', 1) - .1, saba: W('d2', 4) - .25, doda: W('d3', 1) - .1, noa: W('m1', 4) - .1 };
const FAM = [['saba', 330, -110, .95], ['doda', 640, -40, .86], ['savta', 140, 120, .86], ['noa', 470, 170, .92]];
const GR = () => { const f = Math.round(Math.min(H - 440, y0 + 430)), b = f - 205; return { f, b, row: [['doda', 158, b - 4, .64], ['saba', 390, b - 44, .67], ['savta', 622, b + 22, .64], ['maya', 176, f, .66], ['dan', 392, f - 26, .67], ['noa', 610, f, .66]] }; };
function shot(c, n, t, P) {
  const g = n === 'group' ? GR() : null, base = n === 'cat' ? top0 - 104 : n === 'group' ? g.f - 90 : y0, [fx, fy, z0] = camAt(n, t), z = CALM && n !== 'table' ? 1 + (z0 - 1) * .6 : z0, ay = n === 'group' ? lerp(g.f - 90, H * .52, clamp((z - 1) * 2)) : n === 'cat' ? H * .66 : n === 'table' ? y0 + 40 + Math.max(0, 1.3 - z) * 300 : n === 'family' ? y0 + 130 : n === 'old' ? y0 + 100 : n === 'saba' ? y0 + 60 : n === 'kitchen' || n === 'three' ? y0 + 80 : y0; c.save(); c.translate(390, ay); c.scale(z, z); c.translate(-fx, -(base + fy));
  if (n === 'door' || n === 'react') { const S = SETS.out; S.back(c, LIFE, P); at(c, 'noa', 205, y0 + 74, 1.06); at(c, 'dan', 548, y0, 1.12); if (n === 'react') sweat(c, 'dan', 548, y0, 1.12, t > HIGH ? 0 : t - STARE - .9); S.frame(c, P); }
  if (n === 'table') { const S = SETS.dining; S.back(c, LIFE, P); at(c, 'savta', 60, y0 + 30, 1); at(c, 'doda', 720, y0 + 14, 1); at(c, 'saba', 390, y0 - 10, 1.04); S.front(c, LIFE, P); notes(c, t, 720, y0); }
  if (n === 'kitchen' || n === 'three' || n === 'face' || n === 'cat') { const S = SETS.kitchen; if (n === 'face') { c.save(); c.translate(390, y0); c.scale(1.5, 1.5); c.translate(-600, -y0); S.back(c, LIFE, P); c.restore(); } else S.back(c, LIFE, P);
    if (n === 'kitchen') { c.save(); S.clip(c, P); ['saba', 'doda', 'savta', 'noa'].forEach(k => { const p = DPOS[k], q = 1 - Math.pow(1 - clamp((t - SEEN[k]) / .5), 3); if (q > 0) at(c, k, p[0] + p[3] * (1 - q) * (k === 'saba' ? 0 : 1) + P.px * .5, y0 + p[1] + (k === 'saba' ? (1 - q) * 300 : 0), p[2]); }); c.restore();
      const q = smooth((t - W('n2', 1)) / (WALK - W('n2', 1))), en_ = 1 - Math.pow(1 - clamp((t - W('n2', 1) + .4) / .55), 3), x = lerp(400, 640, q * q) + 170 * (1 - en_), z = lerp(.44, .97, q), y = y0 - 40 * (1 - q); if (q < .30) { c.save(); S.clip(c, P); if (en_ > 0) at(c, 'dan', x, y, z); c.restore(); } at(c, 'maya', 150, y0 + 26, .95); if (q >= .30) at(c, 'dan', x, y, z);
      const h = ez(t, W('m1') + .15, W('m1', 3) - .02, .1, .1); if (h > .5) at(c, 'maya', 150, y0 + 26, .95, 'R'); sweat(c, 'dan', 640, y0, .97, t - W('m2', 3) - .75); }
    if (n === 'three') { at(c, 'maya', 138, y0 + 34, .94); at(c, 'noa', 642, y0 + 34, .94); at(c, 'dan', 390, y0 - 4, .98); }
    if (n === 'face') { at(c, 'dan', 390, y0, 1); sweat(c, 'dan', 390, y0, 1, t - FACEAT + .2); } else S.front(c, LIFE, P, t, () => { c.save(); c.translate(n === 'three' ? 268 : 392, S.top + 26); c.scale(.74, .74); cat(c, kitty, LIFE); c.restore(); }); }
  if (n === 'family' || n === 'saba' || n === 'old' || n === 'lip') { const S = SETS.door; S.back(c, LIFE, P); const w = smooth((t - W('n4', 2)) / .5);
    if (n === 'family') FAM.forEach(([k, x, y, z]) => at(c, k, x, y0 + y, z)); if (n === 'lip') at(c, 'saba', 390, y0, 1);
    if (n === 'saba') { rays(c, 390, y0, w, '255,214,120'); at(c, 'saba', 390, y0, 1); [[-190, -120, 26], [190, -150, 32], [-215, 40, 20], [212, 30, 22], [-90, -220, 22], [110, -230, 18]].forEach(([x, y, r], i) => twinkle(c, 390 + x, y0 + y, r * (.7 + .4 * Math.sin(LIFE * 4 + i * 1.7)), w * (.5 + .5 * Math.sin(LIFE * 3 + i * 2)))); }
    if (n === 'old') { at(c, 'saba', 545, y0 - 6, 1.06); at(c, 'savta', 218, y0 + 66, 1.02); } if (n === 'family') S.frame(c, P); }
  if (n === 'group') { const S = SETS.dining, d = Math.max(0, g.f - 90 - y0); c.save(); c.translate(0, d * .55); S.back(c, LIFE, P); c.restore(); const j = k => t > SNAP - .4 ? 0 : 0; g.row.forEach(([k, x, y, z]) => at(c, k, x, y + j(k), z)); }
  c.restore();
}
function memory(c, t) {   // the photograph comes, and lives
  const a = t - MEM0, k = popish(a * .9), out = smooth((t - MEM1 + .22) / .22); shot(c, 'old', MEM0 - .02, { px: 0, py: 0 }); c.fillStyle = `rgba(60,24,20,${.62 * Math.min(1, a * 4)})`; c.fillRect(0, 0, 780, H); rays(c, 390, y0 + 40, Math.min(1, a * 3) * .7, '255,214,150');
  const s = .95 * Math.min(1, (H - 330) / 1130) * Math.max(0, k) * (1 + a * .018); c.save(); c.translate(390, H * .455); c.rotate(-.035 + (1 - k) * .4); c.scale(s, s); c.fillStyle = 'rgba(30,8,10,.45)'; c.fillRect(-342, -432, 700, 900); c.fillStyle = '#fff8ea'; c.beginPath(); for (let i = 0; i <= 26; i++) { c.arc(-350 + i * 27, -440, 9, 0, TAU); c.arc(-350 + i * 27, 460, 9, 0, TAU); } c.fill(); c.beginPath(); for (let i = 0; i <= 33; i++) { c.moveTo(-341, -440 + i * 27.3); c.arc(-350, -440 + i * 27.3, 9, 0, TAU); c.moveTo(361, -440 + i * 27.3); c.arc(352, -440 + i * 27.3, 9, 0, TAU); } c.fill(); c.fillRect(-350, -440, 702, 900);
  c.save(); c.beginPath(); c.rect(-322, -412, 646, 790); c.clip(); const nz = 1 + smooth((t - KISS + 1.2) / 1.0) * .10; c.scale(nz, nz); c.drawImage(SETS.old, -350, -430, 700, 860);
  const go = smooth((t - KISS + .55) / .5), bk = smooth((t - KISS - .55) / .3), gx = 22 - 52 * go + 24 * bk; at(c, 'right60', 236, 6, .80); at(c, 'wrong60', -182, 0, .84); at(c, 'saba60', gx, -26, .86);
  const kq = (t - KISS) / 1.3; if (kq > 0 && kq < 1) [[-.5, 1.1], [.1, 1.5], [.7, .9]].forEach(([d, r], i) => { c.globalAlpha = Math.min(1, (1 - kq) * 2); heart(c, -104 + d * 90 * kq + Math.sin(kq * 6 + i) * 8, -40 - kq * (170 + i * 40), r * Math.min(1, kq * 6), '#d8485a'); c.globalAlpha = 1; });
  const ex = popish(t - KISS - .42); if (ex > .02) { c.save(); c.translate(262, -190); c.rotate(.12); c.scale(ex, ex); c.font = FONT(120, 900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 20; c.strokeText('!', 0, 0); c.fillStyle = '#c8372f'; c.fillText('!', 0, 0); c.restore(); }
  c.globalCompositeOperation = 'color'; c.fillStyle = 'rgba(190,136,84,.72)'; c.fillRect(-350, -440, 700, 900); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgba(255,238,206,1)'; c.fillRect(-350, -440, 700, 900); c.globalCompositeOperation = 'source-over'; c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 2; [[-250, 0], [120, 3], [270, 5]].forEach(([x, p]) => { const u = x + Math.sin(LIFE * 1.3 + p) * 16; c.beginPath(); c.moveTo(u, -412); c.lineTo(u + 6, 400); c.stroke(); }); c.restore();
  heart(c, -36, 420, .8, '#d8485a'); c.fillStyle = '#7a4a3a'; c.font = FONT(38, 700); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('60', 0, 416); c.restore(); if (out > 0) { c.fillStyle = `rgba(255,246,226,${out})`; c.fillRect(0, 0, 780, H); }
}
function doorLeaf(c, t) {   // their door: shut for a moment, then it opens to the light
  const q = clamp((t - T1 - .12) / .52); if (t < T1 || q >= 1) return; const o = q * q * (3 - 2 * q), w = 780 * (1 - o), sk = o * 150; c.save(); c.fillStyle = `rgba(255,232,186,${.75 * (1 - o)})`; c.fillRect(0, 0, 780, H); if (w < 6) { c.restore(); return; }
  c.beginPath(); c.moveTo(0, -20); c.lineTo(w, -20 - sk); c.lineTo(w, H + 20 + sk); c.lineTo(0, H + 20); c.closePath(); c.fillStyle = grad(c, 0, 0, w, 0, [mixHex('#2f8f98', '#174f58', o), mixHex('#3aa3aa', '#236a72', o), mixHex('#2f8f98', '#1d5a62', o)]); c.fill(); c.clip(); c.scale(1 - o, 1); [[70, 90], [70, .47 * H]].forEach(([x, y], i) => { const h = i ? H * .42 : H * .47 - 150; box(c, x, y, 640, h, 20, 'rgba(10,50,60,.30)'); box(c, x + 8, y + 10, 624, h - 12, 16, 'rgba(255,255,255,.10)'); }); box(c, 640, H * .5 - 70, 44, 140, 22, '#ffd27a'); round(c, 662, H * .5 - 24, 26, '#f3b23f'); round(c, 656, H * .5 - 31, 9, '#fff3cf'); round(c, 390, H * .30, 20, '#ffd27a'); round(c, 390, H * .30, 10, '#174f58'); c.restore();
}
// (the owner: nothing may jump) from one place to the next, the last picture of the one melts into the other
const MELT = { shot: null, t: 0, at: -9, cv: document.createElement('canvas') };
function draw(t) {
  const c = cx2; c.setTransform(K, 0, 0, K, 0, 0); c.globalAlpha = 1; const S = shotAt(t), n = S[1], P = { px: Math.sin(LIFE * .23) * 5, py: Math.sin(LIFE * .31) * 3 };
  if (MELT.shot && MELT.shot !== S && t > MELT.t && t - MELT.t < .5) { MELT.cv.width = cv.width; MELT.cv.height = cv.height; MELT.cv.getContext('2d').drawImage(cv, 0, 0); MELT.at = LIFE; } MELT.shot = S; MELT.t = t;
  if (n === 'memory') memory(c, t); else shot(c, n, t, P);
  if (n === 'table') doorLeaf(c, t); if (n === 'table' && t > STARE - .1) vig(c, '40,10,20', .72 * ez(t, STARE - .1, W('a5') - .16, .3, .01)); if (n === 'face') vig(c, '30,10,50', .6); if (n === 'lip') vig(c, '40,10,20', .5); if (n === 'saba') vig(c, '40,20,40', .5 * (1 - smooth((t - W('n4', 1)) / .8))); if (n === 'old') vig(c, '180,20,30', .45 * ez(t, W('s2') - .16, WE('s2') + .5, .2, .3));
  if (n === 'family' && t < W('n3') - .2) vig(c, '40,10,30', .35);
  if (n === 'group' && t > SNAP - .1) { const q = t < SNAP ? (t - SNAP + .1) / .1 : 1 - clamp((t - SNAP) / .5); if (q > 0) { c.fillStyle = `rgba(255,255,255,${.7 * q * q})`; c.fillRect(0, 0, 780, H); } }
  { const q = (LIFE - MELT.at) / .3; if (q >= 0 && q < 1) { const e = smooth(q), z = CALM ? 1 : 1 + e * .05; c.save(); c.globalAlpha = 1 - e; c.translate(390, y0); c.scale(z, z); c.translate(-390, -y0); c.drawImage(MELT.cv, 0, 0, 780, H); c.restore(); } }
  SHOWN.forEach((p, i) => { const T0 = t; { const t = BEAT.a; const k = CALM ? smooth(clamp((t - p.at + .04) / .15)) * smooth(clamp((p.to - t) / .2)) : popAt(p, t); if (k < .02 || p.t0 < S[0]) return; const s0 = p.side === 'M' ? 128 : 112, [x, sm] = BEAT.grow(p, SIDE[p.side], s0), a = t - p.at, y = Math.max(sm + 34, y0 - 430) + (p.side === 'M' ? -24 : 0) + Math.sin(LIFE * 1.5 + i) * 6 * (CALM ? 0 : 1); picture(c, p.id, x, y, sm, k, Math.sin(LIFE * 1.1 + i * 2) * .035 + (1 - k) * .25, LIFE, a); nameTag(c, ...SAID[p.id], x, y, sm, k, sm / s0, 999, LYRICS.tint(p.t0, T0));
    if (!CALM && a > 0 && a < .55) { const q = a / .55; for (let n = 0; n < 9; n++) { const an = n / 9 * TAU + .3 + i, d = sm * (1.02 + .5 * (1 - (1 - q) * (1 - q))); c.fillStyle = ['#ffd45e', '#ff8a72', '#ffffff', '#7cc0ff'][n % 4]; c.globalAlpha = 1 - q; c.beginPath(); c.arc(x + Math.cos(an) * d, y + Math.sin(an) * d, (n % 2 ? 8 : 5.5) * (1 - q * .6), 0, TAU); c.fill(); } c.globalAlpha = 1; } } });
  if (after > 0) endPictures(c);
}
// ---- after the tale: its words, floating over the family; the first one on the right, as one reads
let after = 0, hot = null, hotAt = -9; const TAG = () => H > 1550 ? .84 : .70, WORDS = Object.keys(VOICE.clips), OVER = i => { const hat = GR().b - 44 - 100, in0 = H > 1550 ? 70 : 14, one = Math.min(300, (hat - in0 - 4) / 3), r = clamp((one - TAG() * 80 - 14) / 2, 40, 90), row = Math.floor(i / 3); return [630 - (i % 3) * 240, in0 + r + row * one + ((i % 3) === 1 ? -4 : 4), r]; };
function endPictures(c) { WORDS.forEach((id, i) => { const [x, y, r] = OVER(i), a = after - .12 * i, k = a <= 0 ? 0 : CALM ? smooth(a / .3) : 1 - Math.exp(-a * 7.5) * Math.cos(a * 13), h = hot === id ? Math.max(0, 1 - (LIFE - hotAt) / .5) : 0; picture(c, id, x + Math.sin(LIFE * .7 + i * 1.9) * (CALM ? 0 : 7), y + Math.sin(LIFE * .9 + i * 1.3) * (CALM ? 0 : 9), r, k * (1 + Math.sin(h * Math.PI) * .16), Math.sin(LIFE * .8 + i) * .05, LIFE, hot === id ? LIFE - hotAt : 9); nameTag(c, VOICE.clips[id][2], VOICE.clips[id][3], x, y, r, k, TAG(), 232); }); }

// ---- the sound: one recording, one element, started inside the touch
au.preload = 'auto'; au.setAttribute('playsinline', ''); { const b = atob(SOUND), n = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) n[i] = b.charCodeAt(i); au.src = URL.createObjectURL(new Blob([n], { type: 'audio/mpeg' })); au.load(); }
let mode = 'start', est = 0, clipEnd = 0, lost = LYRICS.on, shown = ''; LYRICS.learn(id => SAID[id][0]); BEAT.stay(p => [SIDE[p.side], 0]); $('#lost').setAttribute('aria-pressed', lost > 0);   // start, play, pause, end
const ui = () => { stage.dataset.mode = mode; $('#go').setAttribute('aria-label', mode === 'pause' ? 'Continue' : 'Play'); lostText(); };
let word = -1; const say = $('#say'), sent = say.querySelector('p'), small = say.querySelector('small'), tip = $('#tip'); let line = null;
// the helper: the sentence, then its English too; a tap on a word stops the tale and says what the word means
const lostText = () => { const l = lost && (mode === 'play' || mode === 'pause') ? LYRICS.line(T) : null, key = lost + (l ? l.id : ''); if (key !== shown) { if (!l || !line || l.id !== line.id || !lost) word = -1; shown = key; line = l || null; stage.dataset.lost = lost; if (l) { LYRICS.put(say, sent, l, () => { sent.querySelectorAll('b').forEach(b => b.setAttribute('role', 'button')); small.textContent = l.en; small.hidden = lost < 2; }); } say.classList.toggle('on', !!l); } LYRICS.mark(T); tipOn(); };
const tipOn = () => { const b = line && word >= 0 ? sent.querySelector(`[data-i="${word}"]`) : null; sent.querySelectorAll('.hot').forEach(x => { if (x !== b) x.classList.remove('hot'); }); tip.classList.toggle('on', !!b && say.classList.contains('on')); if (!b || b.classList.contains('hot')) return; b.classList.add('hot'); tip.textContent = line.w[word][3]; const r = b.getBoundingClientRect(), s = say.getBoundingClientRect(), w = tip.offsetWidth, x = clamp(r.left + r.width / 2 - s.left - w / 2, 0, Math.max(0, s.width - w)); tip.style.left = x + 'px'; tip.style.top = (r.top - s.top - tip.offsetHeight - 6) + 'px'; };
function play() { word = -1; tipOn(); PLAY.ready(); SPEED.keep(); const p = au.play(); mode = 'play'; ui(); if (p && p.catch) p.catch(e => { if (e && e.name === 'AbortError') return; mode = T > 0 ? 'pause' : 'start'; ui(); }); }
function pause() { au.pause(); mode = 'pause'; ui(); }
function again() { MELT.at = -9; try { au.pause(); au.currentTime = 0; } catch (e) { } T = est = 0; BEAT.at(0); after = 0; hot = null; fresh(); play(); const v = $('#veil'); v.classList.remove('go'); void v.offsetWidth; v.classList.add('go'); }
stage.addEventListener('click', e => {
  if (e.target.closest('#out, #play')) return; const wd = e.target.closest('#say b'); if (wd && (mode === 'play' || mode === 'pause')) { const i = +wd.dataset.i; if (mode === 'play') pause(); word = word === i ? -1 : i; tipOn(); return; }
  if (e.target.closest('#lost')) { lost = LYRICS.next(); shown = '-'; lostText(); $('#lost').setAttribute('aria-pressed', lost > 0); return; }
  if (e.target.closest('#again')) return again();
  if (mode === 'start' || mode === 'pause') return play(); if (mode === 'play') return pause();
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 780, y = (e.clientY - r.top) / r.height * H; WORDS.forEach((id, i) => { const o = OVER(i); if (after > .12 * i + .1 && Math.hypot(x - o[0], y - o[1]) < o[2] * 1.18) { hot = id; hotAt = LIFE; const q = VOICE.clips[id]; clipEnd = q[1]; au.currentTime = q[0]; const p = au.play(); if (p && p.catch) p.catch(() => { }); } });
});
document.addEventListener('keydown', e => { if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); if (mode === 'play') pause(); else if (mode !== 'end') play(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

function size() {
  const r = stage.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.25) * SHARP.q, w = Math.round(r.width * d), h = Math.round(r.height * d), key = w + 'x' + h; if (key === sizeKey || !w || !h) return; sizeKey = key; cv.width = w; cv.height = h; K = w / 780; const nh = Math.round(h / K); if (Math.abs(nh - H) < 2 && SETS.out) return; H = nh;
  y0 = Math.round(clamp(H * .43, 470, 760)); top0 = Math.min(y0 + 560, H - 150); const k = clamp(K, .6, 1.2), mine = SETS = { out: outside(H, k, top0, y0) }, todo = [['dining', dining], ['kitchen', kitchen], ['door', threshold], ['old', (H, k) => oldBeach(k)]];
  const some = all => { if (mine !== SETS) return; while (todo.length) { const [n, f] = todo.shift(); mine[n] = f(H, k, top0, y0); if (!all) { setTimeout(some, 40); return; } } }; SETS_REST = () => some(true); if (mode === 'start' && !TAPPED && !window.__still) setTimeout(some, 60); else some(true);
}
let SETS_REST = () => { };
let last = 0, cost = 0, turned = false; window.__cost = [];
function frame(now) {
  if (window.KW_TALE_OFF) return; requestAnimationFrame(frame); if (window.__still) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (SHARP.look(dt, cost) || turned) { turned = false; size(); }
  if (mode === 'play') { const raw = au.currentTime; est += dt * SPEED.rate; if (Math.abs(raw - est) > .22 || au.paused) est = raw; else est += (raw - est) * .08; T = Math.max(T, BEAT.at(est)); if (T > 4) SETS_REST(); if (T >= END - .02 || au.ended) { T = END; au.pause(); mode = 'end'; ui(); } lostText(); }
  if (mode === 'end') { after += dt; if (hot && !au.paused && au.currentTime > clipEnd) au.pause(); }
  const q0 = performance.now(); for (let r = dt; r > .0001; r -= .017) step(Math.min(r, .017), mode === 'start' ? -.5 : T); draw(mode === 'start' ? -.5 : T); const q = cost = performance.now() - q0; window.__cost.push(q); if (window.__cost.length > 900) window.__cost.shift();
}
window.addEventListener('resize', () => { turned = true; }); size(); fresh(); ui(); requestAnimationFrame(frame);
// chosen in the list: it starts by itself, once all of its places are painted (painted later, they would stop the picture for a moment)
arrive(() => { SETS_REST(); play(); });
// for looking at any moment: everything is acted from the start up to there
/* (its times, and those of __to: the sound's) */ window.__at = (list, f) => { window.__still = 1; SETS_REST(); let t = 0; T = 0; LIFE = 3; after = 0; fresh(); return list.map(q => { while (t < q) { const d = Math.min(1 / 60, q - t + 1e-6); t += d; after = Math.max(0, t - BEAT.end); step(d, Math.min(BEAT.at(t), END)); } T = Math.min(BEAT.at(t), END); draw(T); return f ? f(t) : t; }); };
window.__see = () => ({ mode, T, a: au.currentTime, paused: au.paused, dur: au.duration, lost, after, hot, canvas: cv.width + 'x' + cv.height, words: WORDS.map((w, i) => { const o = OVER(i); return [w, o[0] / 780, o[1] / H, VOICE.clips[w]]; }) }); window.__to = t => { au.currentTime = est = t; T = BEAT.at(t); };
window.__end = () => { est = BEAT.end - .6; try { au.currentTime = est; } catch (e) { } T = BEAT.at(est); };
