// Take the bus or the train
module.exports = K => {
  const { street, station, trainSide, inTrain, inBus, bus, bseat, half, hotelOut, fig, S, dog, at, say, thinkB, que, bang, zz, re, ci, pa, ln, lin, sh, drop, ticket, bag, suitcase, clock, lines, fc, cap, many, arrowG, wall, P, WOOD, STEEL, RED, BLUE, GOLD, TEAL, ORG, GREEN, MIA, TOM, LENA, NOA, BEN, GRANNY } = K;
  // the sign of a bus stop, and its little roof with a bench
  const pole = (x, y, k = 1) => at(x, y, sh(0, 0, 34, 7) + re(-6, -250, 12, 250, 5, lin(STEEL, 0)) + drop(re(-44, -290, 88, 88, 14, lin(BLUE))) + re(-28, -270, 56, 42, 8, '#fff') + re(-22, -263, 44, 18, 3, '#3f8ee6') + ci(-15, -226, 7, '#fff') + ci(15, -226, 7, '#fff'), k);
  const roof = (x, y, k = 1) => at(x, y, re(-150, -240, 10, 240, 4, '#8b96aa') + re(140, -240, 10, 240, 4, '#8b96aa') + re(-140, -220, 280, 150, 4, '#dff4fb', 'opacity=".6"') + drop(pa('M-176 -238H176L150 -270H-150z', lin(TEAL))) + drop(re(-110, -70, 220, 16, 6, lin(WOOD))) + ln('M-86 -54V0M86 -54V0', '#8a5029', 10), k);
  const legs = (x, y, k = 1) => at(x, y, ln('M-22 92V166M22 92V166', '#34406a', 30) + K.el(-26, 186, 26, 12, '#5a3a26') + K.el(26, 186, 26, 12, '#5a3a26'), k);   // someone sitting: under a fig drawn at the same place
  const gate = (x, y, k = 1) => at(x, y, sh(0, 2, 110, 9) + many(6, i => re(-96 + i * 35, -76, 17, 76, 2, lin(['#fff0cf', '#d2ab72'], 0))) + re(-104, -98, 208, 24, 3, lin(['#ffe9bf', '#cfa56a'])) + re(-60, -114, 120, 18, 3, '#e2bd84') + pa('M-26 -114Q-22 -136 -8 -128L0 -146L10 -128Q24 -134 26 -114z', '#4d9a86') + re(-108, -6, 216, 8, 2, '#b98d55'), k);
  const T3 = (o = {}) => trainSide(500, 246, .92, RED, o.f || [], o.d === undefined ? {} : { door: o.d, open: 1 });
  const sleeper = (n, o = '') => inTrain('', n, { noseat: 1 }) + K.seat(384, 300, BLUE) + fig(384, 268, 1.08, BEN, 'sleep') + zz(470, 150, 1, '#8f66e8') + o;
  return {
    lines: [
      { en: 'I am waiting for the bus.', de: 'Ich warte auf den Bus.', he: 'אני מחכה לאוטובוס.', pic: () => street('day', 2) + roof(290, 450, 1.24) + pole(560, 450, 1.1) + legs(290, 288, .88) + fig(290, 288, .88, TOM, 'meh', { R: [44, -30] }) + clock(96, 120, 52, 8, 20) },
      { en: 'The train goes to Berlin.', de: 'Der Zug fährt nach Berlin.', he: 'הרכבת נוסעת לברלין.', pic: () => station(trainSide(330, 260, .78, RED, [fc(LENA, 'happy'), 0, fc(TOM, 'big'), 0, fc(MIA, 'happy')])) + say(470, 20, 260, 160, gate(0, 62, .95), 1) },
      { en: 'Please get on!', de: 'Bitte einsteigen!', he: 'בבקשה לעלות!', pic: () => station(trainSide(460, 246, .95, RED, [], { door: 40, open: 1 })) + S(190, P.COND, 'big', { R: [120, -40], L: [-60, -100], top: cap() })  + S(620, MIA, 'happy', { L: [-60, 20] }, .85, 290) + suitcase(706, 420, .55) },
      { q: { en: 'Where is the bus stop?', de: 'Wo ist die Haltestelle?', he: 'איפה תחנת האוטובוס?' }, a: { en: { de: 'There, at the hotel!', he: 'There, near the hotel!' }, de: '[Da], am [Hotel]!', he: '[שם], ליד [המלון]!' }, m: { he: { 'תחנת': 'תחנת אוטובוס', 'האוטובוס': 'תחנת אוטובוס', 'המלון': 'מלון~malon' } }, pic: () => street('day', 3) + hotelOut(620, 398, .98) + pole(480, 440, .98) + S(120, GRANNY, 'think', { R: [40, -30] }, .9, 278) + S(290, BEN, 'happy', { R: [120, -40] }) + que(180, 110, 90) },
      { q: { en: 'Do you have a ticket?', de: 'Haben Sie eine Fahrkarte?', he: 'יש לך כרטיס?' }, a: { en: 'Yes, it is here.', de: '[Ja], sie ist [hier].', he: '[כן], הוא [פה].' }, pic: () => inTrain('', 'day', { c: TEAL }) + fig(180, 268, 1.02, P.COND, 'happy', { R: [70, 20], top: cap() }) + fig(590, 268, 1.02, LENA, 'big', { L: [-110, -10] }) + ticket(420, 250, 1.3, -8) + que(270, 110, 80) },
      { q: { en: { de: 'Where would you like to get off?', he: 'Where do you want to get off?' }, de: 'Wo möchten Sie aussteigen?', he: 'איפה אתה רוצה לרדת?' }, a: { en: 'Here, at the station!', de: '[Hier], am [Bahnhof]!', he: '[פה], [בתחנה]!' }, pic: () => inBus('') + bseat(200, 330) + fig(200, 262, 1, TOM, 'big', { L: [-60, 60], R: [90, -96] }) + re(620, 90, 130, 380, 10, lin(['#bfe3f5', '#7fb6d8'])) + ln('M685 90V470', '#4a5470', 8) + S(480, P.COND, 'happy', { R: [110, -30], top: cap() }) + bang(320, 170, 100) }
    ],
    story: {
      t: { en: 'Ben goes to Berlin', de: 'Ben fährt nach Berlin', he: 'בן נוסע לברלין' },
      s: [
        { en: 'Ben wants to go to Berlin.', de: 'Ben möchte nach Berlin fahren.', he: 'בן רוצה לנסוע לברלין.', pic: () => station('') + S(230, BEN, 'big', { L: [-90, 60] }) + bag(130, 400, .62, ORG) + thinkB(330, 30, 320, 210, gate(0, 54, 1.15), 290, 160) + dog(560, 390, .75, 'happy') },
        { en: 'He waits an hour for the train.', de: 'Er wartet eine Stunde auf den Zug.', he: 'הוא מחכה שעה לרכבת.', pic: () => station('') + at(300, 440, drop(re(-120, -80, 240, 18, 6, lin(WOOD))) + ln('M-96 -62V0M96 -62V0', '#8a5029', 10)) + legs(300, 270, .95) + fig(300, 270, .95, BEN, 'meh', { R: [50, -30] }) + clock(560, 190, 90, 9, 0) + dog(620, 400, .6, 'tired', 'lie') },
        { en: 'The train comes and Ben gets on.', de: 'Der Zug kommt und Ben steigt ein.', he: 'הרכבת באה ובן עולה.', pic: () => station(T3({ d: -80 })) + S(426, BEN, 'big', { L: [-90, 50], R: [70, -90] }, .8, 270) + bag(330, 370, .5, ORG) + dog(150, 390, .75, 'happy') },
        { en: 'On the train Ben sleeps.', de: 'Im Zug schläft Ben.', he: 'ברכבת בן ישן.', pic: () => sleeper('day', bag(170, 390, .7, ORG)) },
        { en: '"Please get off!" says a woman.', de: '„Bitte aussteigen!“, sagt eine Frau.', he: '"בבקשה לרדת!" אומרת אישה.', pic: () => inTrain('', 'night', { noseat: 1 }) + K.seat(230, 300, BLUE) + fig(230, 268, 1.05, BEN, 'surp', { L: [-80, -60], R: [80, -60] }) + S(570, Object.assign({}, P.LADY, { t: P.COND.t }), 'happy', { L: [-120, -20], top: cap() }, 1, 256) + bang(390, 180, 120) },
        { en: 'But this is not Berlin. Ben is at home!', de: 'Aber das ist nicht Berlin. Ben ist zu Hause!', he: 'אבל זאת לא ברלין. בן בבית!', pic: () => station(T3(), 'eve') + S(300, BEN, 'surp', { L: [-60, -90], R: [60, -90] }, 1, 258) + bag(420, 410, .6, ORG) + dog(560, 370, .9, 'big') + que(180, 150, 100) }
      ],
      q: { en: 'Where is Ben now?', de: 'Wo ist Ben jetzt?', he: 'איפה בן עכשיו?' }, a: [{ en: 'At home.', de: 'Zu Hause.', he: 'בבית.' }, { en: 'In Berlin.', de: 'In Berlin.', he: 'בברלין.' }, { en: 'On the bus.', de: 'Im Bus.', he: 'באוטובוס.' }], k: { de: 'Hause', he: 'בבית' }, m: { de: { steigt: 'einsteigen' }, he: { 'בן': '', 'ובן': '', 'ישן': 'לישון', 'לברלין': '' } },
      pic: () => station('') + S(384, BEN, 'think', { R: [40, -60] }) + bag(280, 400, .6, ORG) + say(60, 40, 220, 140, gate(0, 46, .85), 0) + que(600, 270, 190)
    }
  };
};
