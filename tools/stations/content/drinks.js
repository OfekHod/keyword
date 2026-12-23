// Order drinks for everyone
module.exports = K => {
  const { cafe, table, fig, S, dog, at, say, g, el, ci, re, pa, ln, lin, rad, sh, drop, glass, bottle, coffee, que, bang, star, many, heart, paper, lines, MIA, TOM, LENA, NOA, BEN, DANIEL, GREEN, STEEL } = K;
  const bar = (o = '') => cafe() + sh(384, 500, 380, 14) + drop(re(-10, 338, 790, 26, 6, lin(['#e0a468', '#b87440']))) + re(0, 362, 768, 150, 0, lin(['#a56b41', '#6d4024'])) + o;
  const JUICE = ['#ffd27a', '#fb9a2c'], LEMON = ['#fff6b0', '#ffe04a'];
  // each stands on y + 50k
  const juice = (x, y, k = 1, lv = .8, c = JUICE) => at(x, y, glass(0, 0, .38, lv, c) + (lv > .3 ? ln('M6 10L26 -66', '#ef4b45', 6) : ''), k);
  const beer = (x, y, k = 1, lv = 1) => at(x, y, sh(4, 50, 36, 7) + '<path d="M28 -22H46Q56 -22 56 -10V16Q56 28 46 28H28" fill="none" stroke="#e8eef5" stroke-width="9"/>' + re(-32, -40, 62, 90, 8, '#fff', 'opacity=".45"') + (lv ? re(-28, -30, 54, 76, 6, lin(['#ffd65a', '#e8951c'], 0)) + [[-20, -40, 14], [0, -45, 17], [18, -40, 13]].map(p => ci(p[0], p[1], p[2], '#fff')).join('') + re(-32, -40, 62, 14, 6, '#fff') : '') + ln('M-16 -12V34M0 -12V34M15 -12V34', '#fff', 5, 'opacity=".4"') + '<rect x="-32" y="-40" width="62" height="90" rx="8" fill="none" stroke="#dbe5ee" stroke-width="4"/>', k);
  const wine = (x, y, k = 1, lv = 1) => at(x, y, sh(3, 50, 28, 6) + el(0, 48, 24, 6, '#e6eef5') + ln('M0 4V46', '#dbe5ee', 6) + pa('M-28 -50H28Q30 6 0 8Q-30 6 -28 -50z', '#fff', 'opacity=".5"') + (lv ? pa('M-27 -24H27Q24 5 0 6Q-24 5 -27 -24z', lin(['#c8375a', '#7d1533'])) : '') + pa('M-28 -50H28Q30 6 0 8Q-30 6 -28 -50z', 'none', 'stroke="#dbe5ee" stroke-width="4"') + ln('M-16 -40Q-18 -20 -12 -8', '#fff', 5, 'opacity=".8"'), k);
  const BIG = 'M-44 120V-20Q-44 -52 -18 -70V-120H18V-70Q44 -52 44 -20V120Q44 128 34 128H-34Q-44 128 -44 120z';
  const big = (x, y, k) => at(x, y, sh(4, 128, 52, 10) + pa(BIG, '#ffffff', 'opacity=".5"') + pa(BIG, 'none', 'stroke="#9fc4b0" stroke-width="5"') + ln('M-30 -14V104', '#fff', 7, 'opacity=".8"') + ln('M30 10V104', '#fff', 4, 'opacity=".6"'), k);   // an empty bottle
  const tray = (x, y, k = 1, r = 0, inn = '') => at(x, y, el(0, 6, 118, 17, '#76839a') + el(0, 0, 118, 16, lin(STEEL)) + inn, k, r);
  const all = () => beer(-82, -42, .8) + beer(-20, -38, .8) + wine(42, -42, .85) + juice(88, -40, .85);
  const puddle = (x, y, rx, c = '#fbb65a') => el(x, y, rx, rx * .16, c, 'opacity=".8"') + el(x - rx * .3, y - rx * .04, rx * .3, rx * .03, '#fff', 'opacity=".6"');
  const people = (m, o = {}) => fig(110, 300, .84, LENA, m, o) + fig(260, 296, .84, TOM, m, o);
  const tab = (x = 186) => table(x, 400, 1, 190);
  return {
    lines: [
      { en: { de: 'A bottle of mineral water, please.', he: 'A bottle of water, please.' }, de: 'Eine Flasche Mineralwasser, bitte.', he: 'בקבוק מים, בבקשה.', pic: () => bar() + fig(200, 250, 1, DANIEL, 'happy', { R: [96, 0] }) + bottle(312, 262, 1.25) + S(590, MIA, 'big', { L: [-86, -40] }) + say(390, 34, 130, 130, bottle(0, 10, .72), 0) },
      { en: 'The bottle is empty, the glass is full.', de: 'Die Flasche ist leer, das Glas ist voll.', he: 'הבקבוק ריק, הכוס מלאה.', pic: () => cafe() + table(384, 380, 1.3, 230) + big(270, 226, 1.2) + glass(490, 268, .86, .94, JUICE) },
      { en: 'Two beers and a glass of wine, please.', de: 'Zwei Bier und ein Glas Wein, bitte.', he: 'שתי בירות וכוס יין, בבקשה.', m: { he: { 'שתי': 'שתיים', 'בירות': 'בירה' } }, pic: () => bar(beer(330, 278, 1.25) + beer(420, 278, 1.25) + wine(500, 278, 1.25)) + fig(190, 250, 1, DANIEL, 'happy', { R: [90, 40] }) + S(640, TOM, 'big', { L: [-60, -80] }) },
      { en: 'Noa drinks lemonade.', de: 'Noa trinkt Limonade.', he: 'נועה שותה לימונדה.', m: { de: { limonade: '' } }, pic: () => cafe() + fig(270, 280, 1.05, NOA, 'big', { L: [-50, 60], R: [60, 60] }) + table(290, 400, 1.2, 220) + juice(330, 308, 1.6, .85, LEMON) + at(170, 366, ci(0, 0, 30, '#ffd93a') + ci(0, 0, 25, '#fffbe0') + many(6, i => g(pa('M0 0L-9 -20Q0 -25 9 -20z', '#ffe04a'), `rotate(${i * 60})`))) },
      { en: 'Cheers, friends!', de: 'Prost, Freunde!', he: 'לחיים, חברים!', m: { de: { prost: '' }, he: { 'חברים': 'חבר' } }, pic: () => cafe('night') + S(120, MIA, 'big', { R: [120, -50] }) + S(370, TOM, 'big', { L: [-60, 60], R: [84, -90] }, .95, 280) + S(656, LENA, 'big', { L: [-110, -50] }) + wine(248, 200, 1) + beer(462, 164, 1.05) + juice(552, 200, 1) },
      { q: { en: { de: 'Which drink would you like?', he: 'Which drink do you want?' }, de: 'Welches Getränk möchten Sie?', he: 'איזה משקה אתה רוצה?' }, a: { en: 'A juice, please.', de: 'Einen [Saft], bitte.', he: '[מיץ], בבקשה.' }, pic: () => cafe() + S(170, DANIEL, 'happy', { L: [-50, 40], R: [50, 30], front: paper(0, 26, 60, 70, 3) }) + say(220, 34, 130, 104, que(0, 32, 84), 1) + fig(610, 300, .95, BEN, 'big', { L: [-60, 40] }) + table(590, 404, .9, 180) + say(400, 40, 150, 140, juice(0, 8, 1.1), 0) },
      { q: { en: 'Another cup of coffee?', de: 'Noch eine Tasse Kaffee?', he: 'עוד כוס קפה?' }, a: { en: { de: 'Yes, gladly!', he: 'Yes, please!' }, de: '[Ja], [gern]!', he: '[כן], [בבקשה]!' }, pic: () => cafe() + S(180, DANIEL, 'happy', { R: [96, 0] }) + coffee(300, 254, 1.15) + fig(570, 296, 1, LENA, 'love', { L: [-60, -50], R: [60, -50] }) + table(550, 404, 1, 200) + coffee(430, 376, .6, { empty: 1 }) + coffee(490, 384, .6, { empty: 1 }) + coffee(640, 382, .6, { empty: 1 }) }
    ],
    story: {
      t: { en: 'Four full glasses', de: 'Vier volle Gläser', he: 'ארבע כוסות מלאות' },
      s: [
        { en: 'Mia orders drinks for everyone.', de: 'Mia bestellt Getränke für alle.', he: 'מיה מזמינה משקאות לכולם.', pic: () => bar() + fig(150, 250, 1, DANIEL, 'happy', { L: [-50, 40], R: [50, 30], front: paper(0, 26, 60, 70, 3) }) + S(620, MIA, 'big', { L: [-80, -40], R: [70, -80] }) + say(270, 24, 280, 130, beer(-90, 6, .8) + beer(-22, 6, .8) + wine(42, 4, .85) + juice(94, 4, .85), 0) },
        { en: '"Two beers, a wine and an orange juice!"', de: '„Zwei Bier, einen Wein und einen Orangensaft!“', he: '"שתי בירות, יין ומיץ תפוזים!"', pic: () => bar(beer(330, 270, 1.5) + beer(440, 270, 1.5) + wine(546, 270, 1.5) + juice(650, 270, 1.5)) + fig(170, 250, 1.05, DANIEL, 'big', { R: [96, 10] }) },
        { en: 'Daniel is coming. The glasses are full.', de: 'Daniel kommt. Die Gläser sind voll.', he: 'דניאל בא. הכוסות מלאות.', pic: () => cafe() + people('big') + table(170, 400, 1, 170) + S(620, DANIEL, 'happy', { L: [-96, 10], R: [70, 60] }) + tray(480, 272, 1, 0, all()) + lines(690, 330, .7) },
        { en: 'But Max is coming too!', de: 'Aber Max kommt auch!', he: 'אבל גם מקס בא!', pic: () => cafe() + people('scared') + tab(170) + g(S(590, DANIEL, 'surp', { L: [-120, -40], R: [90, -80] }), 'rotate(10 590 400)') + tray(440, 200, .95, -24, all()) + dog(420, 376, .85, 'big', 'run') + bang(710, 150, 110) },
        { en: 'Now the glasses are empty.', de: 'Jetzt sind die Gläser leer.', he: 'עכשיו הכוסות ריקות.', pic: () => cafe() + people('sad') + tab() + S(610, DANIEL, 'shy', { L: [-60, -90], R: [60, -90] }) + puddle(490, 466, 190) + at(364, 440, beer(0, 0, .85, 0), 1, -80) + beer(446, 424, .85, 0) + at(530, 450, wine(0, 0, .95, 0), 1, 80) + at(650, 466, juice(0, 0, .85, .04), 1, 84) },
        { en: 'Only Max is drinking. Tasty juice!', de: 'Nur Max trinkt. Leckerer Saft!', he: 'רק מקס שותה. מיץ טעים!', pic: () => cafe() + puddle(384, 466, 270) + dog(384, 300, 1.25, 'big') + at(490, 150, heart(0, 0, .5, '#ef3f57')) + at(170, 440, beer(0, 0, .9, 0), 1, -80) + at(610, 440, juice(0, 0, .95, .04), 1, 84) }
      ],
      q: { en: 'Who is drinking now?', de: 'Wer trinkt jetzt?', he: 'מי שותה עכשיו?' }, a: [{ en: 'Max.', de: 'Max.', he: 'מקס.' }, { en: 'Mia.', de: 'Mia.', he: 'מיה.' }, { en: 'Daniel.', de: 'Daniel.', he: 'דניאל.' }], k: { de: 'Max', he: 'מקס' },
      m: { de: { orangensaft: '', 'gläser': 'Glas' }, he: { 'שתי': 'שתיים', 'בירות': 'בירה', 'משקאות': 'משקה', 'מלאות': 'מלא' } },
      pic: () => cafe() + puddle(384, 466, 220) + S(150, DANIEL, 'think', {}, .85, 290) + S(630, MIA, 'think', {}, .85, 290) + dog(384, 330, .9, 'sly') + que(384, 210, 130)
    }
  };
};
