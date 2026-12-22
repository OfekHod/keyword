// The Polish course's own stories (stories.js pl): one scene a sentence, then the question's
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, txt, star, sun, many, homeAt, heart, fig, INK, FIG, cloud, RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, BROWN, P, room, view, win, home, bedroom, kitchen, street, trainSide, station, inTrain, table, desk, stationOut,
    office, market, beach, hall, door, stairs, half, bag, suitcase, cake, bigcake, note$, say, thinkB, bang, que, zz, sweat, notes, clock, sofa, dark, warm, S, fc, no, dots, ok, lines, mob, box, lift, pizza, sleepB, hatP, tom, cross, mug, seaPic, mstall, heap, partyR, crowd, taxi, painting, block, firm, shop, till, cart, pile, eyes, kilo } = K;
  const cat = (x, y, k = 1, m) => K.cat(x, y, k, ORG, m), L0 = { L: 0, R: 0 };
  // ======== the "kot" that stays
  const MI = { t: BLUE, h: '#8a5a2c' }, LA = P.GRAN, KOT = { t: BROWN, h: '#dcd4c8', beard: 1, spec: 1 };
  const slippers = (x, y, k) => at(x, y, [-40, 40].map(d => at(d, 0, el(0, 0, 34, 15, lin(['#5b8fd6', '#2f5fa8'])) + ci(d < 0 ? -14 : 14, -9, 11, '#fff') + ci(d < 0 ? -19 : 9, -10, 3, INK) + ci(d < 0 ? -9 : 19, -10, 3, INK))).join(''), k);
  const oldie = (x, m, o, k = 1.04, y = 262) => S(x, KOT, m, o, k, y) + slippers(x, y + 212 * k, k);
  K.put('pl-a1-wohnung', [
    () => street('day', 1) + block(560, 440, 1) + S(220, MI, 'think', { R: [70, -40] }, 1, 270) + mob(320, 210, .7, homeAt(0, 20, .26), 8) + que(420, 110, 90),
    () => home('day') + warm(560, 180, 330, .45) + sofa(520, 370, .95, GREEN) + S(200, MI, 'love', { L: [-60, -100], R: [60, -100] }, 1.04, 262) + note$(370, 110, .85) + K.arrowG(450, 112, .45, 90, GREEN),
    () => home('day') + sofa(560, 370, .85, GREEN) + S(170, LA, 'happy', { R: [70, -60] }, 1.04, 262) + say(290, 14, 230, 190, cat(-26, 6, .56) + ok(76, 40, .5), 1),
    () => home('day') + S(230, MI, 'big', { R: [80, -80] }, 1.04, 262) + thinkB(370, 40, 340, 240, cat(-60, 14, .74) + heart(76, 0, .5, '#ef3f57'), 310, 140),
    () => kitchen('eve') + oldie(500, 'happy', { L: [-80, -20] }) + S(180, MI, 'surp', { L: [-54, -90], R: [54, -90] }, 1, 270) + bang(320, 130, 120),
    () => kitchen('eve') + oldie(220, 'big', { R: [70, -50] }, 1.1, 256) + say(340, 14, 300, 200, at(-54, 10, ci(0, 0, 62, '#fff', 'stroke="#c9d3df" stroke-width="6"') + ci(0, 0, 42, '#f2f5f9') + el(0, 4, 34, 20, '#d98a4a') + many(3, i => ln(`M${-14 + i * 14} -6V14`, '#a35a24', 4))) + txt('?', 84, 34, 96, '#8f66e8'), 1)
  ], () => kitchen('eve') + slippers(260, 440, 2) + que(480, 230, 210));
  // ======== nobody listens to me
  const AD = { t: GREEN, h: '#6a4a2a' }, DO = P.DOC, WF = { t: PINK, h: '#5a3024', girl: 1 };
  const clinic = o => room('#e3f3f5', '#cbe6ea', '#cfdbe4', '#a3b4c2') + at(640, 120, drop(re(-44, -44, 88, 88, 12, '#fff')) + pa('M-12 -30H12V-12H30V12H12V30H-12V12H-30V-12H-12z', RED[1])) + o;
  const pc = (x, y, k) => at(x, y, re(-90, -70, 180, 116, 8, '#2f3650') + re(-80, -60, 160, 96, 3, lin(['#4a5672', '#2f3850'])) + re(-14, 46, 28, 26, 0, '#2f3650') + re(-46, 70, 92, 10, 4, '#2f3650'), k);
  const deaf = (L, m = 'meh') => thinkB(300, 24, 420, 300, fig(-70, 20, .92, L, m, L0) + at(96, 0, pa('M-34 10C-50 -60 40 -76 44 -14C46 26 10 30 8 58C6 86 -28 82 -28 54', '#f2bd94', 'stroke="#c98a5c" stroke-width="7"') + pa('M-10 0C-14 -36 24 -36 22 -8C20 12 0 10 0 30', 'none', 'stroke="#c98a5c" stroke-width="6"')) + no(100, 6, 78, 14), 260, 150);
  K.put('pl-a1-arzt', [
    () => clinic(S(210, AD, 'sad', {}, 1.02, 264) + fig(550, 256, 1.02, DO, 'happy') + desk(400, 350, 330, 150)),
    () => clinic(S(180, AD, 'sad', { R: [60, -30] }, 1.04, 262) + say(290, 14, 400, 220, [FIG.T1, FIG.T4, FIG.T6, FIG.T5].map((L, i) => at(-126 + i * 84, 14, `<g transform="scale(-1 1)">${fig(0, 30, .6, L, 'meh', L0)}</g>`)).join('') + no(0, 0, 96, 16), 1)),
    () => clinic(S(150, AD, 'sad', {}, 1.04, 262) + deaf(WF)),
    () => clinic(S(150, AD, 'sad', { L: [-40, 10] }, 1.04, 262) + deaf(P.BOSS)),
    () => clinic(S(150, AD, 'cry', {}, 1.04, 262) + thinkB(300, 24, 420, 300, K.dog(-60, -26, 1.1, 'sleep') + no(110, 10, 74, 14), 260, 150)),
    () => clinic(S(150, AD, 'think', {}, 1, 268) + fig(600, 256, 1.02, DO, 'meh', { L: [-90, 20], R: [-40, 30] }) + desk(330, 350, 400, 150) + pc(430, 268, .95)),
    () => clinic(fig(560, 256, 1.06, DO, 'happy', { L: [-90, -60] }) + desk(400, 350, 330, 150) + S(190, AD, 'surp', { L: [-54, -90], R: [54, -90] }, 1.02, 264) + say(300, 14, 180, 120, K.arrowG(0, 0, .9, 180, GREEN), 0))
  ], () => clinic(fig(560, 256, 1.02, DO, 'meh') + desk(400, 350, 330, 150) + que(220, 230, 210)));
  // ======== tomatoes "from my garden"
  const ZO = { t: GOLD, h: '#5a3024', girl: 1 }, WU = { t: GREEN, h: '#3a2a22', stache: 1 };
  const mous = pa('M0 -42C-14 -56 -34 -50 -44 -32C-28 -30 -10 -28 0 -36C10 -28 28 -30 44 -32C34 -50 14 -56 0 -42z', '#3a2a22');
  const wu = (m, o = {}, y = -46, k = .86) => fig(0, y, k, WU, m, Object.assign({ front: g(mous, 'translate(0 -4)') }, o));
  const stT = (m, o, x = 530, k = 1.05) => mstall(x, 300, k, wu(m, o), heap(() => tom(0, 0, .8)), '#e8574d');
  K.put('pl-a1-markt', [
    () => market() + stT('happy', {}, 590, .82) + mstall(330, 272, .72, fig(0, -46, .86, FIG.T4, 'happy'), heap(() => K.apple(0, 0, .5)), '#46a35c') + S(150, ZO, 'happy', {}, 1.04, 262) + bag(250, 420, .42, RED),
    () => market() + stT('big', { L: [-80, -30] }) + S(180, ZO, 'think', {}, 1.02, 264),
    () => market() + stT('big', { L: [-40, -10], R: [40, -10] }, 230) + say(370, 14, 380, 230, re(-160, 40, 320, 34, 6, lin(['#a8744a', '#7a5230'])) + many(4, i => at(-120 + i * 80, 40, ln('M0 0V-104', '#4f9f3a', 7) + el(-18, -70, 20, 9, '#5fb544') + el(18, -50, 20, 9, '#5fb544') + tom(-16, -34, .58) + tom(18, -78, .58))), 0),
    () => market() + stT('happy') + S(200, ZO, 'think', { R: [80, -40] }, 1.04, 262) + note$(300, 200, 1, -8) + note$(320, 232, 1, 6) + bag(320, 420, .6, RED, at(0, -56, tom(-34, 0, 1) + tom(6, -8, 1) + tom(40, 0, 1))) + kilo('2 kg', 104, 96, '#2f8f45'),
    () => shop(S(250, ZO, 'happy', { R: [90, -20] }, 1.04, 262) + at(376, 226, re(-26, -40, 52, 90, 8, lin(['#ffffff', '#cfe0ee'])) + pa('M-26 -40L-12 -66H12L26 -40z', '#e6eef6') + re(-26, -10, 52, 30, 0, BLUE[1])) + cart(560, 410, 1.05, at(20, -54, re(-24, -40, 48, 60, 6, lin(GOLD))))),
    () => shop(S(160, ZO, 'surp', { L: [-54, -90], R: [54, -90] }, 1.04, 262) + at(540, 240, wu('surp', { L: [-60, 40] }, 0, 1)) + till() + bang(330, 170, 120)),
    () => shop(cart(384, 400, 2.1, pile(tom, 1.06)) + kilo('10 kg', 636, 130, '#e23c3c', 1.2)) + fig(110, 330, .9, ZO, 'angry')
  ], () => market() + stT('think', {}, 300) + que(620, 240, 200));
  // ======== the surprise that waits in a restaurant
  const EW = { t: PINK, h: '#a8602c', girl: 1 }, PM = { t: RED, h: '#3a2a22', top: pa('M-50 -92Q-50 -146 0 -146T50 -92z', lin(RED)) + re(-54, -98, 108, 16, 8, '#a81f2e') };
  const ppl = [FIG.T1, FIG.T4, FIG.T6, FIG.T2];
  const resto = (o = '') => room('#6a4a6e', '#8a5a6a', '#7a4a3a', '#4a2c26') + win(60, 60, 170, 150, 'night') + win(540, 60, 170, 150, 'night') + warm(384, 150, 280, .5) + o;
  K.put('pl-a1-geburtstag', [
    () => partyR(ppl.map((L, i) => S([80, 210, 560, 690][i], L, 'happy', i % 2 ? { R: [60, -110] } : { L: [-60, -110] }, .9, 292)).join('')) + bigcake(384, 420, 1.05),
    () => home('night', { noframe: 1 }) + door(640, 440, 1.2, TEAL) + ppl.map((L, i) => fig([90, 200, 310, 420][i], 330, .8, L, i % 2 ? 'big' : 'shy')).join('') + dark(.46) + ppl.map((L, i) => at([90, 200, 310, 420][i], 330 - 70 * .8, ci(-15, 0, 9, '#fff') + ci(15, 0, 9, '#fff') + ci(-13, 0, 4, INK) + ci(17, 0, 4, INK), .9)).join('') + ln('M566 442H714', '#ffe7a0', 9),
    () => home('night', { noframe: 1 }) + door(630, 440, 1.3, TEAL, { open: 1 }) + ppl.map((L, i) => S([70, 180, 290, 400][i], L, 'big', { L: [-60, -110], R: [60, -110], top: hatP([RED, GREEN, GOLD, PURP][i]) }, .88, 296)).join('') + K.confetti(30, 40) + bang(520, 130, 110),
    () => home('night', { noframe: 1 }) + door(560, 440, 1.36, TEAL, { open: 1 }) + S(560, PM, 'surp', { L: [-40, 10], R: [40, 10] }, .98, 270) + at(560, 290, re(-70, -16, 140, 34, 4, lin(['#e6c08a', '#b98a4e'])) + re(-70, -16, 140, 10, 4, '#f2d6a8')) + ppl.slice(0, 3).map((L, i) => S([80, 200, 320][i], L, 'meh', { top: hatP([RED, GREEN, GOLD][i]) }, .88, 296)).join(''),
    () => home('night', { nowin: 1 }) + clock(660, 90, 56, 9, 0) + S(170, FIG.T4, 'surp', { R: [90, -40] }, 1.02, 264) + mob(420, 240, 2.3, `<g ${clip(re(-37, -63, 74, 126, 4, '#000'))}>` + fig(0, 40, .5, EW, 'sad', L0) + '</g>', 6) + K.knock(560, 200, .9),
    () => resto(fig(384, 280, 1.06, EW, 'sad', { L: [-50, 10], R: [50, 10] }) + table(384, 380, 1.2) + at(384, 350, ci(0, 10, 2, '#fff') + el(-20, 14, 60, 15, '#fff') + re(66, -50, 12, 64, 4, '#fff') + pa('M72 -50Q58 -70 72 -90Q86 -70 72 -50z', GOLD[1])) + clock(384, 70, 44, 9, 0)),
    () => resto(fig(384, 280, 1.06, EW, 'cry', { L: [-50, 10], R: [50, 10] }) + at(170, 300, K.chair(0, 0, .9)) + at(600, 300, K.chair(0, 0, .9)) + [170, 600].map((x, i) => `<g opacity=".4">${fig(x, 266, .8, ppl[i * 2], 'happy', L0)}</g>`).join('') + table(384, 380, 1.2) + bigcake(384, 366, .5))
  ], () => partyR(ppl.map((L, i) => S([70, 190, 580, 700][i], L, 'think', { top: hatP([RED, GREEN, GOLD, PURP][i]) }, .88, 296)).join('')) + que(384, 240, 220));
  // ======== Paweł's ticket is for tomorrow
  const PA = { t: ORG, h: '#4a3426' }, CO = { t: ['#5b7fd6', '#2f57b0', '#1d3a80'], h: '#7a7068', stache: 1, top: pa('M-52 -96Q-54 -140 0 -142T52 -96z', lin(['#3f66c0', '#22418a'])) + re(-58, -102, 116, 14, 7, '#16275a') + ci(0, -118, 8, GOLD[1]) };
  const cond = (x, m, o = {}, k = 1.02, y = 262) => fig(x, y, k, CO, m, Object.assign({ front: g(mous, 'translate(0 -4) scale(.9)').replace(/#3a2a22/g, '#7a7068') }, o));
  const tick = (x, y, k, s, r = -6, c = '#fff4cf') => at(x, y, drop(re(-90, -46, 180, 92, 10, c)) + re(-90, -46, 180, 22, 10, BLUE[1]) + txt(s, 0, 26, 42, INK) + ci(-90, 6, 10, '#c9b98a') + ci(90, 6, 10, '#c9b98a'), k, r);
  K.put('pl-a2-zug', [
    () => home('day', { nowin: 1 }) + S(200, PA, 'happy', { R: [70, 0] }, 1.04, 262) + suitcase(310, 440, .75) + thinkB(350, 40, 390, 250, trainSide(-10, 0, .42) + clock(120, -66, 40, 8, 0), 290, 150),
    () => bedroom('day') + sleepB(230, 350, 1, PA, ORG, 'surp') + clock(330, 110, 56, 7, 50) + thinkB(430, 210, 300, 180, re(-100, -56, 200, 112, 6, '#3f9a45') + ci(0, 0, 26, 'none', 'stroke="#fff" stroke-width="4"') + ln('M0 -56V56', '#fff', 4) + ci(20, 10, 13, '#fff', 'stroke="#2f3650" stroke-width="4"'), 350, 330),
    () => station(trainSide(600, 250, .95, BLUE, [fc(FIG.T2), fc(FIG.T4)])) + lines(520, 330, 1.1) + g(fig(230, 280, 1, PA, 'surp', { legs: 1, L: [-90, 0], R: [90, -60] }), 'rotate(10 230 280)'),
    () => street('day', 2) + taxi(330, 370, 1.25) + lines(70, 330, 1.3) + K.arrowG(600, 150, 1, 0, GREEN) + at(660, 300, stationOut(0, 0, .5)),
    () => street('day', 2) + stationOut(560, 400, 1) + taxi(170, 390, .8) + note$(180, 130, 1.4, -6) + kilo('150 zł', 180, 220, '#e23c3c', 1.15) + S(400, PA, 'scared', { L: [-50, -90] }, .86, 296) + clock(690, 80, 46, 8, 20),
    () => station(trainSide(440, 250, .95, BLUE, [fc(FIG.T1), 0, 0, fc(FIG.T5)], { door: 40, open: 1 })) + g(fig(330, 270, 1, PA, 'big', { legs: 1, L: [-90, -30], R: [100, -50] }), 'rotate(12 330 270)') + lines(170, 230, 1.2) + suitcase(190, 440, .6),
    () => inTrain('', 'day', { c: BLUE }) + fig(240, 262, 1.1, PA, 'big', { L: [-70, -100], R: [70, -100] }) + at(420, 120, pa('M-50 -46H50V-10Q50 34 0 40Q-50 34 -50 -10z', lin(GOLD)) + re(-12, 38, 24, 30, 0, GOLD[2]) + re(-36, 64, 72, 16, 4, GOLD[2]) + pa('M-50 -34Q-86 -30 -74 0Q-66 16 -46 12M50 -34Q86 -30 74 0Q66 16 46 12', 'none', `stroke="${GOLD[1]}" stroke-width="9"`) + star(0, -8, 20, '#fff')),
    () => inTrain('', 'day', { c: BLUE }) + fig(190, 262, 1.02, PA, 'happy', { R: [90, -20] }) + tick(330, 240, .8, '8:00') + cond(540, 'happy', { L: [-90, -10] }),
    () => inTrain('', 'day', { c: BLUE }) + fig(160, 270, .98, PA, 'surp', { L: [-54, -90], R: [54, -90] }) + cond(620, 'shy', { L: [-80, -40] }) + at(390, 130, K.cal(-76, -80, 152, 150) + txt('+1', 0, 48, 66, '#e23c3c')) + tick(390, 330, 1, '8:00', 6) + cross(390, 330, 1.2)
  ], () => inTrain('', 'day', { c: BLUE }) + tick(280, 250, 1.9, '8:00') + que(580, 240, 200));
  // ======== Marta on the wrong floor
  const MA = { t: PURP, h: '#d8a04a', girl: 1 }, BO = P.BOSSW;
  const flowers = (x, y, k) => at(x, y, pa('M-24 0H24L18 56H-18z', lin(['#8fd0ea', '#4f9fc8'])) + many(5, i => { const a = -34 + i * 17; return ln(`M0 0L${a * 1.3} ${-60 - (i % 2) * 16}`, '#4f9f3a', 5) + at(a * 1.3, -62 - (i % 2) * 16, many(6, j => ci(12 * Math.cos(j * 1.047), 12 * Math.sin(j * 1.047), 9, [PINK, GOLD, RED, PURP, ORG][i][1])) + ci(0, 0, 8, '#fff3c0')); }), k);
  const tower = (x, y, k, a, b) => at(x, y, re(-150, -400, 300, 400, 6, lin(['#cfe3f0', '#8fb0c8'])) + many(4, i => re(-130, -384 + i * 94, 260, 70, 4, i === 3 - a ? '#ffd84f' : '#f4fbff') + txt(String(4 - i), -110, -336 + i * 94, 40, i === 3 - a ? '#a86a10' : '#9fb6c8')) + (b || ''), k);
  K.put('pl-a2-job', [
    () => street('day', 2) + firm(540, 410, 1) + S(200, MA, 'happy', { R: [70, -60] }) + bag(300, 430, .42, BROWN),
    () => half(bedroom('night') + sleepB(130, 370, .78, MA, PURP, 'scared') + clock(300, 110, 40, 3, 0), office() + S(520, MA, 'happy', {}, .94, 282) + clock(660, 100, 54, 7, 30)),
    () => office() + S(170, MA, 'love', { R: [80, -40] }, 1.02, 264) + [FIG.T1, FIG.T4].map((L, i) => fig(480 + i * 150, 260, .9, L, 'big', { L: [-50, -90] })).join('') + desk(310, 356, 440, 150) + mug(380, 310, .9) + cake(500, 330, .8) + flowers(650, 300, 1),
    () => office() + fig(220, 262, 1, MA, 'happy', { L: [-40, 20], R: [40, 20] }) + at(224, 330, g(re(-70, -46, 140, 60, 4, '#fff', 'stroke="#c9d3df" stroke-width="4"') + ln('M-50 -28H50M-50 -10H30', '#a9b4c4', 6), '')) + desk(60, 366, 330, 150) + S(490, FIG.T6, 'big', { L: [-80, -20] }, .92, 284) + S(630, FIG.T2, 'happy', { L: [-50, -100] }, .92, 284),
    () => office() + S(540, BO, 'big', { L: [-90, -40], R: [70, -80] }, 1.04, 262) + S(180, MA, 'think', {}, 1.02, 264) + say(230, 14, 230, 130, txt('Kasia!', 0, 18, 60, '#8f66e8'), 0),
    () => home('eve') + S(260, MA, 'big', { R: [80, -30] }, 1.04, 262) + mob(420, 220, 1.3, K.knock(0, 0, .5), 8) + K.knock(520, 140, .8) + bag(120, 430, .5, BROWN),
    () => half(home('eve', { nowin: 1 }) + S(200, MA, 'surp', { R: [50, -90] }, 1, 270) + mob(276, 170, .5, '', 10), office() + fig(570, 270, 1, P.BOSS, 'angry', { R: [70, -80] }) + desk(420, 366, 330, 150) + txt('3', 470, 130, 110, '#e23c3c') + mob(500, 200, .5, '', -10)),
    () => `<rect width="${W}" height="${H}" fill="${view('eve')}"/>` + re(0, 470, W, 42, 0, '#5a6278') + tower(330, 472, 1.1, 1, fig(20, -196, .34, MA, 'shy', L0) + cross(96, -160, .6) + ok(96, -254, .5)) + S(640, MA, 'shy', { L: [-54, -90], R: [54, -90] }, .86, 290)
  ], () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + re(0, 470, W, 42, 0, '#5a6278') + tower(270, 472, 1.1, -1) + que(600, 240, 220));
  // ======== a room with a view of the sea
  const N1 = { t: BLUE, h: '#6a4a2a' }, N2 = { t: RED, h: '#4a2c20', girl: 1 }, OW = { t: GREEN, h: '#b9aca0', beard: 1 };
  const paint = (x, y, k = 1) => at(x, y, drop(re(-140, -100, 280, 200, 6, lin(['#d9a24a', '#a8702a']))) + seaPic(248, 168), k);
  const bins = (x, y, k) => at(x, y, re(-40, -80, 80, 86, 8, lin(['#5f7a5a', '#3a5238'])) + re(-46, -92, 92, 16, 6, '#2f4430') + el(-52, 0, 34, 22, '#3a4050') + el(56, 2, 30, 20, '#4a5062') + ci(-14, -104, 14, '#c9d3df') + re(4, -116, 26, 24, 4, ORG[1]), k);
  const lot = () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + re(0, 210, W, 310, 0, '#8b93a3') + many(7, i => ln(`M${-40 + i * 140} 420L${20 + i * 116} 240`, '#fff', 6, 'opacity=".75"')) + K.car(180, 300, .5, RED) + K.car(400, 300, .5, STEEL) + K.car(610, 300, .5, GREEN) + bins(250, 384, .95) + bins(500, 384, .9);
  const frameW = o => re(0, 0, W, H, 0, '#efe4cc') + `<g ${clip(re(110, 40, 548, 350, 4, '#000'))}>${lot()}</g>` + ln('M110 40H658V390H110zM384 40V390', '#fff', 16) + re(84, 392, 600, 24, 6, '#fff') + o;
  const hotel = o => room('#f3ead8', '#e6d6b8', '#c39a6a', '#8f6a42') + K.bed(560, 380, .8, BLUE) + o;
  K.put('pl-a2-meer', [
    () => beach() + S(260, N1, 'big', { L: [-80, -100] }, 1, 270) + S(390, N2, 'love', { R: [70, -100] }, .96, 276) + suitcase(150, 440, .75) + suitcase(500, 440, .75, RED) + K.umbrella(640, 330, 1.05, GOLD),
    () => home('eve', { nowin: 1 }) + fig(180, 280, 1, N1, 'happy', { R: [70, 20] }) + fig(320, 284, .96, N2, 'love') + desk(60, 372, 660, 140) + at(560, 210, re(-150, -120, 300, 200, 10, '#2f3650') + `<g transform="translate(0 -20)">${seaPic(272, 172)}</g>` + re(-16, 80, 32, 60, 0, '#2f3650') + re(-60, 136, 120, 12, 5, '#2f3650') + ok(110, 40, .5)),
    () => home('eve', { nowin: 1 }) + [[210, 180, -8], [390, 150, 4], [570, 190, 9]].map((a, i) => at(a[0], a[1], drop(re(-84, -70, 168, 156, 4, '#fff')) + `<g transform="translate(0 -8)">${i === 1 ? g(re(-70, -50, 140, 100, 0, '#ffe7c0') + K.bed(0, 40, .3, BLUE), '') : seaPic(144, 104)}</g>` + star(0, 64, 11, '#ffc83a') + star(-26, 64, 11, '#ffc83a') + star(26, 64, 11, '#ffc83a'), 1.05, a[2])).join('') + note$(300, 390, 1.3, -6) + note$(384, 410, 1.3) + note$(470, 390, 1.3, 6),
    () => hotel(re(330, 60, 200, 200, 4, '#fff') + re(342, 72, 176, 176, 0, '#ffe9a8') + pa('M430 72V248M342 160H518', 'none', 'stroke="#fff" stroke-width="8"') + g(fig(210, 280, 1, N1, 'big', { legs: 1, L: [-90, 0], R: [90, -50] }), 'rotate(9 210 280)') + lines(60, 250, 1) + suitcase(100, 460, .6)),
    () => frameW(''),
    () => frameW(at(384, 170, drop(ci(0, 0, 96, '#fff')) + `<g ${clip(ci(0, 0, 88, '#000'))}>${seaPic(200, 180)}</g>` + cross(0, 0, 2)) + fig(180, 480, .8, N1, 'sad') + fig(590, 480, .8, N2, 'sad')),
    () => hotel(S(180, N1, 'angry', { L: [-60, -80], R: [80, -50] }, 1.04, 262) + S(320, N2, 'angry', {}, .98, 272) + say(400, 14, 260, 180, seaPic(150, 110) + txt('?', 100, 30, 80, '#e23c3c'), 1)),
    () => hotel(S(200, OW, 'happy', { R: [110, -80] }, 1.06, 262) + K.arrowG(450, 150, 1.1, -20, GREEN)),
    () => room('#f3ead8', '#e6d6b8', '#c39a6a', '#8f6a42') + paint(384, 140, 1.25) + K.bed(400, 390, 1.1, BLUE) + fig(80, 420, .8, N1, 'surp') + fig(690, 420, .8, N2, 'surp')
  ], () => hotel(S(180, N2, 'think', {}, 1.02, 264) + que(384, 220, 190)));
  // ======== the cat in the wardrobe
  const KA = { t: TEAL, h: '#8a5a2c' }, F = [FIG.T1, FIG.T2, FIG.T7];
  const ward = (x, y, k, open, who = '', r = 0) => at(x, y, re(-110, -300, 220, 300, 8, lin(['#a8744a', '#6e4526'])) + (open ? re(-94, -286, 188, 270, 3, '#3a2418') + who + pa('M-94 -286L-160 -262V14L-94 -16z', lin(['#c48a58', '#8a5a30'])) + pa('M94 -286L160 -262V14L94 -16z', lin(['#c48a58', '#8a5a30'])) : re(-98, -288, 94, 272, 4, lin(['#c48a58', '#8a5a30'])) + re(4, -288, 94, 272, 4, lin(['#c48a58', '#8a5a30'])) + many(2, i => at(-51 + i * 102, -210, el(0, 0, 26, 34, 'none', 'stroke="#6e4526" stroke-width="5"'))) + ci(-16, -150, 6, GOLD[2]) + ci(16, -150, 6, GOLD[2])) + re(-126, -320, 252, 28, 8, '#8a5a30') + pa('M-60 -320Q0 -356 60 -320z', '#8a5a30'), k, r);
  const curl = (x, y, k) => at(x, y, sh(0, 34, 90, 12, .4) + el(0, 0, 84, 40, lin(ORG)) + ln('M70 14Q30 48 -34 32', ORG[2], 18) + at(-50, -6, pa('M-30 -14L-28 -44L-8 -26H10L30 -44L30 -14z', ORG[1]) + el(0, 0, 34, 28, lin(ORG)) + pa('M-20 0q7 7 14 0M6 0q7 7 14 0', 'none', `stroke="${INK}" stroke-width="4"`) + el(0, 12, 12, 8, '#fff') + pa('M-4 8h8l-4 5z', PINK[1])), k);
  K.put('pl-a2-umzug', [
    () => street('day', 1) + block(560, 440, 1, 4) + txt('4', 384, 120, 80, '#e23c3c') + S(210, KA, 'big', { R: [80, -100] }) + box(320, 446, .78) + box(90, 446, .72),
    () => hall() + lift(610, 310, .95, { sign: 1 }) + S(130, F[0], 'sad', { L: [-34, 0], R: [34, 0] }, .92, 284) + box(130, 300, .8) + S(270, F[1], 'scared', { L: [-34, 0], R: [34, 0] }, .92, 284) + box(270, 300, .8) + S(410, F[2], 'sad', { L: [-34, 0], R: [34, 0] }, .92, 284) + box(410, 300, .8),
    () => home('day') + box(540, 446, .9) + box(640, 446, .8) + box(560, 370, .7) + S(200, KA, 'cry', {}, 1.04, 262) + thinkB(310, 30, 260, 190, cat(-30, 0, .6) + txt('?', 70, 30, 84, '#e23c3c'), 270, 150),
    () => home('day') + ward(500, 450, 1.15) + S(170, KA, 'think', { R: [80, -30] }, 1.02, 264) + thinkB(210, 14, 170, 120, fig(0, 34, .52, P.GRAN, 'happy', L0), 200, 140),
    () => stairs() + ward(480, 330, .74, 0, '', -58) + fig(620, 130, .8, F[1], 'scared', { L: [-70, 50] }) + fig(150, 344, .84, F[0], 'scared', { legs: 1, R: [80, -50] }) + sweat(210, 240, 1.2) + sweat(690, 60, 1) + clock(110, 90, 54, 11, 55),
    () => home('day', { nowin: 1 }) + ward(520, 460, 1.2, 1, warm(0, -60, 150, .4)) + S(190, KA, 'surp', { R: [110, -40] }, 1.04, 262) + bang(330, 130, 120),
    () => room('#c48a58', '#a8744a', '#8a5a30', '#5a3818') + re(80, 0, 608, 440, 0, lin(['#4a3020', '#2f1c10'], 90)) + warm(384, 340, 330, .6) + el(384, 420, 260, 44, '#8f66e8') + el(384, 410, 230, 34, '#a98cf0') + curl(384, 350, 2) + zz(520, 170, 1.4),
    () => home('day') + sofa(270, 360, 1.15, BLUE) + F.map((L, i) => fig(150 + i * 120, 310, .86, L, 'sleep')).join('') + fig(540, 400, .86, KA, 'sleep') + cat(660, 340, .95) + star(738, 230, 16, '#ffc83a')
  ], () => home('day', { nowin: 1 }) + ward(540, 460, 1.1) + que(240, 240, 220));
};
