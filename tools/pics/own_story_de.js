// The German course's own stories (stories.js de): one scene a sentence, then the question's
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, gloss, txt, cloud, star, sun, tear, many, homeAt, heart, fig, check, INK, FIG, pot, tree,
    RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, WATER, BROWN, P, cap, wall, room, view, win, curtains, rug, home, bedroom, kitchen, street, houses, trainSide, station, inTrain, cafe, table, desk, stationOut, shop, office,
    market, stall, clinic, beach, hall, door, stairs, half, thirds, coffee, togo, bread, bag, suitcase, cake, bigcake, note$, coins, say, thinkB, bang, que, zz, sweat, notes, knock, moonNight, clock, alarm, bed, sofa, tv, flowers, apple, guitar, letter, dark, warm, zoom, path,
    S, fc, no, dots, ok, lines, mob, box, car, fridge, lift, pizza, sleepB, present, balloons, confetti, garland, hatP, sunhat, signP, towel, book, lamp0, cross, seaPic, mug, steam } = K, L1 = { legs: 1 };
  // ======== Hallo, Nachbar!
  const FE = { t: GREEN, h: '#6a4426' }, SA = { t: GOLD, h: '#8a3a22', girl: 1 }, NB = { t: PURP, h: '#4a4652', girl: 1, bun: 1 };
  const telly = (x, y, k) => tv(x, y, k, re(-120, -72, 240, 136, 0, '#5ab8e8') + star(0, 0, 40, '#ffd34a') + notes(-70, 20, .8, '#fff') + notes(50, 20, .8, '#fff'));
  const evening = (o = '') => home('night', { noframe: 1 }) + sofa(230, 370, .9, TEAL) + telly(620, 330, .95) + warm(620, 320, 190, .35) + o;
  const two = (a, b, oa = {}, ob = {}) => fig(160, 280, .92, FE, a, oa) + fig(306, 280, .92, SA, b, ob);
  const bangs = (x, y) => knock(x, y, 1) + knock(x + 56, y + 80, .8) + knock(x - 16, y + 150, .9);
  K.put('de-a1-wohnung', [
    () => home('day') + box(660, 430, .9) + box(610, 350, .7) + S(230, FE, 'big', { R: [80, -100] }) + S(400, SA, 'big', { L: [-60, -100] }) + warm(300, 160, 200, .4),
    () => evening(two('surp', 'surp')) + bangs(420, 70) + bang(480, 190, 90),
    () => evening(two('happy', 'big', {}, { R: [90, -70] })) + bangs(690, 40) + say(390, 40, 170, 130, at(0, 6, heart(0, 0, .5, '#ef3f57')), 1),
    () => evening('') + fig(150, 290, .92, FE, 'big') + S(440, SA, 'big', { L: [-90, -80], R: [60, 30] }, 1, 262) + knock(330, 170, 1.2) + knock(290, 90, .8),
    () => half(home('night', { nowin: 1, noframe: 1 }) + S(200, NB, 'angry', { R: [130, -60] }, 1) + clock(90, 90, 44, 9, 0), home('eve', { nowin: 1, noframe: 1 }) + S(560, SA, 'big', { L: [-120, -60] }, 1)) + knock(340, 190, 1) + knock(430, 190, 1) + knock(340, 290, .7) + knock(430, 290, .7),
    () => shop() + many(9, i => at(104 + i * 70, 86, re(-18, -30, 36, 48, 5, lin([RED, TEAL, GOLD, BLUE, PURP][i % 5])))) + many(9, i => at(104 + i * 70, 194, ci(0, 0, 19, rad([GOLD, RED, GREEN, ORG][i % 4])))) + S(150, FE, 'happy') + S(300, SA, 'surp', { R: [90, -60] }) + S(600, NB, 'meh', { L: [-40, 60] }) + bag(510, 400, .5, RED, ''),
    () => shop() + S(240, SA, 'big', { R: [100, -90] }, 1.05, 262) + say(340, 40, 220, 150, knock(-50, 0, .8) + at(44, 6, heart(0, 0, .44, '#ef3f57')), 1) + S(650, NB, 'angry', {}, .9, 280),
    () => shop() + S(560, NB, 'angry', { L: [-110, -80], R: [90, -80] }, 1.08, 262) + say(180, 30, 270, 180, telly(0, 10, .5) + ln('M-90 -40l-24 -14M-96 0h-28M90 -40l24 -14M96 0h28', '#e23c3c', 9), 0) + S(110, SA, 'shy', {}, .8, 300),
    () => shop() + S(560, NB, 'angry', { L: [-80, -110], R: [80, -110] }, 1.08, 262) + say(170, 30, 280, 180, knock(-70, 0, .9) + knock(0, 0, .9) + knock(70, 0, .9), 0) + S(110, SA, 'scared', {}, .8, 300) + S(230, FE, 'shy', {}, .78, 304)
  ], () => half(home('night', { nowin: 1, noframe: 1 }) + S(210, NB, 'angry', { R: [120, -60] }, 1), home('night', { nowin: 1, noframe: 1 }) + telly(590, 330, .9)) + knock(350, 180, 1) + que(560, 150, 130));
  // ======== ein müder Arzt
  const MX = { t: RED, h: '#3e2c22' }, DR = P.DOC;
  const strum = (n) => at(n, 0, guitar(0, 330, .8, 58));
  K.put('de-a1-arzt', [
    () => home('day') + S(330, MX, 'sleep', { L: [-40, -92], R: [40, -92] }, 1.08, 262) + knock(430, 110, .7) + knock(240, 120, .6) + zz(480, 200, 1, '#8f66e8') + clock(640, 330, 50, 10, 30),
    () => clinic() + S(200, MX, 'sleep', {}, 1) + S(500, DR, 'sleep', { R: [60, 20] }, 1.02) + zz(270, 120, .9, '#8f66e8') + zz(560, 110, .9, '#8f66e8'),
    () => clinic() + S(170, DR, 'think', { R: [70, 0] }, 1) + S(600, MX, 'sleep', {}, 1) + say(270, 40, 220, 150, sleepB(0, 6, .4, MX, BLUE), 0) + clock(384, 330, 66, 4, 0) + zz(660, 120, .8, '#8f66e8'),
    () => bedroom('night') + warm(300, 260, 260, .3) + clock(430, 130, 50, 2, 0) + S(260, MX, 'big', { L: [-90, 20], R: [40, 70], front: guitar(14, 70, .7, 62) }, 1.05, 262) + notes(410, 260, 1.2, '#ffe27a') + notes(120, 150, 1, '#ffb0c8') + notes(520, 330, .9, '#a8e0ff'),
    () => clinic() + zoom(fig(384, 262, 1, DR, 'think', { R: [30, -70] }), 1.5, 384, 200) + say(560, 60, 170, 130, homeAt(0, 40, .4), 0),
    () => `<rect width="${W}" height="${H}" fill="${view('night')}"/>` + moonNight + re(150, 40, 468, 460, 8, lin(['#e8c9a0', '#c79a68'])) + re(130, 24, 508, 26, 5, '#9a5a3a') + re(186, 70, 396, 170, 8, '#5a5f9a') + re(186, 280, 396, 180, 8, '#ffe2a8') + re(150, 252, 468, 16, 0, '#9a6b3a') + g(sleepB(384, 150, .72, DR, TEAL, 'angry'), '') + `<g ${clip(re(186, 280, 396, 180, 8, '#000'))}>` + fig(384, 400, .8, MX, 'big', { L: [-80, 20], R: [36, 64], front: guitar(14, 66, .7, 62) }) + '</g>' + notes(480, 360, 1) + notes(270, 350, .9) + ln('M340 270V232M384 270V226M428 270V232', '#e23c3c', 8),
    () => clinic() + S(150, DR, 'big', { R: [110, -20] }, 1) + signP(400, 200, 220, 230, at(0, -14, guitar(-6, 24, .5, 30) + no(0, 0, 70, 13)) + clock(76, 78, 26, 10, 0)) + S(620, MX, 'shy', {}, 1)
  ], () => clinic() + S(300, DR, 'sleep', {}, 1.1, 262) + zz(390, 100, 1.1, '#8f66e8') + que(600, 270, 200));
  // ======== nur ein Apfel
  const GP = P.GRANDPA, MI = P.KID;
  const BE = Object.assign({}, P.SELL, { t: TEAL }), apples = () => K.heap(i => apple(0, 0, .85, i % 3 === 1 ? GREEN : RED)), stand = (x, y, k, who, m, o, more) => K.mstall(x, y, k, fig(0, -46, .86, who, m, o || {}), apples() + (more || ''));
  K.put('de-a1-markt', [
    () => market() + stand(520, 300, .82, BE, 'happy') + g(fig(180, 300, .92, GP, 'big', { legs: 1, R: [60, 70] }), '') + ln('M236 370L262 492', '#6b3f20', 10) + ln('M30 320H80M20 370H90', '#fff', 8),
    () => market() + stand(500, 300, .9, BE, 'love') + S(170, GP, 'love', { R: [96, -30] }) + apple(272, 236, 1.2) + clock(384, 60, 44, 11, 0) + at(320, 130, heart(0, 0, .26, '#ef3f57')),
    () => market() + S(230, MI, 'think', { R: [70, -50] }, .86, 296) + S(560, GP, 'surp', {}, 1.02, 262) + say(250, 30, 270, 170, many(10, i => apple(-90 + (i % 5) * 45, i > 4 ? 34 : -20, .72)), 1),
    () => market() + S(520, GP, 'big', { L: [-90, -60] }, 1.05, 262) + S(150, MI, 'surp', {}, .86, 296) + say(180, 30, 250, 170, re(-88, -56, 176, 112, 10, '#fff', 'stroke="#c9d3df" stroke-width="4"') + re(-88, -56, 176, 26, 8, '#e8574d') + many(10, i => cross(-66 + (i % 5) * 33, i > 4 ? 36 : -6, .42)), 0),
    () => market() + S(330, GP, 'sad', { R: [40, 20] }, 1.05, 262) + thinkB(430, 30, 270, 220, fig(0, 60, .72, BE, 'happy') + at(80, -40, heart(0, 0, .24, '#ef3f57')), 390, 150) + S(140, MI, 'sad', {}, .84, 300),
    () => market() + stand(384, 300, 1.02, BE, 'happy', { R: [110, -60] }) + signP(610, 210, 150, 110, apple(0, 4, 1.4)) + star(690, 140, 20, '#ffc53a') + star(530, 140, 14, '#ffc53a'),
    () => market() + ln('M384 380V500', '#8a5a30', 20) + signP(384, 230, 460, 300, apple(-110, 6, 2.4) + txt('=', 0, 34, 90, INK) + at(116, 20, g(fig(0, 0, .72, FIG.T3 || FIG.T1, 'happy', { L: 0, R: 0 }), ''))),
    () => market() + signP(200, 160, 310, 230, apple(-84, 4, 1.5) + txt('+', -20, 24, 60, INK) + coffee(54, 6, .8, { c: RED }) + clock(110, -66, 32, 4, 0)) + S(420, GP, 'love', { R: [70, -40] }, .98) + S(620, BE, 'shy', { L: [-60, -30] }, .98) + at(520, 130, heart(0, 0, .5, '#ef3f57'))
  ], () => market() + S(260, GP, 'love', { R: [90, -20] }, 1.05, 262) + apple(364, 246, 1.5) + que(590, 270, 210));
  // ======== die falsche Tür
  const PA = { t: BLUE, h: '#8a5a2e' }, WE = P.GRAN, FR = [FIG.T1, FIG.T4, FIG.T6, FIG.T7];
  const party = (o = '') => room('#ffe2ec', '#ffc3d6', '#c98a5f', '#93603a') + garland(16) + confetti() + o;
  const crowd = (m, x0 = 120, dx = 150, y = 300, k = .86) => FR.map((L, i) => fig(x0 + i * dx, y + (i % 2) * 14, k, L, m, { legs: 1, top: hatP([PINK, GREEN, GOLD, TEAL][i]) })).join('');
  K.put('de-a1-geburtstag', [
    () => home('day') + S(300, PA, 'sad', { R: [70, -20] }, 1.05, 262) + mob(400, 236, .8, txt('0', 0, 22, 70, '#e23c3c'), 8) + at(600, 330, txt('30', 0, 40, 120, '#8f66e8')),
    () => kitchen('night') + dark(.18) + warm(330, 200, 260, .5) + K.lamp(330, 30, 1, ORG) + fig(330, 280, .98, PA, 'sad', { R: [70, 40] }) + table(330, 392, .9) + bread(410, 356, .55),
    () => half(home('night', { noframe: 1, nowin: 1 }) + S(220, PA, 'surp', { R: [60, -90] }, 1.02), party('') + g(fig(500, 300, .8, FR[0], 'big', { legs: 1, L: [-60, -100], R: [60, -100], top: hatP(PINK) }) + fig(660, 306, .8, FR[1], 'big', { legs: 1, L: [-60, -100], R: [60, -100], top: hatP(GREEN) }), '')) + notes(350, 150, 1.2) + notes(300, 90, .9, '#e23c6a'),
    () => hall() + door(560, 440, 1.3, PURP) + notes(660, 190, 1.1) + notes(440, 150, 1) + S(260, PA, 'think', { R: [110, -40] }, 1, 262) + ln('M80 330H140M70 380H150', '#fff', 8),
    () => hall() + door(500, 446, 1.42, PURP, { open: 1 }) + g(fig(500, 280, .95, WE, 'big', { legs: 1, L: [-90, -10], top: hatP(GOLD) }), '') + cake(400, 254, .8) + S(170, PA, 'surp', {}, .98) + notes(640, 120, 1),
    () => party(crowd('big', 130, 170, 290, .92)) + flowers(210, 330, 1) + present(384, 400, 1) + present(560, 410, .9, TEAL),
    () => party(crowd('shy', 230, 145, 300, .82)) + at(0, 0, FR.map((L, i) => ci(230 + i * 145 - 22, 236 + (i % 2) * 14, 13, '#ff4a3a', 'opacity=".5"') + ci(230 + i * 145 + 22, 236 + (i % 2) * 14, 13, '#ff4a3a', 'opacity=".5"')).join('')) + S(84, PA, 'surp', { L: [-40, -90], R: [50, -90] }, .86, 290),
    () => hall() + door(420, 446, 1.42, PURP, { open: 1 }) + S(420, WE, 'big', { L: [-110, 0], R: [80, -80], top: hatP(GOLD) }, 1, 268) + S(150, PA, 'big', { R: [90, 10] }, .98) + confetti(16, 200) + arrowTo(270, 390),
    () => party(balloons(100, 130, 1.1) + balloons(680, 120, 1)) + table(384, 380, 1.1) + bigcake(384, 310, .9, 5) + S(170, WE, 'love', { R: [70, -80], top: hatP(GOLD) }, .95, 276) + S(600, PA, 'big', { L: [-60, -100], R: [60, -100], top: hatP(BLUE) }, .95, 276)
  ], () => hall() + door(200, 440, 1.25, BLUE) + door(560, 440, 1.25, PURP) + notes(640, 160, 1) + que(384, 230, 170));
  function arrowTo(x, y) { return K.arrowG(x, y, .8, 0, GOLD); }
  // ======== der Mann im Café
  const LE = { t: PINK, h: '#a5482a', girl: 1 }, MB = { t: STEEL, h: '#4a3a30', beard: 1 };
  const cafeTwo = (a, b, over = '', oa = {}, ob = {}) => cafe() + fig(220, 278, 1, LE, a, oa) + fig(560, 278, 1, MB, b, ob) + table(390, 396, 1.05) + coffee(320, 366, .62) + coffee(470, 366, .62, { c: TEAL }) + over;
  K.put('de-a2-zug', [
    () => home('day', { nowin: 1 }) + S(260, LE, 'happy', { R: [70, 20] }, 1.05, 262) + thinkB(410, 30, 310, 220, desk(-110, 26, 220, 60) + fig(0, -4, .6, P.BOSS, 'happy') + desk(-110, 26, 220, 60), 350, 150),
    () => bedroom('day') + sleepB(300, 350, 1.15, LE, PINK) + zz(230, 160, 1.1, '#8f66e8') + alarm(640, 340, 1.1, 9, 0) + sun(605, 130, 30),
    () => station(trainSide(620, 250, .92, RED, [0, 0, fc(FIG.T2)])) + lines(300, 180, 1) + S(170, LE, 'scared', { L: [-60, -60], R: [110, -70] }, .98, 276) + bang(300, 330, 90),
    () => cafe() + clock(400, 160, 60, 10, 30) + S(230, LE, 'meh', { L: [-40, 60] }, 1.05, 262) + table(560, 380, .9) + coffee(560, 348, .7) + steam(560, 310, .7),
    () => cafeTwo('big', 'big', say(270, 30, 120, 90, dots(0, 0, .8, '#e23c6a'), 1) + say(400, 60, 120, 90, dots(0, 0, .8, '#3f8ee6'), 0), { R: [80, -20] }, { L: [-80, -20] }),
    () => cafeTwo('evil', 'big', say(250, 20, 230, 160, fig(0, 50, .62, P.BOSS, 'sleep') + zz(54, -30, .8, '#8f66e8'), 1), { R: [70, -50] }, { L: [-60, 40], R: [60, -100] }),
    () => street('day', 2) + at(470, 420, re(-190, -360, 380, 360, 6, lin(['#cfe3f0', '#8fb0c8'])) + many(12, i => re(-160 + (i % 4) * 84, -330 + Math.floor(i / 4) * 80, 62, 54, 4, '#f4fbff')) + re(-44, -92, 88, 92, 4, '#3a4a68') + ln('M0 -92V0', '#8fb0c8', 4)) + S(200, LE, 'happy', { R: [80, -30] }, .95, 280) + clock(90, 90, 58, 2, 0),
    () => office() + fig(520, 250, 1.08, MB, 'big', { R: [80, -90] }) + desk(330, 350, 400, 150) + mug(430, 320, .7) + S(160, LE, 'scared', { L: [-56, -90], R: [56, -90] }, 1) + bang(300, 120, 110)
  ], () => cafe() + fig(520, 278, 1.05, { t: MB.t, h: MB.h, beard: 1 }, 'wink') + table(520, 396, .95) + coffee(520, 366, .7) + que(230, 260, 220));
  // ======== der erste Tag
  const BN = { t: GREEN, h: '#6a4224' }, CO = [FIG.T3, FIG.T5, FIG.T6], CB = P.BOSSW;
  const pc = (x, y, k = 1, s = '') => at(x, y, re(-80, -110, 160, 104, 8, '#2f3650') + re(-70, -100, 140, 84, 3, lin(['#bfe6fa', '#7fbfe6'])) + at(0, -58, s) + re(-12, -6, 24, 10, 0, '#2f3650') + re(-40, 2, 80, 8, 4, '#2f3650'), k);
  const floors = (sel) => at(384, 470, re(-230, -440, 460, 440, 6, lin(['#d8e6f0', '#a5bed0'])) + many(3, r => re(-214, -424 + r * 142, 428, 124, 4, r === sel ? '#fff0b8' : '#7f9ab0') + ln(`M-230 ${-290 + r * 142}H230`, '#6d889e', 10)));
  K.put('de-a2-job', [
    () => street('day', 2) + at(520, 420, re(-170, -370, 340, 370, 6, lin(['#cfe3f0', '#8fb0c8'])) + many(12, i => re(-144 + (i % 4) * 76, -340 + Math.floor(i / 4) * 84, 56, 56, 4, '#f4fbff')) + re(-44, -84, 88, 84, 4, '#3a4a68')) + S(200, BN, 'happy', { L: [-50, -100] }, .98, 276) + bag(290, 440, .42, BROWN),
    () => office() + S(180, BN, 'scared', { L: [-20, 30], R: [20, 30] }, 1) + sweat(240, 120) + S(420, CO[0], 'big', { L: [-60, -80] }, .94) + S(560, CO[1], 'big', { R: [60, -80] }, .94) + S(690, CO[2], 'happy', {}, .92),
    () => office() + fig(384, 262, 1, BN, 'big') + desk(180, 350, 420, 150) + pc(280, 350, .8, ln('M-30 10L-8 -10L8 4L34 -20', '#2f8f45', 7)) + S(90, CO[0], 'happy', { R: [70, 0] }, .92, 284) + coffee(420, 324, .6) + cake(520, 332, .8) + S(680, CO[1], 'big', { L: [-90, 20] }, .92, 284),
    () => office({ n: 'night' }) + dark(.16) + warm(420, 250, 220, .45) + fig(330, 262, 1.02, BN, 'happy', { R: [90, 60] }) + desk(200, 350, 460, 150) + pc(480, 350, 1, ln('M-46 -20H46M-46 0H30M-46 20H40', '#fff', 7)) + many(5, i => re(236, 330 - i * 12, 76, 10, 2, i % 2 ? '#fff' : '#e3ebf3')) + clock(650, 270, 44, 7, 0),
    () => office({ n: 'night' }) + S(250, CB, 'big', { R: [100, -90] }, 1.04, 262) + S(560, BN, 'love', {}, 1) + say(330, 30, 170, 130, ok(0, 0, 1.1), 1),
    () => office({ n: 'night' }) + S(230, CB, 'think', { R: [40, -60] }, 1.06, 262) + S(570, BN, 'surp', {}, 1) + say(300, 26, 190, 150, que(0, 6, 90, PURP), 1),
    () => `<rect width="${W}" height="${H}" fill="${view('eve')}"/>` + floors(0) + fig(384, 124, .5, BN, 'scared', { L: [-60, -90], R: [60, -90] }) + cross(540, 104, 1) + many(4, i => re(210 + i * 26, 130, 18, 30, 2, '#7a9ab4')),
    () => `<rect width="${W}" height="${H}" fill="${view('eve')}"/>` + floors(1) + at(0, 0, [230, 320, 450, 540].map((x, i) => fig(x, 270, .5, FR[i], i % 2 ? 'sad' : 'meh')).join('')) + clock(384, 220, 24, 7, 0) + fig(384, 124, .46, BN, 'shy') + K.arrowG(650, 180, .9, 90, RED),
    () => office({ n: 'night' }) + S(260, CB, 'big', { R: [110, -30] }, 1.05, 262) + note$(400, 210, 1, -10) + note$(420, 180, 1, 4) + note$(436, 150, 1, 14) + S(610, BN, 'big', { L: [-60, -90], R: [60, -90] }, 1)
  ], () => office({ n: 'night' }) + S(240, CB, 'think', { R: [40, -60] }, 1.05, 262) + S(420, BN, 'shy', {}, .96) + que(620, 250, 200));
  // ======== wo ist das Meer?
  const ME = { t: BLUE, h: '#7a4526' }, DA = { t: ORG, h: '#5a3a24', beard: 1 }, SI = { t: PINK, h: '#c07a34', girl: 1 }, MU = { t: TEAL, h: '#7a3f26', girl: 1 };
  const mud = many(9, i => el(90 + (i * 173) % 640, 290 + (i * 47) % 190, 60, 7, '#cfa566', 'opacity=".6"')) + many(4, i => at(120 + i * 180, 460 - i % 2 * 60, star(0, 0, 11, '#f08a5a')));
  const cabin = (x, y, k) => homeAt(x, y, k);
  K.put('de-a2-meer', [
    () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + sun(660, 80, 34) + K.hills2 + re(0, 330, W, 190, 0, '#7a8296') + ln('M0 420H768', '#fff', 7, 'stroke-dasharray="46 34"') + car(384, 370, 1.35, RED, { f: fig(0, 40, .5, DA, 'big', { L: 0, R: 0 }) }) + suitcase(330, 210, .5, BLUE) + suitcase(420, 212, .48, GREEN) + lines(60, 330, 1),
    () => home('eve', { nowin: 1 }) + fig(180, 290, .96, DA, 'love', { R: [70, 20] }) + fig(330, 300, .9, MU, 'big') + desk(120, 390, 520, 120) + at(540, 270, re(-160, -120, 320, 220, 10, '#2f3650') + seaPic(296, 194) + at(-80, 50, homeAt(0, 24, .4))),
    () => beach({ dry: 1 }) + mud + S(170, ME, 'surp', {}, .7, 330) + S(290, DA, 'surp', { L: [-40, -90], R: [50, -90] }, .8, 310) + S(410, MU, 'surp', {}, .76, 318) + S(520, SI, 'think', {}, .6, 350) + que(650, 180, 110),
    () => beach({ dry: 1 }) + mud + S(240, SI, 'think', { R: [60, -60] }, 1, 266) + thinkB(370, 30, 330, 220, at(0, 10, at(-60, 0, fig(0, 20, .7, { t: PURP, h: '#4a8a4a' }, 'evil', { R: [100, 0] })) + ln('M34 -40L80 30', '#ff6a5a', 9) + pa('M50 30H140L128 76H62z', lin(WATER)) + ln('M96 30L128 -50', '#fff', 7)), 320, 170),
    () => beach({ dry: 1 }) + mud + S(384, DA, 'angry', { L: [-110, -60], R: [110, -60] }, 1.08, 262) + say(480, 30, 190, 140, note$(0, 0, 1.1, -6), 1) + S(110, SI, 'scared', {}, .6, 350) + S(650, MU, 'shy', {}, .78, 316),
    () => beach({ dry: 1, n: 'eve' }) + mud + car(330, 390, 1.3, RED) + S(640, DA, 'evil', { R: [70, -90] }, .86, 300) + signP(120, 220, 110, 100, txt('P', 0, 26, 74, '#2f63d8')),
    () => beach() + re(0, 330, W, 190, 0, lin(['#4fb2e2', '#2b83c0'])) + many(9, i => ln(`M${i * 100 - 20} ${356 + i % 3 * 40}q18 -10 36 0t36 0`, '#fff', 6, 'opacity=".7"')) + car(400, 340, 1.25, RED) + re(0, 372, W, 150, 0, '#2f97d6', 'opacity=".72"') + many(8, i => ln(`M${i * 110 - 40} ${386 + i % 2 * 50}q20 -11 40 0t40 0`, '#fff', 7, 'opacity=".85"')) + fig(90, 330, .6, DA, 'scared', { L: [-50, -100], R: [50, -100] }) + pa('M0 420Q90 380 190 430V512H0z', lin(['#ffe9b8', '#eabf78']))
  ], () => beach({ dry: 1 }) + mud + car(300, 380, 1.2, RED) + que(620, 270, 210));
  // ======== oben unter dem Dach
  const JU = { t: PURP, h: '#c0622e', girl: 1 }, F1 = FIG.T1, F2 = FIG.T5, F3 = FIG.T7, LL = { t: BROWN, h: '#b9b2aa', spec: 1 }, NW = { t: GOLD, h: '#5a3424', girl: 1 };
  const tall = (x, y, k, lit = 5) => at(x, y, re(-120, -330, 240, 330, 4, lin(['#ffd9a0', '#e8a86a'])) + pa('M-140 -326L0 -430L140 -326z', lin(RED)) + ci(0, -364, 22, '#ffe27a') + many(15, i => re(-96 + (i % 3) * 72, -306 + Math.floor(i / 3) * 56, 46, 38, 4, '#cdeefa', 'stroke="#fff" stroke-width="4"')) + re(-22, -26, 44, 26, 3, '#7a4a28'), k);
  const attic = (n = 'eve') => room('#ffe2bd', '#f2b98a', '#b98357', '#80532f') + pa(`M0 0H210L0 300z`, lin(['#c98f5a', '#a06a3c'])) + pa(`M768 0H558L768 300z`, lin(['#c98f5a', '#a06a3c'])) + win(320, 60, 130, 110, n);
  K.put('de-a2-umzug', [
    () => street('day', 1) + tall(540, 440, 1) + arrowUp(384, 120) + S(200, JU, 'big', { R: [90, -100] }, .96, 280) + box(310, 440, .8) + box(100, 446, .7),
    () => hall() + S(230, LL, 'meh', { L: [-90, -40], R: [90, -40] }, 1.05, 262) + S(600, JU, 'surp', {}, .98) + say(320, 30, 190, 150, lift(0, 66, .5) + no(0, 6, 62, 13), 1),
    () => stairs() + g(sofa(470, 214, .72, RED), 'rotate(-34 470 214)') + fig(280, 330, .84, F1, 'scared', { legs: 1, R: [90, -60] }) + fig(610, 120, .8, F2, 'scared', { L: [-70, 50] }) + sweat(330, 200, 1) + fig(110, 340, .8, F3, 'sad', { legs: 1, R: [40, -10], L: [-30, -10] }) + box(110, 352, .7) + clock(100, 90, 50, 6, 0),
    () => attic('night') + sofa(384, 350, 1.25, RED) + fig(220, 300, .86, F1, 'sleep', { L: [-70, 50] }) + fig(384, 296, .86, JU, 'sleep', {}) + fig(540, 300, .86, F2, 'sleep', { R: [70, 50] }) + zz(260, 120, 1, '#8f66e8') + zz(560, 130, 1, '#8f66e8'),
    () => attic('night') + S(190, NW, 'big', { R: [110, 0] }, 1.02, 262) + bigcake(340, 250, .62, 3) + S(560, JU, 'big', { L: [-60, -60] }, 1),
    () => attic('night') + S(200, NW, 'think', { R: [80, -50] }, 1.02, 262) + say(290, 20, 220, 200, lift(0, 82, .66), 1) + S(610, JU, 'surp', { L: [-50, -90], R: [50, -90] }, 1),
    () => street('eve', 1) + at(250, 440, re(-150, -330, 300, 330, 4, lin(['#ffd9a0', '#e8a86a'])) + pa('M-170 -326L0 -430L170 -326z', lin(RED))) + lift(540, 440, 1.2, { open: 1 }) + star(660, 150, 26, '#ffc53a') + star(430, 120, 18, '#ffc53a') + star(690, 270, 16, '#ffc53a') + S(200, NW, 'big', { R: [120, -50] }, .85, 300),
    () => attic('night') + [F1, F2, F3].map((L, i) => S(150 + i * 170, L, ['angry', 'meh', 'angry'][i], {}, .96, 276)).join('') + S(680, JU, 'shy', {}, .84, 300),
    () => attic('night') + table(384, 400, 1.3) + S(120, F1, 'big', { R: [80, -10] }, .88, 290) + S(640, F2, 'big', { L: [-80, -10] }, .88, 290) + pizza(300, 370, .9) + pizza(470, 370, .9) + fig(384, 250, .84, JU, 'shy', { R: [84, -60] }) + table(384, 400, 1.3) + pizza(300, 370, .9) + pizza(470, 370, .9) + note$(476, 190, .7, 10)
  ], () => stairs() + fig(300, 290, .86, F1, 'sad', { legs: 1 }) + sweat(350, 170) + que(560, 260, 200));
  function arrowUp(x, y) { return K.arrowG(x, y, .9, 0, GOLD); }
};
