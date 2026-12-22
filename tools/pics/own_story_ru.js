// The Russian course's own stories (stories.js ru): one scene a sentence, then the question's
module.exports = function (K, PIC) {
  const { W, H, lin, rad, clip, el, ci, re, pa, ln, g, at, sh, drop, txt, star, sun, many, homeAt, heart, fig, INK, FIG, cloud, RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, WOOD, STEEL, WHITE, BROWN, P, room, view, win, home, bedroom, kitchen, street, trainSide, station, inTrain, table, desk, stationOut,
    office, market, beach, hall, door, stairs, half, bag, suitcase, bigcake, note$, say, thinkB, bang, que, zz, sweat, notes, clock, sofa, dark, warm, S, fc, no, dots, ok, lines, mob, box, lift, sleepB, hatP, sunhat, towel, lying, REDS, cross, mug, steam, mstall, heap, partyR, taxi, cell, chair, block, firm, key } = K;
  const eyes = (l, y = 300) => l.map((x, i) => at(x, y - i % 2 * 40, ci(-10, 0, 7, '#fff') + ci(10, 0, 7, '#fff') + ci(-10, 0, 3, INK) + ci(10, 0, 3, INK))).join('');
  const apple = (x, y, k = 1, c = ['#ff8a75', '#e23c3c', '#a81f2e']) => at(x, y, pa('M0 -20C-12 -32 -36 -26 -36 0C-36 26 -16 38 0 32C16 38 36 26 36 0C36 -26 12 -32 0 -20z', rad(c, '35%', '28%')) + ln('M0 -20Q2 -36 12 -42', '#6b4a2a', 5) + pa('M4 -30Q20 -46 34 -32Q18 -22 4 -30z', '#5fb544') + el(-16, -6, 6, 10, '#fff', 'opacity=".35"'), k);
  const tomt = (x, y, k = 1) => K.tom(x, y, k);
  // the shop: shelves behind, a till with a belt, whoever sits at it
  const shop = o => room('#e6f3f7', '#cfe4ec', '#dfe5ec', '#b3bfcd') + [70, 170].map(y => re(0, y + 46, W, 12, 0, '#9fb0c2') + many(12, i => re(16 + i * 64, y - (i % 3) * 8, 42, 46 + (i % 3) * 8, 6, lin([RED, GOLD, BLUE, GREEN, ORG, PURP][(i + y) % 6])))).join('') + o;
  const till = (goods = '') => re(330, 330, 438, 24, 8, '#3a4660') + re(346, 354, 422, 170, 4, lin(['#e8574d', '#b8322f'])) + at(0, 0, goods);
  const cart = (x, y, k, o = '') => at(x, y, o + pa('M-90 -60H90L74 30H-74z', 'none', 'stroke="#8b96aa" stroke-width="8"') + many(5, i => ln(`M${-60 + i * 30} -58L${-50 + i * 25} 28`, '#a9b4c4', 5)) + ln('M-86 -20H84', '#a9b4c4', 5) + ln('M90 -60L122 -90H150', '#8b96aa', 9) + ln('M-66 30L-60 60H70', '#8b96aa', 8) + ci(-52, 74, 14, '#2f3650') + ci(58, 74, 14, '#2f3650'), k);
  const pile = (f, k = 1) => [[-52, -64], [-18, -66], [18, -66], [52, -64], [-34, -94], [0, -98], [34, -94], [-16, -124], [18, -124]].map(a => f(a[0], a[1], k)).join('');
  const kilo = (s, x, y, c, k = 1) => at(x, y, drop(re(-84, -44, 168, 88, 16, '#fff')) + txt(s, 0, 22, 62, c), k, -4);
  Object.assign(K, { kilo, apple, shop, till, cart, pile, eyes });
  // ======== the cat stays
  const DI = { t: BLUE, h: '#4a3426' }, IR = { t: PINK, h: '#8a4a20', girl: 1 }, LA = P.GRAN;
  const gcat = (x, y, k = 1, m) => at(x, y, `<g style="filter:saturate(.12) brightness(1.02)">${K.cat(0, 0, 1, m)}</g>`, k);
  const newflat = (n = 'day', o = '') => home(n) + sofa(470, 360, 1.05, TEAL) + o;
  K.put('ru-a1-wohnung', [
    () => street('day', 1) + block(580, 440, .98) + S(150, DI, 'think', {}, 1, 270) + S(290, IR, 'happy', { R: [70, -40] }, .97, 274) + mob(376, 220, .66, homeAt(0, 20, .26), 8),
    () => newflat('day', warm(384, 200, 360, .4) + S(130, DI, 'big', { L: [-60, -100] }, 1, 270) + S(270, IR, 'love', { R: [60, -100] }, .97, 274) + note$(440, 120, .9) + K.arrowG(530, 120, .5, 90, GREEN)),
    () => newflat('day', S(170, LA, 'think', { R: [70, -60] }, 1.04, 262) + say(290, 14, 230, 190, gcat(-26, 6, .56) + ok(76, 40, .5), 1)),
    () => newflat('day', S(180, DI, 'surp', { L: [-70, -60], R: [70, -60] }, 1.04, 262) + S(330, IR, 'surp', {}, .98, 272) + say(430, 14, 210, 170, gcat(-30, 6, .46) + txt('?', 60, 28, 74, '#8f66e8'), 1)),
    () => home('day') + sofa(384, 340, 1.4, TEAL) + gcat(384, 220, 1.55),
    () => home('day') + sofa(560, 370, .9, TEAL) + gcat(560, 260, .95) + at(560, 120, pa('M-44 26L-52 -26L-22 0L0 -36L22 0L52 -26L44 26z', lin(GOLD), 'stroke="#d08a1c" stroke-width="4"')) + txt('10', 384, 190, 110, '#8f66e8') + S(190, LA, 'big', { R: [100, -40] }, 1.04, 262),
    () => home('day') + sofa(384, 340, 1.4, TEAL) + gcat(384, 232, 1.35) + S(90, DI, 'shy', {}, .92, 290) + S(678, IR, 'shy', {}, .9, 294)
  ], () => home('day') + sofa(384, 350, 1.4, TEAL) + que(384, 190, 200));
  // ======== apples "from my own garden"
  const LE = { t: PURP, h: '#d08a3a', girl: 1 }, BA = { t: RED, h: '#ece6dc', girl: 1, bun: 1 };
  const kerch = pa('M-52 -96Q-56 -150 0 -154Q56 -150 52 -96Q30 -124 0 -124Q-30 -124 -52 -96z', '#3f9a68') + many(5, i => ci(-32 + i * 16, -134 + Math.abs(i - 2) * 6, 4, '#fff'));
  const granny = (m, o = {}, y = -46, k = .86) => fig(0, y, k, BA, m, Object.assign({ front: kerch }, o));
  const stA = (m, o, x = 530, k = 1.05) => mstall(x, 300, k, granny(m, o), heap(() => apple(0, 0, .5)), '#46a35c');
  K.put('ru-a1-markt', [
    () => market() + mstall(610, 270, .8, fig(0, -46, .86, FIG.T1, 'happy'), heap(() => apple(0, 0, .5, ['#ffd98a', '#f7a52b', '#c97a12'])), '#f7a52b') + mstall(390, 290, .9, granny('happy'), heap(() => apple(0, 0, .5)), '#46a35c') + S(170, LE, 'big', { L: [-60, -100] }, 1.04, 262) + bag(274, 410, .4, GREEN),
    () => market() + stA('big', { L: [-80, -20] }) + S(200, LE, 'happy', { R: [90, -30] }, 1.02, 264) + apple(306, 226, 1.1),
    () => market() + stA('love', { L: [-40, -10], R: [40, -10] }, 230) + say(370, 14, 380, 230, re(-160, 30, 320, 40, 6, lin(['#8fd06a', '#4f9f3a'])) + many(3, i => at(-104 + i * 104, 10, re(-7, 0, 14, 40, 3, '#8a5a30') + ci(0, -26, 40, rad(['#8fd06a', '#3f9a45'])) + apple(-14, -30, .34) + apple(14, -18, .34) + apple(4, -46, .34))), 0),
    () => market() + stA('big') + S(200, LE, 'love', { R: [70, -96] }, 1.04, 262) + apple(276, 166, .9) + bag(330, 410, .62, GREEN, at(0, -56, apple(-34, 0, .7) + apple(6, -8, .7) + apple(40, 0, .7))) + kilo('2 kg', 104, 96, '#2f8f45'),
    () => shop(S(290, LE, 'happy', { R: [90, 0] }, 1.04, 262) + cart(500, 400, 1.15, at(-30, -50, re(-24, -50, 48, 70, 6, lin(BLUE))) + at(30, -50, re(-22, -40, 44, 60, 6, lin(GOLD))))),
    () => shop(S(160, LE, 'surp', { L: [-54, -90], R: [54, -90] }, 1.04, 262) + at(540, 240, granny('shy', { L: [-60, 40] }, 0, 1)) + till() + bang(330, 170, 120)),
    () => shop(cart(384, 400, 2.1, pile(apple, .72)) + kilo('10 kg', 636, 130, '#e23c3c', 1.2)) + g(fig(110, 290, .9, LE, 'surp', {}), '')
  ], () => market() + stA('think', {}, 300) + que(620, 240, 200));
  // ======== nobody calls Anton
  const MOM = { t: PINK, h: '#8d8794', girl: 1, spec: 1 }, AN = { t: TEAL, h: '#5a3a24' }, KS = { t: ORG, h: '#3a2a22' };
  const wardr = (x, y, k, open, who = '') => at(x, y, sh(0, 6, 120, 12) + re(-110, -300, 220, 300, 8, lin(['#a8744a', '#6e4526'])) + (open ? re(-94, -286, 188, 270, 3, '#3a2418') + who + pa('M-94 -286L-160 -262V14L-94 -16z', lin(['#c48a58', '#8a5a30'])) + pa('M94 -286L160 -262V14L94 -16z', lin(['#c48a58', '#8a5a30'])) : re(-98, -288, 94, 272, 4, lin(['#c48a58', '#8a5a30'])) + re(4, -288, 94, 272, 4, lin(['#c48a58', '#8a5a30'])) + ci(-16, -150, 6, GOLD[2]) + ci(16, -150, 6, GOLD[2])) + re(-122, -316, 244, 24, 6, '#8a5a30'), k);
  const nightbed = (m, o = '') => bedroom('night') + dark(.12) + sleepB(200, 370, .95, AN, TEAL, m) + o;
  K.put('ru-a1-geburtstag', [
    () => home('day') + S(230, AN, 'think', { R: [80, -10] }, 1.04, 262) + mob(400, 230, 1.5, dots(0, 0, 1, '#a9b4c4'), 8) + bigcake(620, 430, .62),
    () => home('day') + S(200, AN, 'cry', {}, 1.04, 262) + [[430, 130, MOM], [580, 130, FIG.T5], [505, 300, P.BOSS]].map(a => at(a[0], a[1], drop(ci(0, 0, 62, '#fff')) + `<g ${clip(ci(0, 0, 56, '#000'))}>` + ci(0, 0, 56, '#dfeefb') + fig(0, 54, .74, a[2], 'meh', { L: 0, R: 0 }) + '</g>' + cross(44, 42, .5))).join(''),
    () => home('night', { noframe: 1 }) + dark(.35) + door(160, 440, 1.2, TEAL, { open: 1 }) + S(280, AN, 'sad', {}, 1, 270) + eyes([520, 610, 700], 390),
    () => nightbed('sad', wardr(620, 440, .92) + eyes([620], 250) + dark(.15)),
    () => bedroom('night') + sleepB(180, 370, .9, AN, TEAL, 'surp') + wardr(590, 446, 1.05, 1, fig(0, -110, .96, KS, 'big', { L: [-84, -80], R: [84, -80] })) + bang(400, 130, 130) + clock(330, 110, 44, 12, 0),
    () => bedroom('night') + sleepB(180, 370, .9, AN, TEAL, 'surp') + S(480, KS, 'angry', { L: [-90, -30], R: [80, -70] }, 1.04, 262) + clock(650, 330, 60, 5, 0) + txt('5', 650, 250, 80, '#ffd84f'),
    () => home('night') + fig(300, 260, .7, FIG.T2, 'big', { L: [-60, -100], R: [60, -100] }) + fig(400, 260, .7, FIG.T4, 'big', { L: [-60, -100], R: [60, -100] }) + sofa(350, 370, 1, RED) + fig(560, 210, .5, FIG.T7, 'big') + fig(640, 210, .5, FIG.T1, 'big') + table(620, 340, .7) + fig(570, 450, .5, FIG.T5, 'big') + fig(670, 450, .5, FIG.T6, 'big') + fig(110, 420, .9, AN, 'surp', { L: [-54, -90], R: [54, -90] }),
    () => partyR([FIG.T2, FIG.T6, KS, FIG.T1].map((L, i) => S([90, 210, 556, 680][i], L, 'big', { L: [-60, -100], R: [60, -100], top: hatP([RED, GREEN, GOLD, PURP][i]) }, .86, 300)).join('')) + S(384, AN, 'love', { top: hatP(TEAL) }, .96, 270) + bigcake(384, 430, .95)
  ], () => nightbed('sleep', wardr(620, 440, .92) + que(620, 250, 160)));
  // ======== Anya's train
  const AY = { t: PINK, h: '#3a2620', girl: 1 }, GR = P.GRAN;
  const field = (o = '', n = 'day') => `<rect width="${W}" height="${H}" fill="${view(n)}"/>` + cloud(170, 80, .9, '#fff') + sun(660, 70, 26) + pa('M0 230Q200 160 400 220T768 200V512H0z', lin(['#a9db78', '#7fbf57'])) + o;
  const rail = y => re(0, y, W, 8, 0, '#5a6278') + many(20, i => re(i * 40, y + 8, 22, 8, 0, '#7a5230'));
  K.put('ru-a2-zug', [
    () => home('day', { nowin: 1 }) + S(200, AY, 'big', { R: [70, 0] }, 1.04, 262) + suitcase(320, 440, .8, RED) + thinkB(360, 40, 370, 250, at(-90, 20, homeAt(0, 40, .7)) + at(80, 10, fig(0, 20, .74, GR, 'happy', { R: [60, -60] })) + at(0, -70, heart(0, 0, .3, '#ef3f57')), 290, 150),
    () => station(trainSide(620, 250, .95, RED, [fc(FIG.T2), fc(FIG.T4)])) + lines(560, 330, 1) + S(180, AY, 'surp', { L: [-90, -20], R: [90, -60] }, 1, 270) + suitcase(310, 440, .7, RED) + K.arrowG(330, 90, .9, 0, RED),
    () => station('') + clock(384, 190, 110, 10, 0) + txt('+2', 590, 220, 120, '#e23c3c') + S(150, AY, 'sad', {}, 1, 270) + suitcase(270, 440, .7, RED),
    () => station('') + at(384, 400, re(-190, 0, 380, 24, 8, lin(WOOD)) + re(-190, -90, 380, 22, 8, lin(WOOD)) + re(-160, 24, 18, 66, 3, '#5a6278') + re(142, 24, 18, 66, 3, '#5a6278')) + fig(330, 330, 1.02, AY, 'angry', { R: [80, -20] }) + mug(446, 300, 1.05, ['#ffffff', '#cfd8e2']) + at(470, 180, K.knock(0, 0, .8)) + suitcase(610, 450, .8, RED) + clock(640, 120, 50, 11, 0),
    () => station(trainSide(440, 250, .95, BLUE, [fc(FIG.T1), fc(AY, 'happy'), 0, fc(FIG.T5)], { door: 40, open: 1 })),
    () => field(rail(290) + trainSide(560, 220, .72, RED, [fc(FIG.T2, 'angry'), fc(FIG.T4, 'sad'), fc(FIG.T1, 'angry'), fc(FIG.T6, 'sad')]) + rail(490) + trainSide(300, 400, .95, BLUE, [0, fc(AY, 'surp'), 0, 0])),
    () => inTrain('', 'day', { c: BLUE }) + fig(200, 262, 1.04, AY, 'surp', { L: [-54, -90], R: [54, -90] }) + thinkB(330, 60, 380, 220, trainSide(-10, -10, .4, RED) + clock(120, -64, 34, 8, 30), 270, 160),
    () => field(rail(330) + trainSide(384, 246, 1.05, RED, [fc(FIG.T2, 'angry'), fc(FIG.T4, 'cry'), fc(FIG.T1, 'angry'), fc(FIG.T6, 'sad'), fc(FIG.T5, 'sleep')]) + [120, 180].map((x, i) => at(x, 110 - i * 34, ci(0, 0, 34, '#8b93a5', 'opacity=".7"') + ci(28, 10, 26, '#8b93a5', 'opacity=".7"'))).join('') + K.bolt(330, 130, 1.1)),
    () => street('day', 1) + homeAt(560, 390, 1.6) + S(180, AY, 'big', { R: [80, -40] }, 1, 270) + S(330, GR, 'love', { L: [-80, -40] }, .94, 282) + txt('-3', 650, 100, 100, '#2f8f45') + clock(560, 70, 40, 3, 0)
  ], () => station(trainSide(680, 250, .95, RED, [0])) + clock(180, 130, 60, 10, 0) + que(180, 330, 190) + S(330, AY, 'think', {}, .9, 290));
  // ======== Oleg's first day
  const OL = { t: BLUE, h: '#8a5a2c' }, SW = { t: BROWN, h: '#4a3a30', beard: 1 };
  const patch = re(-34, 34, 26, 26, 3, '#c9a24a', 'stroke="#fff" stroke-width="3" stroke-dasharray="5 4"') + ln('M-44 6H44', '#e8d4b0', 6, 'stroke-dasharray="10 8"');
  const sw = (x, m, o = {}, k = 1.06, y = 258) => S(x, SW, m, Object.assign({ front: patch }, o), k, y);
  const kett = (x, y, k) => at(x, y, re(-46, -90, 92, 90, 10, lin(['#3a4660', '#222a3e'])) + re(-30, -44, 60, 40, 4, '#111827') + mug(0, -8, .5) + ci(-26, -70, 6, '#e23c3c') + ci(-8, -70, 6, '#4cc27a'), k);
  K.put('ru-a2-job', [
    () => street('day', 2) + firm(540, 410, 1) + S(200, OL, 'happy', { R: [70, -60] }) + bag(300, 430, .42, BROWN),
    () => kitchen('day') + sw(520, 'big', { L: [-80, -80] }) + S(220, OL, 'happy', { R: [70, -50] }, 1.02, 264),
    () => kitchen('day') + sw(230, 'big', { R: [110, -40] }) + kett(440, 296, 1.05) + at(610, 390, chair(0, 0, .95)) + star(600, 230, 26, '#ffc83a') + at(700, 290, re(-50, -50, 100, 60, 8, lin(['#eef2f7', '#b9c6d6'])) + re(-34, -76, 68, 30, 2, '#fff') + re(-34, -2, 68, 34, 2, '#fff', 'stroke="#c9d3df" stroke-width="3"')),
    () => kitchen('day') + S(200, OL, 'scared', { R: [70, -80] }, 1.02, 264) + sw(610, 'surp', {}, 1.02, 262) + say(270, 8, 250, 190, fig(-46, 40, .62, Object.assign({}, P.BOSS, { t: ['#3a4152', '#2a3040', '#1d2230'] }), 'angry', { L: 0, R: 0 }) + K.dog(62, 10, .5, 'angry'), 1),
    () => kitchen('day') + sw(384, 'big', { R: [90, -20], L: [-60, -90] }, 1.12, 254) + mug(510, 236, 1.1) + txt('ha', 600, 120, 54, '#e8862a') + txt('ha', 660, 190, 66, '#e8862a') + S(150, OL, 'shy', {}, .94, 282),
    () => office() + clock(384, 180, 130, 3, 0) + S(150, OL, 'scared', {}, 1, 270) + S(630, FIG.T4, 'happy', {}, 1, 270),
    () => office() + sw(384, 'wink', { L: [-80, -40], R: [80, -40] }, 1.12, 226) + [FIG.T2, OL, FIG.T6, FIG.T1].map((L, i) => fig([90, 210, 560, 680][i], 330, .88, L, i === 1 ? 'surp' : 'happy')).join('') + desk(60, 372, 650, 150),
    () => office() + sw(500, 'big', { L: [-100, -20], R: [60, -90] }) + S(240, OL, 'shy', { R: [90, -20] }, 1.02, 264) + mug(350, 180, .9) + mug(410, 180, .9) + at(384, 90, heart(0, 0, .36, '#ef3f57'))
  ], () => kitchen('day') + sw(260, 'wink') + que(560, 230, 210));
  // ======== Sochi without the mother-in-law
  const VA = { t: BLUE, h: '#5a3a24' }, SV = { t: ORG, h: '#e0b45c', girl: 1 }, ML = { t: PURP, h: '#a09aa8', girl: 1, spec: 1 };
  const palm = (x, y, k = 1) => at(x, y, pa('M-10 0Q-2 -90 16 -170L30 -168Q14 -80 16 0z', lin(['#b9834e', '#7a5230'])) + [-160, -120, -60, -20, 20].map(a => g(pa('M0 0Q50 -34 110 0Q56 -12 0 0z', lin(['#6fc45a', '#2f8a3a'])), `translate(22 -170) rotate(${a})`)).join(''), k);
  const swimm = (x, y, L, m) => `<g ${clip(re(x - 90, y - 220, 180, 220, 0, '#000'))}>` + fig(x, y + 34, .74, L, m, { L: [-76, -50], R: [76, -50] }) + '</g>' + ln(`M${x - 76} ${y}q25 -14 50 0t50 0t50 0`, '#fff', 8);
  const cone = (x, y, k) => at(x, y, pa('M-22 0H22L0 60z', '#e0a45c') + ci(0, -12, 26, '#ffd0de') + ci(0, -38, 18, '#fff2dc'), k);
  K.put('ru-a2-meer', [
    () => beach() + palm(680, 420, 1.3) + palm(90, 400, 1) + S(320, VA, 'big', { L: [-80, -100] }, 1, 270) + S(450, SV, 'love', { R: [70, -100] }, .96, 276) + suitcase(230, 440, .7) + suitcase(550, 440, .7, RED),
    () => beach() + S(150, VA, 'sleep', {}, 1, 270) + S(280, SV, 'happy', {}, .96, 276) + [[410, 'b'], [530, 'm'], [650, 'l']].map((a, i) => at(a[0] + 10, 190, drop(ci(0, 0, 58, '#fff')) + `<g ${clip(ci(0, 0, 54, '#000'))}>` + (i === 0 ? bag(0, 22, .3, BROWN) : i === 1 ? mob(0, 0, .56, '', 6) : fig(0, 50, .7, ML, 'angry', { L: 0, R: 0 })) + '</g>' + no(0, 0, 58, 10))).join(''),
    () => half(beach() + re(0, 150, W, 380, 0, lin(['#4fb2e2', '#2b83c0'])) + swimm(110, 330, VA, 'big') + swimm(280, 400, SV, 'big'), beach() + towel(600, 440, 300, RED) + fig(520, 380, .8, VA, 'big', { R: [50, -40] }) + cone(566, 330, .8) + fig(660, 380, .8, SV, 'love', { L: [-50, -40] }) + cone(616, 330, .8)),
    () => beach('eve') + S(320, VA, 'love', {}, 1, 270) + S(440, SV, 'love', {}, .96, 276) + at(384, 90, heart(0, 0, .5, '#ef3f57')) + palm(680, 420, 1.2),
    () => beach() + towel(230, 420, 380, BLUE) + lying(150, 400, .92, VA, { bare: 1 }) + towel(560, 470, 380, ORG) + lying(470, 450, .92, SV) + zz(220, 290, .9, '#8f66e8') + palm(690, 330, .9),
    () => beach() + towel(260, 440, 460, BLUE) + lying(170, 420, 1.1, VA, { bare: 1, s: REDS, m: 'surp' }) + say(430, 30, 270, 200, at(0, 104, sunhat), 1) + bang(360, 260, 110),
    () => beach() + S(500, ML, 'big', { L: [-90, -60], R: [70, -20], top: g(sunhat, 'translate(0 -30)') }, 1.12, 256) + S(130, Object.assign({}, VA, { s: REDS }), 'surp', { L: [-54, -90], R: [54, -90] }, .96, 278) + S(270, SV, 'surp', {}, .92, 284),
    () => beach() + palm(560, 440, 1.5) + S(610, ML, 'wink', { L: [-46, -90], top: g(sunhat, 'translate(0 -30)') }, 1, 270) + fig(140, 400, .56, VA, 'happy', { legs: 1 }) + fig(230, 404, .54, SV, 'happy', { legs: 1 }) + ln('M530 190L260 330', '#fff', 6, 'stroke-dasharray="4 16"')
  ], () => beach() + palm(150, 420, 1.3) + palm(640, 420, 1.3) + que(384, 240, 220));
  // ======== Natasha's move: a new lift
  const NA = { t: GREEN, h: '#b8562a', girl: 1 }, F = [FIG.T1, FIG.T2, FIG.T7], carry = { legs: 1, L: [-34, 0], R: [34, 0] };
  const newlift = (x, y, k) => at(x, y, lift(0, 0, 1) + star(-110, -150, 22, '#ffd84f') + star(114, -130, 26, '#ffd84f') + star(112, 60, 20, '#ffd84f'), k);
  const doorway = o => hall() + door(610, 440, 1.3, PURP) + o;
  K.put('ru-a2-umzug', [
    () => street('day', 1) + block(560, 440, 1) + S(220, NA, 'big', { R: [80, -100] }) + box(330, 446, .78) + box(90, 446, .72) + box(330, 386, .56),
    () => hall() + lift(530, 300, 1.1, { sign: 1 }) + txt('9', 330, 170, 130, '#e23c3c') + S(190, NA, 'surp', { L: [-54, -90], R: [54, -90] }, 1.02, 264),
    () => stairs() + g(sofa(490, 210, .66, GREEN), 'rotate(-34 490 210)') + fig(310, 326, .82, F[0], 'scared', { legs: 1, R: [90, -60] }) + fig(620, 116, .8, F[1], 'scared', { L: [-70, 50] }) + fig(150, 344, .82, F[2], 'sad', carry) + box(150, 358, .7) + sweat(210, 260),
    () => stairs() + fig(270, 380, .86, F[0], 'sleep') + fig(400, 330, .86, F[2], 'sleep') + fig(530, 250, .86, F[1], 'sleep') + box(110, 456, .9) + box(110, 380, .7) + zz(440, 110, 1, '#8f66e8') + sweat(320, 280),
    () => doorway(S(400, NA, 'scared', { R: [96, -10] }, 1.02, 264) + key(520, 240, .62, 0) + cross(610, 150, 1.2) + box(170, 446, .9) + box(90, 446, .7) + box(170, 372, .66)),
    () => doorway(S(280, NA, 'surp', { R: [70, -40] }, 1.06, 260) + at(420, 220, drop(re(-70, -50, 140, 100, 8, '#fff')) + homeAt(-30, 26, .34) + txt('8', 36, 20, 54, '#e23c3c'), 1, 6) + say(60, 14, 170, 110, txt('?!', 0, 22, 70, '#8f66e8'), 1)),
    () => `<rect width="${W}" height="${H}" fill="${view('eve')}"/>` + block(150, 330, .7) + block(600, 330, .7, 4, ['#ffe2c0', '#ecc08a']) + re(0, 330, W, 190, 0, '#5a6278') + many(6, i => re(20 + i * 136, 420, 76, 10, 3, '#fff', 'opacity=".8"')) + cross(150, 90, 1) + ok(600, 80, .9) + newlift(430, 250, .5) + fig(260, 330, .66, NA, 'shy', { legs: 1 })
  ], () => doorway(S(330, NA, 'think', {}, 1, 268) + que(170, 220, 180)));
};
