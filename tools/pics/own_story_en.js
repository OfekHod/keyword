// The English course's own stories (stories.js en; the Hebrew speakers' English course has the same): one scene a sentence, then the question's
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, txt, star, sun, many, homeAt, heart, fig, INK, FIG, cloud, RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, BROWN, P, room, view, win, home, bedroom, kitchen, street, trainSide, station, inTrain, table, desk, stationOut,
    office, market, beach, hall, door, stairs, half, bag, suitcase, cake, bigcake, note$, say, thinkB, bang, que, zz, sweat, notes, clock, sofa, dark, warm, S, fc, no, dots, ok, lines, mob, box, lift, sleepB, hatP, book, cross, mug, seaPic, mstall, heap, partyR, crowd, block, firm, apple, kilo, clinic, bolt, fist, key, bed } = K, L0 = { L: 0, R: 0 };
  // ======== why is the flat so cheap?
  const BE = { t: BLUE, h: '#5a3a24' }, MI = { t: PINK, h: '#d08a3a', girl: 1 }, AG = { t: ['#5a6480', '#3a4258', '#262c3e'], h: '#4a3a30', stache: 1 };
  const MANE = ['#d98a34', '#a85a1c', '#7a3a12'], LI = ['#ffd98a', '#f0ac45', '#c97f22'];
  const lionH = (roar = 0) => many(12, i => at(66 * Math.cos(i * .5236), 66 * Math.sin(i * .5236), ci(0, 0, 32, lin(MANE)))) + ci(0, 0, 74, MANE[1]) + ci(-44, -50, 18, LI[1]) + ci(44, -50, 18, LI[1]) + el(0, 0, 58, 56, rad(LI)) + (roar ? pa('M-34 -14l18 8M34 -14l-18 8', 'none', `stroke="${INK}" stroke-width="7"`) : ci(-20, -10, 7, INK) + ci(20, -10, 7, INK)) + el(0, 14, 28, 18, '#fff1d6') + pa('M-12 2H12L0 14z', '#7a3a2a') + (roar ? el(0, 36, 26, 24, '#7a1f2a') + el(0, 48, 16, 9, '#f07a86') + pa('M-18 22l5 14l6 -14zM18 22l-5 14l-6 -14z', '#fff') : pa('M0 14V22M-14 24Q-6 32 0 22Q6 32 14 24', 'none', `stroke="${INK}" stroke-width="4"`));
  const lion = (x, y, k = 1, roar = 0) => at(x, y, sh(20, 160, 110, 14) + ln('M96 120Q150 110 146 50', LI[2], 14) + ci(146, 44, 16, MANE[1]) + pa('M-50 156Q-62 50 0 40Q90 50 96 156z', lin(LI)) + re(-46, 90, 30, 72, 14, LI[1]) + re(4, 90, 30, 72, 14, LI[1]) + el(-30, 160, 20, 10, LI[0]) + el(20, 160, 20, 10, LI[0]) + lionH(roar), k);
  const waves = (x, y, k, c = '#ffd84f', r = 0) => at(x, y, [40, 74, 108].map(d => pa(`M${d * .7} ${-d * .7}A${d} ${d} 0 0 1 ${d * .7} ${d * .7}`, 'none', `stroke="${c}" stroke-width="11"`)).join(''), k, r);
  K.put('en-a1-wohnung', [
    () => home('day') + warm(560, 180, 330, .45) + sofa(520, 370, .95, TEAL) + S(140, BE, 'big', { L: [-60, -100] }, 1, 270) + S(270, MI, 'love', { R: [60, -100] }, .97, 274) + note$(430, 110, .85) + K.arrowG(510, 112, .45, 90, GREEN),
    () => home('day') + S(170, BE, 'think', {}, 1, 270) + S(300, MI, 'think', { R: [70, -60] }, .97, 274) + say(380, 14, 290, 190, note$(-50, 0, 1.4) + txt('?', 80, 36, 110, '#8f66e8'), 1),
    () => home('day') + S(570, AG, 'big', { L: [-90, -30], R: [70, -90] }, 1.06, 260) + S(170, BE, 'happy', {}, .94, 282) + say(270, 10, 230, 160, sun(-52, -4, 30) + g(pa('M-20 -18H-4L22 -40V40L-4 18H-20z', '#4a5672'), 'translate(24 0) scale(.8)') + waves(46, 0, .36, '#e8862a'), 0),
    () => home('night') + dark(.1) + at(30, 20, sleepB(230, 340, 1.05, BE, BLUE, 'sleep')) + zz(330, 200, 1.1),
    () => kitchen('day') + S(230, BE, 'happy', { R: [70, -10] }, 1.02, 264) + mug(328, 256, .9) + S(520, MI, 'big', { L: [-70, -60] }, 1, 268) + at(384, 90, g(pa('M-20 -18H-4L22 -40V40L-4 18H-20z', '#8b96aa'), '') + cross(6, 0, .9)),
    () => bedroom('day') + g(sleepB(220, 370, 1, BE, BLUE, 'surp'), 'rotate(-2 220 370)') + clock(330, 90, 54, 6, 0) + waves(720, 200, 1.7, '#ff8a2a', 180) + txt('ROAR!', 470, 330, 100, '#e23c3c', 'transform="rotate(-8 470 330)"') + bang(170, 180, 110),
    () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + cloud(120, 70, .8, '#fff') + re(0, 380, W, 140, 0, lin(['#a9db78', '#6fb04e'])) + re(20, 60, 250, 360, 4, lin(['#ffe2c0', '#ecc08a'])) + re(90, 130, 120, 130, 4, '#cdeefa', 'stroke="#fff" stroke-width="10"') + `<g ${clip(re(90, 130, 120, 130, 0, '#000'))}>` + fig(120, 240, .62, BE, 'surp', L0) + fig(182, 244, .6, MI, 'surp', L0) + '</g>' + lion(450, 280, 1.05, 1) + lion(650, 320, .8) + many(9, i => ln(`M${310 + i * 56} 150V450`, '#7d889c', 8, 'opacity=".9"')) + re(290, 140, 480, 14, 5, '#5a6478') + at(540, 90, drop(re(-90, -40, 180, 74, 12, lin(GREEN))) + txt('ZOO', 0, 18, 58, '#fff'))
  ], () => home('night', { noframe: 1 }) + S(180, BE, 'think', {}, 1, 270) + S(310, MI, 'think', {}, .97, 274) + waves(760, 330, 1.3, '#ff8a2a', 180) + que(490, 230, 190));
  // ======== everything hurts: the finger
  const MX = { t: ORG, h: '#4a3a2c' }, DW = Object.assign({}, P.DOC, { girl: 1, h: '#6a3420', beard: 0, stache: 0 });
  const poke = (x, y) => K.knock(x, y, .55);
  const mx = (x, m, o, k = 1, y = 268) => S(x, MX, m, o, k, y);
  K.put('en-a1-arzt', [
    () => clinic() + fig(620, 250, .98, DW, 'happy') + desk(480, 350, 288, 140) + S(210, MX, 'cry', { L: [-60, 0], R: [60, 0] }, 1.02, 264) + bolt(110, 130, .8) + bolt(310, 120, .8) + bolt(320, 300, .7),
    () => clinic() + S(560, DW, 'think', { L: [-90, -30] }, 1.04, 262) + S(180, MX, 'sad', {}, 1, 268) + say(250, 14, 230, 150, at(-50, 6, re(-13, -46, 26, 70, 13, lin(['#ffd9b0', '#f2b48a'])) + re(-24, 6, 48, 42, 14, lin(['#ffd9b0', '#f2b48a']))) + txt('?', 40, 34, 100, '#8f66e8'), 0),
    () => clinic() + mx(384, 'cry', { R: [40, -104] }, 1.14, 258) + bolt(450, 90, 1.1) + poke(434, 142),
    () => half(clinic() + mx(200, 'cry', { R: [10, -56] }, 1.14, 258) + bolt(290, 130, .9), clinic() + g(fig(560, 240, 1.06, MX, 'cry', { legs: 1, R: [54, 118] }), 'rotate(7 560 300)') + bolt(660, 380, .9)),
    () => clinic() + mx(130, 'cry', { L: [-44, 40], R: [-34, 14] }, .96, 276) + bolt(50, 210, .7) + mx(384, 'cry', { R: [56, -76] }, .96, 276) + bolt(470, 150, .8) + mx(640, 'cry', { R: [6, 60] }, .96, 276) + bolt(730, 330, .8),
    () => clinic() + S(520, DW, 'big', { L: [-90, -20], R: [80, -90] }, 1.08, 258) + S(190, MX, 'surp', { R: [110, -20] }, 1.02, 264) + txt('ha', 660, 130, 60, '#e8862a') + txt('ha', 700, 210, 48, '#e8862a'),
    () => clinic() + fist(384, 250, 1.35) + bolt(200, 130, .9) + fig(660, 320, .8, MX, 'shy', { legs: 1 }) + fig(110, 320, .8, DW, 'big', { legs: 1, R: [80, -60] })
  ], () => clinic() + mx(280, 'sad', { L: [-90, -30], R: [90, -30] }, 1.08, 260) + que(580, 250, 210));
  // ======== apples with a note
  const AN = { t: PURP, h: '#b8562a', girl: 1 }, SE = { t: GREEN, h: '#6a4a2a', beard: 1 };
  const stA = (m, o, x = 530, k = 1.05) => mstall(x, 300, k, fig(0, -46, .86, SE, m, o), heap(() => apple(0, 0, .5)), '#e8574d');
  const lab = (x, y, k, r = 0) => at(x, y, el(0, 0, 17, 13, '#fff', 'stroke="#2f7fd0" stroke-width="4"') + re(-9, -4, 18, 3, 1, '#2f7fd0') + re(-6, 3, 12, 3, 1, '#2f7fd0'), k, r);
  K.put('en-a1-markt', [
    () => market() + stA('happy', {}, 600, .82) + mstall(350, 274, .76, fig(0, -46, .86, FIG.T4, 'happy'), heap(() => K.tom(0, 0, .8)), '#46a35c') + S(150, AN, 'happy', {}, 1.04, 262) + bag(250, 420, .42, GREEN),
    () => market() + S(200, AN, 'love', { R: [90, -20], L: [-60, -100] }, 1.04, 262) + mstall(560, 300, 1, fig(0, -46, .86, FIG.T5, 'big', { L: [-60, -90] }), heap(i => i % 3 === 0 ? apple(0, 0, .5) : i % 3 === 1 ? ci(0, 0, 20, rad(ORG)) : apple(0, 0, .5, ['#d7f08a', '#9fd04a', '#5f9a2a'])), '#f7a52b') + at(330, 90, heart(0, 0, .45, '#ef3f57')),
    () => market() + stA('big', { L: [-40, -10], R: [70, -90] }, 230) + say(370, 14, 380, 230, re(-160, 40, 320, 34, 6, lin(['#8fd06a', '#4f9f3a'])) + many(3, i => at(-104 + i * 104, 14, re(-7, 0, 14, 40, 3, '#8a5a30') + ci(0, -26, 42, rad(['#8fd06a', '#3f9a45'])) + apple(-16, -30, .36) + apple(14, -16, .36) + apple(6, -50, .36))), 0),
    () => market() + stA('happy') + S(200, AN, 'happy', { R: [70, -96] }, 1.04, 262) + apple(276, 160, 1) + note$(330, 270, 1.05, -8) + bag(320, 420, .6, GREEN, at(0, -56, apple(-34, 0, .7) + apple(6, -8, .7) + apple(40, 0, .7))) + kilo('1 kg', 104, 90, '#2f8f45'),
    () => kitchen('day') + S(170, AN, 'surp', { R: [100, -30] }, 1.04, 262) + apple(430, 230, 3) + lab(410, 230, 2.6, -8) + at(600, 300, at(0, -30, apple(-50, -16, 1) + lab(-54, -14, .8) + apple(4, -30, 1) + lab(0, -28, .8) + apple(58, -16, 1) + lab(54, -14, .8)) + pa('M-110 -30H110Q100 40 40 44H-40Q-100 40 -110 -30z', lin(['#8fd0ea', '#3f8fc0']))),
    () => kitchen('day') + apple(230, 270, 5) + at(500, 230, drop(re(-190, -110, 380, 210, 100, '#fff', 'stroke="#2f7fd0" stroke-width="14"')) + txt('SUPERMARKET', 0, -20, 40, '#2f7fd0') + txt('2 $ / kg', 0, 52, 66, '#e23c3c'), 1, -5) + ln('M320 260L300 262', '#2f7fd0', 10)
  ], () => market() + stA('think', {}, 300) + que(620, 240, 200));
  // ======== the party at the wrong door
  const MOM = { t: PINK, h: '#8d8794', girl: 1, spec: 1 }, PA = { t: TEAL, h: '#4a3426' }, OL = { t: GOLD, h: '#e6e2da', spec: 1, beard: 1 };
  const guests = (m, xs, y = 296, k = .88) => [MOM, FIG.T2, FIG.T6, FIG.T4].slice(0, xs.length).map((L, i) => S(xs[i], L, m, { L: [-60, -100], R: [60, -100], top: hatP([RED, GREEN, GOLD, PURP][i]) }, k, y)).join('');
  K.put('en-a1-geburtstag', [
    () => home('day') + S(240, PA, 'big', { L: [-60, -90], R: [70, -60] }, 1.04, 262) + txt('30', 520, 330, 190, '#8f66e8'),
    () => home('day') + S(170, PA, 'sad', { R: [80, -10] }, 1.04, 262) + mob(320, 240, 1.2, dots(0, 0, .8, '#a9b4c4'), 8) + [[480, 150, MOM], [640, 150, FIG.T2], [560, 320, FIG.T4]].map(a => at(a[0], a[1], drop(ci(0, 0, 62, '#fff')) + `<g ${clip(ci(0, 0, 56, '#000'))}>` + ci(0, 0, 56, '#dfeefb') + fig(0, 54, .74, a[2], 'meh', L0) + '</g>' + cross(44, 42, .5))).join(''),
    () => bedroom('night') + sleepB(230, 360, 1, PA, TEAL, 'cry') + clock(330, 100, 50, 8, 30),
    () => re(0, 0, W, H, 0, '#3a4070') + `<g ${clip(re(0, 0, 440, H, 0, '#000'))}>${bedroom('night')}</g>` + sleepB(170, 370, .8, PA, TEAL, 'surp') + clock(330, 90, 50, 10, 0) + `<g ${clip(re(460, 0, 308, H, 0, '#000'))}>${partyR('')}</g>` + notes(610, 170, 1.7) + notes(690, 270, 1.2, '#e23c6a') + notes(530, 280, 1.1, '#2f8f6a') + waves(560, 390, .9, '#ff8a2a', 180) + re(438, 0, 24, H, 0, '#c9b48a'),
    () => partyR(guests('big', [330, 450, 570, 690])) + door(120, 440, 1.2, TEAL, { open: 1 }) + S(130, PA, 'surp', { L: [-50, -90], R: [50, -90] }, .92, 284) + bang(230, 130, 100),
    () => hall() + door(190, 440, 1.3, TEAL) + txt('30', 190, 120, 60, '#8f66e8') + door(570, 440, 1.3, RED, { open: 1 }) + notes(570, 220, 1.2) + K.balloons(690, 260, .8) + K.arrowG(384, 270, .9, 0, GREEN) + cross(190, 260, 1.4),
    () => partyR(S(384, OL, 'love', { L: [-80, -90], R: [80, -90], top: hatP(PURP) }, 1.1, 256) + S(140, PA, 'happy', { top: hatP(TEAL) }, .9, 290) + S(640, MOM, 'big', { L: [-60, -90], top: hatP(RED) }, .9, 290)) + bigcake(384, 440, .8)
  ], () => hall() + door(190, 440, 1.3, TEAL) + door(570, 440, 1.3, RED) + que(384, 220, 190));
  // ======== the boss was on the same train
  const KA = { t: BLUE, h: '#c8803a', girl: 1 }, DO = { t: TEAL, h: '#4a2c20', girl: 1 }, BS = P.BOSS;
  K.put('en-a2-zug', [
    () => home('day', { nowin: 1 }) + S(200, KA, 'happy', { R: [70, 0] }, 1.04, 262) + thinkB(340, 40, 390, 260, at(-20, 26, fig(-40, 0, .64, BS, 'happy', L0) + desk(-140, 34, 280, 60)) + clock(124, -56, 42, 10, 0), 290, 150),
    () => station(trainSide(620, 250, .95, RED, [fc(FIG.T2), fc(FIG.T4)])) + lines(560, 330, 1) + g(fig(200, 280, 1, KA, 'surp', { legs: 1, L: [-90, 0], R: [90, -60] }), 'rotate(10 200 280)') + bag(80, 440, .4, BROWN),
    () => station('') + S(180, KA, 'sad', {}, 1.02, 266) + clock(400, 190, 100, 9, 20) + txt('+40', 620, 220, 116, '#e23c3c'),
    () => station('') + S(270, KA, 'scared', { R: [50, -88] }, 1.08, 258) + mob(344, 150, .56, '', 12) + waves(400, 150, .7, '#8f66e8') + at(610, 200, re(-70, -20, 140, 70, 14, lin(['#4a5672', '#2f3850'])) + pa('M-84 -18Q-84 -62 0 -62T84 -18L54 -10Q50 -34 0 -34T-54 -10z', lin(['#5b6786', '#3a4560'])) + ci(0, 16, 22, '#dfe6ee') + many(8, i => ci(13 * Math.cos(i * .785), 16 + 13 * Math.sin(i * .785), 3, '#4a5672'))) + cross(610, 330, 1.2),
    () => street('day', 2) + firm(560, 410, 1.02) + g(fig(230, 280, 1, KA, 'scared', { legs: 1, L: [-90, 0], R: [90, -30] }), 'rotate(9 230 280)') + lines(80, 250, 1) + sweat(300, 150),
    () => office() + S(190, KA, 'scared', { L: [-40, -10], R: [40, -10] }, 1.04, 262) + S(580, DO, 'think', {}, 1, 268) + say(270, 14, 220, 150, clock(0, 0, 54, 10, 40), 1),
    () => office() + S(580, DO, 'happy', { L: [-90, -50] }, 1.02, 264) + S(170, KA, 'surp', {}, 1, 268) + say(250, 10, 240, 170, fig(-40, 40, .6, BS, 'happy', L0) + cross(-40, 6, 1.1) + dots(66, 10, .8, '#8b96aa'), 0),
    () => office() + door(640, 440, 1.2, WOOD, { open: 1 }) + g(fig(470, 270, 1.02, Object.assign({}, BS, { s: K.REDS }), 'scared', { legs: 1, L: [-100, -20], R: [90, -40] }), 'rotate(-9 470 270)') + sweat(560, 130, 1.3) + sweat(380, 150, 1) + lines(560, 330, 1) + S(150, KA, 'surp', {}, .94, 282),
    () => office() + S(560, BS, 'big', { L: [-100, -10] }, 1.04, 262) + S(330, KA, 'love', { R: [100, -10] }, 1, 268) + say(90, 10, 260, 150, trainSide(-12, -8, .17, RED) + K.arrowG(-6, 40, .36, 0, RED), 1) + ok(446, 160, .9)
  ], () => office() + clock(190, 180, 90, 10, 40) + desk(330, 350, 400, 150) + que(530, 210, 200));
  // ======== Tom speaks Spanish
  const TO = { t: RED, h: '#5a3a24' }, CL = { t: ORG, h: '#2a2220', beard: 1, s: ['#e0a878', '#b87848'] };
  const flagES = (x, y, k = 1, r = 0) => at(x, y, drop(re(-60, -40, 120, 80, 6, '#c8202f')) + re(-60, -20, 120, 40, 0, '#ffc83a'), k, r), flagBR = (x, y, k = 1, r = 0) => at(x, y, drop(re(-60, -40, 120, 80, 6, '#2f9a4a')) + pa('M-50 0L0 -32L50 0L0 32z', '#ffd84f') + ci(0, 0, 17, '#2a4f9a') + ln('M-16 -3Q0 -8 16 5', '#fff', 4), k, r);
  K.put('en-a2-job', [
    () => office() + fig(560, 256, 1.02, P.BOSSW, 'happy') + desk(390, 350, 360, 150) + S(190, TO, 'big', { R: [70, -70] }, 1.04, 262) + say(280, 14, 200, 140, flagES(-26, 0, .9) + ok(62, 24, .5), 1),
    () => home('day') + S(200, TO, 'shy', { R: [60, -70] }, 1.04, 262) + say(300, 14, 230, 110, txt('hola', 0, 18, 62, '#e8862a'), 1) + at(560, 260, drop(re(-120, -46, 240, 92, 22, '#fff')) + txt('gracias', 0, 18, 58, '#8f66e8')),
    () => office() + S(560, P.BOSSW, 'love', { L: [-90, -60], R: [70, -100] }, 1.04, 262) + S(180, TO, 'happy', {}, 1, 268) + star(360, 110, 34, '#ffc83a') + star(430, 170, 22, '#ffc83a') + bag(290, 430, .4, BROWN),
    () => office() + S(580, P.BOSSW, 'happy', { L: [-90, -40] }, 1.02, 264) + S(150, TO, 'scared', { L: [-54, -90], R: [54, -90] }, 1, 268) + say(240, 10, 260, 190, fig(-60, 46, .66, CL, 'happy', L0) + K.cal(16, -40, 84, 80) + txt('+1', 58, 34, 38, '#e23c3c'), 0),
    () => home('night', { nowin: 1 }) + win(560, 60, 170, 150, 'night') + warm(330, 230, 260, .5) + fig(330, 280, 1.08, TO, 'think', { L: [-50, 40], R: [50, 40] }) + desk(110, 372, 440, 140) + book(330, 346, 1.1, 0, GOLD) + at(170, 360, book(0, -8, .8, 0, RED) + book(4, -40, .8, 3, BLUE) + book(-4, -72, .8, -3, GREEN)) + mug(480, 340, .9) + clock(130, 110, 56, 3, 0),
    () => home('day') + S(210, TO, 'sleep', {}, 1.04, 262) + txt('100', 480, 330, 150, '#2f8f45') + at(480, 150, many(6, i => at(-110 + (i % 3) * 110, -30 + Math.floor(i / 3) * 56, drop(re(-46, -20, 92, 40, 10, '#fff')) + re(-30, -5, 60, 10, 5, [RED, GOLD, BLUE, GREEN, PURP, PINK][i][1])))),
    () => office() + S(200, TO, 'big', { L: [-70, -50], R: [90, -40] }, 1.04, 262) + S(590, CL, 'happy', {}, 1.02, 264) + suitcase(690, 440, .6, BROWN) + say(280, 10, 220, 150, flagES(0, -4, 1.1), 1),
    () => office() + S(590, CL, 'think', { L: [-40, -60] }, 1.04, 262) + S(170, TO, 'big', { L: [-90, -60], R: [90, -60] }, 1, 268) + [[300, 90], [360, 170], [290, 240], [440, 110], [450, 220]].map((a, i) => at(a[0], a[1], drop(re(-44, -20, 88, 40, 12, '#fff')) + re(-28, -5, 56, 10, 5, [RED, GOLD, BLUE, GREEN, PURP][i][1]))).join(''),
    () => office() + S(560, CL, 'big', { L: [-80, -40], R: [70, -90] }, 1.06, 260) + S(160, TO, 'surp', { L: [-54, -90], R: [54, -90] }, 1, 268) + say(250, 10, 230, 160, flagBR(0, -4, 1.3), 0)
  ], () => office() + S(200, CL, 'happy', {}, 1.04, 262) + que(530, 230, 210));
  // ======== sea view
  const D1 = { t: BLUE, h: '#5a3a24', beard: 1 }, D2 = { t: PINK, h: '#8a4a20', girl: 1 }, K1 = P.KID, K2 = P.BOY;
  const road = o => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + cloud(150, 80, .9, '#fff') + sun(660, 80, 32) + pa('M0 280Q180 200 380 260T768 230V400H0z', lin(['#a9db78', '#7fbf57'])) + re(0, 370, W, 150, 0, '#5a6278') + many(6, i => re(20 + i * 140, 450, 80, 10, 3, '#fff', 'opacity=".8"')) + o;
  const inn = (x, y, k) => at(x, y, sh(0, 4, 190, 14) + re(-170, -230, 340, 230, 4, lin(['#e9d3b0', '#c4a070'])) + pa('M-196 -226L0 -330L196 -226z', lin(['#a86a4a', '#7a4430'])) + many(8, i => re(-140 + (i % 4) * 76, -206 + Math.floor(i / 4) * 76, 48, 50, 3, '#cdeefa', 'stroke="#fff" stroke-width="5"')) + re(-30, -66, 60, 66, 3, '#7a4430') + drop(re(-72, -262, 144, 40, 6, '#fff')) + txt('HOTEL', 0, -231, 34, '#7a4430') + pa('M110 -220l14 26l-10 20l16 30M-120 -90l-12 24l12 20', 'none', 'stroke="#9a7a50" stroke-width="4"'), k);
  const rm = o => room('#f3ead8', '#e6d6b8', '#c39a6a', '#8f6a42') + o;
  const pict = (x, y, k = 1) => at(x, y, drop(re(-140, -100, 280, 200, 6, lin(['#d9a24a', '#a8702a']))) + seaPic(248, 168), k);
  K.put('en-a2-meer', [
    () => home('day', { nowin: 1 }) + S(160, D1, 'happy', {}, 1, 270) + S(290, D2, 'love', { R: [70, -40] }, .97, 274) + thinkB(390, 40, 350, 250, inn(-40, 60, .42) + note$(100, 10, .7) + K.arrowG(100, 60, .4, 90, GREEN), 350, 150),
    () => home('eve', { nowin: 1 }) + at(400, 240, re(-230, -190, 460, 310, 14, '#2f3650') + re(-214, -174, 428, 278, 6, '#fff') + many(6, i => at(-142 + (i % 3) * 142, -100 + Math.floor(i / 3) * 128, seaPic(126, 100) + ok(48, 36, .34))) + re(-24, 120, 48, 60, 0, '#2f3650') + re(-90, 176, 180, 16, 6, '#2f3650')) + fig(90, 430, .8, D1, 'love'),
    () => road(K.car(384, 380, 1.5, RED, { f: fc(D1, 'meh') }) + `<g ${clip(re(240, 262, 126, 83, 0, '#000'))}>` + fig(284, 354, .5, K1, 'big', L0) + fig(338, 354, .5, K2, 'big', L0) + '</g>' + notes(200, 120, 1.3) + notes(300, 90, 1, '#e23c6a') + clock(620, 180, 50, 8, 0)),
    () => beach() + inn(300, 440, 1.02) + S(560, P.GRAN, 'big', { L: [-60, -100] }, .84, 304) + S(670, { t: GREEN, h: '#b9aca0', beard: 1 }, 'big', { R: [60, -100] }, .86, 300),
    () => stairs() + txt('5', 120, 130, 120, '#e23c3c') + fig(170, 344, .84, D1, 'scared', { legs: 1, R: [60, 20] }) + suitcase(240, 470, .6) + fig(330, 296, .8, D2, 'sad', { legs: 1 }) + fig(470, 230, .62, K1, 'big', { L: [-60, -80] }) + fig(580, 150, .62, K2, 'big', { R: [60, -80] }) + sweat(230, 260),
    () => rm(bed(570, 390, .8, BLUE) + S(200, D1, 'surp', { L: [-70, -60], R: [70, -60] }, 1.04, 262) + S(330, D2, 'think', {}, .98, 272) + at(560, 150, `<g opacity=".95">` + re(-70, -60, 140, 130, 4, '#fff') + re(-60, -50, 120, 110, 0, '#cdeefa') + ln('M0 -50V60M-60 5H60', '#fff', 7) + '</g>' + cross(0, 4, 2))),
    () => rm(pict(384, 140, 1.25) + bed(400, 390, 1.1, BLUE) + fig(80, 420, .8, D1, 'surp') + fig(690, 420, .8, D2, 'surp')),
    () => rm(pict(384, 190, 1.7) + at(384, 420, drop(re(-140, -40, 280, 80, 10, lin(GOLD))) + txt('Sea view', 0, 18, 58, '#6a3a08')))
  ], () => rm(bed(560, 390, .85, BLUE) + S(190, D2, 'think', {}, 1.02, 264) + que(420, 210, 190)));
  // ======== the wrong building
  const JU = { t: GOLD, h: '#4a2c20', girl: 1 }, MK = { t: GREEN, h: '#b8703a' }, F = [FIG.T1, FIG.T4, FIG.T6, FIG.T2, FIG.T5], carry = { legs: 1, L: [-34, 0], R: [34, 0] };
  const plateN = (x, y, k, n, c = BLUE) => at(x, y, drop(re(-44, -44, 88, 88, 14, lin(c))) + txt(String(n), 0, 28, 80, '#fff'), k);
  const dw = o => hall() + door(610, 440, 1.3, PURP) + o;
  K.put('en-a2-umzug', [
    () => street('day', 1) + block(560, 440, 1, 1) + S(210, JU, 'big', { R: [80, -100] }) + box(320, 446, .78) + box(90, 446, .72) + box(90, 390, .5),
    () => street('day', 1) + [...F, MK].map((L, i) => S(70 + i * 126, L, 'big', i % 2 ? { R: [54, -100] } : { L: [-54, -100] }, .82, 304)).join(''),
    () => stairs() + g(sofa(490, 210, .66, PURP), 'rotate(-34 490 210)') + fig(310, 326, .82, MK, 'scared', { legs: 1, R: [90, -60] }) + fig(620, 116, .8, F[3], 'scared', { L: [-70, 50] }) + fig(190, 344, .8, F[1], 'sad', carry) + bag(190, 366, .5, RED) + fig(80, 344, .8, F[2], 'sad', carry) + bag(80, 366, .5, GREEN) + txt('40', 110, 110, 90, '#e23c3c'),
    () => stairs() + txt('5', 110, 140, 130, '#e23c3c') + K.arrowG(210, 110, .8, -90, RED) + fig(330, 330, .84, F[0], 'scared', carry) + box(330, 344, .72) + fig(480, 240, .84, MK, 'sad', carry) + box(480, 254, .72) + fig(630, 150, .84, F[4], 'scared', carry) + box(630, 164, .72),
    () => hall() + box(560, 446, 1) + box(670, 446, .85) + box(600, 362, .8) + sofa(250, 400, 1.1, PURP) + fig(130, 350, .84, F[1], 'sleep') + fig(250, 350, .84, MK, 'sleep') + fig(370, 350, .84, F[2], 'sleep') + clock(130, 110, 56, 5, 0) + sweat(190, 240, 1.2) + sweat(430, 240, 1.2),
    () => dw(S(400, JU, 'scared', { R: [96, -10] }, 1.02, 264) + key(520, 240, .62, 0) + cross(610, 150, 1.2) + box(170, 446, .9) + box(170, 372, .66)),
    () => dw(S(280, JU, 'surp', { R: [80, -40] }, 1.06, 260) + at(420, 220, drop(re(-76, -56, 152, 112, 8, '#fff')) + homeAt(-32, 26, .36) + plateN(40, 0, .66, 2), 1, 6)),
    () => `<rect width="${W}" height="${H}" fill="${view('eve')}"/>` + block(150, 340, .74) + block(610, 340, .74, 1, ['#ffe2c0', '#ecc08a']) + re(0, 340, W, 180, 0, '#5a6278') + many(6, i => re(20 + i * 136, 430, 76, 10, 3, '#fff', 'opacity=".8"')) + plateN(150, 200, 1.1, 1, RED) + plateN(610, 200, 1.1, 2, GREEN) + K.arrowG(384, 200, .9, 0, GREEN) + fig(260, 340, .64, JU, 'shy', { legs: 1 }),
    () => hall() + S(520, MK, 'love', { L: [-60, -10], R: [40, -20] }, 1.06, 260) + S(210, JU, 'shy', {}, 1.02, 264) + say(280, 14, 190, 150, at(0, 0, heart(0, 0, .8, '#ef3f57')), 0),
    () => hall() + S(520, MK, 'angry', { L: [-90, -60], R: [80, -60] }, 1.06, 260) + S(180, JU, 'big', { L: [-54, -90], R: [54, -90] }, .98, 272) + say(260, 10, 220, 170, box(0, 0, .8) + no(0, 0, 66, 13), 0)
  ], () => dw(S(330, JU, 'think', {}, 1, 268) + que(170, 220, 180)));
};
