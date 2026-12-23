// Greet people all day long
module.exports = K => {
  const { street, home, bedroom, cafe, table, sofa, bed, sleepB, half, door, fig, S, dog, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, heart, coffee, togo, que, bang, no, ok, txt, sun, clock, alarm, zz, star, warm, GREEN, BLUE, RED, GOLD, TEAL, PURP, WATER, MIA, TOM, NOA, DANIEL, LENA, BEN, GRANNY, GRANDAD } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const moon = (x = 0, y = 0, k = 1) => at(x, y, re(-52, -44, 104, 88, 16, lin(['#2b3270', '#5a5f9e'])) + pa('M14 -30A32 32 0 1 0 30 20A26 26 0 0 1 14 -30z', '#fff0a8') + star(-32, -22, 5, '#fff') + star(34, -26, 4, '#fff') + star(-36, 18, 4, '#fff'), k);
  const dawn = (x = 0, y = 0, k = 1) => at(x, y, `<g ${clip(re(-52, -44, 104, 88, 16, '#000'))}>` + re(-52, -44, 104, 88, 0, lin(['#8fd0f6', '#ffe9b8'])) + sun(0, 14, 24) + re(-52, 18, 104, 30, 0, '#7fb069') + '</g>', k);
  const bar = (o = '') => cafe() + sh(384, 500, 380, 14) + drop(re(-10, 338, 790, 26, 6, lin(['#e0a468', '#b87440']))) + re(0, 362, 768, 150, 0, lin(['#a56b41', '#6d4024'])) + o;
  const lena = (m = 'sleep') => sleepB(240, 380, .98, LENA, TEAL, m);
  return {
    lines: [
      { en: { de: 'Thank you, and goodbye!', he: 'Thank you, and see you!' }, de: 'Danke und auf Wiedersehen!', he: 'תודה ונתראה!', pic: () => cafe() + K.desk(20, 356, 330, 150) + fig(190, 252, 1, DANIEL, 'big', { R: [92, -92] }) + K.desk(20, 356, 330, 150) + door(650, 400, 1.2, GREEN, { open: 1 }) + S(500, GRANNY, 'big', { L: [-92, -92], R: [60, 60] }) },
      { en: { de: "It's noon.", he: "It's noon now." }, de: 'Es ist Mittag.', he: 'עכשיו צהריים.', pic: () => street('day', 0) + sun(384, 74, 40) + clock(384, 256, 118, 12, 0) + S(130, BEN, 'happy', { R: [60, -40] }, .9, 284) + S(640, TOM, 'happy', { L: [-60, -40] }, .9, 284) },
      { en: 'Have a nice day, Daniel!', de: 'Schönen Tag, Daniel!', he: 'יום טוב, דניאל!', pic: () => street('day', 2) + S(220, MIA, 'big', { L: [-92, -92], R: [66, 20] }) + togo(286, 280, .8) + right(230, 170, 112, sun(0, 6, 28)) + S(580, DANIEL, 'big', { R: [92, -92] }) },
      { en: 'Good night, Noa!', de: 'Gute Nacht, Noa!', he: 'לילה טוב, נועה!', pic: () => bedroom('night') + sleepB(270, 380, .98, NOA, K.PINK, 'happy') + S(610, TOM, 'happy', { L: [-92, -80] }) + left(610, 170, 116, moon()) },
      { q: { en: 'Coffee for the lady?', de: 'Kaffee für die Dame?', he: 'קפה לגברת?' }, a: { en: 'No, tea, please.', de: 'Nein, [Tee], bitte.', he: 'לא, [תה], בבקשה.' }, pic: () => cafe() + S(180, DANIEL, 'happy', { R: [100, -10] }) + coffee(300, 254, .9) + fig(570, 276, 1, GRANNY, 'happy', { L: [-70, -40] }) + table(570, 392, 1, 150) + left(560, 160, 112, coffee(0, 8, .8, { c: ['#fff6d8', '#f0cf86', '#c99a3a'] })) },
      { q: { en: 'Coffee for the gentleman?', de: 'Kaffee für den Herrn?', he: 'קפה לאדוני?' }, a: { en: 'Yes, please!', de: 'Ja, [bitte]!', he: 'כן, [בבקשה]!' }, pic: () => cafe() + S(180, DANIEL, 'happy', { R: [100, -10] }) + coffee(300, 254, .9) + fig(570, 276, 1, GRANDAD, 'big', { L: [-90, -70], R: [90, -70] }) + table(570, 392, 1, 150) + at(680, 150, heart(0, 0, .4, '#ef3f57')) },
      { q: { en: 'Sorry! Is everything okay?', de: 'Entschuldigung! Alles gut?', he: 'סליחה! הכול בסדר?' }, a: { en: 'Yes, everything is okay.', de: 'Ja, alles [gut].', he: 'כן, הכול [בסדר].' }, pic: () => street('day', 4) + S(240, BEN, 'scared', { L: [-70, -80], R: [70, -80] }) + S(520, MIA, 'shy', { L: [-60, 20], R: [80, -60] }) + ok(640, 160, 1) + K.knock(384, 230, 1) + at(384, 440, togo(0, 0, .9), 1, 96) + el(330, 462, 60, 10, '#6b3b1e', 'opacity=".7"') }
    ],
    story: {
      t: { en: 'Good morning, Lena!', de: 'Guten Morgen, Lena!', he: 'בוקר טוב, לנה!' },
      s: [
        { en: '"Good morning, Lena!"', de: '„Guten Morgen, Lena!“', he: '"בוקר טוב, לנה!"', pic: () => bedroom('day') + lena() + S(600, MIA, 'big', { L: [-92, -92] }) + left(600, 170, 116, dawn()) + zz(190, 230, .8, '#8f66e8') },
        { en: '"Good night!" says Lena.', de: '„Gute Nacht!“, sagt Lena.', he: '"לילה טוב!" אומרת לנה.', pic: () => bedroom('day') + lena('meh') + say(90, 126, 180, 120, moon(), 1) + S(620, MIA, 'surp', { L: [-50, -30], R: [50, -30] }) + clock(450, 120, 44, 8, 0) },
        { en: '"Good afternoon, Lena!"', de: '„Guten Tag, Lena!“', he: '"צהריים טובים, לנה!"', pic: () => bedroom('day') + lena() + clock(420, 110, 54, 1, 0) + S(580, TOM, 'big', { L: [-120, 20], R: [90, -80] }) + coffee(446, 280, .9) + zz(190, 230, .8, '#8f66e8') },
        { en: '"Good night, Tom!"', de: '„Gute Nacht, Tom!“', he: '"לילה טוב, תום!"', pic: () => bedroom('day') + sleepB(330, 380, 1.08, LENA, TEAL, 'angry') + say(166, 118, 190, 124, moon(), 1) + S(650, TOM, 'shy', {}, .9, 284) + clock(560, 110, 44, 1, 5) },
        { en: '"Good evening, Lena!"', de: '„Guten Abend, Lena!“', he: '"ערב טוב, לנה!"', pic: () => bedroom('eve') + lena('surp') + clock(400, 110, 54, 8, 0) + S(540, MIA, 'happy', { L: [-80, -40] }) + S(680, TOM, 'happy', {}) + bang(150, 220, 90) },
        { en: '"Good morning!" says Lena.', de: '„Guten Morgen!“, sagt Lena.', he: '"בוקר טוב!" אומרת לנה.', pic: () => bedroom('night') + S(270, LENA, 'big', { L: [-100, -100], R: [100, -100] }, 1.1, 256) + say(360, 20, 180, 120, dawn(), 1) + fig(520, 330, .82, MIA, 'sleep', { legs: 1 }) + fig(660, 330, .82, TOM, 'sleep', { legs: 1 }) + zz(620, 210, .8) }
      ],
      q: { en: 'What does Lena say in the evening?', de: 'Was sagt Lena am Abend?', he: 'מה לנה אומרת בערב?' }, a: [{ en: '"Good morning!"', de: '„Guten Morgen!“', he: '"בוקר טוב!"' }, { en: '"Good night!"', de: '„Gute Nacht!“', he: '"לילה טוב!"' }, { en: { de: '"Goodbye!"', he: '"See you!"' }, de: '„Auf Wiedersehen!“', he: '"נתראה!"' }], k: { de: 'Morgen', he: 'בוקר טוב' },
      pic: () => bedroom('night') + S(300, LENA, 'big', { L: [-60, 40], R: [80, -50] }, 1.05, 262) + right(310, 180, 120, que(0, 36, 100)) + clock(120, 130, 60, 8, 0)
    }
  };
};
