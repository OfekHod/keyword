// The Greek course's own stories (stories.js el): one scene a sentence, then the question's
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, txt, star, sun, many, homeAt, heart, fig, INK, FIG, cloud, RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, BROWN, P, wall, room, view, win, home, bedroom, kitchen, street, houses, trainSide, station, inTrain, table, desk, stationOut,
    office, market, beach, hall, door, stairs, half, coffee, bag, suitcase, cake, bigcake, note$, coins, say, thinkB, bang, que, zz, sweat, notes, clock, alarm, bed, sofa, dark, warm, S, fc, no, dots, ok, lines, mob, box, car, fridge, lift, pizza, sleepB, present, hatP, towel, lying, REDS, book, tom, cross, seaPic, frame,
    mstall, heap, partyR, crowd, taxi, noteC, machine } = K, L1 = { legs: 1 };
  const block = (x, y, k, lit = -1, c = ['#ffffff', '#dfe6ee'], n = 5) => at(x, y, re(-130, -n * 66 - 40, 260, n * 66 + 40, 4, lin(c)) + re(-142, -n * 66 - 54, 284, 20, 4, '#3f8ee6') + many(n * 3, i => re(-104 + (i % 3) * 78, -n * 66 - 20 + Math.floor(i / 3) * 66, 50, 42, 4, i === lit ? '#ffd84f' : '#cdeefa', 'stroke="#9fb6c8" stroke-width="3"')) + re(-24, -44, 48, 44, 3, '#2f63a8'), k);
  // ======== who is drinking my frappé?
  const KA = { t: PINK, h: '#3a2620', girl: 1 }, B1 = P.BOSS;
  const frap = (x, y, k = 1, full = 1) => at(x, y, sh(0, 62, 40, 7) + ln('M10 40L26 -96', '#e8574d', 8) + (full ? pa('M-33 -36H33L26 54Q0 60 -26 54z', lin(['#b98352', '#7a4a28'])) + pa('M-36 -56H36L33 -26H-33z', '#fff2dc') + many(3, i => re(-20 + i * 14, -6 + (i % 2) * 18, 16, 16, 3, '#fff', 'opacity=".45"')) : ln('M-24 50Q0 56 24 50', '#b98352', 5)) + pa('M-38 -62H38L28 58Q0 64 -28 58z', '#dff2fb', 'opacity=".38"') + pa('M-38 -62H38L28 58Q0 64 -28 58z', 'none', 'stroke="#9fc3d6" stroke-width="4"'), k);
  const KIT = o => room('#dff3ee', '#c5e8df', '#e0c49a', '#b8935f') + win(60, 70, 150, 130, 'day') + o;
  K.put('el-a1-kaffee', [
    () => office() + desk(330, 330, 420, 150) + at(560, 250, re(-90, -70, 180, 116, 8, '#2f3650') + re(-80, -60, 160, 96, 3, lin(['#bfe6fa', '#7fbfe6'])) + re(-14, 46, 28, 26, 0, '#2f3650') + re(-46, 70, 92, 10, 4, '#2f3650')) + S(230, KA, 'happy', { R: [120, 40] }, 1.05, 262),
    () => KIT(fridge(580, 262, 1.1, 1, frap(0, 34, .8)) + S(220, KA, 'happy', { R: [120, 0] }, 1.02, 264) + frap(350, 236, 1)),
    () => KIT(fridge(580, 262, 1.1, 1, frap(0, 34, .8, 0)) + S(230, KA, 'surp', { L: [-56, -90], R: [56, -90] }, 1.04, 262) + clock(360, 100, 48, 10, 0) + que(370, 230, 90)),
    () => KIT(fridge(610, 262, 1.1) + S(200, KA, 'angry', { R: [130, -20] }, 1.04, 262) + noteC(400, 230, -5, frap(0, 6, .72) + no(0, 0, 54, 11), 1.25)),
    () => KIT(fridge(580, 262, 1.1, 1, frap(-28, 34, .8, 0) + noteC(34, 40, 6, dots(0, 0, .9, '#8b7a3a'), .5)) + S(210, KA, 'scared', { L: [-56, -90], R: [56, -90] }, 1.04, 262)),
    () => office() + desk(300, 350, 468, 150) + fig(530, 256, 1.08, B1, 'big', { L: [-90, 0], R: [80, -60] }) + frap(424, 262, 1) + noteC(150, 210, -6, at(-20, -10, heart(0, 0, .34, '#ef3f57')) + at(40, 16, re(-13, -13, 26, 26, 4, '#fff', 'stroke="#c9d3df" stroke-width="4"')) + txt('+', 14, 26, 30, '#8b7a3a'), 1.35)
  ], () => KIT(fridge(560, 262, 1.1, 1, frap(0, 34, .8, 0)) + que(300, 250, 200)));
  // ======== a flat with a sea view
  const NI = { t: ORG, h: '#3a2c26', beard: 1 };
  const flat = (n = 'day', pic = 1, o = '') => room(...(n === 'day' ? ['#f3ead8', '#e6d6b8', '#c39a6a', '#8f6a42'] : ['#8a86b0', '#a392a8', '#6b5a7c', '#43395a'])) + drop(re(300, 60, 330, 230, 8, '#fff')) + at(465, 175, pic ? seaPic(306, 206) : '') + ln('M465 72V278M312 175H618', '#fff', 9) + re(288, 286, 354, 16, 4, '#fff') + o;
  const opposite = (n = 'day') => `<rect width="${W}" height="${H}" fill="${view(n)}"/>` + re(90, 20, 588, 500, 4, lin(n === 'day' ? ['#f2e6d0', '#d8c39c'] : ['#c9a58c', '#9a7a70'])) + many(10, i => re(116 + (i % 2) * 460, 50 + Math.floor(i / 2) * 92, 60, 60, 4, i % 3 ? '#cdeefa' : '#ffd84f', 'stroke="#fff" stroke-width="4"')) + at(384, 230, drop(re(-180, -140, 360, 280, 4, '#fff')) + seaPic(340, 260) + many(4, i => ci([-168, 168, -168, 168][i], [-128, -128, 128, 128][i], 6, '#8b96aa')) + pa('M150 140L180 140L180 108z', '#c9d3df'));
  K.put('el-a1-wohnung', [
    () => street('day', 1) + block(560, 440, 1) + S(220, NI, 'think', { R: [70, -40] }, 1, 270) + mob(320, 210, .7, homeAt(0, 20, .26), 8) + que(420, 110, 90),
    () => home('day', { nowin: 1 }) + mob(500, 260, 2.6, at(0, -30, seaPic(70, 56)) + at(0, 34, homeAt(0, 16, .24)), 4) + S(200, NI, 'love', { R: [90, -20] }, 1.04, 262),
    () => home('day', { nowin: 1 }) + note$(430, 260, 2.4, -6) + txt('100€', 430, 160, 90, '#2f8f45') + S(170, NI, 'surp', { L: [-50, -90], R: [50, -90] }, 1.04, 262),
    () => street('day', 2) + block(610, 440, .9, 4) + g(fig(300, 280, 1, NI, 'big', { legs: 1, L: [-90, 0], R: [90, -40] }), 'rotate(9 300 280)') + lines(80, 260, 1.2),
    () => flat('day', 1, S(180, NI, 'surp', { R: [90, -50] }, 1.04, 262)),
    () => flat('day', 1, warm(465, 170, 260, .4) + S(180, NI, 'love', { L: [-90, -90], R: [80, -90] }, 1.06, 262) + at(290, 90, heart(0, 0, .4, '#ef3f57'))),
    () => flat('eve', 0, at(465, 175, re(-153, -103, 306, 206, 0, view('eve')) + seaPic(220, 150)) + pa('M300 60L210 90V320L300 290z', 'none', 'stroke="#fff" stroke-width="12"') + S(400, NI, 'think', {}, 1, 268)),
    () => opposite('eve') + fig(384, 470, 1, NI, 'surp', { L: [-54, -90], R: [54, -90] })
  ], () => flat('day', 1, S(180, NI, 'think', {}, 1.04, 262)) + que(690, 250, 190));
  // ======== Saturday at the market: what Kostas forgot
  const KO = { t: BLUE, h: '#4a3426', beard: 1 }, WF = { t: PURP, h: '#5a3024', girl: 1 }, C1 = P.KID, C2 = P.BOY, SV = { t: GREEN, h: '#b9aca0', beard: 1 };
  const melon = (x, y, k = 1) => at(x, y, sh(0, 58, 70, 9) + el(0, 0, 76, 60, rad(['#8fd06a', '#3f9a45', '#1f6a30'])) + many(5, i => ln(`M${-50 + i * 25} ${-40 + Math.abs(i - 2) * 9}q${(i - 2) * 6} 40 0 ${80 - Math.abs(i - 2) * 18}`, '#1f6a30', 6, 'opacity=".7"')), k);
  const slice = (x, y, k = 1, r = 0) => at(x, y, pa('M-50 -14H50A50 50 0 0 1 -50 -14z', '#3f9a45') + pa('M-43 -14H43A43 43 0 0 1 -43 -14z', '#eaf7d8') + pa('M-37 -14H37A37 37 0 0 1 -37 -14z', '#f0535a') + many(4, i => el(-20 + i * 13, -4 + (i % 2) * 10, 3, 5, '#3a2620')), k, r);
  const cuke = (x, y, k = 1) => at(x, y, re(-34, -10, 68, 20, 10, lin(['#7cc85a', '#2f8a3a'])), k), feta = (x, y, k = 1) => at(x, y, re(-30, -20, 60, 38, 4, lin(['#ffffff', '#dfe6ee'])) + ci(-10, -4, 3, '#cfd9e2') + ci(12, 6, 3, '#cfd9e2'), k);
  const veg = () => heap(i => i % 3 ? tom(0, 0, .9) : cuke(0, 0, .8)), SVs = (m, o = {}, x = 520, k = .95) => mstall(x, 300, k, fig(0, -46, .86, SV, m, o), veg() + '', '#3f8ee6');
  const bags = (x, y, k = 1) => at(x, y, bag(0, 0, .62, GREEN, at(0, -50, tom(-40, -6, 1) + tom(6, -14, 1) + cuke(46, -8, .8))), k);
  K.put('el-a1-markt', [
    () => market() + SVs('happy', {}, 580, .8) + S(140, C1, 'big', { R: [40, 10] }, .7, 336) + S(250, KO, 'big', {}, 1, 270) + S(360, C2, 'big', { L: [-40, 10] }, .7, 336),
    () => kitchen('day') + S(180, WF, 'happy', { R: [90, -50] }, 1.02, 264) + say(280, 14, 400, 190, tom(-136, 0, 1.5) + cuke(-56, 0, 1.1) + feta(34, 0, 1.3) + melon(128, 4, .75), 1),
    () => market() + S(384, KO, 'scared', { L: [-60, 10], R: [60, 10] }, 1.1, 258) + melon(384, 316, 1.4) + sweat(470, 110, 1.4) + bags(190, 420) + bags(590, 420),
    () => home('day') + g(door(130, 440, 1.15, TEAL, { open: 1 }), '') + S(300, KO, 'big', { L: [-80, -80], R: [80, -80] }, 1.04, 262) + melon(470, 420, .9) + bags(610, 420),
    () => home('day') + S(220, WF, 'think', { R: [60, -60] }, 1.02, 264) + S(600, KO, 'surp', {}, 1, 268) + say(300, 10, 220, 170, at(-46, 4, fig(0, 26, .46, C1, 'happy', { L: 0, R: 0 })) + at(20, 4, fig(0, 26, .46, C2, 'happy', { L: 0, R: 0 })) + txt('?', 78, 26, 64, '#8f66e8'), 1) + bags(410, 430, .8),
    () => market() + SVs('big', {}, 384, 1) + S(150, C1, 'big', { R: [50, -30] }, .84, 304) + slice(204, 270, .9, -10) + S(620, C2, 'big', { L: [-50, -30] }, .84, 304) + slice(566, 270, .9, 10)
  ], () => home('day') + S(200, KO, 'big', {}, 1.02, 264) + bags(350, 430) + melon(480, 420, .8) + que(610, 240, 200));
  // ======== surprise!
  const DI = { t: TEAL, h: '#4a2c20', girl: 1 };
  K.put('el-a1-geburtstag', [
    () => street('eve', 2) + homeAt(570, 380, 1.3) + S(220, DI, 'happy', {}, 1.02, 266) + bag(320, 420, .45, BROWN),
    () => home('night', { noframe: 1 }) + dark(.4) + door(150, 440, 1.2, TEAL, { open: 1 }) + S(190, DI, 'think', { R: [110, -30] }, .98, 276) + re(300, 210, 36, 50, 6, '#fff') + re(311, 222, 14, 24, 4, '#c9d3df') + [470, 580, 690].map((x, i) => at(x, 360 - i % 2 * 40, ci(-10, 0, 7, '#fff') + ci(10, 0, 7, '#fff') + ci(-10, 0, 3, INK) + ci(10, 0, 3, INK))).join(''),
    () => partyR(crowd('big', [80, 210, 560, 690], 296, .88, { L: [-70, -100], R: [70, -100] })) + S(384, DI, 'surp', { L: [-50, -90], R: [50, -90] }, .94, 280) + bigcake(384, 440, .8),
    () => partyR(crowd('big', [70, 200, 580, 706], 300, .84, { L: [-60, -100] })) + g(fig(384, 270, 1, DI, 'big', { legs: 1, L: [-80, -90], R: [90, -40], top: hatP(PINK) }), 'rotate(-7 384 300)') + notes(270, 110, 1.2) + notes(490, 100, 1.1, '#e23c6a') + cake(490, 240, .7),
    () => partyR(crowd('love', [70, 200, 580, 706], 300, .84)) + S(384, DI, 'love', { L: [-30, -20], R: [30, -20], top: hatP(PINK) }, 1, 270) + at(290, 110, heart(0, 0, .4, '#ef3f57')) + at(480, 120, heart(0, 0, .5, '#ef3f57')),
    () => partyR(crowd('surp', [70, 190, 590, 706], 300, .84)) + S(370, DI, 'shy', { R: [56, -30], top: hatP(PINK) }, 1.02, 264) + say(420, 14, 220, 170, K.cal(-88, -36, 92, 84) + txt('7', -42, 38, 46, '#e23c3c') + sun(56, 6, 26), 1)
  ], () => partyR(bigcake(384, 330, 1.4)) + que(610, 220, 200));
  // ======== at the last moment: the train to Thessaloniki
  const AR = { t: PURP, h: '#3a2a22' }, LD = P.OLDW || P.GRAN;
  K.put('el-a2-zug', [
    () => home('day', { nowin: 1 }) + S(210, AR, 'happy', { R: [70, 10] }, 1.04, 262) + thinkB(330, 30, 390, 260, at(-10, 24, fig(-60, 0, .62, P.BOSSW, 'happy') + desk(-150, 30, 300, 60)) + clock(120, -50, 40, 12, 0), 290, 150),
    () => bedroom('day') + at(60, 0, sleepB(230, 350, 1, AR, PURP, 'surp')) + bang(330, 170, 110) + clock(420, 150, 54, 8, 15) + thinkB(470, 226, 280, 170, trainSide(0, -20, .24) + txt('8:30', 0, 62, 44, '#e23c3c'), 400, 330),
    () => street('day', 2) + stationOut(600, 400, .85) + taxi(190, 390, .72) + g(fig(410, 290, .92, AR, 'scared', { legs: 1, L: [-90, -10], R: [90, -30] }), 'rotate(9 410 290)') + lines(300, 220, .8),
    () => station(trainSide(440, 250, .95, BLUE, [fc(FIG.T2), 0, 0, fc(FIG.T4)], { door: 40, open: 1 })) + S(170, AR, 'big', { R: [100, -50] }, .94, 280),
    () => station(trainSide(440, 250, .95, BLUE, [fc(FIG.T2), fc(AR, 'big'), 0, fc(FIG.T4)], { door: 40 })) + K.arrowG(415, 340, .5, 0, RED) + K.arrowG(545, 340, .5, 180, RED),
    () => inTrain('', 'day', { c: BLUE }) + fig(240, 262, 1.04, AR, 'big', { L: [-80, -80], R: [70, -40] }) + fig(610, 272, .96, LD, 'happy') + ok(400, 110, .9),
    () => inTrain('', 'day', { c: BLUE }) + fig(600, 266, 1, LD, 'big', { L: [-80, -40] }) + fig(190, 266, 1, AR, 'scared', { L: [-54, -90], R: [54, -90] }) + say(330, 20, 240, 170, K.arrowG(0, -34, .7, 180, GREEN) + cross(0, -34, .8) + K.arrowG(0, 40, .7, 0, RED), 0)
  ], () => station(trainSide(680, 250, .95, BLUE, [fc(AR, 'big')])) + K.arrowG(170, 130, .9, 180, GREEN) + K.arrowG(170, 210, .9, 0, RED) + que(170, 370, 150));
  // ======== the first day: the parking space
  const SO = { t: RED, h: '#5a3020', girl: 1 }, DR = { t: STEEL, h: '#b9b2aa', beard: 1, spec: 1 }, OLDC = ['#c9b48a', '#a58c5c', '#7a6540'];
  const firm = (x, y, k) => at(x, y, re(-180, -330, 360, 330, 6, lin(['#cfe3f0', '#8fb0c8'])) + many(12, i => re(-152 + (i % 4) * 80, -306 + Math.floor(i / 4) * 78, 58, 52, 4, '#f4fbff')) + re(-46, -70, 92, 70, 4, '#3a4a68'), k);
  const slot = (x, y, w = 330) => ln(`M${x - w / 2} ${y}L${x - w / 2 - 40} ${y + 90}M${x + w / 2} ${y}L${x + w / 2 + 40} ${y + 90}`, '#fff', 8) + txt('P', x, y + 74, 64, '#fff', 'opacity=".8"');
  K.put('el-a2-job', [
    () => street('day', 2) + firm(530, 410, 1) + S(200, SO, 'happy', { R: [70, -60] }) + bag(290, 430, .42, BROWN),
    () => street('eve', 1) + homeAt(150, 330, 1) + car(430, 380, 1.15, RED, { f: fc(SO, 'scared') }) + clock(620, 100, 56, 6, 30),
    () => street('day', 2) + firm(384, 320, .8) + slot(420, 390, 260) + car(640, 390, .8, OLDC, { f: fc(DR, 'happy') }) + car(150, 390, .8, RED, { f: fc(SO, 'surp') }) + K.arrowG(470, 340, .7, 180, RED),
    () => street('day', 2) + car(300, 360, 1.55, RED, { f: at(0, 6, fc(SO, 'angry', .66)) }) + say(420, 60, 240, 150, bang(-50, 6, 100) + K.knock(40, 0, 1.1), 1),
    () => street('day', 3) + car(150, 330, .7, RED) + g(fig(430, 280, .98, SO, 'scared', { legs: 1, L: [-90, 0], R: [90, -30] }), 'rotate(10 430 280)') + lines(250, 240, 1) + clock(640, 100, 58, 9, 20) + sweat(500, 160),
    () => office() + fig(520, 250, 1.08, DR, 'surp') + desk(330, 350, 400, 150) + S(160, SO, 'scared', { L: [-54, -90], R: [54, -90] }) + thinkB(260, 20, 190, 120, car(0, 10, .36, OLDC), 210, 120),
    () => office() + fig(520, 250, 1.08, DR, 'big', { L: [-90, -40] }) + desk(330, 350, 400, 150) + S(150, SO, 'shy') + say(230, 10, 220, 160, re(-46, -52, 92, 92, 12, '#2f63d8') + txt('P', 0, 22, 78, '#fff') + at(70, -40, heart(0, 0, .22, '#ef3f57')), 0)
  ], () => street('day', 2) + car(260, 360, 1.15, OLDC) + que(610, 240, 210));
  // ======== a holiday by the sea: Dad and his book
  const PB = { t: BLUE, h: '#5a3a26', beard: 1 }, MA = { t: PINK, h: '#4a2c20', girl: 1 }, BO = { t: GREEN, h: '#5a3a24' }, { RSK, redsun } = K.sunburnt;
  const cyc = (x, y, k, c = 0) => at(x, y, re(-60, -80, 120, 80, 4, lin(['#ffffff', '#dfe8f2'])) + (c ? pa('M-40 -80A40 44 0 0 1 40 -80z', lin(BLUE)) : '') + re(-14, -40, 28, 40, 3, '#2f7fd0') + re(24, -56, 22, 22, 3, '#2f7fd0'), k);
  const swim = (x, y, L, m) => `<g ${clip(re(x - 80, y - 200, 160, 200, 0, '#000'))}>` + fig(x, y + 34, .62, L, m, { L: [-70, -40], R: [70, -40] }) + '</g>' + ln(`M${x - 66} ${y}q22 -12 44 0t44 0t44 0`, '#fff', 7);
  const napper = (red = 0, bk = 1) => towel(330, 420, 480, ORG) + lying(240, 400, 1.15, PB, { bare: 1, s: red ? REDS : undefined, over: bk ? book(94, -22, .86, 6, RED) : '' });
  K.put('el-a2-meer', [
    () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + sun(660, 80, 34) + pa('M300 260L420 150L600 260z', '#c9b48a') + [[380, 262, .5, 1], [440, 250, .46], [500, 262, .5, 1], [550, 262, .4]].map(a => cyc(...a)).join('') + re(0, 260, W, 260, 0, lin(['#3fa7dc', '#2b83c0'])) + many(12, i => ln(`M${(i * 131) % W} ${290 + (i * 47) % 200}q18 -9 36 0t36 0`, '#fff', 5, 'opacity=".6"')) + at(230, 380, pa('M-200 0H190L150 70H-160z', lin(['#ffffff', '#cfdae6'])) + re(-130, -60, 230, 62, 8, '#fff') + many(5, i => re(-116 + i * 44, -46, 30, 26, 4, '#7fbfe6')) + re(30, -112, 40, 54, 4, '#2f7fd0') + ln('M-190 20H176', '#2f7fd0', 8)) + many(3, i => fig(150 + i * 66, 300, .42, [PB, MA, BO][i], 'big')),
    () => beach() + cyc(220, 370, 2.4, 1) + at(220, 200, drop(re(-70, -24, 140, 40, 6, '#2f7fd0')) + txt('HOTEL', 0, 8, 30, '#fff')) + S(480, PB, 'love', {}, .8, 312) + S(590, BO, 'big', { R: [60, -90] }, .66, 340),
    () => half(beach() + re(0, 150, W, 380, 0, lin(['#4fb2e2', '#2b83c0'])) + swim(110, 320, PB, 'big') + swim(280, 380, BO, 'big'), beach() + towel(610, 430, 260, PINK) + g(lying(500, 410, .72, MA), '') + K.umbrella(560, 300, 1, RED)),
    () => beach() + redsun(630, 80, 44) + napper(0) + zz(270, 290, 1.1, '#8f66e8'),
    () => beach() + redsun(630, 80, 44) + S(300, Object.assign({}, PB, { t: RSK, s: REDS }), 'surp', { L: [-90, -60], R: [90, -60] }, 1.12, 260) + txt('=', 490, 330, 70, INK) + tom(610, 310, 2.6),
    () => beach() + fig(384, 262, 1.25, Object.assign({}, PB, { t: RSK, s: REDS }), 'shy', { legs: 1, L: [-104, 20], R: [104, 20], front: re(-34, -14, 68, 54, 4, '#fff1df') }) + S(120, BO, 'big', { R: [70, -20] }, .74, 324) + S(640, MA, 'big', { L: [-60, -20] }, .84, 304),
    () => beach() + book(384, 250, 3.6, -5, RED, at(0, 14, sun(0, 0, 10)) + at(32, 14, ok(0, 0, .24))) + S(110, BO, 'big', { R: [80, -20] }, .8, 312)
  ], () => beach() + fig(300, 262, 1.2, Object.assign({}, PB, { t: RSK, s: REDS }), 'think', { legs: 1, front: re(-34, -14, 68, 54, 4, '#fff1df') }) + que(600, 250, 200));
  // ======== the move: the building next door
  const AN = { t: GOLD, h: '#6a3420', girl: 1 }, F = [FIG.T1, FIG.T5, FIG.T6, FIG.T7], MN = { t: STEEL, h: '#4a4038', beard: 1 }, carry = { legs: 1, L: [-34, 0], R: [34, 0] };
  const flatIn = (o = '') => home('night', { noframe: 1 }) + sofa(200, 350, .72, RED) + box(640, 430, .9) + box(630, 350, .7) + o;
  K.put('el-a2-umzug', [
    () => street('day', 1) + block(540, 440, 1.02, 1) + txt('5', 372, 120, 76, '#e23c3c') + S(210, AN, 'big', { R: [80, -100] }) + box(310, 446, .75) + box(90, 446, .7),
    () => street('day', 1) + F.map((L, i) => S(100 + i * 130, L, 'big', i % 2 ? { R: [60, -100] } : { L: [-60, -100] }, .9, 286)).join('') + S(670, AN, 'love', { L: [-70, -60] }, .92, 282),
    () => stairs() + g(sofa(490, 210, .66, RED), 'rotate(-34 490 210)') + fig(310, 326, .82, F[0], 'scared', { legs: 1, R: [90, -60] }) + fig(620, 116, .8, F[1], 'scared', { L: [-70, 50] }) + fig(190, 344, .8, F[2], 'sad', carry) + box(190, 358, .68) + fig(80, 344, .8, F[3], 'sad', carry) + box(80, 358, .68) + txt('30', 110, 110, 76, '#e23c3c'),
    () => flatIn(fig(110, 290, .78, F[0], 'sleep') + fig(210, 290, .78, F[2], 'sleep') + fig(310, 290, .78, F[1], 'sleep') + S(480, AN, 'sleep', {}, .96, 276) + clock(380, 90, 46, 8, 0) + zz(260, 130, .9)),
    () => flatIn(g(door(610, 440, 1.25, PURP, { open: 1 }), '') + S(610, MN, 'surp', { L: [-50, 60], R: [50, 60] }, .92, 284) + suitcase(540, 440, .6) + suitcase(690, 440, .6, GREEN) + fig(110, 390, .74, F[0], 'big') + fig(230, 396, .74, AN, 'surp') + fig(350, 392, .74, F[2], 'surp') + pizza(230, 460, 1.1)),
    () => flatIn(S(560, MN, 'angry', { L: [-90, -40], R: [80, -60] }, 1.04, 264) + say(260, 10, 260, 170, sofa(-30, 0, .3, RED) + txt('?', 92, 28, 76, '#e23c3c'), 0) + S(200, AN, 'scared', {}, .96, 276)),
    () => `<rect width="${W}" height="${H}" fill="${view('eve')}"/>` + re(0, 440, W, 80, 0, '#7a8296') + block(210, 446, .98, 1) + block(560, 446, .98, 1, ['#ffe2c0', '#ecc08a']) + cross(210, 116, 1.2) + ok(560, 116, 1) + K.arrowG(384, 230, .9, 0, GREEN) + fig(384, 400, .62, AN, 'shy', { legs: 1 })
  ], () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + re(0, 440, W, 80, 0, '#7a8296') + block(170, 446, .95) + block(598, 446, .95, -1, ['#ffe2c0', '#ecc08a']) + que(384, 250, 190) + fig(384, 410, .56, AN, 'think', { legs: 1 }));
  Object.assign(K, { block, firm, flatIn, melon, slice });
};
