// Count men, boys and shekels (Hebrew only)
module.exports = K => {
  const { home, street, cafe, kitchen, office, shop, S, fc, fig, at, say, thinkB, sh, drop, el, ci, re, pa, ln, lin, rad, clip, many, view, W, H, txt, digits, que, bang, coffee, table, apple, dog, bag, sun, cloud, heart, book, desk, lying, FIG, INK, MIA, TOM, BEN, LENA, NOA, DANIEL, GRANNY, GRANDAD, WOOD, TEAL, RED, PURP, BLUE, GREEN, GOLD, PINK, ORG, WHITE, STEEL } = K;
  const cone = (x, y, k = 1, c = PINK) => at(x, y, pa('M-26 -6H26L0 70z', lin(['#f3c07a', '#c9843c'])) + ci(0, -20, 29, rad(c)) + ci(-8, -28, 7, '#fff', 'opacity=".6"'), k);
  const B = i => [{ t: BLUE, h: '#5a3a22' }, { t: GREEN, h: '#caa04a' }, { t: RED, h: '#2b2320' }][i];
  const tag = (x, y, n, k = 1) => at(x, y, drop(pa('M-90 -44H70L104 0L70 44H-90z', lin(['#fff', '#fbeed0']))) + ci(78, 0, 8, '#c98f52') + txt(n + ' ₪', -14, 24, 62, '#e8574d'), k);
  const basket = (x, y, k, n) => at(x, y, sh(0, 70, 170, 14) + pa('M-110 -10Q-110 -150 0 -150T110 -10', 'none', 'stroke="#a06a3e" stroke-width="13"') + many(n, i => { const top = i > 3; return apple(top ? -62 + (i - 4) * 62 : -96 + i * 64, top ? -58 : -18, 1.2, i % 3 === 1 ? GREEN : RED); }) + drop(pa('M-150 0H150L124 74H-124z', lin(['#e0a85e', '#b87a3a', '#8a5426']))) + many(7, i => ln(`M${-126 + i * 42} 6L${-106 + i * 35} 70`, '#8a5426', 5, 'opacity=".55"')) + ln('M-142 26H142M-134 50H134', '#8a5426', 5, 'opacity=".55"'), k);
  const player = (x, y, k, i) => fig(x, y, k, { t: BLUE, h: ['#5a3a22', '#2b2320', '#caa04a', '#7a4a28'][i % 4], s: i % 3 === 1 ? ['#c98a5e', '#925a36'] : undefined }, i % 2 ? 'big' : 'happy', { legs: 1, front: txt(i + 1, 0, 60, 54, '#fff') });
  return {
    lines: [
      { en: 'Three boys want ice cream.', he: 'שלושה ילדים רוצים גלידה.', pic: () => street('day', 1) + many(3, i => S(150 + i * 170, B(i), ['big', 'love', 'big'][i], { L: [-60, i === 1 ? 40 : -80], R: [60, i === 1 ? 40 : -80] }, .86, 298)) + say(480, 24, 230, 170, cone(-60, -6, .9, PINK) + cone(0, -6, .9, GOLD) + cone(60, -6, .9, ['#b98455', '#855230', '#56311b']), 1) },
      { en: 'The coffee costs nine shekels.', he: 'הקפה עולה תשעה שקלים.', pic: () => cafe() + table(384, 380, 1.3, 220) + coffee(270, 290, 1.9) + tag(530, 280, 9, 1.25) },
      { en: 'There are eleven players on the team.', he: 'בקבוצה יש אחד עשר שחקנים.', pic: () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + cloud(200, 56, .9, '#fff') + sun(690, 50, 24) + pa('M0 150H768V512H0z', lin(['#8fd05a', '#4f9f40'])) + many(4, i => re(i * 200, 150, 100, 362, 0, '#fff', 'opacity=".1"')) + many(6, i => player(94 + i * 116, 190, .62, i)) + many(5, i => player(152 + i * 116, 348, .68, i + 6)) },
      { q: { en: 'How many friends are coming?', he: 'כמה חברים באים?' }, a: { en: 'Twelve, and with me thirteen.', he: '[שנים עשר], ואיתי [שלושה עשר].' }, m: { he: { 'באים': 'לבוא', 'ואיתי': '' } }, pic: () => home('eve', { nowin: 1, noframe: 1 }) + K.garland(12) + many(6, i => fig(74 + i * 124, 214, .56, [FIG.T1, FIG.T2, FIG.T5, FIG.T7, DANIEL, BEN][i], 'big', { legs: 1 })) + many(6, i => fig(74 + i * 124, 346, .62, [FIG.OLD, GRANDAD, FIG.T2, FIG.T1, FIG.T5, FIG.T7][i], 'happy', { legs: 1 })) },
      { q: { en: 'How much is the book?', he: 'כמה עולה הספר?' }, a: { en: 'Only fourteen shekels.', he: 'רק [ארבעה עשר] שקלים.' }, m: { he: { 'הספר': 'ספר~sefer' } }, pic: () => shop('') + S(150, MIA, 'think', { R: [100, -20] }, 1, 272) + book(340, 260, 1.7, -6, PURP) + tag(570, 300, 14, 1.2) },
      { q: { en: { de: 'How many days are left until the holiday?', he: 'How many days until the holiday?' }, he: 'כמה ימים עד החופשה?' }, a: { en: 'Fifteen days!', he: '[חמישה עשר] ימים!' }, m: { he: { 'ימים': 'יום' } }, pic: () => office() + S(140, LENA, 'sleep', { R: [60, -30] }, .98, 274) + drop(re(270, 50, 420, 300, 16, '#fff')) + re(270, 50, 420, 60, 16, '#e8574d') + many(15, i => re(292 + (i % 5) * 78, 124 + Math.floor(i / 5) * 60, 62, 48, 8, '#f3ead8') + ln(`M${308 + (i % 5) * 78} ${134 + Math.floor(i / 5) * 60}l30 28m0 -28l-30 28`, '#c9b99a', 5)) + sun(646, 326, 15) }
    ],
    story: {
      t: { en: 'Seven apples', he: 'שבעה תפוחים' },
      s: [
        { en: 'Tom is buying seven apples.', he: 'תום קונה שבעה תפוחים.', pic: () => K.market() + S(190, TOM, 'big', { R: [96, 10], L: [-60, -80] }, 1, 270) + basket(480, 370, 1.25, 7) },
        { en: 'Noa eats one. Now there are six.', he: 'נועה אוכלת אחד. עכשיו יש שישה.', pic: () => street('day', 1) + basket(470, 380, 1.2, 6) + fig(210, 306, .84, NOA, 'big', { legs: 1, R: [44, -46], L: [-60, 50] }) + apple(250, 262, .95) },
        { en: 'Grandad takes one. Now there are five.', he: 'סבא לוקח אחד. עכשיו יש חמישה.', pic: () => street('day', 2) + basket(470, 380, 1.2, 5) + S(190, GRANDAD, 'happy', { R: [100, -20], L: [-60, 40] }, 1, 270) + apple(296, 232, 1.1, GREEN) },
        { en: 'Max wants one too. Now there are four.', he: 'גם מקס רוצה. עכשיו יש ארבעה.', pic: () => street('day', 3) + basket(500, 380, 1.2, 4) + dog(200, 330, 1.2, 'big') + apple(202, 372, 1.05) },
        { en: '"Only four? I bought seven!" says Tom at home.', he: '"רק ארבעה? קניתי שבעה!" אומר תום בבית.', pic: () => home('day', { nowin: 1 }) + table(520, 420, 1.1, 190) + basket(520, 356, .95, 4) + S(210, TOM, 'surp', { L: [-80, -90], R: [80, -90] }, 1.04, 264) + bang(350, 160, 120) },
        { en: 'And everyone looks only at Max.', he: 'וכולם מסתכלים רק על מקס.', pic: () => home('day', { nowin: 1, noframe: 1 }) + S(110, NOA, 'think', { R: [96, 40] }, .7, 336) + S(250, GRANDAD, 'think', { R: [96, 40] }, .92, 284) + S(660, TOM, 'angry', { L: [-96, 40] }, .96, 276) + dog(460, 350, 1.05, 'sad') }
      ],
      q: { en: 'How many apples are at home?', he: 'כמה תפוחים יש בבית?' }, a: [{ en: 'Four.', he: 'ארבעה.' }, { en: 'Seven.', he: 'שבעה.' }, { en: 'Three.', he: 'שלושה.' }], k: { he: 'ארבעה' }, m: { he: { 'קניתי': 'לקנות' } },
      pic: () => home('day', { nowin: 1 }) + table(384, 410, 1.2, 210) + basket(384, 340, 1.1, 4) + que(610, 230, 170)
    }
  };
};
