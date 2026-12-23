// Go on a safari
module.exports = K => {
  const { S, fig, say, thinkB, at, ln, pa, el, re, ci, g, sh, lin, rad, many, drop, sun, cloud, heart, que, bang, zz, sweat, car, fc, clock, lines, no, hills, star, TOM, NOA, MIA, BEN, RED, GREEN, WOOD, WATER, INK, W, H } = K;
  const A = require('./animals-2.js').parts(K), { park, tr, sky, palm, stone } = require('./nature.js').parts(K);
  const savanna = (o = '') => hills(['#e8cf7a', '#cfa94e'], ['#efd98a', '#d3b056'], ['#8fd0f6', '#fdf0cf']) + sun(660, 80, 34) + at(110, 366, ln('M0 0L4 -70L-40 -108M4 -70L46 -110', '#7a4a28', 13) + el(4, -124, 96, 26, '#7fa648') + el(-20, -138, 60, 20, '#93bc56'), .9) + o;
  const jungle = (o = '') => `<rect width="${W}" height="${H}" fill="${lin(['#2f7a56', '#8cc46a'])}"/>` + many(7, i => ln(`M${40 + i * 116} 0V400`, i % 2 ? '#3f6a3c' : '#5a4a30', 26)) + many(5, i => palm(60 + i * 165, 420, .9 + i % 2 * .3)) + pa('M0 410Q200 370 400 400T768 390V512H0z', lin(['#6cb24a', '#33783a'])) + many(9, i => ln(`M${30 + i * 90} 0q14 ${60 + i % 3 * 40} -6 ${100 + i % 3 * 50}`, '#5fae4a', 7)) + o;
  const cap0 = () => pa('M-50 -108Q-50 -158 0 -158Q50 -158 50 -108z', lin(['#ef6a5a', '#c23038'])) + pa('M10 -118H84Q88 -102 60 -102H10z', '#a8242c');   // Tom's red cap
  const T = () => ({ top: cap0() }), jeep = (x, y, k, a = '', b = '') => at(x, y, sh(0, 92, 200, 16) + ln('M-150 -100V0M20 -100V0', '#4a5a3a', 10) + at(-90, -34, a) + at(-10 + 80, -34, b) + drop(pa('M-196 -20H40V-6L70 -14L170 -2Q196 6 196 30V72H-196z', lin(['#c8b06a', '#9a8240', '#6f5c28']))) + re(-168, -112, 212, 16, 6, '#6f5c28') + ln('M44 -98L76 -16', '#4a5a3a', 8) + ci(186, 22, 11, '#fff3b8') + many(5, i => re(-180 + i * 44, 14, 26, 34, 4, '#000', 'opacity=".12"')) + [-110, 116].map(q => ci(q, 72, 40, '#2f3650') + ci(q, 72, 17, '#aab6c8')).join(''), k);
  const seat = (L, m, o) => fig(0, 20, .74, L, m, Object.assign({ L: 0, R: 0 }, o));
  return {
    lines: [
      { en: 'The bear sleeps in the cave all winter.', he: 'הדוב ישן במערה כל החורף.', pic: () => hills(['#ffffff', '#dfeefa'], ['#ffffff', '#cfe3f4'], ['#b9dcf5', '#e9f4fc']) + pa('M90 460Q110 120 384 90Q660 120 680 460z', lin(['#b9b4c4', '#8a8498', '#5f5a6e'])) + pa('M180 460Q190 220 384 200Q580 220 590 460z', '#2c2438') + pa('M96 330Q160 110 384 84Q610 112 672 330Q600 180 384 160T96 330z', '#fff') + A.bearSleep(330, 388, 1.05) + pa('M0 470Q200 430 384 448T768 440V512H0z', K.lin(['#ffffff', '#d5e6f5'])) + zz(450, 300, 1) + many(40, i => ci((i * 197) % 768, (i * 113) % 500, 3 + i % 4, '#fff', 'opacity=".9"')) },
      { en: 'The zebra is black and white.', he: 'הזברה שחורה ולבנה.', m: { he: { 'ולבנה': 'לבן' } }, pic: () => savanna(A.zebra(320, 300, 1.4)) },
      { en: 'The fox is small, but very clever.', he: 'השועל קטן, אבל מאוד חכם.', pic: () => park() + tr(660, 420, 1.1) + A.fox(300, 320, 1.15) + thinkB(400, 40, 190, 140, K.txt('2+2=4', 0, 14, 48, '#8f66e8'), 330, 230) },
      { en: 'It is hot in the jungle, and there is tropical rain.', he: 'בג׳ונגל חם, ויש גשם טרופי.', m: { he: { 'חם': 'חם' } }, pic: () => jungle(S(384, Object.assign({}, TOM, { s: ['#ffc4a8', '#f0907a'] }), 'meh', { L: [-60, 60], R: [40, -96], top: cap0() }, 1.02, 262)) + `<rect width="${W}" height="${H}" fill="#cfe8ff" opacity=".12"/>` + many(60, i => ln(`M${(i * 151) % 780} ${(i * 89) % 480}l-9 30`, '#dff3ff', 5, 'opacity=".8"')) },
      { en: 'The giraffe is eating from the tree.', he: 'הג׳ירפה אוכלת מהעץ.', pic: () => savanna() + A.giraffe(420, 316, 1.12) + at(180, 460, K.tree(0, 0, 1.15, K.leaves([['#a9cf5a', '#6a9c3a'], ['#c0dc6a', '#7fae44']], 34))) + at(318, 98, K.pa('M0 0q-26 -10 -34 6q14 14 34 -6z', '#6a9c3a')) },
      { en: 'The snake is very long, but not dangerous.', he: 'הנחש ארוך מאוד, אבל לא מסוכן.', pic: () => savanna() + A.snake(290, 400, 1.35) + at(170, 180, heart(0, 0, .5, '#ef3f57')) },
      { q: { en: 'Is the crocodile asleep?', he: 'התנין ישן?' }, a: { en: 'No, he is waiting for lunch.', he: '[לא], הוא [מחכה] ל[ארוחת צהריים].' }, m: { he: { 'לארוחת': 'ארוחת צהריים', 'צהריים': 'ארוחת צהריים' } }, pic: () => savanna(el(420, 460, 340, 44, lin(WATER)) + A.croc(390, 420, 1.18, 'big')) + S(690, TOM, 'think', { L: [-70, -40], top: cap0() }, .74, 236) + thinkB(170, 24, 270, 150, at(0, 0, drop(ci(0, 0, 58, '#fff')) + ci(0, 0, 40, '#eef2f8')) + ln('M-84 -34V44M-96 -34V-8M-72 -34V-8M-96 -8H-72M84 -34V44M84 -34Q98 -20 92 4H84', '#8b96aa', 7), 320, 320) },
      { q: { en: 'Is that a dog or a wolf?', he: 'זה כלב או זאב?' }, a: { en: "It's a wolf, let's run away!", he: 'זה [זאב], בוא [נברח]!' }, m: { he: { 'נברח': 'לברוח' } }, pic: () => hills(['#3f5f6c', '#2c4452'], ['#43654a', '#2c4a34'], ['#1c2454', '#6a5c98']) + K.moonNight + ci(620, 90, 40, '#fff3b8') + A.wolf(470, 310, 1.25, 'angry') + S(120, BEN, 'scared', { L: [-60, -90], R: [60, -90] }, .92, 278) + S(260, TOM, 'scared', { L: [-50, -80], R: [50, -80], top: cap0() }, .92, 278) }
    ],
    story: {
      t: { en: 'The hat', de: '', he: 'הכובע' },
      s: [
        { en: 'Tom and Noa are on a safari.', he: 'תום ונועה בספארי.', pic: () => savanna(A.giraffe(600, 300, .7)) + jeep(330, 380, 1.12, seat(NOA, 'big'), seat(TOM, 'big', T())) },
        { en: 'A big hippo is standing on the road.', he: 'היפופוטם גדול עומד על הכביש.', pic: () => savanna(pa('M0 440H768V500H0z', '#a8956e') + ln('M0 470H768', '#fff', 6, 'stroke-dasharray="40 30"')) + A.hippo(480, 300, 1.3) + jeep(140, 390, .8, seat(NOA, 'surp'), seat(TOM, 'surp', T())) + bang(330, 170, 100) },
        { en: "A chimpanzee takes Tom's hat.", he: 'שימפנזה לוקח את הכובע של תום.', pic: () => jungle(jeep(470, 400, 1.1, seat(NOA, 'big'), seat(TOM, 'surp'))) + A.chimp(170, 280, .95, 'big', { arm: [70, -90] }) + at(262, 270, cap0(), .85, 12) + at(170, 412, re(-70, -8, 140, 26, 10, '#6f4a2c')) },
        { en: 'Suddenly they see a tiger!', he: 'פתאום הם רואים נמר!', pic: () => jungle(A.tiger(440, 300, 1.35, 'angry')) + S(110, TOM, 'scared', { L: [-46, -80], R: [60, -60] }, .9, 280) + fig(230, 340, .66, NOA, 'surp', { legs: 1, L: [-60, -80], R: [60, -80] }) + bang(330, 170, 120) },
        { en: 'Tom wants to run away.', he: 'תום רוצה לברוח.', pic: () => jungle(g(S(330, TOM, 'scared', { L: [-100, -10], R: [96, -60] }, 1.02, 262), 'rotate(-12 330 300)')) + lines(440, 250, 1.1) + fig(620, 330, .74, NOA, 'think', { legs: 1 }) + sweat(420, 110, 1.2) },
        { en: 'But the tiger runs away first!', he: 'אבל הנמר בורח ראשון!', pic: () => jungle(A.chimp(170, 330, 1.05, 'big', { top: at(0, 52, cap0(), .95), arm: [-96, -30] }) + g(at(0, 0, A.tiger(0, 0, 1.05, 'scared'), 1, -7), 'translate(650 330) scale(-1 1)')) + lines(300, 330, .001) + ln('M390 340h60M376 380h60M390 420h60', '#fff', 9) + sweat(710, 240, 1.2) + fig(310, 340, .56, TOM, 'surp', { legs: 1, L: [-60, -90], R: [60, -90] }) }
      ],
      q: { en: 'What does the chimpanzee take?', he: 'מה השימפנזה לוקח?' }, a: [{ en: 'The hat.', he: 'את הכובע.' }, { en: 'A banana.', he: 'בננה.' }, { en: 'The car.', he: 'את האוטו.' }], k: { he: 'הכובע' },
      m: { he: { 'בספארי': '' } },
      pic: () => jungle(A.chimp(384, 320, 1.25, 'happy')) + que(384, 190, 150) + que(180, 300, 90) + que(590, 300, 90)
    }
  };
};
