// Meet up with a friend
module.exports = K => {
  const { street, station, trainSide, home, office, cafe, half, fig, S, dog, at, say, thinkB, que, dots, re, ci, ln, lin, sh, drop, table, desk, coffee, plate, bread, clock, clockF, bulb, heart, mob, sofa, bag, fc, lines, laptop, sweat, apple, WOOD, RED, BLUE, TEAL, PURP, ORG, MIA, TOM, LENA, NOA, BEN, DANIEL } = K;
  const bench = (x, y, k = 1) => at(x, y, sh(0, 0, 130, 10) + drop(re(-120, -86, 240, 18, 6, lin(WOOD))) + ln('M-96 -68V-2M96 -68V-2', '#8a5029', 10), k);
  const legs = (x, y, k = 1) => at(x, y, ln('M-22 92V166M22 92V166', '#34406a', 30) + K.el(-26, 186, 26, 12, '#5a3a26') + K.el(26, 186, 26, 12, '#5a3a26'), k);   // someone sitting: under a fig drawn at the same place
  // on the phone: the phone at the ear
  const call = (x, L, m, o = {}, k = .95, y = 268) => S(x, L, m, Object.assign({ R: [50, -70] }, o), k, y) + mob(x + 54 * k, y - 90 * k, .4, '', 8);
  return {
    lines: [
      { en: 'I have an idea!', de: 'Ich habe eine Idee!', he: 'יש לי רעיון!', pic: () => home('day', { nowin: 1 }) + bulb(384, 78, .5) + S(384, TOM, 'big', { L: [-80, 40], R: [70, -100] }, .92, 282) },
      { en: 'I am eating alone today.', de: 'Ich esse heute allein.', he: 'אני אוכל לבד היום.', m: { he: { 'אוכל': 'לאכול' } }, pic: () => cafe() + fig(384, 276, 1.05, BEN, 'sad', { L: [-66, 60], R: [66, 60] }) + table(384, 392, 1.2, 220) + plate(384, 366, .36, bread(0, -6, 1.6)) },
      { en: 'I am coming later.', de: 'Ich komme später.', he: 'אני בא אחר כך.', pic: () => office() + fig(250, 262, 1, TOM, 'shy', { R: [50, -70] }) + mob(304, 172, .42, '', 8) + desk(60, 350, 460, 150) + laptop(390, 292, .46, '') + say(400, 24, 200, 150, clockF(0, 0, 58, 90, 360), 0) },
      { en: { de: 'Unfortunately I have no time.', he: 'Sorry, I have no time.' }, de: 'Leider habe ich keine Zeit.', he: 'סליחה, אין לי זמן.', pic: () => street('day', 3) + S(400, LENA, 'scared', { L: [-100, 10], R: [100, -20] }) + bag(300, 350, .4, ORG) + clock(140, 190, 84, 8, 59) + sweat(480, 150, 1.1) },
      { en: "Let's go!", de: 'Gehen wir!', he: 'בוא נלך!', pic: () => street('day', 1) + S(250, MIA, 'big', { L: [-60, 60], R: [100, -90] }) + S(450, BEN, 'big', { L: [-60, 60], R: [96, -80] }) + dog(566, 380, .8, 'big', 'run') + lines(70, 300, 1) },
      { q: { en: { de: 'Shall we have coffee together?', he: 'Do you want to have coffee together?' }, de: 'Trinken wir zusammen Kaffee?', he: 'רוצה לשתות קפה ביחד?' }, a: { en: 'Yes, sure!', de: '[Ja], [klar]!', he: '[כן], [בטח]!' }, pic: () => street('day', 2) + S(190, MIA, 'happy', { R: [70, -50] }) + say(250, 24, 230, 150, coffee(-52, 14, .8) + coffee(48, 14, .8, { c: RED }), 1) + S(570, DANIEL, 'big', { L: [-80, -80], R: [80, -90] }) },
      { q: { en: 'Are you coming tomorrow?', de: 'Kommst du morgen?', he: 'אתה בא מחר?' }, a: { en: 'Maybe, but I am working.', de: '[Vielleicht], aber ich [arbeite].', he: '[אולי], אבל אני [עובד].' }, m: { he: { 'עובד': 'לעבוד' } }, pic: () => cafe() + S(180, NOA, 'happy', { R: [70, -80] }, .76, 308) + que(280, 180, 90) + S(480, DANIEL, 'think', { L: [-104, -20], R: [104, -20] }) + say(540, 24, 180, 130, laptop(0, 0, .34, re(-154, -126, 308, 204, 0, '#8fd0f6') + ln('M-110 -80H60M-110 -40H100M-110 0H20', '#fff', 16)), 1) },
      { q: { en: 'Who are you meeting today?', de: 'Wen triffst du heute?', he: 'את מי אתה פוגש היום?' }, a: { en: 'I am meeting a friend.', de: 'Ich [treffe] eine [Freundin].', he: 'אני [פוגש] [חברה].' }, pic: () => home('day', { nowin: 1, noframe: 1 }) + S(160, LENA, 'think', { R: [60, -50] }) + que(250, 130, 90) + S(430, TOM, 'love', { L: [-60, 30], R: [60, 30] }) + thinkB(510, 30, 220, 190, at(0, 6, fc(MIA, 'happy', .7)) + at(64, -44, heart(0, 0, .28, '#ef3f57')), 470, 160) }
    ],
    story: {
      t: { en: { de: 'Having coffee together', he: 'Coffee together' }, de: 'Zusammen Kaffee trinken', he: 'קפה ביחד' },
      s: [
        { en: 'Mia is alone at home.', de: 'Mia ist allein zu Hause.', he: 'מיה לבד בבית.', pic: () => home('day') + fig(290, 284, 1, MIA, 'meh', { L: [-60, 60], R: [20, -46] }) + sofa(290, 380, .85, PURP) },
        { en: { de: '"Shall we meet at the café?" asks Tom.', he: '"Do you want to meet at a café?" asks Tom.' }, de: '„Treffen wir uns im Café?“, fragt Tom.', he: '"רוצה להיפגש בבית קפה?" שואל תום.', pic: () => half(home('day', { nowin: 1, noframe: 1 }) + call(180, TOM, 'big') + say(230, 24, 130, 110, coffee(-4, 10, .7), 1), home('day', { nowin: 1, noframe: 1 }) + call(570, MIA, 'big', { L: [-80, -80] })) },
        { en: { de: "Tom waits. Soon it is four o'clock.", he: "Tom waits. Now it is four o'clock." }, de: 'Tom wartet. Bald ist es vier Uhr.', he: 'תום מחכה. עכשיו השעה ארבע.', pic: () => cafe() + fig(240, 270, 1.02, TOM, 'meh', { R: [50, -30] }) + table(330, 390, 1.15, 200) + coffee(250, 350, .85, { empty: 1 }) + coffee(410, 350, .85, { c: RED }) + clock(84, 210, 58, 3, 55) },
        { en: 'Mia waits too, but at the station!', de: 'Mia wartet auch, aber am Bahnhof!', he: 'גם מיה מחכה, אבל בתחנה!', pic: () => station(trainSide(500, 246, .92, RED)) + bench(300, 460, 1) + legs(300, 280, .95) + fig(300, 280, .95, MIA, 'angry', { L: [34, 40], R: [-34, 40] }) + clock(590, 150, 58, 3, 55) + que(420, 190, 90) },
        { en: 'Later Max finds Mia.', de: 'Später findet Max Mia.', he: 'אחר כך מקס מוצא את מיה.', pic: () => station(trainSide(560, 246, .92, RED)) + dog(230, 350, 1, 'big', 'run') + S(560, MIA, 'big', { L: [-100, 20], R: [70, -90] }) + at(430, 180, heart(0, 0, .5, '#ef3f57')) },
        { en: 'Now they are drinking coffee together.', de: 'Jetzt trinken sie zusammen Kaffee.', he: 'עכשיו הם שותים קפה ביחד.', pic: () => cafe('eve') + fig(210, 270, 1.02, TOM, 'big', { R: [90, 10] }) + fig(560, 270, 1.02, MIA, 'big', { L: [-90, 10] }) + table(384, 390, 1.2, 230) + coffee(300, 268, .85) + coffee(466, 268, .85, { c: RED }) + dog(384, 410, .62, 'happy') + at(384, 170, heart(0, 0, .4, '#ef3f57')) }
      ],
      q: { en: 'Where is Mia waiting?', de: 'Wo wartet Mia?', he: 'איפה מיה מחכה?' }, a: [{ en: 'At the station.', de: 'Am Bahnhof.', he: 'בתחנה.' }, { en: 'At the café.', de: 'Im Café.', he: 'בבית הקפה.' }, { en: 'At home.', de: 'Zu Hause.', he: 'בבית.' }], k: { de: 'Bahnhof', he: 'בתחנה' }, m: { de: { uns: '' } },
      pic: () => street('day', 4) + S(384, MIA, 'think', { R: [40, -60] }) + clock(150, 190, 80, 4, 0) + que(610, 270, 200)
    }
  };
};
