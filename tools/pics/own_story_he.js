// The Hebrew course's own stories (stories.js he): one scene a sentence, then the question's
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, txt, star, sun, many, homeAt, heart, fig, INK, FIG, cat, cloud, RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, BROWN, P, wall, room, view, win, home, bedroom, street, trainSide, station, inTrain, table, desk, stationOut, hotelOut,
    office, market, beach, hall, door, stairs, half, coffee, bag, suitcase, cake, bigcake, note$, coins, say, thinkB, bang, que, zz, sweat, notes, clock, alarm, bed, sofa, dark, warm, key, S, fc, no, dots, ok, lines, mob, box, car, lift, sleepB, present, confetti, hatP, sunhat, towel, lying, REDS, book, tom, cross,
    mug, steam, mstall, heap, partyR, crowd, chair, burst } = K;
  const RSK = ['#ff9f8c', '#ee6a55', '#c94a38'];   // a sunburnt body
  // ======== the new flat, with Mitzi the cat
  const UR = { t: BLUE, h: '#4a3226', beard: 1 }, DN = { t: PINK, h: '#3a2620', girl: 1 }, NN = P.GRAN, MZ = ['#ffb765', '#ee8a34', '#b85c18'], mitzi = (x, y, k, m) => cat(x, y, k, MZ, m || 'happy');
  const stone = (x, y, k) => at(x, y, re(-150, -330, 300, 330, 4, lin(['#fbf0d6', '#e3cfa4'])) + many(30, i => re(-146 + (i % 5) * 60, -324 + Math.floor(i / 5) * 54, 54, 48, 3, '#000', 'opacity=".035"')) + many(6, i => pa(`M${-110 + (i % 3) * 84} ${-216 + Math.floor(i / 3) * 110}v-44q26 -36 52 0v44z`, i === 1 ? '#ffd84f' : '#bfe4f6', 'stroke="#fff" stroke-width="5"')) + re(-24, -58, 48, 58, 3, '#4f86b8'), k);
  K.put('he-a1-dira', [
    () => street('day', 1) + stone(540, 440, 1.05) + S(150, UR, 'big', { R: [70, -60] }) + S(290, DN, 'big', { L: [-60, -100], R: [60, -100] }) + box(390, 446, .7) + box(60, 450, .6),
    () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + sun(640, 80, 34) + cloud(200, 90, 1.2, '#fff') + pa('M0 330Q200 250 420 310T768 280V512H0z', lin(['#e3d4a4', '#b9b06a'])) + many(9, i => homeAt(60 + i * 84, 330 + (i % 3) * 14, .26)) + fig(260, 280, 1, UR, 'love') + fig(400, 286, .95, DN, 'love', { L: [-60, -20] }) + coffee(560, 356, .7) + at(0, 0, re(0, 384, W, 18, 4, '#fff') + many(13, i => re(24 + i * 60, 400, 12, 120, 3, '#fff')) + re(0, 496, W, 20, 0, '#d9b98a')),
    () => home('night') + S(210, UR, 'surp', {}, .98) + S(350, DN, 'surp', { R: [60, -40] }, .94, 276) + g(door(640, 440, 1.25, PURP), '') + at(520, 170, ln('M-30 -20Q-50 0 -30 20M-50 -36Q-84 0 -50 36M30 -20Q50 0 30 20M50 -36Q84 0 50 36', '#ffd84f', 9) + ci(0, 0, 20, '#ffd84f') + ci(0, 0, 9, '#d98613')),
    () => bedroom('night') + bed(480, 350, 1, '', TEAL) + mitzi(470, 250, .95) + S(150, DN, 'surp', { R: [80, -40] }, .98, 272) + ln('M260 470Q330 480 380 400', '#ffe27a', 9, 'stroke-dasharray="2 20"'),
    () => hall() + door(610, 444, 1.3, GREEN, { open: 1 }) + S(620, NN, 'happy', {}, .92, 284) + S(250, UR, 'scared', { L: [-80, -40], R: [90, -40] }, 1.02, 264) + say(330, 10, 180, 170, at(0, 10, mitzi(0, -10, .55)), 1) + lines(50, 260, .9),
    () => hall() + S(200, NN, 'love', { R: [90, -30] }, 1.04, 262) + say(290, 14, 380, 270, mitzi(-80, -10, .95) + txt('10', 90, 40, 110, '#8f66e8') + at(90, -80, heart(0, 0, .3, '#ef3f57')), 1),
    () => hall() + key(150, 240, 1.8, -10) + txt('+', 384, 280, 110, '#8f66e8') + mitzi(560, 220, 1.35),
    () => home('night') + dark(.16) + sofa(384, 370, 1.15, GREEN) + fig(280, 306, .92, UR, 'sleep', { L: [-80, 50] }) + fig(470, 306, .92, DN, 'sleep', { R: [80, 50] }) + zz(350, 130, 1) + zz(540, 140, .9),
    () => bedroom('night') + warm(384, 250, 300, .5) + bed(384, 360, 1.25, '', PINK) + mitzi(300, 220, 1.15) + pa('M262 106L272 66L292 92L304 56L320 92L340 66L348 106z', '#ffd34a', 'stroke="#d98613" stroke-width="4" stroke-linejoin="round"') + note$(620, 160, .9, 8) + cross(620, 160, 1.3)
  ], () => bedroom('night') + bed(384, 350, 1.2, '', TEAL) + que(384, 170, 170));
  // ======== Friday at the market
  const RI = { t: PURP, h: '#5a3020', girl: 1 }, SL = { t: GREEN, h: '#3a3432', beard: 1 }, toms = () => heap(() => tom(0, 0, .95)), sk = (n, s = 74, c = '#2f8f45') => txt(n + '₪', 0, s * .34, s, c);
  const people = many(1, () => '') , seller = (m, o = {}, x = 520, k = .95, gds = 1) => mstall(x, 300, k, fig(0, -46, .86, SL, m, o), gds ? toms() : '', '#3f8ee6');
  K.put('he-a1-shuk', [
    () => market() + g(seller('big', {}, 400, .62), 'translate(-20 -40)') + g(mstall(660, 250, .5, fig(0, -46, .86, FIG.T3, 'happy'), heap(() => ci(0, 0, 21, rad(ORG))), '#f0a030'), '') + g(mstall(120, 250, .5, fig(0, -46, .86, FIG.T5, 'happy'), heap(() => ci(0, 0, 21, rad(GREEN))), '#8f66e8'), '') + [FIG.T1, RI, FIG.T6, P.GRANDPA, FIG.T4].map((L, i) => fig(80 + i * 152, 420, .82, L, i % 2 ? 'big' : 'happy')).join(''),
    () => market() + seller('happy') + S(170, RI, 'think', { R: [80, -40] }) + say(190, 14, 200, 150, tom(-44, 4, 1.4) + txt('?', 44, 30, 84, '#8f66e8'), 1),
    () => market() + seller('happy', { L: [-80, -60] }) + S(150, RI, 'surp', {}) + say(280, 10, 200, 140, sk(10), 0),
    () => market() + seller('meh') + S(170, RI, 'angry', { L: [-90, -50], R: [90, -50] }) + say(200, 10, 210, 150, K.arrowG(-50, 0, .55, 0, GOLD) + at(44, 0, sk(6, 66)), 1),
    () => market() + seller('think', { L: [-90, -40], R: [90, -40] }) + S(150, RI, 'meh', {}) + say(290, 10, 190, 140, K.arrowG(-44, 0, .55, 180, GOLD) + que(44, 6, 90, PURP), 0),
    () => market() + seller('sad', { L: [-90, -40], R: [90, -40] }, 520, .95, 0) + S(160, RI, 'shy', { R: [80, -30] }) + say(200, 10, 190, 150, tom(0, 0, 1.6) + cross(0, 0, 1.6), 1),
    () => market() + seller('big', { L: [-90, -90], R: [80, -90] }, 520, .95, 0) + S(150, RI, 'surp', { L: [-50, -90], R: [50, -90] }) + say(270, 6, 200, 140, sk(4), 0)
  ], () => market() + g(mstall(500, 300, .95, fig(0, -46, .86, FIG.T3, 'shy'), '', '#f0a030'), '') + que(150, 250, 190));
  // ======== surprise!
  const GA = { t: TEAL, h: '#5a3c26' }, MM = { t: PURP, h: '#a8a098', girl: 1 };
  K.put('he-a1-yomuledet', [
    () => home('day') + S(300, GA, 'big', {}, 1.06, 262) + at(560, 400, txt('30', 0, 40, 160, '#8f66e8')) + K.balloons(130, 140, 1.1),
    () => home('day') + S(260, GA, 'sad', { R: [80, -20] }, 1.06, 262) + mob(384, 226, .95, at(0, -4, txt('0', 0, 26, 76, '#e23c3c')), 8) + at(600, 340, K.que(0, 0, 100)),
    () => street('night', 2) + homeAt(560, 390, 1.35).split('#ffd84f').join('#3a4070') + S(210, GA, 'sad', { L: [-30, 50], R: [30, 50] }, 1.02, 266) + dark(.12),
    () => bedroom('night') + dark(.36) + sleepB(250, 350, 1, GA, TEAL, 'sad') + K.lamp(640, 60, 0, STEEL) + [470, 560, 660, 610].map((x, i) => at(x, 390 - i % 2 * 60, ci(-10, 0, 7, '#fff') + ci(10, 0, 7, '#fff') + ci(-10, 0, 3, INK) + ci(10, 0, 3, INK))).join(''),
    () => home('day') + g(door(150, 440, 1.2, TEAL, { open: 1 }), '') + S(260, GA, 'surp', { L: [-56, -90], R: [56, -90] }, 1.08, 262) + bang(420, 150, 130) + K.balloons(640, 300, 1),
    () => home('day', { noframe: 1 }) + sofa(230, 330, .92, GREEN) + [FIG.T1, FIG.T4, FIG.T6].map((L, i) => fig(120 + i * 108, 266, .72, L, 'sleep', { top: hatP([PINK, GOLD, TEAL][i]) })).join('') + at(620, 350, re(-50, -110, 14, 230, 4, lin(WOOD)) + re(-50, 20, 130, 16, 4, lin(WOOD)) + re(66, 30, 12, 90, 3, '#7a4a28')) + fig(640, 280, .86, MM, 'sleep') + [FIG.T7, FIG.T3, FIG.T5].map((L, i) => at(150 + i * 190, 452, g(lying(0, 0, .56, L), ''))).join('') + zz(300, 110, .9, '#8f66e8') + zz(690, 120, .8, '#8f66e8'),
    () => home('day', { nowin: 1 }) + table(384, 390, 1.5) + bigcake(384, 290, 1.35, 6) + star(150, 160, 30, '#ffc53a') + star(620, 150, 36, '#ffc53a') + star(560, 80, 18, '#ffc53a') + confetti(20, 240)
  ], () => bedroom('night') + dark(.3) + S(260, GA, 'sad', {}, 1.05, 262) + K.lamp(560, 60, 0, STEEL) + que(560, 320, 170));
  // ======== at the last moment: the wrong train
  const OM = { t: ORG, h: '#3a2a22' };
  const board = (x, y, a, r = 0) => at(x, y, ln('M0 60V170', '#4a4f66', 12) + drop(re(-110, -60, 220, 120, 10, '#2f63d8')) + a, 1, r);
  K.put('he-a2-rakevet', [
    () => home('day', { nowin: 1 }) + S(210, OM, 'happy', { R: [70, 10] }, 1.04, 262) + thinkB(330, 30, 390, 260, at(-10, 24, desk(-150, 30, 300, 60) + [P.BOSSW, FIG.T3, FIG.T5].map((L, i) => fig(-90 + i * 92, 0, .52, L, 'happy')).join('') + desk(-150, 30, 300, 60)) + clock(130, -60, 34, 9, 0), 290, 150),
    () => bedroom('day') + sleepB(280, 350, 1.12, OM, ORG) + zz(220, 160, 1.1, '#8f66e8') + mob(620, 320, 1, clock(0, -6, 30, 8, 20), 0) + no(690, 240, 34, 9) + sun(605, 130, 28),
    () => street('day', 2) + g(fig(330, 270, 1, OM, 'scared', { legs: 1, L: [-90, -10], R: [90, -30] }), 'rotate(9 330 270)') + lines(90, 260, 1.2) + say(470, 40, 230, 150, coffee(-46, 6, .7) + K.bread(52, 10, .5) + cross(-46, 0, 1.2) + cross(52, 6, 1.2), 1),
    () => station(trainSide(440, 250, .95, BLUE, [fc(FIG.T2), 0, 0, fc(FIG.T4)], { door: 40, open: 1 })) + S(140, OM, 'surp', { R: [90, -50] }, .92, 284) + arrows(420, 300),
    () => station(trainSide(470, 250, .95, BLUE, [fc(FIG.T2, 'big'), 0, 0, fc(FIG.T4, 'big')], { door: 40, open: 1 })) + g(fig(330, 250, .92, OM, 'scared', { legs: 1, L: [-90, -60], R: [110, -40] }), 'rotate(20 330 250)') + lines(110, 230, 1.3) + ln('M250 470Q290 420 360 440', '#fff', 8, 'stroke-dasharray="2 18"'),
    () => inTrain('', 'day', { c: BLUE }) + fig(240, 262, 1.02, OM, 'happy', { R: [80, 0] }) + mob(350, 250, .7, ok(0, -6, .6), 8) + fig(620, 270, .9, P.BOSSW, 'happy', {}),
    () => inTrain('', 'day', { c: BLUE }) + fig(250, 262, 1.06, OM, 'scared', { L: [-54, -90], R: [54, -90] }) + at(560, 90, drop(re(-60, -40, 120, 80, 12, '#4a5068')) + many(3, i => ln(`M-36 ${-18 + i * 18}H36`, '#8b98ad', 6)) + ln('M-80 -30Q-104 0 -80 30M-104 -46Q-140 0 -104 46', '#ffd84f', 9)) + bang(420, 220, 120),
    () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + sun(80, 70, 26) + pa('M0 260Q200 210 420 250T768 236V512H0z', lin(['#b9d98a', '#8ab85a'])) + re(0, 372, W, 12, 0, '#6b7284') + many(16, i => re(i * 50, 384, 26, 9, 2, '#8a5a30')) + trainSide(520, 290, .52, BLUE, [0, fc(OM, 'scared')]) + K.arrowG(650, 160, 1.1, 0, RED) + K.arrowG(140, 200, 1.1, 180, GREEN) + at(140, 280, K.ok(0, 20, .8))
  ], () => station(trainSide(680, 250, .95, BLUE, [fc(OM, 'scared')])) + K.arrowG(170, 130, .9, 180, GREEN) + K.arrowG(170, 210, .9, 0, RED) + que(170, 370, 150));
  function arrows(x, y) { return K.arrowG(x - 60, y - 40, .5, 0, RED) + K.arrowG(x + 90, y - 40, .5, 180, RED); }
  // ======== the first day: the nice guy in the kitchen
  const YA = { t: PINK, h: '#8a4a28', girl: 1 }, GU = { t: ['#c8d48a', '#a3b25a', '#7a8a3a'], h: '#4a3a2c', beard: 1 };
  const KB = (o = '') => K.kitchen('day') + o;
  K.put('he-a2-avoda', [
    () => street('day', 2) + at(530, 420, re(-180, -380, 360, 380, 6, lin(['#cfe3f0', '#8fb0c8'])) + many(12, i => re(-152 + (i % 4) * 80, -350 + Math.floor(i / 4) * 86, 58, 58, 4, '#f4fbff')) + re(-46, -88, 92, 88, 4, '#3a4a68')) + S(200, YA, 'happy', { R: [70, -60] }) + bag(290, 430, .42, PURP),
    () => office() + S(300, YA, 'scared', { L: [-16, 40], R: [16, 40] }, 1.06, 262) + sweat(370, 110, 1.1) + clock(440, 110, 52, 8, 30),
    () => KB(S(200, YA, 'happy', { R: [70, -40] }, 1, 268) + S(440, GU, 'big', { L: [-70, -60] }, 1.04, 264)),
    () => KB(S(440, GU, 'happy', { L: [-120, 0] }, 1.04, 264) + S(170, YA, 'love', { R: [80, -10] }, 1, 268) + mug(300, 246, .9) + steam(300, 204, .7)),
    () => KB(S(140, YA, 'big', { R: [70, -40] }, .98, 270) + S(560, GU, 'surp', {}, 1, 268) + say(200, 10, 330, 170, note$(-100, 0, .75, -8) + homeAt(0, 40, .36) + fig(104, 50, .56, P.BOSS, 'meh'), 1) + clock(690, 60, 36, 9, 30)),
    () => KB(S(150, YA, 'evil', { R: [70, -40] }, .98, 270) + S(580, GU, 'meh', {}, 1, 268) + say(210, 10, 300, 190, fig(-50, 60, .62, P.BOSS, 'big') + dots(66, -40, .9, '#8f66e8') + dots(66, 0, .9, '#8f66e8') + dots(66, 40, .9, '#8f66e8'), 1)),
    () => KB(S(200, YA, 'surp', {}, 1, 268) + S(480, GU, 'big', { L: [-60, -80], R: [60, -80] }, 1.06, 262)) + txt('ha', 600, 120, 48, '#e8904a') + txt('ha', 660, 180, 62, '#e8904a'),
    () => office() + desk(60, 380, 648, 130) + [110, 220, 560, 670].map((x, i) => fig(x, 290, .8, [FIG.T1, YA, FIG.T4, FIG.T6][i], i === 1 ? 'scared' : 'happy')).join('') + fig(390, 226, 1.1, GU, 'big', { L: [-80, -60], R: [80, -60] }) + desk(60, 380, 648, 130) + clock(400, 40, 30, 10, 0),
    () => office() + S(500, GU, 'wink', { L: [-110, 0] }, 1.08, 262) + S(210, YA, 'shy', { R: [96, 10] }, 1, 268) + say(270, 14, 170, 120, dots(-6, 0, 1, '#8f66e8') + cross(-6, 0, 1.2), 0)
  ], () => KB(S(300, GU, 'wink', {}, 1.12, 260) + que(580, 230, 200)));
  // ======== a holiday in Eilat: Dad and the sun
  const DA = { t: BLUE, h: '#4a3426', beard: 1 }, BO = { t: GREEN, h: '#5a3a24' }, MA = { t: PURP, h: '#4a2c20', girl: 1 }, SI = { t: PINK, h: '#6a4028', girl: 1 };
  const RD = Object.assign({}, DA, { t: RSK, s: REDS }), trunks = '';
  // the sunburnt face with the pale square where the book lay
  const burntF = (x, y, k, m, o = {}, L = DA) => fig(x, y, k, Object.assign({}, L, { t: RSK, s: REDS }), m, o) + `<g ${clip(re(x - 46 * k, y - 128 * k, 92 * k, 58 * k, 7 * k, '#000'))}>` + fig(x, y, k, Object.assign({}, L, { t: RSK, s: ['#fff4e6', '#ffe3c8'] }), m, o) + '</g>', B1 = { legs: 1 };
  const redsun = (x, y, r) => sun(x, y, r) + many(10, i => g(ln(`M0 ${-r - 14}V${-r - 34}`, '#ffb43a', 8), `translate(${x} ${y}) rotate(${i * 36})`));
  const dadTowel = (x, y, k, o) => towel(x + 80, y + 20, 420 * k, GREEN) + lying(x, y, k, Object.assign({}, DA), o);
  K.put('he-a2-yam', [
    () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + sun(660, 80, 34) + pa('M0 330L160 170L300 300L460 140L640 310L768 220V400H0z', lin(['#e0a878', '#b87a54'])) + re(0, 350, W, 170, 0, '#7a8296') + ln('M0 440H768', '#fff', 7, 'stroke-dasharray="46 34"') + car(384, 370, 1.3, GREEN, { f: fc(DA, 'big') }) + suitcase(330, 212, .5, RED) + K.umbrella(430, 210, .34, GOLD) + lines(50, 330, 1),
    () => beach() + redsun(620, 90, 46) + S(300, DA, 'happy', { R: [90, -40] }, 1.06, 262) + at(470, 240, g(sunhat, 'translate(0 90)') + no(0, 0, 74, 13)) + S(120, BO, 'surp', {}, .74, 324),
    () => beach() + redsun(630, 104, 84) + S(230, DA, 'evil', { L: [-110, -60], R: [110, -60] }, 1.1, 260),
    () => beach() + redsun(640, 80, 40) + dadTowel(230, 400, 1.15, { bare: 1, m: 'sleep' }) + book(203, 396, .95, -14, RED) + zz(290, 290, 1.1, '#8f66e8') + K.bottle(640, 400, .8),
    () => beach() + redsun(630, 86, 58) + dadTowel(230, 410, 1.15, { bare: 1, s: ['#ffc4a8', '#f0907a'] }) + book(203, 406, .95, -14, RED) + zz(290, 300, 1, '#8f66e8') + clock(470, 250, 58, 3, 0),
    () => beach() + redsun(640, 80, 40) + burntF(330, 260, 1.12, 'surp', { legs: 1, L: [-90, -60], R: [90, -60] }) + tom(620, 300, 2.6) + txt('=', 515, 330, 70, INK) + S(110, BO, 'big', {}, .7, 330),
    () => beach() + burntF(384, 440, 2.3, 'surp') ,
    () => beach() + burntF(384, 264, 1.04, 'shy', B1) + [[80, FIG.T1], [200, FIG.T4], [580, FIG.T6], [700, FIG.T5]].map(([x, L]) => S(x, L, 'big', x < 384 ? { R: [60, -40] } : { L: [-60, -40] }, .82, 306)).join(''),
    () => home('day') + S(170, BO, 'big', { R: [110, 0] }, .96, 276) + book(430, 230, 3.1, -4, RED, at(0, 12, sun(0, 0, 11)) + re(-36, -20, 72, 14, 3, '#c33', 'opacity="0"')) + burntF(680, 310, .78, 'shy', B1)
  ], () => beach() + burntF(290, 258, 1.14, 'sad', B1) + que(580, 250, 210));
  K.sunburnt = { RSK, redsun };
  // ======== the lift with the old sign
  const ME = { t: GREEN, h: '#4a3020' }, DD = { t: BLUE, h: '#8a8178', beard: 1 }, BR = { t: ORG, h: '#4a3020' }, NG = { t: PURP, h: '#c0a070', girl: 1, spec: 1 };
  const carry = L => ({ legs: 1, L: [-34, 0], R: [34, 0] });
  K.put('he-a2-dira', [
    () => street('day', 1) + stone(540, 440, 1.15) + txt('6', 330, 130, 80, '#e23c3c') + S(120, ME, 'big', {}, .92, 284) + S(240, DD, 'big', { R: [70, -90] }, .96, 280) + box(350, 446, .75),
    () => hall() + lift(500, 446, 1.4, { sign: 1 }) + S(130, DD, 'sad', {}, .98) + S(260, ME, 'surp', { R: [90, -30] }, .94, 276),
    () => stairs() + g(sofa(480, 214, .7, TEAL), 'rotate(-34 480 214)') + fig(290, 330, .84, DD, 'scared', { legs: 1, R: [90, -60] }) + fig(620, 120, .8, BR, 'scared', { L: [-70, 50] }) + fig(110, 340, .8, ME, 'sad', carry()) + box(110, 352, .7) + sweat(340, 200),
    () => home('night') + dark(.1) + clock(300, 110, 54, 8, 0) + S(230, ME, 'cry', { L: [-60, 40], R: [60, 40] }, 1.04, 264) + K.knock(150, 320, .8) + sofa(560, 370, .8, TEAL) + fig(500, 330, .7, DD, 'sleep') + fig(620, 330, .7, BR, 'sleep') + zz(650, 190, .8),
    () => hall() + door(590, 446, 1.4, PURP, { open: 1 }) + S(600, NG, 'think', { L: [-80, -60] }, .96, 276) + S(210, ME, 'sad', {}, .98) + say(320, 10, 190, 170, lift(0, 72, .58), 0),
    () => hall() + S(230, ME, 'angry', { R: [80, -60] }, 1.06, 262) + say(320, 16, 200, 180, lift(0, 76, .6, { sign: 1 }), 1) + S(630, NG, 'surp', {}, .98),
    () => hall() + lift(500, 446, 1.4, { open: 1 }) + S(500, NG, 'big', { L: [-90, 20] }, .92, 284) + at(340, 330, drop(re(-52, -34, 104, 68, 5, '#fff6d8')) + pa('M0 -24L26 20H-26z', '#ffc53a', 'stroke="#d98613" stroke-width="4"') + txt('!', 0, 15, 30, INK), 1.1, -10) + S(150, ME, 'surp', { L: [-50, -90], R: [50, -90] }, .98)
  ], () => stairs() + fig(300, 300, .86, DD, 'scared', carry()) + box(300, 316, .85) + que(560, 250, 200));
};
