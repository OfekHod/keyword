// Say what annoys you (Hebrew only)
module.exports = K => {
  const { room, home, bedroom, street, office, view, fig, S, fc, dog, dhead, at, g, say, thinkB, ln, pa, re, el, ci, sh, drop, lin, rad, clip, star, sun, cloud, heart, notes, que, bang, many, clock, sofa, bed, zz, warm, dark, desk, plate, bigcake, cake, lamp, curtains, win, tear, table, W, H, MIA, TOM, LENA, BEN, GRANNY, GRANDAD, DANIEL, NOA, WOOD, RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, STEEL } = K;
  const mosq = (x, y, k = 1, r = 0) => at(x, y, el(-14, -20, 12, 26, '#dff2ff', 'opacity=".85" transform="rotate(-34 -14 -20)"') + el(12, -22, 12, 26, '#dff2ff', 'opacity=".85" transform="rotate(24 12 -22)"') + el(8, 6, 26, 9, '#5a5f78') + ln('M0 12L-8 32M10 12L8 34M20 10L26 30', '#5a5f78', 3.5) + ci(-22, 2, 14, lin(['#8b93ad', '#5a5f78'])) + ln('M-32 8L-54 24', '#3b3f52', 4) + ci(-27, -2, 5.5, '#fff') + ci(-28, -2, 2.6, '#c8202f') + ln('M-34 -10L-22 -6', '#3b3f52', 3), k, r);
  const lampT = (x, y, k = 1, on = 1) => at(x, y, (on ? ci(0, -90, 110, rad([['#fff3b0@.7', 0], ['#fff3b0@0', 1]], .5, .5, .5)) : '') + ln('M0 0V-70', '#8a5a30', 9) + el(0, 2, 34, 9, '#8a5a30') + pa('M-46 -66L-26 -124H26L46 -66z', lin(on ? GOLD : STEEL)), k);
  const buzz = (x, y, c = '#fff') => ln(`M${x} ${y}q14 -18 28 0t28 0t28 0t28 0`, c, 5, 'stroke-dasharray="2 11"'), storm = (x, y, k = 1) => at(x, y, cloud(0, 0, 1, '#4a4f66') + pa('M0 14L-18 50H-2L-12 84L24 40H6L16 14z', '#ffc53a'), k);
  const jester = () => pa('M-52 -112Q-60 -190 -110 -170Q-96 -120 -52 -100z', lin(RED)) + pa('M52 -112Q60 -190 110 -170Q96 -120 52 -100z', lin(BLUE)) + pa('M-46 -112Q-30 -230 0 -230Q30 -230 46 -112z', lin(GOLD)) + ci(-110, -170, 13, rad(GOLD)) + ci(110, -170, 13, rad(GOLD)) + ci(0, -232, 14, rad(RED)) + re(-54, -122, 108, 18, 8, lin(GREEN));
  const bedL = (m, o = {}, dy = 0) => bed(330, 370, 1.2, at(-110, -46 + dy, fig(0, 40, .92, LENA, m, o)), TEAL);
  return {
    lines: [
      { en: "Max is stubborn: he doesn't want to walk.", he: 'מקס עקשן: הוא לא רוצה ללכת.', pic: () => street('day', 1) + g(S(180, TOM, 'angry', { L: [40, 40], R: [90, 50] }), 'rotate(-14 180 480)') + ln('M212 330Q360 330 470 392', '#c8374a', 9) + dog(540, 330, 1.2, 'angry') + ln('M480 480h-40M470 496h-60', '#fff', 7) },
      { en: 'My boss is a careerist. He works at night too.', he: 'הבוס שלי קרייריסט. הוא עובד גם בלילה.', pic: () => office({ n: 'night' }) + dark(.35) + warm(420, 240, 250, .5) + fig(420, 262, 1.05, { t: ['#6b7386', '#454c60', '#2a3042'], h: '#8a8178', spec: 1 }, 'evil', { L: [-70, 50], R: [70, 50] }) + desk(200, 350, 440, 150) + at(420, 300, K.laptop(0, 0, .42, re(-154, -126, 308, 204, 0, '#bfe6fa'))) + many(6, i => re(230, 336 - i * 14, 80, 12, 2, i % 2 ? '#fff' : '#e8edf4')) + clock(650, 300, 50, 2, 0) + K.coffee(590, 320, .6) },
      { en: 'What a silly hat!', he: 'איזה כובע טיפשי!', pic: () => home('day', { noframe: 1, nowin: 1 }) + S(430, BEN, 'big', { L: [-90, 0], R: [90, 0], top: jester() }, 1, 290) + S(140, MIA, 'surp', { R: [90, -50] }) },
      { en: 'Ben takes the whole cake. That\'s selfish!', he: 'בן לוקח את כל העוגה. זה אגואיסטי!', pic: () => home('eve', { noframe: 1, nowin: 1 }) + S(300, BEN, 'evil', { L: [-86, 30], R: [90, 30] }) + bigcake(300, 312, 1, 5) + fig(560, 326, .8, NOA, 'cry', { legs: 1, L: [-60, 20], R: [40, 20] }) + S(680, LENA, 'angry', { L: [-90, -60] }, .9, 290) },
      { q: { en: 'Why are you so pessimistic?', he: 'למה אתה כל כך פסימי?' }, a: { en: "Because I've got no umbrella.", he: 'כי אין לי [מטרייה].' }, pic: () => street('day', 2) + storm(560, 60, 1.2) + S(560, TOM, 'sad', { L: [-30, 40], R: [30, 40] }) + S(190, MIA, 'big', { R: [84, -60] }) + que(300, 160, 100) },
      { q: { en: 'Are you crazy?', he: 'אתה משוגע?' }, a: { en: "No, I'm just dancing!", he: 'לא, אני רק [רוקד]!' }, pic: () => K.station(K.trainSide(560, 240, .8, RED)) + g(S(500, TOM, 'silly', { L: [-100, -90], R: [100, 0] }), 'rotate(12 500 470)') + notes(620, 120, 1.2) + notes(340, 130, 1, '#e23c6a') + S(150, GRANNY, 'surp', { L: [-54, -84], R: [54, -84] }) + ln('M420 470l-26 10M590 480l26 6', '#fff', 8) }
    ],
    story: {
      t: { en: 'A pest at night', he: 'נודניק בלילה' },
      s: [
        { en: 'It is night. Lena wants to sleep.', he: 'לילה. לנה רוצה לישון.', pic: () => bedroom('night') + bedL('sleep', { L: 0, R: 0 }, 20) + lampT(660, 420, 1) + zz(320, 200, 1) },
        { en: 'But there is a mosquito in the room. What a nuisance!', he: 'אבל יש יתוש בחדר. איזו צרה!', pic: () => bedroom('night') + bedL('surp', { L: [-54, 60], R: [54, 60] }) + mosq(430, 170, 1.9) + buzz(480, 150) + bang(120, 160, 90) },
        { en: 'The pest sings in her ear.', he: 'הנודניק שר לה באוזן.', pic: () => bedroom('night') + fig(330, 330, 1.7, LENA, 'angry', { L: [-90, 60], R: [90, 60] }) + mosq(500, 180, 1.8, 8) + notes(560, 130, 1.1, '#ffe27a') + notes(620, 220, .9, '#ffb0c8') },
        { en: '"Nonsense, I am stronger!" says Lena.', he: '"שטויות, אני יותר חזקה!" אומרת לנה.', pic: () => bedroom('night') + bed(300, 390, 1.1, '', TEAL) + S(330, LENA, 'evil', { L: [-96, -40], R: [96, -90] }, .95, 210) + at(430, 90, re(-26, -44, 52, 74, 10, '#e8f0ff', 'stroke="#8ea6d8" stroke-width="4"') + many(3, i => ln(`M-20 ${-28 + i * 20}H20M${-14 + i * 14} -40V26`, '#8ea6d8', 3)) + ln('M0 30V96', '#ef4b45', 9), 1, 20) + mosq(610, 200, 1.3) + buzz(640, 170) },
        { en: 'She jumps, falls and breaks the lamp.', he: 'היא קופצת, נופלת ושוברת את המנורה.', pic: () => bedroom('night') + bed(180, 380, .9, '', TEAL) + at(410, 380, g(fig(0, 0, .92, LENA, 'surp', { legs: 1, L: [-80, -90], R: [80, -90] }), 'rotate(74)')) + at(610, 446, g(lampT(0, 0, 1, 0), 'rotate(100)') + ln('M-30 20l-20 16M10 26l4 22M-60 -20l-24 -10', '#ffe27a', 7)) + bang(640, 330, 110) + mosq(330, 130, 1.4) + star(556, 300, 14, '#ffd24a') },
        { en: 'Now it is dark, and the mosquito sings another song.', he: 'עכשיו חשוך, והיתוש שר עוד שיר.', pic: () => bedroom('night') + bedL('cry', { L: [-54, -84], R: [54, -84] }) + dark(.55) + mosq(520, 200, 2) + notes(610, 150, 1.3, '#ffe27a') + notes(430, 130, 1, '#ffb0c8') + notes(660, 260, 1, '#a8e0ff') }
      ],
      m: { he: { 'שטויות': 'שטות' } },
      q: { en: 'Who is the pest?', he: 'מי הנודניק?' }, a: [{ en: 'The mosquito.', he: 'היתוש.' }, { en: 'The dog.', he: 'הכלב.' }, { en: 'The neighbour.', he: 'השכן.' }], k: { he: 'היתוש' },
      pic: () => bedroom('night') + bedL('think', { L: [-54, 60], R: [30, -60] }) + que(480, 230, 170) + buzz(560, 140)
    }
  };
};
