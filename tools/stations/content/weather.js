// Talk about the weather
module.exports = K => {
  const { street, room, win, curtains, fig, S, dog, at, say, thinkB, que, re, ci, el, pa, ln, lin, rad, sh, drop, tree, leaves, bare, cloud, sun, many, umbrella, sweat, heart, bag, scarf, homeAt, W, H, RED, BLUE, GOLD, TEAL, ORG, MIA, TOM, LENA, NOA, BEN } = K;
  const rain = (n = 60) => many(n, i => ln(`M${(i * 151 + i * i * 13) % W} ${(i * 89 + i * i * 7) % H}l-8 26`, '#4f9fdc', 5, 'opacity=".75"'));
  const snow = (n = 60, w = W, h = H) => many(n, i => ci((i * i * 61 + i * 37) % w, (i * 173 + i * i * 7) % h, 4 + i % 4, '#fff', 'opacity=".95"'));
  const gust = (x, y, k = 1) => at(x, y, ln('M0 0H150q34 0 34 -26t-26 -26t-20 20M20 34H210q30 0 30 26t-26 24M-20 -34H70', '#fff', 10, 'opacity=".9"'), k);
  const park = (m, tx = 610) => `<rect width="${W}" height="${H}" fill="${lin({ sun: ['#7cc6f2', '#eaf6e4'], wind: ['#93abc2', '#dde6ea'], rain: ['#7288a0', '#c3ced8'], snow: ['#9cc4e4', '#eaf3fb'] }[m])}"/>` + (m === 'sun' ? sun(120, 90, 46) + cloud(420, 90, 1.1, '#fff') : cloud(200, 80, 1.7, m === 'snow' ? '#fff' : '#e8edf2') + cloud(540, 70, 1.8, m === 'rain' ? '#cdd6df' : '#fff')) +
    pa('M0 352Q170 290 380 340T768 318V512H0z', lin(m === 'snow' ? ['#fff', '#dbe9f6'] : m === 'rain' ? ['#94b886', '#6d9a63'] : ['#b9e07a', '#86c152'])) + at(tx, 400, tree(0, 0, .95, m === 'snow' ? bare + many(6, i => ci(-90 + i * 36, -200 - (i % 3) * 22, 12, '#fff')) : leaves([['#bfe86a', '#6fbd48'], ['#9ad95a', '#4f9f40']], 34)), 1, m === 'wind' ? 7 : 0) + pa('M0 420Q230 376 470 402T768 392V512H0z', lin(m === 'snow' ? ['#ffffff', '#cfe3f4'] : m === 'rain' ? ['#84b06f', '#5a8c50'] : ['#9bd457', '#5eae45'])) + (m === 'snow' ? snow(80) : '');
  const inside = () => room('#ffe9c9', '#ffd9a8') + curtains(260, 50, 330, 270, TEAL) + win(260, 50, 330, 270, 'plain', re(0, 0, 330, 270, 0, lin(['#9cc4e4', '#eaf3fb'])) + pa('M0 210Q120 170 330 200V270H0z', '#fff') + at(240, 224, tree(0, 0, .5, bare)) + snow(30, 322, 262));
  const hatFly = (x, y, r = 20, c = RED) => at(x, y, el(0, 0, 58, 14, c[2]) + pa('M-34 -2Q-34 -50 0 -50T34 -2z', lin(c)) + re(-34, -14, 68, 10, 2, '#fff'), 1, r);
  const cap = () => pa('M-52 -108Q-52 -166 0 -166Q52 -166 52 -108z', lin(RED)) + re(-58, -122, 116, 24, 12, '#fff') + ci(0, -170, 17, '#fff');
  const snowman = (x, y, k = 1) => at(x, y, sh(6, 60, 90, 12) + ci(0, 0, 64, rad(['#fff', '#eef5fb', '#c2d6e8'])) + ci(0, -88, 44, rad(['#fff', '#eef5fb', '#c2d6e8'])) + pa('M4 -86L56 -76L4 -72z', '#f58a2c') + ci(-14, -98, 5, '#2b2b35') + ci(16, -98, 5, '#2b2b35') + ln('M-16 -66Q0 -56 16 -66', '#2b2b35', 4) + ln('M-60 -20L-104 -60M60 -20L104 -64', '#74452a', 8) + ci(0, -14, 5, '#2b2b35') + ci(0, 14, 5, '#2b2b35'), k);
  const ma = { de: { schneit: 'schneien', regnet: 'regnen' }, he: { 'מזג': 'מזג אוויר', 'האוויר': 'מזג אוויר' } }, cold = { L: [34, 26], R: [-34, 26] };
  return {
    lines: [
      { en: 'The weather is nice today.', de: 'Das Wetter ist heute schön.', he: 'מזג האוויר יפה היום.', m: ma, pic: () => park('sun') + S(300, MIA, 'big', { L: [-92, -92], R: [92, -92] }) + dog(470, 390, .7, 'big') },
      { en: { de: 'The sun is shining.', he: 'It is sunny outside.' }, de: 'Die Sonne scheint.', he: 'יש שמש בחוץ.', pic: () => `<rect width="${W}" height="${H}" fill="${lin(['#5fb6f0', '#e2f4fb'])}"/>` + many(12, i => at(384, 206, pa('M-9 -128L0 -176L9 -128z', '#ffd143'), 1, i * 30)) + sun(384, 206, 104) + cloud(120, 330, 1.2, '#fff') + cloud(660, 300, 1.1, '#fff') + pa('M0 420Q230 376 470 402T768 392V512H0z', lin(['#9bd457', '#5eae45'])) },
      { en: 'It is raining.', de: 'Es regnet.', he: 'יורד גשם.', m: { de: { regnet: 'regnen' } }, pic: () => park('rain') + rain(80) + S(340, LENA, 'meh', { R: [56, -10] }, .88, 284) + umbrella(389, 186, 1.02, RED) },
      { en: 'The wind is cold.', de: 'Der Wind ist kalt.', he: 'הרוח קרה.', m: { he: { 'קרה': 'קר' } }, pic: () => park('wind', 640) + gust(60, 130, 1) + gust(420, 190, .9) + S(330, BEN, 'scared', cold) + at(330, 192, pa('M20 62Q90 40 150 66L148 92Q90 70 24 86z', GOLD[1]) + scarf(GOLD), .95) + gust(30, 340, .7) },
      { en: 'It is so hot today!', de: 'Heute ist es so heiß!', he: 'איזה חום היום!', pic: () => street('day', 2) + sun(640, 96, 74) + S(300, TOM, 'silly', { L: [-60, 80], R: [36, -118] }) + sweat(380, 130, 1.4) + sweat(200, 170, 1.2) },
      { en: { de: 'It is very cold today!', he: 'It is so cold today!' }, de: 'Heute ist es sehr kalt!', he: 'איזה קור היום!', pic: () => park('snow', 650) + snowman(210, 410, 1.05) + S(460, NOA, 'scared', Object.assign({ top: cap() }, cold), .8, 300) },
      { q: { en: 'What is the weather like?', de: 'Wie ist das Wetter?', he: 'איך מזג האוויר?' }, a: { en: 'It is snowing!', de: 'Es [schneit]!', he: 'יורד [שלג]!' }, m: ma, pic: () => inside() + S(130, TOM, 'happy', {}) + que(210, 110, 90) + S(668, NOA, 'big', { L: [-90, -80], R: [50, -90] }, .74, 312) },
      { q: { en: 'Do you like rain?', de: 'Magst du Regen?', he: 'אתה אוהב גשם?' }, a: { en: 'No, I like sun!', de: '[Nein], ich mag [Sonne]!', he: '[לא], אני אוהב [שמש]!' }, pic: () => park('rain', 700) + rain(80) + S(190, LENA, 'happy', { R: [56, -10] }, .88, 284) + umbrella(239, 186, 1.02, BLUE) + S(470, BEN, 'sad', {}) + thinkB(540, 20, 200, 170, sun(0, 0, 36), 510, 170) }
    ],
    story: {
      t: { en: 'Nice weather', de: 'Schönes Wetter', he: 'מזג אוויר יפה' },
      s: [
        { en: { de: 'The sun is shining. Tom is happy.', he: 'It is sunny. Tom is happy.' }, de: 'Die Sonne scheint. Tom ist glücklich.', he: 'יש שמש. תום שמח.', pic: () => park('sun') + S(250, TOM, 'big', { L: [-90, -90], R: [80, 60] }) + bag(346, 384, .55, ORG) + S(480, MIA, 'happy') },
        { en: 'Then the wind comes.', de: 'Dann kommt der Wind.', he: 'ואז באה הרוח.', pic: () => park('wind') + gust(30, 150, 1) + gust(330, 90, .8) + S(250, TOM, 'happy', { R: [80, 40] }) + S(430, MIA, 'surp', { R: [100, -90] }) + hatFly(610, 130, 24) + gust(40, 340, .7) },
        { en: '"Only a little rain!" says Tom.', de: '„Nur ein bisschen Regen!“, sagt Tom.', he: '"רק קצת גשם!" אומר תום.', pic: () => park('rain') + el(350, 478, 230, 18, '#8fc6ea', 'opacity=".8"') + rain(110) + S(250, TOM, 'big', { L: [-90, -40], R: [80, -60] }) + S(450, MIA, 'sad', { L: [-40, -100], R: [40, -100] }) },
        { en: 'Now it is snowing!', de: 'Jetzt schneit es!', he: 'עכשיו יורד שלג!', pic: () => park('snow') + S(250, TOM, 'surp', { L: [-90, -40], R: [90, -40] }) + S(450, MIA, 'scared', cold) },
        { en: 'Mia wants to go home.', de: 'Mia möchte nach Hause.', he: 'מיה רוצה הביתה.', pic: () => park('snow', 700) + S(300, MIA, 'angry', cold, 1.05, 250) + thinkB(410, 20, 270, 220, homeAt(0, 34, .8), 350, 150) + pa('M220 482Q300 440 380 482z', '#fff') },
        { en: '"But the snow is so beautiful!" says Tom.', de: '„Aber der Schnee ist so schön!“, sagt Tom.', he: '"אבל השלג כל כך יפה!" אומר תום.', pic: () => park('snow', 690) + snowman(420, 410, 1.1) + S(230, TOM, 'love', { L: [-90, -90], R: [80, -50] }) + S(620, MIA, 'meh', cold, .85, 290) + at(320, 110, heart(0, 0, .5, '#ef3f57')) }
      ],
      q: { en: 'What is the weather like now?', de: 'Wie ist das Wetter jetzt?', he: 'איך מזג האוויר עכשיו?' }, a: [{ en: 'It is snowing.', de: 'Es schneit.', he: 'יורד שלג.' }, { en: 'It is raining.', de: 'Es regnet.', he: 'יורד גשם.' }, { en: { de: 'The sun is shining.', he: 'It is sunny.' }, de: 'Die Sonne scheint.', he: 'יש שמש.' }], k: { de: 'schneit', he: 'שלג' }, m: ma,
      pic: () => park('snow', 660) + S(180, TOM, 'think') + S(560, MIA, 'think', cold) + que(370, 280, 200)
    }
  };
};
