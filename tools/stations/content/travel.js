// Plan a train trip. (parts: the train seen from the front, the platform's number and departures)
const parts = K => {
  const { at, sh, re, ci, ln, pa, el, drop, lin, txt, many, clock, RED, BLUE, STEEL, INK, W } = K;
  return {
    front: (x, y, k = 1, c = RED) => at(x, y, sh(0, 150, 130, 14) + drop(pa('M-110 140V-60Q-110 -150 0 -150T110 -60V140z', lin(['#ffffff', '#e8edf4', '#b9c4d4']))) + pa('M-84 -10V-60Q-80 -118 0 -118T84 -60V-10z', '#2f3a5c') + pa('M-72 -20L-40 -106H-10L-46 -20z', '#fff', 'opacity=".22"') + re(-110, 20, 220, 48, 0, lin(c)) + ci(-74, 98, 17, '#fff3b8') + ci(74, 98, 17, '#fff3b8') + re(-34, 84, 68, 26, 6, '#8b96aa'), k),
    // a blue sign with a number, hung from the roof
    num: (x, y, n, k = 1) => at(x, y, ln('M-44 -90V-40M44 -90V-40', '#4f6480', 6) + drop(re(-62, -44, 124, 96, 10, '#2f57a0')) + `<rect x="-54" y="-36" width="108" height="80" rx="6" fill="none" stroke="#fff" stroke-width="4"/>` + txt(n, 0, 32, 74, '#fff'), k),
    // the departures: rows of a time, a line and a platform, no words
    board: (x, y, k = 1, late = 0) => at(x, y, drop(re(-150, -90, 300, 180, 10, '#24304f')) + many(4, i => txt(['6:00', '6:20', '7:05', '7:30'][i], -92, -46 + i * 42, 30, '#ffd84f') + re(-36, -62 + i * 42, 104, 12, 5, '#8fb0dc', 'opacity=".75"') + txt([3, 5, 1, 2][i], 112, -46 + i * 42, 30, '#fff')) + (late ? re(-40, -72, 116, 34, 5, '#24304f') + txt('+10', 14, -46, 32, '#ff7a6a') : ''), k)
  };
};
module.exports = K => {
  const { station, trainSide, inTrain, street, home, fig, S, dog, at, say, thinkB, ln, pa, ci, re, el, g, drop, lin, many, heart, que, bang, clock, suitcase, bag, zz, sweat, lines, fc, cap, no, cross, arrowG, sun, path, seat, bus, car, P, FIG, MIA, TOM, NOA, BEN, LENA, GRANNY, DANIEL, RED, BLUE, GREEN, GOLD, TEAL, ORG, WOOD, WATER, INK, W, H } = K;
  const { front, num, board } = parts(K);
  // the platform with a train beside it; someone goes by
  const plat = (o = '', c = RED, d) => station(trainSide(470, 250, .92, c, [], d)) + o;
  const empty = (o = '') => station('') + re(0, 330, W, 66, 0, lin(['#6b7284', '#4f566a'])) + ln('M0 348H768M0 382H768', '#c3ccd8', 7) + many(17, i => re(i * 48, 344, 12, 44, 2, '#8a5a30', 'opacity=".55"')) + o;
  const sea = () => re(60, 150, 660, 190, 0, lin(['#3fa7dc', '#7fd3ee'])) + many(12, i => ln(`M${90 + i * 54} ${176 + i % 3 * 26}q9 -6 18 0t18 0`, '#fff', 4, 'opacity=".75"')) + pa('M430 178h70l-14 22h-42z', '#e8574d') + pa('M462 174v-58l40 54z', '#fff') + ci(390, 104, 22, '#ffd143');
  return {
    lines: [
      { en: 'The train leaves from platform three.', de: 'Der Zug fährt von Gleis drei ab.', he: 'הרכבת יוצאת מרציף שלוש.', m: { de: { 'fährt': 'abfahren', ab: 'abfahren' } }, pic: () => plat(num(400, 134, 3, 1.35) + lines(60, 290, .001) + S(130, MIA, 'happy', { R: [70, -100] }, .8, 296)) },
      { en: 'The train is ten minutes late.', de: 'Die Bahn hat zehn Minuten Verspätung.', pic: () => empty(board(400, 190, 1.2, 1) + S(120, BEN, 'meh', { L: [-60, 60], R: [60, 60] }, .95, 276) + S(660, GRANNY, 'angry', { L: [-60, 40], R: [60, 40] }, .9, 284)) },
      { en: 'The timetable is on the platform.', de: 'Der Fahrplan hängt am Bahnsteig.', pic: () => empty(re(300, 130, 12, 330, 4, '#4f6480') + re(536, 130, 12, 330, 4, '#4f6480') + drop(re(290, 110, 268, 250, 8, '#ffe04a')) + re(306, 126, 236, 34, 3, '#2f57a0') + many(7, i => K.txt((6 + i) + ':' + ['05', '20', '15', '40', '10', '35', '50'][i], 344, 190 + i * 25, 19, INK) + re(384, 178 + i * 25, 96, 9, 3, '#8b7a3a') + ci(512, 183 + i * 25, 8, '#2f57a0')) + S(170, LENA, 'think', { R: [110, -50] }, .95, 276)) },
      { en: 'The ride on line five is short.', he: 'הנסיעה בקו חמש קצרה.', pic: () => street('day', 1) + bus(330, 310, 1.05, GREEN, [fc(FIG.T2, 'big'), fc(FIG.T4, 'happy')]) + drop(re(520, 168, 74, 50, 8, '#2f3650')) + K.txt('5', 557, 206, 40, '#ffd84f') + clock(680, 110, 56, 12, 5) },
      { en: 'All the passengers are hurrying to the train.', he: 'כל הנוסעים ממהרים אל הרכבת.', m: { he: { 'הנוסעים': 'נוסע' } }, pic: () => { const { run } = require('./fit.js').parts(K); return station(trainSide(300, 250, .92, RED, [], { door: -210, open: 1 })) + run(300, 290, .8, FIG.T2, 'scared') + run(460, 294, .8, FIG.T3, 'scared') + run(620, 290, .8, FIG.T7, 'surp') + suitcase(690, 430, .001) + lines(700, 240, .8); } },
      { en: 'From the train you can see the sea.', de: 'Vom Zug aus sieht man das Meer.', he: 'מן הרכבת רואים את הים.', pic: () => inTrain('', 'day', { c: BLUE, out: sea() }) + fig(150, 280, 1, NOA, 'surp', { L: [-50, -90], R: [70, -60] }) + fig(618, 280, 1, MIA, 'love', { L: [-60, 40], R: [60, 40] }) },
      { en: 'Noa wants to be a train driver.', he: 'נועה רוצה להיות נהגת רכבת.', m: { he: { 'נהגת': 'נהג' } }, pic: () => home('day', { nowin: 1, noframe: 1 }) + S(190, NOA, 'big', { L: [-60, -70], R: [70, -40], top: cap() }, .92, 288) + thinkB(320, 20, 410, 330, front(0, 6, .98) + `<g ${K.clip(re(-90, -140, 180, 134, 0, '#000'))}>` + at(0, -40, fig(0, 34, .52, NOA, 'big', { L: 0, R: 0, top: cap() })) + '</g>', 280, 180) },
      { q: { en: 'How do you get into town?', de: 'Womit fährst du in die Stadt?', he: 'איך אתה נוסע לעיר?' }, a: { en: 'By train, it is fast.', de: 'Mit der [Bahn], das ist [schnell].', he: 'ב[רכבת], זה [מהיר].' }, pic: () => street('day', 2) + S(150, MIA, 'happy', { R: [70, -40] }, .96, 272) + S(620, BEN, 'big', { L: [-80, -50] }, .96, 272) + say(190, 16, 380, 150, at(-116, 10, bus(0, 0, .22, GREEN)) + at(0, 0, front(0, 4, .38)) + at(112, 14, car(0, 0, .3, BLUE)), 1) },
      { q: { en: 'Is this seat free?', de: 'Ist dieser Platz frei?', he: 'המושב הזה פנוי?' }, a: { en: 'No, it is taken.', de: '[Nein], er ist [besetzt].', he: '[לא], הוא [תפוס].' }, m: { he: { 'תפוס': 'תפוס' } }, pic: () => inTrain('', 'day', { c: TEAL }) + dog(150, 262, .92, 'sly') + fig(618, 280, 1, TOM, 'shy', { L: [-60, 40], R: [60, 40] }) + S(370, LENA, 'happy', { L: [-90, 10] }, 1, 270) + que(250, 150, 90) },
      { q: { en: 'Do I have to change trains?', de: 'Muss ich umsteigen?' }, a: { en: 'Yes, your connection is on platform two.', de: '[Ja], Ihr [Anschluss] ist auf Gleis [zwei].' }, m: { de: { ihr: 'Sie' } }, pic: () => empty(num(600, 160, 2, 1.4) + S(420, P.COND, 'happy', { R: [110, -60], top: cap() }, 1, 268) + S(170, MIA, 'think', { R: [70, -40] }, .98, 272) + suitcase(280, 420, .7)) + arrowG(520, 80, .001, 0) },
      { q: { en: 'When is the train coming?', he: 'מתי הרכבת באה?' }, a: { en: 'In five minutes.', he: 'בעוד [חמש] [דקות].' }, m: { he: { 'בעוד': 'בעוד' } }, pic: () => empty(S(170, NOA, 'think', { R: [60, -40] }, .84, 296) + S(320, GRANNY, 'happy', { R: [90, -40] }, .98, 272) + at(570, 200, clock(0, 0, 100, 12, 0) + K.pa('M0 0V-72A72 72 0 0 1 36 -62z', '#62b645', 'opacity=".75"'))) }
    ],
    story: {
      t: { en: 'The suitcase', de: 'Der Koffer', he: 'המזוודה' },
      s: [
        { en: { de: 'Ben wants to go home. Departure is at six.', he: 'Ben wants to go back home. The train leaves at six.' }, de: 'Ben will nach Hause. Abfahrt ist um sechs.', he: 'בן רוצה לחזור הביתה. הרכבת יוצאת בשש.', pic: () => empty(S(250, BEN, 'happy', { R: [70, 70] }, 1, 268) + suitcase(350, 410, .95, RED) + clock(600, 200, 96, 6, 0) + thinkB(30, 30, 160, 140, K.homeAt(0, 44, .5), 210, 170)) },
        { en: { de: 'He runs, and almost misses the train.', he: 'He hurries, and almost misses the train.' }, de: 'Er läuft und verpasst fast den Zug.', he: 'הוא ממהר, וכמעט מפספס את הרכבת.', pic: () => { const { run } = require('./fit.js').parts(K); return station(trainSide(250, 250, .92, BLUE, [], { door: -110, open: 1 })) + run(400, 276, .95, BEN, 'scared') + lines(520, 220, 1.1) + sweat(480, 120, 1.2) + clock(690, 110, 50, 6, 0) + suitcase(690, 424, .8, RED); } },
        { en: 'Now he sits in the train and is glad.', de: 'Jetzt sitzt er im Zug und ist froh.', he: 'עכשיו הוא יושב ברכבת ושמח.', pic: () => inTrain('', 'day', { c: BLUE }) + fig(618, 280, 1.05, BEN, 'big', { L: [-66, -40], R: [60, 40] }) + fig(150, 280, 1, P.GRANDPA, 'happy') },
        { en: 'The train leaves. But where is the suitcase?', de: 'Der Zug fährt ab. Aber wo ist der Koffer?', he: 'הרכבת יוצאת. אבל איפה המזוודה?', pic: () => inTrain('', 'day', { c: BLUE }) + fig(618, 280, 1.05, BEN, 'surp', { L: [-56, -90], R: [56, -90] }) + fig(150, 280, 1, P.GRANDPA, 'think') + thinkB(270, 60, 220, 190, suitcase(-20, 14, .75, RED) + que(66, 34, 90), 520, 170) },
        { en: 'It is still on the platform!', de: 'Er steht noch auf dem Bahnsteig!', he: 'היא עדיין על הרציף!', pic: () => station(trainSide(180, 250, .92, BLUE, [0, 0, 0, fc(BEN, 'cry')])) + suitcase(560, 390, 1.25, RED) + lines(640, 220, 1) + lines(640, 120, .001) }
      ],
      q: { en: 'What is still on the platform?', de: 'Was steht noch auf dem Bahnsteig?', he: 'מה עדיין על הרציף?' }, a: [{ en: 'The suitcase.', de: 'Der Koffer.', he: 'המזוודה.' }, { en: 'The dog.', de: 'Der Hund.', he: 'הכלב.' }, { en: 'Ben.', de: 'Ben.', he: 'בן.' }], k: { de: 'Koffer', he: 'המזוודה' },
      m: { de: { ab: 'abfahren', 'fährt': 'abfahren', steht: 'stehen' }, he: { 'מפספס': '' } },
      pic: () => empty(que(384, 430, 190) + arrowG(384, 200, .9, 90, GOLD))
    }
  };
};
module.exports.parts = parts;
