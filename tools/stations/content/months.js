// Name the months
module.exports = K => {
  const { street, home, office, room, beach, fig, S, dog, at, say, thinkB, que, no, zz, txt, re, ci, el, pa, ln, lin, rad, sh, drop, gloss, desk, sofa, laptop, clock, bigcake, balloons, umbrella, sweat, lines, tear, mob, half, many, tree, bare, cloud, W, H, INK, RED, BLUE, GOLD, TEAL, GREEN, PURP, PINK, ORG, WATER, MIA, TOM, LENA, NOA, BEN, DANIEL } = K;
  const month = n => require('../../pics/own.js').PIC['m' + n]();   // a month's landscape (the word's own picture)
  // a leaf of the calendar with the month's number on it
  const page = (x, y, n, k = 1, c = RED) => at(x, y, sh(6, 66, 62, 9) + drop(re(-62, -62, 124, 124, 14, lin(['#ffffff', '#f3ecdf']))) + pa('M-62 -28V-48Q-62 -62 -48 -62H48Q62 -62 62 -48V-28z', lin(c)) + re(-36, -74, 10, 26, 5, '#8b96aa') + re(26, -74, 10, 26, 5, '#8b96aa') + txt(n, 0, 44, 66, INK), k);
  // a whole month as a leaf with its days
  const days = (x, y, n, k = 1, c = RED) => at(x, y, sh(6, 118, 90, 10) + drop(re(-92, -110, 184, 224, 14, lin(['#ffffff', '#f3ecdf']))) + pa('M-92 -76V-96Q-92 -110 -78 -110H78Q92 -110 92 -96V-76z', lin(c)) + many(n, i => re(-80 + (i % 7) * 23.5, -62 + Math.floor(i / 7) * 34, 19, 26, 4, '#cfe0f4')), k);
  const snow = (n = 60) => many(n, i => ci((i * i * 61 + i * 37) % W, (i * 173 + i * i * 7) % H, 4 + i % 4, '#fff', 'opacity=".95"'));
  const snowy = () => `<rect width="${W}" height="${H}" fill="${lin(['#9cc4e4', '#eaf3fb'])}"/>` + cloud(200, 80, 1.6, '#fff') + cloud(520, 70, 1.7, '#fff') + pa('M0 352Q170 290 380 340T768 318V512H0z', lin(['#fff', '#dbe9f6'])) + at(660, 400, tree(0, 0, .9, bare + many(6, i => ci(-90 + i * 36, -200 - (i % 3) * 22, 12, '#fff')))) + pa('M0 420Q230 376 470 402T768 392V512H0z', lin(['#ffffff', '#cfe3f4'])) + snow(70);
  const rain = (n = 60) => many(n, i => ln(`M${(i * 151 + i * i * 13) % W} ${(i * 89 + i * i * 7) % H}l-8 26`, '#4f9fdc', 5, 'opacity=".75"'));
  const rainy = () => `<rect width="${W}" height="${H}" fill="${lin(['#7288a0', '#c3ced8'])}"/>` + cloud(200, 80, 1.7, '#e8edf2') + cloud(540, 70, 1.8, '#cdd6df') + pa('M0 352Q170 290 380 340T768 318V512H0z', lin(['#a9b886', '#829a63'])) + at(640, 400, tree(0, 0, .95, K.leaves([['#d9c46c', '#b69a40'], ['#a9c45c', '#6f933a'], ['#e0a85c', '#b8762c']], 34))) + pa('M0 420Q230 376 470 402T768 392V512H0z', lin(['#98a86f', '#6f8c50']));
  // Tom ready to swim: a rubber ring, goggles on his forehead
  const swimRing = () => `<ellipse cx="0" cy="84" rx="86" ry="26" fill="none" stroke="#fff" stroke-width="34"/><ellipse cx="0" cy="84" rx="86" ry="26" fill="none" stroke="${RED[1]}" stroke-width="34" stroke-dasharray="42 40"/>`;
  const goggles = () => ln('M-50 -124H50', '#2f3446', 7) + el(-20, -124, 18, 12, '#8fd8f6', 'stroke="#2f3446" stroke-width="5"') + el(20, -124, 18, 12, '#8fd8f6', 'stroke="#2f3446" stroke-width="5"');
  const swimTom = (x, m = 'big', a = {}, k = .95, y = 268) => S(x, TOM, m, Object.assign({ front: swimRing(), top: goggles(), L: [-100, -50], R: [100, -50] }, a), k, y);
  const inSea = (x, y, L, m, k = .8, a = {}) => at(x, y, `<g ${K.clip('<rect x="-160" y="-220" width="320" height="236"/>')}>` + fig(0, 0, k, L, m, Object.assign({ L: [-96, -70], R: [96, -70] }, a)) + '</g>' + ln('M-90 18q22 -12 45 0t45 0t45 0t45 0', '#fff', 8, 'opacity=".85"'));
  const cold = { L: [34, 26], R: [-34, 26] };
  return {
    lines: [
      { en: 'It is cold in December.', de: 'Im Dezember ist es kalt.', he: 'בדצמבר קר.', m: { he: { 'קר': 'קר' } }, pic: () => snowy() + page(200, 200, '12', 1.7, BLUE) + S(460, LENA, 'scared', cold) },
      { en: 'My birthday is in May.', de: 'Ich habe im Mai Geburtstag.', he: 'יום ההולדת שלי במאי.', m: { he: { 'יום': 'יום הולדת', 'ההולדת': 'יום הולדת', 'במאי': 'מאי' } }, pic: () => month(5) + page(130, 130, '5', 1.35, GREEN) + S(340, MIA, 'big', { L: [-90, -80], R: [90, -80] }) + bigcake(560, 400, .95, 5) },
      { en: 'In July and August we swim.', de: 'Im Juli und August schwimmen wir.', he: 'ביולי ובאוגוסט אנחנו שוחים.', pic: () => beach() + page(120, 110, '7', 1.15, ORG) + page(280, 110, '8', 1.15, ORG) + inSea(270, 330, BEN, 'big') + inSea(480, 336, NOA, 'big', .62) },
      { en: 'February is very short.', de: 'Der Februar ist sehr kurz.', he: 'פברואר מאוד קצר.', pic: () => K.wall('#e3edf5', '#c7d8e6') + days(160, 230, 31, 1) + days(384, 230, 28, 1, BLUE) + days(608, 230, 31, 1, GREEN) + txt('31', 160, 410, 56, '#5b6178') + txt('28', 384, 420, 78, RED[1]) + txt('31', 608, 410, 56, '#5b6178') },
      { q: { en: 'Which month is it now?', de: 'Welcher Monat ist jetzt?', he: 'איזה חודש עכשיו?' }, a: { en: 'October.', de: '[Oktober].', he: '[אוקטובר].' }, pic: () => month(10) + S(110, NOA, 'think', { R: [60, -60] }, .78, 304) + que(200, 160, 90) + S(420, DANIEL, 'happy', { R: [90, -30] }) + page(560, 200, '10', 1.25, ORG) },
      { q: { en: 'When are you coming to Berlin?', de: 'Wann kommst du nach Berlin?', he: 'מתי אתה בא לברלין?' }, a: { en: 'In March or in April.', de: 'Im [März] oder im [April].', he: '[במרץ] או [באפריל].' }, m: { he: { 'לברלין': '' } }, pic: () => half(street('day', 2) + S(140, LENA, 'happy', { R: [50, -70] }) + mob(191, 182, .42, '', 8) + que(300, 170, 100), room('#ffe9c9', '#ffd9a8') + S(620, BEN, 'think', { L: [-50, -70] }) + mob(569, 182, .42, '', -8) + page(460, 100, '3', .85, GREEN) + page(570, 90, '4', .85, GREEN)) }
    ],
    story: {
      t: { en: 'Tom wants to swim', de: 'Tom möchte schwimmen', he: 'תום רוצה לשחות' },
      s: [
        { en: '"In January I am going swimming!" says Tom.', de: '„Im Januar gehe ich schwimmen!“, sagt Tom.', he: '"בינואר אני הולך לשחות!" אומר תום.', pic: () => home('day', { nowin: 1, noframe: 1 }) + page(560, 170, '1', 1.4, BLUE) + swimTom(280) + dog(520, 400, .72, 'surp') },
        { en: 'In February it is very cold.', de: 'Im Februar ist es sehr kalt.', he: 'בפברואר קר מאוד.', pic: () => snowy() + page(120, 120, '2', 1.2, BLUE) + swimTom(360, 'scared', cold) },
        { en: 'In June he is very tired.', de: 'Im Juni ist er sehr müde.', he: 'ביוני הוא עייף מאוד.', pic: () => home('day', { noframe: 1 }) + page(120, 120, '6', 1.2, ORG) + sofa(330, 380, .95, PURP) + at(330, 300, ln('M-22 92V160M22 92V160', '#34406a', 30) + el(-26, 178, 26, 12, '#5a3a26') + el(26, 178, 26, 12, '#5a3a26'), .95) + fig(330, 300, .95, TOM, 'sleep', { L: [-66, 60], R: [66, 60] }) + zz(400, 160, 1, '#8f66e8') + dog(620, 420, .7, 'sleep', 'lie') },
        { en: 'In September it rains.', de: 'Im September regnet es.', he: 'בספטמבר יורד גשם.', pic: () => rainy() + rain(90) + page(120, 120, '9', 1.2, TEAL) + S(330, TOM, 'meh', { R: [56, -10] }, .88, 284) + umbrella(379, 186, 1.02, BLUE) },
        { en: 'In November he has no time.', de: 'Im November hat er keine Zeit.', he: 'בנובמבר אין לו זמן.', pic: () => office() + page(120, 130, '11', 1.2, PURP) + fig(400, 262, 1, TOM, 'scared', { L: [-50, -80], R: [50, -80] }) + desk(190, 350, 430, 150) + laptop(320, 304, .36, re(-154, -126, 308, 204, 0, '#8fd0f6')) + many(7, i => re(470 + i % 2 * 5, 338 - i * 13, 100, 11, 3, ['#fff', '#eef2f8'][i % 2], 'stroke="#c9d3df" stroke-width="2"')) + sweat(480, 150, 1.1) + clock(640, 260, 48, 8, 0) },
        { en: 'In December he says: "In January I am going swimming!"', de: 'Im Dezember sagt er: „Im Januar gehe ich schwimmen!“', he: 'בדצמבר הוא אומר: "בינואר אני הולך לשחות!"', pic: () => home('day', { nowin: 1, noframe: 1 }) + page(110, 130, '12', 1.2, BLUE) + swimTom(290, 'big', { R: [90, -96] }) + say(370, 24, 200, 150, page(0, 4, '1', .85, BLUE), 1) + S(640, MIA, 'meh', { L: [34, 26], R: [-34, 26] }, .88, 284) + dog(500, 430, .55, 'sly') }
      ],
      q: { en: 'What does Tom want to do?', de: 'Was möchte Tom machen?', he: 'מה תום רוצה לעשות?' }, a: [{ en: 'Swim.', de: 'Schwimmen.', he: 'לשחות.' }, { en: 'Dance.', de: 'Tanzen.', he: 'לרקוד.' }, { en: 'Sleep.', de: 'Schlafen.', he: 'לישון.' }], k: { de: 'Schwimmen', he: 'לשחות' }, m: { de: { regnet: 'regnen' }, he: { 'קר': 'קר' } },
      pic: () => home('day', { nowin: 1, noframe: 1 }) + many(12, i => page(90 + (i % 4) * 90, 90 + Math.floor(i / 4) * 104, String(i + 1), .58, [BLUE, GREEN, ORG, PURP][Math.floor((i % 11 + 1) / 3)])) + S(530, TOM, 'happy', { R: [50, -50] }) + que(660, 230, 170)
    }
  };
};
