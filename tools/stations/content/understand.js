// Say you don't understand
module.exports = K => {
  const { street, station, trainSide, home, room, cafe, fig, S, dog, at, say, que, dots, txt, re, ci, el, pa, ln, lin, rad, sh, drop, bed, desk, homeAt, signP, lines, sweat, heart, zz, book, gloss, cap, clip, many, P, WOOD, BROWN, RED, BLUE, GOLD, TEAL, GREEN, ORG, PURP, MIA, TOM, LENA, NOA, BEN, DANIEL, GRANNY } = K;
  const GUEST = { t: RED, h: '#1f1a18', s: ['#c98a5e', '#925a36'] };
  // talk nobody can read: loops and waves
  const scrib = (n = 3, w = 5, c = '#5b6178', k = 1) => at(0, 0, many(n, i => ln(`M${-w * 16} ${(i - (n - 1) / 2) * 34}` + many(i === n - 1 ? w - 1 : w, j => ['q8 -22 16 0t16 0', 'c4 -30 26 -30 20 -4t12 4', 'q10 18 16 -6t16 6'][(i + j) % 3]), c, 7)), k);
  const snail = (x, y, k = 1) => at(x, y, sh(0, 34, 60, 8) + pa('M-58 30Q-66 -14 -48 -18Q-34 -18 -34 6L60 30z', lin(['#f3d9a0', '#cfa05a'])) + ln('M-54 -14L-66 -36M-44 -16L-40 -38', '#cfa05a', 5) + ci(-66, -38, 5, '#2a1c14') + ci(-40, -40, 5, '#2a1c14') + ci(10, -4, 34, rad(ORG)) + ln('M10 -4m-20 4a20 20 0 1 1 18 16a13 13 0 1 1 8 -20', '#a5561a', 6), k);
  const board = (x, y, w, h, s) => drop(re(x - w / 2, y - h / 2, w, h, 8, lin(WOOD))) + re(x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 24, 4, lin(['#3f8a6b', '#2a654d'])) + at(x, y, s);
  const steak = (x, y, k = 1) => at(x, y, drop(pa('M-54 4Q-60 -30 -10 -30Q56 -34 58 0Q54 28 0 24Q-48 28 -54 4z', lin(BROWN))) + ln('M-30 -14L-14 14M-4 -20L12 16M24 -20L38 10', '#4a2a17', 6) + ci(36, -14, 8, '#fff2d8'), k);
  const sleepy = (x, y, k = 1) => at(x, y, bed(0, 8, .38, '', BLUE) + zz(-60, -34, .6, '#8f66e8'), k);
  const ball = (x, y) => K.ball(x, y, 24, RED);
  return {
    lines: [
      { en: "I don't understand anything!", de: 'Ich verstehe nichts!', he: 'אני לא מבין כלום!', pic: () => street('day', 1) + S(170, GUEST, 'happy', { R: [90, -50] }) + say(230, 24, 240, 170, scrib(3, 5), 1) + S(560, TOM, 'scared', { L: [-50, -90], R: [50, -90] }) + que(670, 170, 100) + que(480, 270, 70) },
      { en: "I don't know.", de: 'Ich weiß es nicht.', he: 'אני לא יודע.', m: { de: { 'weiß': 'wissen' } }, pic: () => home('day', { nowin: 1, noframe: 1 }) + S(384, BEN, 'think', { L: [-112, -30], R: [112, -30] }, 1.1, 244) + que(180, 240, 130) + que(600, 240, 130) },
      { en: 'You speak very fast!', de: 'Du sprichst sehr schnell!', he: 'אתה מדבר מאוד מהר!', m: { he: { 'מדבר': 'לדבר' } }, pic: () => cafe() + S(560, DANIEL, 'big', { L: [-100, -50], R: [100, -50] }) + say(240, 20, 270, 190, at(16, 0, scrib(4, 5)) + lines(-122, 0, .8, '#ef4b45'), 0) + S(140, LENA, 'surp', { L: [-50, -80], R: [50, -80] }) + sweat(210, 150, 1) },
      { q: { en: { de: 'What does the word mean?', he: 'What does this word mean?' }, de: 'Was bedeutet das Wort?', he: 'מה המילה הזאת אומרת?' }, a: { en: 'That is a house.', de: 'Das ist ein [Haus].', he: 'זה [בית].' }, pic: () => street('day', 3) + ln('M330 240V440', '#8a5a30', 14) + signP(330, 210, 210, 96, scrib(1, 5, '#7a4a28', 1.1)) + S(130, MIA, 'think', { R: [90, -50] }) + S(620, TOM, 'happy', { L: [-70, -50] }) + say(450, 20, 170, 140, homeAt(0, 24, .5), 0) + que(210, 110, 80) },
      { q: { en: { de: 'Can you repeat that, please?', he: 'Can you say that again?' }, de: 'Können Sie das bitte wiederholen?', he: 'אתה יכול להגיד את זה שוב?' }, a: { en: 'Yes, now very slowly.', de: 'Ja, jetzt sehr [langsam].', he: 'כן, עכשיו מאוד [לאט].' }, pic: () => station(trainSide(560, 246, .92, RED)) + S(150, MIA, 'surp', { R: [50, -76] }) + que(250, 130, 90) + S(590, P.COND, 'happy', { L: [-80, -50], top: cap() }) + say(310, 24, 230, 170, at(0, -44, scrib(1, 5)) + snail(0, 26, 1.05), 0) },
      { q: { en: 'Can you explain that?', de: 'Kannst du das erklären?', he: 'אתה יכול להסביר את זה?' }, a: { en: 'Sure, two and two is four.', de: '[Klar], zwei und zwei ist [vier].', he: '[בטח], שתיים ועוד שתיים זה [ארבע].' }, pic: () => room('#eef4f8', '#d3e0ea') + board(410, 190, 340, 220, txt('2 + 2 = 4', -6, 22, 58, '#fff')) + S(660, DANIEL, 'big', { L: [-100, -50] }) + S(130, NOA, 'think', { R: [60, -60] }, .78, 304) + que(200, 170, 80) }
    ],
    story: {
      t: { en: 'Max learns a word', de: 'Max lernt ein Wort', he: 'מקס לומד מילה' },
      s: [
        { en: 'Noa explains a word to Max.', de: 'Noa erklärt Max ein Wort.', he: 'נועה מסבירה למקס מילה.', pic: () => home('day', { nowin: 1, noframe: 1 }) + board(400, 170, 270, 190, sleepy(6, 22, .85)) + S(180, NOA, 'happy', { R: [100, -60] }, .8, 300) + dog(600, 340, 1, 'happy') },
        { en: '"Sleep, Max!" she says slowly.', de: '„Schlafen, Max!“, sagt sie langsam.', he: '"לישון, מקס!" היא אומרת לאט.', pic: () => home('day', { nowin: 1 }) + S(200, NOA, 'big', { R: [80, -30] }, .8, 300) + say(260, 24, 230, 160, sleepy(6, 20, .85), 1) + dog(580, 340, 1, 'up') },
        { en: 'Max understands nothing.', de: 'Max versteht nichts.', he: 'מקס לא מבין כלום.', pic: () => home('day', { nowin: 1, noframe: 1 }) + dog(384, 300, 1.35, 'surp') + que(180, 210, 130) + que(600, 210, 130) + que(384, 130, 90) },
        { en: { de: 'Noa repeats it. Max plays.', he: 'Noa says it again. Max plays.' }, de: 'Noa wiederholt es. Max spielt.', he: 'נועה אומרת את זה שוב. מקס משחק.', pic: () => home('day', { nowin: 1 }) + S(170, NOA, 'meh', { R: [70, -60] }, .8, 300) + say(230, 40, 190, 136, sleepy(4, 18, .74), 1) + dog(500, 370, .95, 'big', 'run') + ball(400, 450) },
        { en: '"Meat?" asks Tom.', de: '„Fleisch?“, fragt Tom.', he: '"בשר?" שואל תום.', pic: () => home('day', { noframe: 1 }) + S(300, TOM, 'happy', { R: [110, -40], L: [-60, 60] }) + steak(420, 226, .95) + dog(610, 350, .95, 'up') + S(110, NOA, 'think', {}, .76, 308) },
        { en: 'Max understands that word very well!', de: 'Das Wort versteht Max sehr gut!', he: 'את המילה הזאת מקס מבין טוב מאוד!', pic: () => home('day', { nowin: 1, noframe: 1 }) + dog(330, 270, 1.4, 'big', 'run') + steak(180, 420, .95) + at(170, 160, heart(0, 0, .7, '#ef3f57')) + at(600, 130, heart(0, 0, .5, '#ef3f57')) }
      ],
      q: { en: 'Which word does Max understand?', de: 'Welches Wort versteht Max?', he: 'איזו מילה מקס מבין?' }, a: [{ en: 'Meat.', de: 'Fleisch.', he: 'בשר.' }, { en: 'Sleep.', de: 'Schlafen.', he: 'לישון.' }, { en: 'Dance.', de: 'Tanzen.', he: 'לרקוד.' }], k: { de: 'Fleisch', he: 'בשר' }, m: { he: { 'משחק': 'לשחק' } },
      pic: () => home('day', { nowin: 1, noframe: 1 }) + dog(300, 330, 1.15, 'sly') + say(380, 60, 250, 180, que(0, 44, 130), 1)
    }
  };
};
