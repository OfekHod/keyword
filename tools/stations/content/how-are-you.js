// Ask how someone is
module.exports = K => {
  const { street, home, cafe, table, sofa, fig, S, dog, at, g, say, clip, re, ci, ln, pa, lin, drop, heart, coffee, que, bang, no, ok, txt, sun, cloud, star, zz, notes, sweat, clock, lines, emo, check, GREEN, PURP, TEAL, GOLD, RED, MIA, TOM, NOA, DANIEL, LENA, BEN } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0);
  const mood = (m, k = 40, x = 0, y = 0) => emo(m, x, y, k), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const vio = '#8f66e8';
  return {
    lines: [
      { en: 'Very well, thank you!', de: 'Sehr gut, danke!', he: 'טוב מאוד, תודה!', pic: () => street('day', 1) + S(384, TOM, 'big', { L: [-92, -92], R: [92, -92] }, 1.12, 254) + ok(170, 200, 1.5) + star(600, 170, 30, '#ffc53a') + star(660, 240, 20, '#ffc53a') + star(560, 260, 16, '#ffc53a') },
      { en: "I'm very tired.", de: 'Ich bin sehr müde.', he: 'אני מאוד עייפה.', pic: () => home('eve', { noframe: 1 }) + S(330, LENA, 'sleep', { L: [-40, 96], R: [40, 96] }, 1.12, 254) + zz(430, 170, 1.4, vio) },
      { en: 'Max is tired too.', de: 'Max ist auch müde.', he: 'גם מקס עייף.', pic: () => home('night', { noframe: 1 }) + sofa(240, 370, .82, TEAL) + fig(240, 300, .95, LENA, 'sleep') + zz(320, 170, .9) + dog(540, 370, 1.1, 'tired', 'lie') + zz(620, 300, .9) },
      { q: { en: 'How are you?', de: 'Wie geht es dir?', he: 'מה שלומך?' }, a: { en: "I'm fine.", de: 'Mir [geht] es gut.', he: 'אני [בסדר].' }, pic: () => street('day', 3) + S(150, MIA, 'happy', { R: [70, -50] }) + right(150, 190, 112, mood('happy', 36, -36) + why(46)) + S(600, DANIEL, 'happy', { L: [-80, -60] }) + left(600, 130, 110, mood('happy', 40)) },
      { q: { en: "How's it going?", de: "Wie geht's?", he: 'מה נשמע?' }, a: { en: 'So-so.', de: 'Es [geht].', he: '[ככה ככה].' }, m: { de: { "geht's": 'gehen' } }, pic: () => cafe() + S(150, DANIEL, 'happy', { R: [80, -60] }) + right(150, 124, 104, que(0, 32, 88)) + S(600, BEN, 'meh', { L: [-92, -20], R: [92, -20] }) + left(600, 130, 110, mood('meh', 40)) },
      { q: { en: { de: 'Are you okay?', he: 'Is everything okay?' }, de: 'Geht es dir gut?', he: 'הכול בסדר?' }, a: { en: { de: "No, I'm not well.", he: 'No, not so good.' }, de: 'Nein, es geht mir [nicht] gut.', he: 'לא, לא כל כך [טוב].' }, pic: () => street('day', 2) + S(150, TOM, 'surp', { R: [90, -40] }) + right(150, 150, 110, ok(-26, 0, .8) + why(42)) + S(600, LENA, 'sad', { L: [-20, 40], R: [20, 40] }) + left(600, 130, 110, mood('sad', 40)) + at(470, 436, coffee(0, 0, .8, { empty: 1 }), 1, 80) }
    ],
    story: {
      t: { en: 'Coffee for Lena', de: 'Kaffee für Lena', he: 'קפה בשביל לנה' },
      s: [
        { en: '"How are you, Lena?"', de: '„Wie geht es dir, Lena?“', he: '"מה שלומך, לנה?"', pic: () => cafe() + S(200, MIA, 'happy', { R: [80, -40] }) + right(200, 124, 104, que(0, 32, 88)) + S(570, LENA, 'sleep', { L: [-40, 90], R: [40, 90] }) },
        { en: { de: '"Bad. I\'m very tired."', he: '"Not good. I\'m very tired."' }, de: '„Schlecht. Ich bin sehr müde.“', he: '"לא טוב. אני מאוד עייפה."', pic: () => cafe() + S(130, MIA, 'surp', {}, .84, 296) + S(470, LENA, 'cry', { L: [-30, -10], R: [30, 90] }, 1.12, 254) + zz(570, 150, 1.2, vio) },
        { en: 'Lena drinks coffee.', de: 'Lena trinkt Kaffee.', he: 'לנה שותה קפה.', pic: () => cafe() + fig(384, 270, 1.15, LENA, 'happy', { L: [-30, -40], R: [30, -40] }) + table(384, 392, 1.25, 230) + coffee(384, 206, .9) + [170, 250, 330, 440, 520, 600].map(x => coffee(x, 352 + (x > 250 && x < 520 ? 14 : 0), .72, { empty: 1 })).join('') },
        { en: '"Now I\'m fine!"', de: '„Jetzt geht es mir gut!“', he: '"עכשיו אני בסדר!"', pic: () => cafe() + S(384, LENA, 'big', { L: [-110, -100], R: [110, -100] }, 1.12, 236) + [[170, 180], [600, 190], [130, 300], [650, 310]].map(([x, y], i) => star(x, y, 22 + i % 2 * 8, '#ffc53a')).join('') + ln('M300 494L290 508M384 494V510M468 494L478 508', '#fff', 7) },
        { en: 'But now Mia is tired.', de: 'Aber jetzt ist Mia müde.', he: 'אבל עכשיו מיה עייפה.', pic: () => cafe() + S(200, LENA, 'big', { L: [-90, -96], R: [90, -96] }, 1, 250) + notes(300, 150, 1.1) + notes(60, 170, .9, '#e23c6a') + lines(40, 300, .7) + fig(560, 300, 1.05, MIA, 'sleep', { L: [-60, 60], R: [60, 60] }) + table(560, 410, 1, 150) + zz(640, 190, 1.1, vio) }
      ],
      q: { en: 'Who is tired now?', de: 'Wer ist jetzt müde?', he: 'מי עייף עכשיו?' }, a: [{ en: 'Mia.', de: 'Mia.', he: 'מיה.' }, { en: 'Lena.', de: 'Lena.', he: 'לנה.' }, { en: 'Daniel.', de: 'Daniel.', he: 'דניאל.' }], k: { de: 'Mia', he: 'מיה' },
      pic: () => cafe() + S(150, LENA, 'think', {}, .88, 290) + S(384, MIA, 'think', {}, .88, 290) + S(618, DANIEL, 'think', {}, .88, 290) + zz(300, 130, .9, vio) + que(500, 170, 130)
    }
  };
};
