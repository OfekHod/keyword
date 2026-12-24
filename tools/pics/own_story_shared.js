// The stories told in several courses (storypics.js SHARE): the singing bus driver, the coffee in the office, the broken finger;
// and more props for the courses' own stories (own_story_<course>.js).
// (a colour made by lin or rad lives for one picture only: whatever uses one is a function, never a constant)
const LV = require('./lv.js');
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, gloss, txt, digits, cloud, star, sun, tear, ring, many, homeAt, heart, clockF, fig, paper, check, INK, FIG,
    RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, WATER, GREY, BROWN, P, cap, view, wall, room, home, bedroom, kitchen, houses, street, office, clinic, desk, table, inBus, bus, half, frame, door,
    coffee, say, thinkB, bang, que, zz, sweat, notes, clock, bed, arrowG, hand, dark, warm, letter, beach, zoom } = K;
  // ======== short ways to say it
  const S = (x, L, m = 'happy', o = {}, k = .95, y = 268) => fig(x, y, k, L, m, Object.assign({ legs: 1 }, o));   // someone standing
  const fc = (L, m = 'happy', k = .5) => at(0, -20, fig(0, 44, k, L, m, { L: 0, R: 0 }));   // a face in a bus's window
  const burst = (r1, r2, n, f, o = '') => `<path d="${many(n * 2, i => { const a = i * Math.PI / n - 1.4, q2 = i % 2 ? r2 : r1 * (i % 4 ? 1 : .86); return (i ? 'L' : 'M') + (Math.cos(a) * q2).toFixed(1) + ' ' + (Math.sin(a) * q2).toFixed(1); })}z" fill="${f}" stroke-linejoin="round" ${o}/>`;
  const knock = K.knock = (x, y, k = 1) => at(x, y, burst(52, 28, 9, '#ef4b45', 'stroke="#ef4b45" stroke-width="6"') + burst(38, 20, 9, '#ffd84f') + burst(18, 9, 9, '#fff'), k);   // a bang on the wall
  // a market stall with its seller in full view: who stands behind, what lies on it
  const mstall = (x, y, k, who, goods, c = '#e8574d') => at(x, y, sh(0, 176, 250, 16) + re(-214, -250, 12, 420, 3, '#8a5a30') + re(202, -250, 12, 420, 3, '#8a5a30') + many(8, i => pa(`M${-240 + i * 60} -262H${-180 + i * 60}V-222Q${-210 + i * 60} -194 ${-240 + i * 60} -222z`, i % 2 ? '#fff' : c)) + re(-244, -276, 488, 18, 6, c) + who + goods + drop(re(-226, 34, 452, 136, 8, lin(WOOD))) + many(7, i => ln(`M${-160 + i * 60} 44V160`, '#8a5a30', 3, 'opacity=".5"')), k);
  const heap = f => many(2, s => many(5, i => at((s ? 1 : -1) * 146 + (i % 3 - 1) * 42 + (i > 2 ? 21 : 0), 14 - (i > 2 ? 34 : 0), f(s * 5 + i)))) + many(4, i => at(-66 + i * 44, 20, f(i + 2)));
  const no = (x, y, r = 40, w = 12) => at(x, y, `<circle r="${r}" fill="none" stroke="#e23c3c" stroke-width="${w}"/>` + ln(`M${-r * .7} ${-r * .7}L${r * .7} ${r * .7}`, '#e23c3c', w));
  const dots = (x, y, k = 1, c = '#8b96aa') => at(x, y, ci(-26, 0, 9, c) + ci(0, 0, 9, c) + ci(26, 0, 9, c), k);
  const ok = (x, y, k = 1) => at(x, y, ci(0, 0, 40, lin(GREEN)) + at(0, 0, check(13, '#fff'), .55), k);
  const T = (h, m, x = 660, y = 90, r = 56) => clock(x, y, r, h, m);
  const lines = (x, y, k = 1, c = '#fff') => LV.lv('sl', at(x, y, ln('M0 -40H70M-14 0H70M0 40H70', c, 9), k), x, y);   // speed
  const mob = (x, y, k = 1, s = '', r = 0, c = '#dff2fb') => at(x, y, drop(re(-46, -84, 92, 168, 16, '#2a3048')) + re(-38, -70, 76, 136, 6, c) + ci(0, 76, 4, '#8b96aa') + s, k, r);   // a phone
  const box = (x, y, k = 1, c = ['#e3ac6e', '#cf9253', '#b57a3f']) => at(x, y, sh(0, 54, 66, 10) + drop(re(-60, -48, 120, 98, 5, lin(c, 20))) + re(-12, -48, 24, 44, 0, '#f6dcb2', 'opacity=".8"') + ln('M-60 -48H60', '#9a6b38', 4), k);
  const car = (x, y, k = 1, c = BLUE, o = {}) => LV.lv('vh', at(x, y, sh(0, 78, 210, 16) + drop(pa('M-206 60V10Q-206 -14 -176 -18L-120 -26L-76 -84Q-68 -94 -52 -94H60Q76 -94 86 -82L128 -24L186 -12Q208 -6 208 18V60z', lin(c))) + pa('M-96 -26L-64 -76H-8V-26z', '#d8f0fa') + pa('M8 -26V-76H56Q64 -76 70 -68L100 -26z', '#d8f0fa') + (o.f ? `<g ${clip('<path d="M8 -26V-76H56Q64 -76 70 -68L100 -26z"/>')}>` + at(46, -48, o.f, .8) + '</g>' : '') + ln('M0 -24V52', '#000', 3, 'opacity=".2"') + ci(198, 14, 9, '#fff3b8') + ci(-116, 60, 34, '#2f3650') + ci(-116, 60, 15, '#aab6c8') + ci(116, 60, 34, '#2f3650') + ci(116, 60, 15, '#aab6c8'), k), x, y + 90 * k);
  const fridge = (x, y, k = 1, open = 0, inn = '') => at(x, y, sh(0, 212, 110, 14) + drop(re(-84, -200, 168, 410, 14, lin(['#ffffff', '#dfe7ee', '#b9c6d3']))) + (open ? re(-70, -120, 140, 316, 8, lin(['#eefaff', '#c5e4f0'])) + ln('M-70 -20H70M-70 90H70', '#9fc0cf', 6) + inn + pa('M-84 -128L-176 -108V226L-84 204z', lin(['#f4f8fb', '#c3cfdb'])) : ln('M-84 -80H84', '#aab8c6', 5) + ln('M-60 -160V-110M-60 -50V40', '#8b98a8', 9)), k);
  const lift = (x, y, k = 1, o = {}) => at(x, y, re(-100, -258, 200, 260, 6, lin(['#8f9bb0', '#6a7690'])) + re(-84, -218, 168, 220, 3, o.open ? lin(['#fff3cc', '#f2c987']) : lin(['#e2e8f0', '#b2bdcc'])) + (o.open ? (o.s || '') : ln('M0 -218V2', '#6a7690', 5)) + re(-44, -250, 88, 24, 5, '#2a3048') + pa('M-22 -232L-10 -246L2 -232z', '#ffd24a') + pa('M4 -244H28L16 -231z', '#6a7690') + ci(122, -108, 9, '#ffd24a') + (o.sign ? drop(at(0, -118, re(-52, -34, 104, 68, 5, '#fff6d8') + pa('M0 -24L26 20H-26z', '#ffc53a', 'stroke="#d98613" stroke-width="4" stroke-linejoin="round"') + txt('!', 0, 15, 30, INK), 1, -5)) : ''), k);
  const pizza = (x, y, k = 1) => at(x, y, sh(0, 26, 92, 12) + el(0, 12, 90, 30, lin(['#e0a052', '#b26d2a'])) + el(0, 6, 78, 23, '#ffd56a') + many(6, i => el([-46, -16, 18, 46, -4, 28][i], [4, -6, -6, 4, 14, 14][i], 11, 6, '#d8402f')) + many(4, i => el([-30, 4, 34, 0][i], [12, 4, 4, -10][i], 5, 3, '#4c9a45')), k);
  const sleepB = (x, y, k, L, c, m = 'sleep') => bed(x, y, k, at(-126, -8, fig(0, 60, .72, L, m, { L: 0, R: 0 })), c);   // someone in bed
  const present = (x, y, k = 1, c = PINK) => at(x, y, sh(4, 50, 54, 9) + drop(re(-46, -22, 92, 70, 6, lin(c)) + re(-52, -36, 104, 22, 6, lin(c))) + re(-9, -36, 18, 84, 0, '#fff2c4') + ln('M0 -38q-34 -32 -38 -8q10 12 38 8q34 -32 38 -8q-10 12 -38 8', '#ffe08a', 9), k);
  const balloons = (x, y, k = 1) => LV.lv('bl', at(x, y, [[-40, -20, RED], [40, -26, BLUE], [0, -62, GOLD]].map(([a, b, c]) => ln(`M${a} ${b + 34}Q${a / 2} 60 0 110`, '#8b96aa', 2.5) + el(a, b, 30, 36, rad([[c[0], 0], [c[1], .55], [c[2], 1]])) + gloss(a - 10, b - 14, 6, 9)).join(''), k), x, y + 110 * k);
  const confetti = (n = 26, y1 = 260) => many(n, i => at((i * 137 + 40) % W, (i * 71 + 16) % y1, re(-6, -4, 13, 8, 2, [RED, BLUE, GOLD, GREEN, PINK, PURP][i % 6][1]), 1, i * 47));
  const garland = (y = 20) => ln(`M0 ${y}Q192 ${y + 70} 384 ${y + 10}T768 ${y}`, '#fff', 4) + many(11, i => { const x = 34 + i * 70, t = x / W, yy = y + 8 + Math.sin(t * 2 * Math.PI) * 20 + 12; return pa(`M${x - 20} ${yy}h40l-20 34z`, [RED, GOLD, TEAL, PINK, BLUE][i % 5][1]); });
  const hatP = (c = PINK) => pa('M-34 -104L0 -180L34 -104z', lin([c[1], c[2]])) + ci(0, -182, 11, '#ffd24a');   // a party hat (top:)
  const sunhat = pa('M-86 -84Q0 -122 86 -84Q60 -72 0 -72T-86 -84z', '#eec46e') + pa('M-46 -92Q-46 -146 0 -146T46 -92Q0 -108 -46 -92z', '#ffdf92');
  const scarf = c => pa('M-48 44Q0 66 48 44V62Q0 86 -48 62z', c[1]) + re(18, 60, 20, 48, 6, c[2]);
  const thermo = (x, y, r = -30) => at(x, y, re(-4, -5, 58, 10, 5, '#fff', 'stroke="#b9c4d4" stroke-width="2"') + re(8, -2, 30, 4, 2, '#e23c3c'), 1, r);
  const music = (x, y, k = 1, c) => notes(x, y, k, c);
  const signP = (x, y, w, h, s) => drop(re(x - w / 2, y - h / 2, w, h, 8, '#fff8e2')) + `<rect x="${x - w / 2 + 6}" y="${y - h / 2 + 6}" width="${w - 12}" height="${h - 12}" rx="5" fill="none" stroke="#c98f52" stroke-width="4"/>` + at(x, y, s);
  const towel = (x, y, w, c = RED) => pa(`M${x - w / 2} ${y}L${x + w / 2 - 20} ${y - 10}L${x + w / 2} ${y + 26}L${x - w / 2 + 10} ${y + 40}z`, lin([c[0], c[1]])) + many(4, i => ln(`M${x - w / 2 + 30 + i * w / 5} ${y}l12 36`, '#fff', 8, 'opacity=".7"'));
  // someone lying on the beach, the head to the left: c, the skin
  const lying = (x, y, k, L, o = {}) => { const s = o.s || ['#ffe0c0', '#f3b68a'], b = o.t || L.t; return at(x, y, sh(60, 44, 190, 14, .3) + ln('M150 14H290M150 34H280', s[1], 24) + ln('M20 40L70 48', s[1], 20) + pa('M20 -18Q90 -44 160 -14L176 38Q90 52 20 38z', lin(o.bare ? s : b)) + (o.bare ? pa('M120 -26Q150 -26 176 -8L186 42Q150 50 116 46z', lin(L.t)) : '') + at(-24, 6, `<g ${clip(re(-80, -120, 160, 142, 0, '#000'))}>` + fig(0, 44, .72, Object.assign({}, L, { s: s }), o.m || 'sleep', { L: 0, R: 0 }) + '</g>', 1, -62) + (o.over || ''), k); };
  const REDS = ['#ff9a86', '#e2503f'];   // sunburnt
  const book = (x, y, k = 1, r = 0, c = TEAL, s = '') => at(x, y, drop(re(-52, -36, 104, 72, 6, lin([c[1], c[2]]))) + re(-46, -30, 92, 60, 3, lin(c)) + re(-36, -20, 72, 14, 3, '#fff', 'opacity=".85"') + s, k, r);
  const broom = (x, y, k = 1, r = 0) => at(x, y, ln('M0 -180V40', '#a06a3e', 10) + pa('M-34 40H34L46 104H-46z', lin(GOLD)) + ln('M-20 60V100M0 60V100M20 60V100', '#c98613', 4), k, r);
  const crate = (x, y, k, c = RED, n = 8, f) => at(x, y, many(n, i => at(-66 + (i % 5) * 33 + (i > 4 ? 16 : 0), -20 - (i > 4 ? 26 : 0), f ? f(i) : ci(0, 0, 19, rad(c)) + gloss(-6, -7, 5, 3))) + drop(re(-92, -14, 184, 60, 5, lin(WOOD))) + ln('M-86 6H86M-86 26H86', '#8a5a30', 3, 'opacity=".5"'), k);
  const tom = (x, y, k = 1) => at(x, y, ci(0, 0, 24, rad(['#ff8a70', '#e2402f', '#a82318'])) + star(0, -19, 13, '#4c9a45') + gloss(-9, -7, 6, 4), k);
  const lamp0 = (x, y, k = 1) => at(x, y, ln('M0 0V-150', '#4a4f66', 9) + ci(0, -160, 60, rad([['#fff3b0@.6', 0], ['#fff3b0@0', 1]], .5, .5, .5)) + pa('M-28 -150L-18 -190H18L28 -150z', '#4a4f66') + re(-20, -152, 40, 8, 3, '#ffe9a0'), k);
  const cross = (x, y, k = 1) => at(x, y, ln('M-24 -24L24 24M24 -24L-24 24', '#e23c3c', 14), k);
  const seaPic = (w, h) => `<g ${clip(re(-w / 2, -h / 2, w, h, 2, '#000'))}>` + re(-w / 2, -h / 2, w, h, 0, lin(['#a9e0fb', '#eafaf6'])) + ci(w * .26, -h * .24, h * .12, '#ffd143') + re(-w / 2, 0, w, h / 2, 0, lin(['#2f97d6', '#6cc8ea'])) + many(4, i => ln(`M${-w * .4 + i * w * .22} ${h * .14 + (i % 2) * h * .16}q10 -6 20 0t20 0`, '#fff', 4, 'opacity=".8"')) + at(-w * .14, h * .02, pa('M-30 6H30L20 22H-20z', '#e8574d') + pa('M-2 2V-48L26 -2z', '#fff') + pa('M-6 2V-40L-24 -2z', '#ffe6b8'), h / 190) + '</g>';
  Object.assign(K, { mstall, heap, burst, S, fc, no, dots, ok, T, lines, mob, box, car, fridge, lift, pizza, sleepB, present, balloons, confetti, garland, hatP, sunhat, scarf, thermo, signP, towel, lying, REDS, book, broom, crate, tom, lamp0, cross, seaPic });
  // ======== the singing bus driver: he, his morning passenger, a colleague
  const D = { t: BLUE, h: '#5a3a22' }, G = P.GRAN, C2 = { t: STEEL, h: '#b98a4a', beard: 1 }, dcap = { top: cap() };
  const wheel = (x, y) => at(x, y, ln('M0 0L-50 110', '#4a5068', 14) + ring(46, '#2f3650', 12) + ln('M-44 0H44', '#2f3650', 9) + ci(0, 0, 12, '#2f3650'), 1);
  const bseat = (x, y, c = TEAL) => re(x - 74, y - 100, 148, 210, 30, lin(c)) + re(x - 90, y + 80, 180, 54, 18, lin([c[1], c[2]]));
  K.put('bus', [
    () => street('day', 1) + bus(376, 320, 1.22, RED, [fc(FIG.T2, 'happy'), 0, fc(FIG.T5, 'happy')], { driver: at(0, -14, fig(0, 44, .5, D, 'big', { L: 0, R: 0, top: cap() })) }) + lines(20, 250, .8),
    () => street('eve', 2) + bus(470, 320, 1.2, RED, [], { driver: at(0, -14, fig(0, 44, .5, D, 'happy', { L: 0, R: 0, top: cap() })) }) + fig(120, 300, .86, G, 'happy', { legs: 1, R: [96, -40] }) + clock(120, 90, 60, 7, 0),
    () => `<rect width="${W}" height="${H}" fill="${lin(['#a9d97a', '#7fb858'])}"/>` + `<ellipse cx="384" cy="270" rx="290" ry="160" fill="none" stroke="#6b7284" stroke-width="58"/><ellipse cx="384" cy="270" rx="290" ry="160" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="22 18"/>` + homeAt(300, 320, .5) + homeAt(470, 330, .44) + at(384, 240, ci(-30, 0, 26, '#4f9a45') + ci(20, -6, 32, '#5cab4e')) + at(94, 250, ln('M0 60V-60', '#4a4f66', 8) + ci(0, -70, 30, '#ffd34a') + txt('H', 0, -58, 34, '#2f8f45')) + at(690, 250, ln('M0 60V-60', '#4a4f66', 8) + ci(0, -70, 30, '#ffd34a') + txt('H', 0, -58, 34, '#2f8f45')) + bus(360, 104, .52, RED, [fc(G, 'big', .52)]) + arrowG(560, 420, .8, 172, GOLD) + arrowG(590, 150, .7, 34, GOLD),
    () => half(bedroom('day') + g(sleepB(330, 350, .98, D, TEAL, 'sick'), '') + thermo(236, 330, 10) + sweat(120, 220), inBus('') + wheel(500, 330) + bseat(650, 330) + fig(640, 250, .92, C2, 'meh', { L: [-110, 60], top: cap(['#8b96aa', '#4a5568']) }), 384),
    () => inBus('') + bseat(170, 330) + fig(170, 270, .98, G, 'sad', { R: [60, 40] }) + say(250, 40, 190, 150, notes(-26, 26, .9) + no(6, 0, 52)) + wheel(510, 340) + bseat(630, 330) + fig(620, 262, 1, D, 'surp', { top: cap(), L: [-96, 70] }),
    () => inBus('') + bseat(180, 330) + fig(180, 270, .98, G, 'love', { L: [-30, -30], R: [50, -30] }) + wheel(500, 340) + bseat(620, 330) + fig(610, 262, 1.02, D, 'big', { top: cap(), L: [-96, 70], R: [90, -70] }) + notes(330, 130, 1.3) + notes(420, 210, 1, '#e23c6a') + notes(280, 230, .9, '#2f8f45') + at(150, 80, heart(0, 0, .3, '#ef3f57')),
    () => inBus('') + bseat(384, 330) + fig(384, 262, 1.08, G, 'angry', { L: [-100, -50], R: [100, -50] }) + notes(130, 180, 1.4) + no(150, 150, 74, 16) + notes(610, 180, 1.4) + no(630, 150, 74, 16)
  ], () => street('eve', 2) + bus(330, 340, 1.1, RED, [fc(G, 'big')], { driver: at(0, -14, fig(0, 44, .5, D, 'happy', { L: 0, R: 0, top: cap() })) }) + que(670, 240, 210));
  // ======== who drinks the coffee in the office?
  const LI = { t: TEAL, h: '#8a4a24', girl: 1 }, B1 = P.BOSS, mug = (x, y, k, o = {}) => coffee(x, y, k, Object.assign({ c: RED }, o));
  const steam = (x, y, k = 1) => LV.lv('st', at(x, y, ln('M-16 0q-12 -18 0 -34t0 -34M16 0q-12 -18 0 -34t0 -34', '#fff', 8, 'opacity=".8"'), k), x, y, { k });
  const kit = n => g(kitchen(n), '');
  const noteC = (x, y, r = 0, s, k = 1) => at(x, y, drop(re(-76, -60, 152, 120, 4, '#fff6b8')) + s, k, r);
  const cNo = () => at(-4, 0, coffee(0, 4, .8, { c: RED })) + no(0, 0, 50, 11), thx = at(0, -6, heart(0, 0, .36, '#ef3f57')) + ln('M-46 40H46', '#8b7a3a', 5);
  K.put('kaffee', [
    () => office() + desk(330, 330, 420, 150) + at(560, 250, re(-90, -70, 180, 116, 8, '#2f3650') + re(-80, -60, 160, 96, 3, lin(['#bfe6fa', '#7fbfe6'])) + re(-14, 46, 28, 26, 0, '#2f3650') + re(-46, 70, 92, 10, 4, '#2f3650')) + fig(250, 270, 1.05, LI, 'happy', { legs: 1, R: [110, 40] }),
    () => kit('day') + fig(190, 262, 1.04, LI, 'happy', { legs: 1, R: [150, 6] }) + mug(384, 236, 1.05) + steam(384, 190, .8),
    () => kit('day') + mug(480, 224, 1.5, { empty: 1 }) + clock(650, 224, 44, 9, 0) + fig(190, 262, 1.04, LI, 'surp', { legs: 1, L: [-60, -80], R: [80, -70] }) + que(330, 120, 100),
    () => kit('day') + mug(660, 226, 1.1) + steam(660, 176, .8) + noteC(480, 206, -4, cNo(), 1.15) + fig(190, 262, 1.04, LI, 'angry', { legs: 1, R: [180, -10] }) + at(384, 250, ln('M0 0L36 -40', '#f0a030', 12) + ln('M-6 8L0 0', INK, 8)),
    () => kit('day') + noteC(620, 206, 5, at(0, -4, dots(0, 0, 1.1, '#8b7a3a')), 1.1) + mug(430, 224, 1.3, { empty: 1 }) + fig(170, 262, 1.04, LI, 'scared', { legs: 1, L: [-50, -90], R: [50, -90] }),
    () => office() + desk(300, 350, 468, 150) + fig(530, 256, 1.08, B1, 'big', { L: [-90, 10], R: [80, -60] }) + mug(424, 268, .95) + steam(424, 224, .7) + noteC(150, 210, -6, thx, 1.35) + at(690, 120, heart(0, 0, .3, '#ef3f57')),
    // Katya writes on the cup itself
    () => kit('day') + mug(470, 190, 2.2) + at(462, 194, no(0, 0, 32, 9)) + fig(170, 262, 1.04, LI, 'angry', { legs: 1, R: [170, -40] }) + at(352, 200, ln('M0 0L-30 -36', '#f0a030', 12) + ln('M0 0L6 8', INK, 8)),
    () => kit('day') + mug(470, 190, 2.2, { empty: 1 }) + at(462, 194, dots(0, 0, .9, '#fff')) + fig(170, 262, 1.04, LI, 'scared', { legs: 1, L: [-50, -90], R: [50, -90] })
  ], () => kit('day') + mug(400, 220, 1.6, { empty: 1 }) + que(600, 200, 190) + fig(170, 262, 1.02, LI, 'think', { legs: 1 }));
  // ======== everything hurts: the finger is broken
  const bandage = (x, y, k = 1, r = 0) => at(x, y, pa('M-14 40V-46Q-14 -62 0 -62T14 -46V40z', lin(['#ffe0c0', '#f3b68a'])) + re(-18, -34, 36, 50, 8, '#fff') + ln('M-18 -20L18 -28M-18 -4L18 -12M-18 12L18 4', '#c9d3df', 4), k, r);
  const fist = (x, y, k = 1) => at(x, y, sh(0, 130, 90, 12) + pa('M-70 20Q-76 110 -20 120H40Q80 112 76 30V-6H-70z', lin(['#ffe0c0', '#f3b68a'])) + re(22, -30, 30, 64, 14, '#f3b68a') + re(-14, -36, 32, 68, 15, '#f8c49a') + re(-84, 20, 60, 34, 17, '#f8c49a') + bandage(-44, -40, 1.35), k);
  const bolt = (x, y, k = 1) => knock(x, y, k * .8);
  const fingers = (id, doc, man) => K.put(id, [
    () => clinic() + g(door(140, 440, 1.15, TEAL, { open: 1 }), '') + fig(270, 268, 1, man, 'sad', { legs: 1, L: [-40, 20] }) + desk(500, 350, 268, 140) + fig(640, 250, .95, doc, 'happy', {}) + desk(500, 350, 268, 140),
    () => clinic() + fig(384, 262, 1.1, man, 'cry', { legs: 1, L: [-110, -40], R: [110, -40] }) + bolt(300, 110, .8) + bolt(480, 120, .7) + bolt(270, 330, .8) + bolt(500, 340, .8) + bolt(330, 440, .6),
    () => clinic() + fig(384, 268, 1.12, man, 'cry', { legs: 1, R: [44, -92] }) + bolt(450, 130, 1.1) + ln('M500 90L540 60M510 140H560M490 60L500 20', '#ef4b45', 8),
    () => clinic() + g(fig(384, 250, 1.12, man, 'cry', { legs: 1, R: [56, 120] }), 'rotate(7 384 300)') + bolt(420, 400, 1.1) + ln('M480 370L520 350M490 410H540', '#ef4b45', 8),
    () => clinic() + fig(384, 262, 1.12, man, 'cry', { legs: 1, R: [6, 60] }) + bolt(400, 336, 1.1) + ln('M480 310L520 290M490 350H540', '#ef4b45', 8),
    () => clinic() + fig(620, 268, 1, man, 'scared', { legs: 1, L: [-130, -10] }) + fig(230, 268, 1.02, doc, 'think', { legs: 1, R: [130, -20] }) + at(410, 236, ci(0, 0, 58, '#dff4fb', 'opacity=".7"') + ring(58, '#4a4f66', 12) + ln('M-42 42L-84 86', '#4a4f66', 16) + at(4, 6, pa('M-16 50V-30Q-16 -46 0 -46T16 -30V50z', lin(['#ffb7a0', '#e8705a'])) + ln('M-8 -28q8 -6 16 0', '#fff', 4) + ln('M-14 10l10 -8l8 10l12 -10', '#c8281f', 5))),
    () => clinic() + fig(384, 262, 1.1, man, 'surp', { legs: 1 }) + ok(474, 130, .8) + ok(300, 320, .8) + ok(470, 400, .8) + fig(120, 300, .84, doc, 'big', { legs: 1, R: [96, -40] }),
    () => clinic() + fist(384, 250, 1.35) + bolt(200, 130, .9) + fig(660, 320, .8, man, 'shy', { legs: 1 }) + fig(110, 320, .8, doc, 'big', { legs: 1, R: [80, -60] })
  ], () => clinic() + fig(300, 262, 1.1, man, 'sad', { legs: 1, L: [-90, -30], R: [90, -30] }) + que(590, 270, 210));
  fingers('finger', P.DOC, { t: ORG, h: '#4a3a2c' });
  K.fingers = fingers; K.clinic = clinic; K.fist = fist; K.mug = mug; K.steam = steam; K.noteC = noteC; K.wheel = wheel; K.bseat = bseat; K.bolt = bolt;
};
