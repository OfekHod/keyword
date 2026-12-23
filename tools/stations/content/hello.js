// Say hello
module.exports = K => {
  const { street, half, home, door, station, trainSide, cafe, table, fig, S, dog, at, say, lines, ln, heart, coffee, bag, suitcase, que, bang, fc, no, txt, night, re, moonNight, W, H, view, lin, houses, MIA, TOM, NOA, GRANNY, DANIEL, LENA, zz, WHITE, GREEN, BLUE, RED, PURP } = K;
  const wave = [92, -92], hi = (x, y, w = 130, h = 96) => say(x, y, w, h, ln('M-16 20V-10M-4 20V-22M8 20V-22M20 20V-14M-16 8Q-34 -2 -34 -14M-16 16Q2 40 20 16', '#8f66e8', 9), 1), ht = (k = .4, x = 0) => at(x, -4, heart(0, 0, k, '#ef3f57'));
  return {
    lines: [
      { en: 'Hello, Mia!', de: 'Hallo, Mia!', he: 'שלום, מיה!', pic: () => street('day', 1) + S(190, TOM, 'big', { R: wave }) + S(570, MIA, 'happy', { L: [-60, 60] }) + hi(270, 60) },
      { en: 'Bye, Mia!', de: 'Tschüss, Mia!', he: 'להתראות, מיה!', pic: () => street('eve', 1) + S(170, TOM, 'happy', { R: wave }) + S(620, MIA, 'big', { L: [-92, -92] }, .8, 300) + lines(690, 330, .7) },
      { en: 'Yes, please!', de: 'Ja, bitte!', he: 'כן, בבקשה!', pic: () => cafe() + S(230, DANIEL, 'happy', { R: [96, 8] }) + coffee(352, 262, .9) + S(560, MIA, 'big', { L: [-96, -20], R: [70, -90] }) },
      { en: 'No, thank you.', de: 'Nein, danke.', he: 'לא, תודה.', pic: () => cafe() + S(230, DANIEL, 'happy', { R: [96, 8] }) + coffee(352, 262, .9) + S(560, LENA, 'happy', { L: [-70, -40], R: [64, -40] }) + say(420, 30, 120, 100, no(0, 0, 30, 9), 0) },
      { q: { en: 'Coffee?', de: 'Kaffee?', he: 'קפה?' }, a: { en: { de: 'Yes, gladly!', he: 'Yes, thank you!' }, de: '[Ja], [gern]!', he: '[כן], [תודה]!' }, pic: () => cafe() + S(210, DANIEL, 'happy', { R: [90, -30] }) + say(290, 40, 190, 130, coffee(-10, 6, .8) + at(60, 14, txt('?', 0, 14, 56, '#8f66e8')), 1) + S(600, LENA, 'love', { L: [-50, -20], R: [50, -20] }) },
      { q: { en: 'Is that Tom?', de: 'Ist das Tom?', he: 'זה תום?' }, a: { en: 'No, that is Max!', de: '[Nein], das ist Max!', he: '[לא], זה מקס!' }, pic: () => street('day', 2) + S(170, MIA, 'surp', { R: [100, -20] }) + dog(500, 330, 1.05, 'big') + say(230, 40, 170, 120, fc(TOM, 'happy', .42) + at(56, 10, txt('?', 0, 14, 50, '#8f66e8')), 1) }
    ],
    story: {
      t: { en: 'Hello, hello!', de: 'Hallo, hallo!', he: 'שלום, שלום!' },
      s: [
        { en: { de: 'Hello, Mia! Welcome!', he: 'Hello, Mia!' }, de: 'Hallo, Mia! Willkommen!', he: 'אהלן, מיה!', pic: () => station(trainSide(520, 240, .9, RED, [], { door: -60, open: 1 })) + S(470, MIA, 'big', { L: [-92, -80] }) + suitcase(590, 410, .8) + S(170, TOM, 'big', { L: [-90, -110], R: [90, -110] }) },
        { en: '"Hello!", says Tom.', de: '„Hallo!“, sagt Tom.', he: '"שלום!" אומר תום.', pic: () => station(trainSide(520, 240, .9, RED)) + S(250, TOM, 'big', { R: wave }, 1.05) + hi(330, 50, 160, 110) + S(620, MIA, 'happy', { L: [-60, 60] }) },
        { en: { de: '"Hello!", says Noa.', he: '"Hi!", says Noa.' }, de: '„Hallo!“, sagt Noa.', he: '"היי!" אומרת נועה.', pic: () => station(trainSide(520, 240, .9, RED)) + fig(260, 330, .72, NOA, 'big', { legs: 1, L: [-86, -96], R: [86, -96] }) + hi(330, 120, 150, 100) + S(620, MIA, 'love', {}) },
        { en: '"Woof!", says Max.', de: '„Wuff!“, sagt Max.', he: '"הב!" אומר מקס.', m: 0, pic: () => station(trainSide(520, 240, .9, RED)) + dog(250, 330, 1.15, 'woof') + say(330, 90, 170, 120, bang(0, 34, 100), 1) + S(620, MIA, 'surp', { L: [-70, -90], R: [70, -90] }) },
        { en: 'Max says hello too!', de: 'Max sagt auch Hallo!', he: 'גם מקס אומר שלום!', pic: () => station(trainSide(520, 240, .9, RED)) + S(430, MIA, 'big', { L: [-70, 90] }) + dog(290, 370, .8, 'big') + at(360, 120, heart(0, 0, .7, '#ef3f57')) + S(640, TOM, 'happy', {}, .85, 290) }
      ],
      q: { en: 'Who says "Woof"?', de: 'Wer sagt „Wuff“?', he: 'מי אומר "הב"?' }, a: [{ en: 'Max.', de: 'Max.', he: 'מקס.' }, { en: 'Tom.', de: 'Tom.', he: 'תום.' }, { en: 'Mia.', de: 'Mia.', he: 'מיה.' }], k: { de: 'Max', he: 'מקס' },
      m: { de: { wuff: '' }, he: { 'הב': '' } },
      pic: () => station(trainSide(384, 240, 1, RED)) + S(150, TOM, 'think', {}, .85, 290) + dog(384, 340, 1, 'sly') + S(620, MIA, 'think', {}, .85, 290) + que(384, 150, 130)
    }
  };
};
