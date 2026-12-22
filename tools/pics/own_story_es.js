// The Spanish course's own stories (stories.js es): one scene a sentence, then the question's
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, txt, star, sun, many, homeAt, heart, fig, check, INK, FIG, dog, dhead,
    RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, BROWN, P, wall, room, view, win, curtains, home, bedroom, kitchen, street, trainSide, station, table, desk, stationOut, hotelOut, shop, office, clinic, market, beach, hall, door, stairs, half, thirds,
    coffee, bread, bag, suitcase, cake, bigcake, note$, coins, say, thinkB, bang, que, zz, sweat, notes, knock, moonNight, clock, alarm, bed, sofa, tv, dark, warm, frame, lamp,
    S, fc, no, dots, ok, lines, mob, box, car, fridge, lift, pizza, sleepB, present, balloons, confetti, garland, hatP, signP, broom, crate, tom, cross, seaPic, mug, steam, mstall, heap, apple } = K;
  // ======== el piso perfecto
  const EL = { t: PURP, h: '#3a2a24', girl: 1 }, BK = { t: WHITE, h: '#7a5a3a', beard: 1 };
  const bakery = (x, y, k) => at(x, y, re(-170, -190, 340, 190, 4, lin(['#ffe9c4', '#eec08a'])) + many(8, i => pa(`M${-184 + i * 46} -170H${-138 + i * 46}V-130Q${-161 + i * 46} -108 ${-184 + i * 46} -130z`, i % 2 ? '#fff' : '#e8904a')) + re(-150, -110, 190, 80, 6, '#cdeefa') + re(60, -110, 80, 110, 5, '#7a4a28') + bread(-100, -56, .55) + bread(-20, -56, .55) + at(0, -214, drop(re(-90, -30, 180, 54, 10, '#7a4a28')) + bread(0, 0, .6)), k);
  const smell = (x, y, k = 1) => at(x, y, many(3, i => ln(`M${i * 60 - 60} 0q-24 -34 0 -68t0 -68`, '#ffd9a0', 11, 'opacity=".85"')), k);
  const smallflat = (n = 'day') => home(n, { noframe: 1 });
  K.put('es-a1-wohnung', [
    () => street('day', 1) + at(520, 440, re(-130, -350, 260, 350, 4, lin(['#fff2d8', '#ecd0a0'])) + re(-146, -366, 292, 24, 4, '#b5604a') + many(12, i => re(-104 + (i % 3) * 78, -320 + Math.floor(i / 3) * 66, 50, 44, 4, i === 4 ? '#ffd84f' : '#cdeefa', 'stroke="#fff" stroke-width="4"')) + re(-24, -46, 48, 46, 3, '#7a4a28')) + S(210, EL, 'big', { R: [90, -90] }) + K.key(310, 180, .9, -20),
    () => smallflat() + warm(570, 170, 260, .7) + S(300, EL, 'love', { L: [-80, -60], R: [80, -60] }, 1.04, 262) + pa('M480 256H660L560 480H330z', '#fff6c0', 'opacity=".35"') + at(130, 150, drop(re(-60, -30, 120, 60, 10, lin(GREEN))) + coins(-16, 0, 2, 1)),
    () => street('day', 3) + at(420, 430, re(-200, -420, 400, 420, 4, lin(['#fff2d8', '#ecd0a0'])) + many(4, i => re(-166 + i * 90, -390, 54, 60, 4, '#cdeefa', 'stroke="#fff" stroke-width="4"'))) + bakery(420, 430, 1.1) + S(120, EL, 'big', { R: [70, -80] }, .86, 296) + star(620, 130, 22, '#ffc53a'),
    () => bedroom('eve') + sleepB(400, 340, 1.05, EL, PURP, 'love') + smell(230, 480, 1.3) + smell(430, 500, 1.4) + smell(640, 490, 1.2) + clock(120, 120, 50, 6, 0),
    () => shop() + many(6, i => bread(120 + i * 105, 82, .55)) + many(5, i => cake(140 + i * 125, 186, .45)) + fig(560, 256, 1, BK, 'big', { top: pa('M-44 -112Q-66 -170 -20 -166Q0 -190 24 -166Q66 -168 44 -112z', '#fff') }) + desk(400, 340, 368, 160) + S(200, EL, 'love', { R: [90, 0] }, 1.02, 262) + bread(330, 246, .8) + cake(480, 320, .7) + cake(620, 320, .7),
    () => smallflat() + S(300, Object.assign({}, EL, { t: PURP }), 'shy', { L: [-50, 60], R: [50, 60] }, 1.16, 252) + at(620, 350, drop(pa('M-60 -60H60L70 90H18L0 -10L-18 90H-70z', lin(BLUE))) + re(-60, -66, 120, 16, 4, '#2f4f9a')) + no(620, 366, 100, 14) + bread(120, 420, .8)
  ], () => smallflat() + S(280, EL, 'think', {}, 1.1, 258) + bread(430, 420, .8) + cake(130, 420, .9) + que(610, 260, 200));
  // ======== las pastillas
  const GO = { t: BROWN, h: '#b9aca0', beard: 1, spec: 1 }, DR = P.DOCW;
  const pills = (x, y, k = 1) => at(x, y, sh(0, 62, 44, 8) + drop(re(-36, -44, 72, 106, 10, lin(ORG))) + re(-42, -64, 84, 28, 6, '#fff') + re(-36, -14, 72, 46, 0, '#fff') + at(0, 9, re(-20, -9, 40, 18, 9, '#e8574d') + re(0, -9, 20, 18, 0, '#fff6c8') + re(8, -9, 12, 18, 9, '#fff6c8')), k);
  K.put('es-a1-arzt', [
    () => clinic() + S(230, GO, 'sleep', {}, 1.04, 262) + zz(320, 110, 1, '#8f66e8') + desk(500, 350, 268, 140) + fig(640, 250, .95, DR, 'happy') + desk(500, 350, 268, 140),
    () => half(bedroom('night') + g(fig(190, 280, 1, GO, 'angry', { L: [-46, -86], R: [46, -86] }), '') + at(190, 420, re(-180, -40, 360, 120, 14, lin(BLUE))) + clock(320, 90, 42, 3, 0), street('night', 1) + dog(560, 270, 1.2, 'woof') + ln('M430 220L400 206M424 270H390M430 320L402 336', '#ffe27a', 11)),
    () => clinic() + S(200, DR, 'happy', { R: [120, -30] }, 1.04, 262) + pills(360, 220, 1.1) + S(600, GO, 'surp', { L: [-60, 0] }, .98) + say(430, 26, 150, 120, at(0, 0, K.moonNight ? ci(0, 0, 34, '#ffd84f') + ci(14, -10, 30, '#fff') : ''), 1),
    () => clinic() + g(door(170, 440, 1.2, TEAL, { open: 1 }), '') + S(320, GO, 'sleep', {}, 1.04, 262) + zz(410, 110, 1, '#8f66e8') + K.cal(560, 90, 130, 120) + txt('7', 625, 190, 60, '#e23c3c'),
    () => clinic() + S(230, DR, 'happy', { R: [80, -50] }, 1.04, 262) + say(320, 26, 230, 150, sleepB(0, 8, .42, GO, BLUE), 1) + S(620, GO, 'meh', {}, .98),
    () => half(clinic() + S(200, GO, 'evil', { R: [80, -40] }, 1.06, 262), home('night', { nowin: 1, noframe: 1 }) + K.rug(576, 420, 170, RED) + dog(560, 366, 1.05, 'sleep', 'lie') + zz(600, 200, 1.2) + pills(700, 330, .7))
  ], () => clinic() + pills(260, 250, 1.8) + que(560, 260, 220));
  // ======== el sábado en el mercado: Rosa and the man of the stall (her son)
  const RO = { t: RED, h: '#5a4a44', girl: 1, bun: 1 }, SO = { t: GREEN, h: '#5a4a44' };
  const goods = () => heap(i => i % 3 === 0 ? tom(0, 0, .9) : i % 3 === 1 ? ci(0, 0, 22, rad(ORG)) + ci(-6, -8, 4, '#fff', 'opacity=".5"') : at(0, 2, pa('M-26 14L20 -14L26 14z', lin(['#ffe48a', '#eab52e'])) + ci(4, 6, 4, '#d99a1a')));
  const ST = (m, o = {}, x = 520, k = .95) => mstall(x, 300, k, fig(0, -46, .86, SO, m, o), goods(), '#3f9a5a'), eu = (n, x = 0, y = 0, s = 80) => txt(n + '€', x, y + s * .35, s, '#2f8f45');
  const fingersUp = n => many(n, i => re(i * 20 - n * 10, -40 + (i % 2) * 5, 15, 50, 7, '#f3b68a')) + re(-34, 0, 68, 40, 16, '#f8c49a');
  K.put('es-a1-markt', [
    () => market() + ST('happy') + S(170, RO, 'big', { R: [70, 60] }) + bag(262, 380, .45, ORG),
    () => market() + ST('happy') + S(170, RO, 'happy', { R: [110, 0] }) + at(290, 250, tom(-20, 0, 1.2) + ci(24, 4, 26, rad(ORG)) + at(4, -34, pa('M-30 16L24 -16L30 16z', lin(['#ffe48a', '#eab52e'])))),
    () => market() + ST('surp') + S(170, RO, 'surp', { R: [80, -60] }) + say(180, 20, 180, 130, eu(3), 1),
    () => market() + ST('angry', { L: [-80, -40] }) + S(170, RO, 'evil', { R: [90, -50] }) + say(180, 20, 180, 130, eu(2), 1) + coins(270, 226, 2, 1),
    () => market() + ST('angry', { L: [-90, -60], R: [90, -60] }) + S(170, RO, 'angry', { L: [-80, -60], R: [90, -60] }) + say(190, 30, 130, 100, eu(2, 0, 0, 56), 1) + say(330, 20, 130, 100, eu(3, 0, 0, 56), 0) + clock(60, 90, 44, 9, 30),
    () => market() + g(ST('angry', {}, 470, .62), 'translate(-60 -20)') + g(fig(180, 250, .62, RO, 'angry', { legs: 1, R: [80, -60] }), '') + [FIG.T1, FIG.T4, FIG.T6, FIG.T7, FIG.T2].map((L, i) => fig(90 + i * 148, 420, .8, L, 'big', { L: i % 2 ? 0 : undefined })).join(''),
    () => market() + ST('love', { L: [-90, -20] }) + S(170, RO, 'love', { R: [110, -20] }) + say(330, 14, 180, 130, eu(2) , 0) + at(300, 200, heart(0, 0, .4, '#ef3f57'))
  ], () => market() + ST('wink', {}, 470, 1) + que(120, 250, 190));
  // ======== ¡sorpresa!
  const AL = { t: BLUE, h: '#3a2c26', beard: 1 }, WI = { t: PINK, h: '#6a3420', girl: 1 }, FR = [FIG.T1, FIG.T4, FIG.T6, FIG.T7];
  const partyR = (o = '') => room('#ffe2ec', '#ffc3d6', '#c98a5f', '#93603a') + garland(16) + confetti() + o;
  const crowd = (m, xs = [70, 200, 580, 706], y = 300, k = .84, o = {}) => FR.map((L, i) => fig(xs[i], y, k, L, m, Object.assign({ legs: 1, top: hatP([PINK, GREEN, GOLD, TEAL][i]) }, o))).join('');
  K.put('es-a1-geburtstag', [
    () => street('night', 2) + homeAt(560, 370, 1.3) + S(210, AL, 'sleep', { L: [-30, 60] }, 1.02, 266) + zz(290, 110, 1) + bag(130, 420, .45, BROWN) + clock(420, 90, 50, 8, 0),
    () => home('night', { noframe: 1 }) + dark(.45) + door(170, 440, 1.2, TEAL, { open: 1 }) + S(180, AL, 'think', {}, .96, 280) + que(480, 330, 110, PURP) + [420, 560, 690].map((x, i) => at(x, 350 - i % 2 * 30, ci(-10, 0, 7, '#fff') + ci(10, 0, 7, '#fff') + ci(-10, 0, 3, INK) + ci(10, 0, 3, INK))).join(''),
    () => partyR(crowd('big', [80, 210, 560, 690], 296, .88, { L: [-70, -100], R: [70, -100] })) + S(384, AL, 'surp', { L: [-50, -90], R: [50, -90] }, .94, 280) + bigcake(300, 440, .7) + present(470, 440, 1) + present(560, 450, .8, TEAL),
    () => partyR(crowd('big', [60, 180, 600, 716], 300, .82)) + S(330, AL, 'love', {}, .98, 272) + S(446, WI, 'love', { L: [-50, -20] }, .92, 284) + at(388, 100, heart(0, 0, .5, '#ef3f57')) + notes(190, 90, 1) + notes(560, 90, 1, '#e23c6a'),
    () => partyR(table(384, 390, 1.1)) + fig(384, 262, 1, AL, 'happy', { R: [70, -30], L: [-70, 30], top: hatP(BLUE) }) + table(384, 390, 1.1) + cake(480, 354, .9) + present(290, 350, .9) + present(180, 440, .9, GREEN) + present(600, 440, 1, TEAL),
    () => partyR(crowd('surp', [70, 190, 590, 706], 300, .84)) + S(384, AL, 'shy', { R: [56, -30] }, 1.02, 264) + say(430, 30, 180, 150, K.g(K.cal(-52, -44, 104, 96), '') + at(0, 26, K.arrowG(0, 0, .5, 0, GREEN)), 1)
  ], () => partyR(bigcake(384, 330, 1.4)) + que(600, 220, 200));
  // ======== el tren de las nueve
  const LA = { t: TEAL, h: '#5a3020', girl: 1 }, FB = { t: WHITE, h: '#c07a34', girl: 1 }, SW = { t: STEEL, h: '#8b8178', beard: 1 }, GR = { t: ['#4a5068', '#343a50', '#22273a'], h: '#3a2a20' };
  const veil = () => pa('M-60 -60Q-70 -150 0 -154Q70 -150 60 -60L84 80H-84z', '#fff', 'opacity=".55"') + many(5, i => ci(-32 + i * 16, -108 - (i === 2 ? 6 : 0), 8, ['#ffb0c8', '#fff'][i % 2]));
  const church = (o = '') => wall('#f3e8d4', '#dcc9a8') + many(3, i => at(150 + i * 234, 190, pa('M-54 90V-60Q-54 -140 0 -150Q54 -140 54 -60V90z', lin(['#8fc0f0', '#c8a0e8', '#f6c0a0'])) + ln('M0 -146V90M-54 -30H54', '#7a5a3a', 6) + `<path d="M-54 90V-60Q-54 -140 0 -150Q54 -140 54 -60V90z" fill="none" stroke="#7a5a3a" stroke-width="8"/>`)) + re(0, 330, W, 190, 0, lin(['#c9b08a', '#9a7f58'])) + pa('M320 330H448L560 512H208z', lin(['#e2606a', '#b8343f'])) + o;
  const pew = (x, y, k = 1) => at(x, y, re(-110, -50, 220, 50, 6, lin(WOOD)) + re(-118, 0, 236, 18, 4, '#7a4a28') + re(-108, 16, 14, 40, 0, '#7a4a28') + re(94, 16, 14, 40, 0, '#7a4a28'), k);
  const taxi = (x, y, k, f) => car(x, y, k, GOLD, { f }) + at(x, y, re(-34, -118, 68, 24, 5, '#2f3650') + txt('TAXI', 0, -99, 19, '#ffd84f'), k);
  K.put('es-a2-zug', [
    () => home('day', { noframe: 1, nowin: 1 }) + S(220, LA, 'big', { R: [70, -30] }, 1.04, 262) + thinkB(330, 24, 380, 280, at(0, 34, fig(-60, 0, .72, FB, 'love', { back: '', top: veil() }) + fig(66, 0, .72, GR, 'love')) + at(0, -100, heart(0, 0, .3, '#ef3f57')), 290, 170) + suitcase(380, 420, .8, PINK),
    () => street('day', 2) + stationOut(580, 400, .95) + g(fig(230, 280, .98, LA, 'scared', { legs: 1, L: [-90, 10], R: [90, -20] }), 'rotate(8 230 280)') + lines(40, 260, 1.1) + clock(330, 90, 56, 9, 1) + sweat(300, 160, 1),
    () => station(trainSide(700, 250, .92, RED, [fc(FIG.T2)])) + lines(230, 160, 1) + S(170, LA, 'cry', { L: [-50, -90], R: [50, -90] }, 1, 270),
    () => street('day', 1) + K.bus(190, 220, .6, BLUE) + K.arrowG(410, 220, .6, 30, GREEN) + taxi(470, 380, 1.05, fc(LA, 'scared')) + at(660, 170, note$(0, 0, .9, -8) + note$(6, -20, .9, 6) + txt('80€', 0, -60, 56, '#2f8f45')),
    () => street('day', 3) + at(500, 440, re(-120, -230, 240, 230, 3, lin(['#fff4dc', '#e6cfa6'])) + re(-50, -360, 100, 140, 3, lin(['#fff4dc', '#e6cfa6'])) + pa('M-64 -358L0 -440L64 -358z', lin(RED)) + pa('M-134 -226L0 -300L134 -226z', lin(RED)) + ln('M0 -478V-440M-14 -464H14', '#d9a01a', 7) + ci(0, -290, 22, '#8fc0f0') + pa('M-34 0V-70Q-34 -106 0 -108Q34 -106 34 -70V0z', '#7a4a28')) + S(200, LA, 'sad', { R: [40, 10] }, .98, 276) + sweat(270, 150) + ok(330, 110, .7),
    () => church(pew(140, 380, .9) + pew(628, 380, .9) + pew(110, 460, 1.05) + pew(658, 460, 1.05)) + fig(384, 250, .62, SW, 'meh', { legs: 1, R: [70, 50] }) + broom(430, 310, .6, 16),
    () => church(pew(628, 400, .95) + pew(658, 470, 1.05)) + S(260, LA, 'surp', { R: [54, -60] }, 1.06, 262) + mob(326, 190, .5, '', 12) + que(460, 170, 110) + que(560, 130, 80),
    () => half(church('') + S(180, LA, 'scared', { L: [-50, -90], R: [44, -70] }, 1.02, 266) + mob(236, 180, .45, '', 10), home('day', { noframe: 1 }) + S(610, FB, 'surp', { L: [-46, -60] }, 1, 268) + mob(556, 190, .45, '', -10)) + K.cal(320, 40, 130, 110) + txt('+7', 385, 130, 52, '#e23c3c')
  ], () => church(pew(140, 390, .95) + pew(628, 390, .95) + pew(110, 465, 1.05) + pew(658, 465, 1.05)) + que(384, 230, 200));
  // ======== el primer día: the man in the old jumper is the boss
  const jumper = (c = ['#c9a27a', '#a57d55', '#7d5a38']) => ({ t: c, h: '#a8a098', beard: 1 });
  const canteen = (o = '') => office() + o, machine = (x, y, k, c = STEEL, good = 0) => at(x, y, sh(0, 122, 84, 12) + drop(re(-74, -120, 148, 240, 10, lin(c))) + re(-58, -102, 116, 60, 6, '#2f3650') + (good ? at(0, -72, star(0, 0, 18, '#ffd84f')) : ci(-24, -72, 8, '#e8574d') + ci(6, -72, 8, '#8b96aa') + ci(34, -72, 8, '#8b96aa')) + re(-44, -20, 88, 80, 6, '#1f2538') + coffee(0, 34, .5, good ? { c: RED } : {}), k);
  const DI = { t: ORG, h: '#3a2a20' }, OB = jumper();
  const chair = (x, y, k, c = TEAL) => at(x, y, sh(0, 106, 70, 10) + drop(re(-56, -96, 112, 110, 22, lin(c))) + re(-62, 12, 124, 28, 12, lin([c[1], c[2]])) + ln('M0 40V84M-44 102L0 84L44 102', '#4a5068', 9), k);
  const atTable = (a, b, over = '', oa = {}, ob = {}) => office() + fig(240, 278, 1, DI, a, oa) + fig(540, 278, 1, OB, b, ob) + table(390, 396, 1.05) + coffee(330, 366, .6) + over;
  K.put('es-a2-job', [
    () => street('day', 2) + at(530, 420, re(-180, -380, 360, 380, 6, lin(['#cfe3f0', '#8fb0c8'])) + many(12, i => re(-152 + (i % 4) * 80, -350 + Math.floor(i / 4) * 86, 58, 58, 4, '#f4fbff')) + re(-46, -88, 92, 88, 4, '#3a4a68')) + S(200, DI, 'happy', { R: [70, -60] }) + bag(120, 430, .42, BROWN),
    () => office() + fig(240, 278, 1, DI, 'sad') + table(240, 396, .95) + coffee(240, 366, .6) + [540, 640].map((x, i) => fig(x, 260, .62, [FIG.T4, FIG.T6][i], 'big')).join('') + table(590, 336, .6) + clock(400, 90, 46, 1, 30),
    () => atTable('surp', 'happy', say(380, 26, 170, 130, que(0, 6, 80, PURP), 0), {}, { L: [-60, -30] }),
    () => atTable('meh', 'big', say(270, 20, 280, 160, machine(-70, 6, .5) + chair(56, 6, .56, STEEL) + cross(-70, 40, .8) + cross(56, 40, .8), 1), { R: [70, -30] }),
    () => atTable('surp', 'big', '', {}, { L: [-60, -80], R: [60, -80] }) + txt('ha', 640, 120, 40, '#e8904a') + txt('ha', 690, 170, 52, '#e8904a'),
    () => office() + desk(60, 380, 648, 130) + [130, 260, 510, 640].map((x, i) => fig(x, 280, .84, [FIG.T1, DI, FIG.T4, FIG.T6][i], i === 1 ? 'happy' : 'meh')).join('') + desk(60, 380, 648, 130) + chair(384, 270, 1.1, RED) + que(384, 120, 90),
    () => office() + chair(384, 260, 1.4, RED) + fig(384, 250, 1.14, OB, 'big', { R: [90, -70] }) + desk(60, 380, 648, 130) + star(240, 120, 24, '#ffc53a') + star(530, 110, 30, '#ffc53a'),
    () => office() + S(260, { t: ORG, h: '#3a2a20', s: ['#ffb39a', '#e8705a'] }, 'scared', { L: [-50, -90], R: [50, -90] }, 1.08, 262) + thinkB(400, 40, 310, 210, door(0, 88, .76, GREEN) + K.arrowG(-90, 30, .8, 0, RED), 330, 150),
    () => office() + machine(130, 330, 1.2, RED, 1) + chair(320, 330, 1.1, PURP) + chair(460, 340, 1.1, TEAL) + S(620, DI, 'big', { L: [-70, -90], R: [60, -90] }) + star(250, 110, 24, '#ffc53a') + star(420, 160, 18, '#ffc53a') + confetti(12, 180)
  ], () => office() + S(270, OB, 'wink', {}, 1.12, 260) + que(560, 260, 220));
  // ======== vistas al mar
  const AN = { t: GREEN, h: '#4a3020', beard: 1 }, SR = { t: ORG, h: '#7a3a20', girl: 1 }, RE = { t: BLUE, h: '#2c2220' };
  const cell = (o = '', d = .16) => room('#c9c2b4', '#a89e8c', '#8a6f52', '#5f4a34') + dark(d) + bed(230, 380, .8, '', BLUE) + o;
  const painting = (x, y, w, h) => frame(x, y, w, h, seaPic(w - 18, h - 18));
  K.put('es-a2-meer', [
    () => home('eve', { nowin: 1 }) + fig(170, 290, .96, AN, 'big', {}) + fig(310, 296, .92, SR, 'love', { R: [70, 10] }) + desk(100, 390, 560, 120) + at(530, 262, re(-160, -120, 320, 226, 10, '#2f3650') + `<g ${clip(re(-148, -108, 296, 200, 4, '#000'))}>` + seaPic(296, 200) + hotelOut(-70, 92, .5) + '</g>'),
    () => street('eve', 1) + car(384, 370, 1.3, BLUE, { f: fc(AN, 'sleep', .5) }) + suitcase(330, 212, .5, RED) + zz(520, 230, .9) + lines(40, 330, 1) + clock(660, 90, 52, 6, 0),
    () => cell(S(560, SR, 'surp', { L: [-50, -90], R: [50, -90] }, .96, 276) + S(420, AN, 'sad', {}, .98, 272) + lamp(384, 40, 0, STEEL) + ci(384, 84, 60, rad([['#ffe9a0@.5', 0], ['#ffe9a0@0', 1]], .5, .5, .5)), .3),
    () => K.hotel({}) + fig(560, 262, .98, RE, 'happy') + desk(420, 356, 348, 156) + S(210, SR, 'angry', { R: [80, -40] }, 1.02, 262) + say(260, 26, 200, 140, seaPic(140, 86), 1),
    () => cell(painting(400, 60, 300, 190) + S(330, RE, 'big', { R: [110, -80] }, .98, 274) + S(130, SR, 'surp', {}, .88, 292), .1),
    () => room('#c9c2b4', '#a89e8c', '#8a6f52', '#5f4a34') + painting(134, 40, 500, 330),
    () => `<rect width="${W}" height="${H}" fill="${lin(['#7f8ba6', '#b5bfd0'])}"/>` + re(0, 260, W, 120, 0, lin(['#5f86a8', '#86a8bf'])) + re(0, 370, W, 150, 0, lin(['#d9c79c', '#b8a272'])) + [[180, 70], [420, 50], [640, 80]].map(([x, y]) => K.cloud(x, y, 1.4, '#6d7890')).join('') + many(40, i => ln(`M${(i * 97) % W} ${100 + (i * 53) % 380}l-8 26`, '#dff0ff', 4, 'opacity=".8"')) + fig(320, 320, .8, AN, 'sad', { legs: 1 }) + fig(440, 324, .78, SR, 'sad', { legs: 1 }) + K.umbrella(384, 220, 1.5, RED),
    () => cell(painting(400, 40, 320, 210) + warm(620, 90, 200, .8) + fig(170, 290, .84, AN, 'big', { top: K.sunhat }) + fig(300, 290, .84, SR, 'love', {}) + at(230, 420, re(-190, -60, 380, 130, 16, lin(BLUE))), 0)
  ], () => cell(S(420, AN, 'think', {}, 1, 270) + que(610, 220, 190), .1));
  // ======== el ascensor
  const NU = { t: PINK, h: '#3a2620', girl: 1 }, F = [FIG.T1, FIG.T5, FIG.T7], NE = P.GRANDPA;
  K.put('es-a2-umzug', [
    () => street('day', 1) + at(530, 440, re(-130, -370, 260, 370, 4, lin(['#ffd9a0', '#e8a86a'])) + re(-146, -386, 292, 24, 4, '#b5504a') + many(15, i => re(-104 + (i % 3) * 78, -350 + Math.floor(i / 3) * 66, 50, 42, 4, i < 3 ? '#ffd84f' : '#cdeefa', 'stroke="#fff" stroke-width="4"')) + re(-24, -40, 48, 40, 3, '#7a4a28') + txt('5', -180, -320, 60, '#e23c3c')) + S(200, NU, 'big', { R: [80, -100] }) + box(300, 440, .8) + box(90, 446, .7),
    () => hall() + lift(480, 446, 1.35, { sign: 1 }) + S(190, NU, 'sad', { R: [80, -30] }, 1, 268),
    () => stairs() + fig(180, 330, .84, NU, 'scared', { legs: 1, L: [-34, 0], R: [34, 0] }) + box(180, 346, .8) + fig(360, 250, .84, F[0], 'sad', { legs: 1, L: [-34, 0], R: [34, 0] }) + box(360, 266, .8) + fig(550, 130, .84, F[1], 'scared', { legs: 1, L: [-34, 0], R: [34, 0] }) + box(550, 146, .8) + txt('40', 90, 110, 80, '#e23c3c'),
    () => stairs() + g(fridge(480, 230, .82), 'rotate(18 480 230)') + fig(300, 320, .88, F[0], 'scared', { legs: 1, R: [86, -30] }) + fig(620, 70, .8, F[2], 'scared', { L: [-50, 50] }) + sweat(350, 190, 1.2) + at(110, 420, re(-90, -30, 180, 60, 14, lin(BLUE)) + re(-90, -44, 14, 100, 4, lin(WOOD))),
    () => home('night') + dark(.12) + sofa(384, 370, 1.15, GREEN) + [NU, F[0], F[1]].map((L, i) => fig(230 + i * 152, 306, .88, L, 'sleep', i === 1 ? {} : { [i ? 'R' : 'L']: [i ? 80 : -80, 50] })).join('') + clock(300, 110, 56, 11, 0) + zz(420, 120, .9, '#cfc4ff') + box(700, 440, .8),
    () => home('night', { nowin: 1, noframe: 1 }) + door(590, 446, 1.4, GREEN, { open: 1 }) + S(600, NE, 'big', { L: [-80, -70] }, .96, 276) + S(220, NU, 'happy', {}, .98) + say(330, 14, 190, 170, lift(0, 72, .58), 0),
    () => home('night', { nowin: 1, noframe: 1 }) + S(240, NU, 'angry', { R: [80, -60] }, 1.06, 262) + say(330, 20, 200, 180, lift(0, 76, .6, { sign: 1 }), 1) + S(640, NE, 'surp', {}, .98),
    () => hall() + lift(500, 446, 1.4, { open: 1 }) + S(500, NE, 'big', { L: [-90, 20] }, .92, 284) + drop(at(340, 330, re(-52, -34, 104, 68, 5, '#fff6d8') + txt('2019', 0, 13, 36, INK), 1.1, -10)) + S(150, NU, 'surp', { L: [-50, -90], R: [50, -90] }, .98)
  ], () => hall() + lift(320, 446, 1.4, { sign: 1 }) + que(610, 260, 200));
  Object.assign(K, { smell, pills, partyR, crowd, veil, church, pew, taxi, jumper, machine, chair, painting, cell });   // (for the other courses' stories)
};
