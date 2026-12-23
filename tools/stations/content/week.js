// Name the days of the week
module.exports = K => {
  const { street, home, bedroom, cafe, office, station, trainSide, table, desk, sofa, sleepB, fig, S, dog, at, g, say, thinkB, clip, re, ci, el, ln, pa, lin, rad, sh, drop, gloss, laptop, digits, ball, cake, coffee, guitar, notes, heart, que, bang, no, ok, txt, zz, sun, many, lines, GREEN, BLUE, RED, GOLD, TEAL, PURP, ORG, PINK, STEEL, WOOD, MIA, TOM, NOA, DANIEL, LENA, BEN } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const pc = (x, y, k = 1) => laptop(x, y, k, re(-160, -130, 320, 220, 0, lin(['#bfe6fa', '#7fbfe6'])) + many(4, i => re(-120, -96 + i * 40, i % 2 ? 180 : 230, 16, 6, '#fff', 'opacity=".85"')));
  const page = (x, y, k, c = RED, s = '') => at(x, y, drop(re(-50, -50, 100, 100, 12, '#fff')) + re(-50, -50, 100, 26, 10, c[1]) + ln('M-26 -58V-40M26 -58V-40', '#76839a', 8) + s, k);   // a leaf of the calendar
  const open = (x, y, k = 1) => at(x, y, drop(pa('M0 14Q-40 -10 -90 4V-52Q-40 -66 0 -40Q40 -66 90 -52V4Q40 -10 0 14z', '#fff', 'stroke="#38b9ac" stroke-width="8" stroke-linejoin="round"')) + ln('M0 -38V10M-68 -38Q-40 -44 -16 -30M-68 -20Q-40 -26 -16 -12M68 -38Q40 -44 16 -30M68 -20Q40 -26 16 -12', '#b9c4d4', 5), k);   // the open book Tom should learn from
  const den = (s = '') => home('day', { noframe: 1, nowin: 1 }) + s;
  const asks = (x = 130) => S(x, MIA, 'happy', { R: [60, 10], L: [-60, 60] }, .95, 278) + open(x + 62, 272, .56) + right(x, 180, 112, open(-22, 16, .62) + why(60, 60));
  return {
    lines: [
      { en: 'I work on Monday.', de: 'Am Montag arbeite ich.', he: 'ביום שני אני עובד.', m: { he: { 'עובד': 'לעבוד' } }, pic: () => office() + fig(330, 262, 1.05, BEN, 'meh', { L: [-60, 74], R: [60, 74] }) + desk(120, 376, 430, 126) + pc(330, 324, .4) + coffee(490, 342, .8) + page(660, 300, 1.1, BLUE, pc(0, 12, .2)) },
      { en: 'I sleep on Saturday.', de: 'Am Samstag schlafe ich.', he: 'בשבת אני ישנה.', pic: () => bedroom('day') + sleepB(290, 370, 1.12, LENA, TEAL) + zz(210, 200, 1.4, '#8f66e8') + page(610, 390, 1.1, GREEN, at(-22, 24, zz(0, 0, .42, '#8f66e8'))) },
      { en: { de: 'The week has seven days.', he: 'There are seven days in a week.' }, de: 'Die Woche hat sieben Tage.', he: 'בשבוע יש שבעה ימים.', m: { he: { 'ימים': 'יום' } }, pic: () => den() + fig(384, 380, .72, NOA, 'big', { legs: 0, L: [-90, -90], R: [90, -90] }) + many(7, i => page(84 + i * 100, 150 + (i % 2) * 14, .84, [RED, ORG, GOLD, GREEN, TEAL, BLUE, PURP][i], digits(i + 1, 0, 38, 56, [RED, ORG, GOLD, GREEN, TEAL, BLUE, PURP][i]))) + desk(150, 436, 468, 70) },
      { en: 'See you on Thursday!', de: 'Bis Donnerstag!', he: 'להתראות ביום חמישי!', pic: () => station(trainSide(560, 240, .95, RED, [0, 0], { door: -60, open: 1 })) + S(500, LENA, 'big', { L: [-92, -92], R: [70, 60] }) + S(180, DANIEL, 'big', { R: [92, -92] }) + right(186, 140, 118, page(0, 6, .82, PURP, at(0, 14, heart(0, 0, .26, '#ef3f57')))) },
      { q: { en: 'Is it Tuesday today?', de: 'Ist heute Dienstag?', he: 'היום יום שלישי?' }, a: { en: 'No, today is Wednesday.', de: 'Nein, heute ist [Mittwoch].', he: 'לא, היום [יום רביעי].' }, pic: () => street('day', 2) + S(150, BEN, 'think', { R: [70, -40] }) + right(150, 200, 122, page(-34, 6, .82, ORG) + why(54)) + S(600, MIA, 'happy', { L: [-80, -50] }) + left(600, 200, 122, no(-46, 0, 32, 10) + page(44, 6, .82, GREEN)) },
      { q: { en: 'Do you work at the weekend?', de: 'Arbeitest du am Wochenende?', he: 'אתה עובד בסוף השבוע?' }, a: { en: { de: 'No, I sleep then!', he: 'No, I sleep!' }, de: 'Nein, da [schlafe] ich!', he: 'לא, אני [ישן]!' }, m: { he: { 'בסוף': 'סוף שבוע', 'השבוע': 'סוף שבוע', 'עובד': 'לעבוד', 'ישן': 'לישון' } }, pic: () => cafe() + S(150, TOM, 'happy', { R: [70, -40] }) + right(150, 190, 122, pc(-34, 6, .23) + why(58)) + S(600, DANIEL, 'big', { L: [-80, -60] }) + left(600, 190, 122, zz(-50, 34, .85, '#8f66e8')) }
    ],
    story: {
      t: { en: 'Tom has time', de: 'Tom hat Zeit', he: 'לתום יש זמן' },
      s: [
        { en: 'Are you studying on Tuesday? No, on Wednesday.', de: 'Lernst du am Dienstag? Nein, am Mittwoch.', he: 'אתה לומד ביום שלישי? לא, ביום רביעי.', pic: () => den() + asks() + sofa(540, 370, .84, TEAL) + fig(540, 290, .95, TOM, 'happy', { L: [-90, -60], R: [90, -60] }) },
        { en: 'And on Wednesday? No, on Thursday.', de: 'Und am Mittwoch? Nein, am Donnerstag.', he: 'וביום רביעי? לא, ביום חמישי.', pic: () => den() + asks() + fig(550, 270, 1, TOM, 'love', { L: [-60, 0], R: [60, 0] }) + table(550, 388, 1.1, 160) + cake(550, 330, 1.2) },
        { en: 'And on Thursday? No, on Friday.', de: 'Und am Donnerstag? Nein, am Freitag.', he: 'וביום חמישי? לא, ביום שישי.', pic: () => den() + asks() + S(540, TOM, 'big', { L: [-92, 10], R: [30, 66], front: guitar(10, 66, .7, 62) }, 1.02, 266) + notes(620, 130, 1) + notes(430, 190, .8, '#e23c6a') },
        { en: 'And on Friday? No, on Sunday.', de: 'Und am Freitag? Nein, am Sonntag.', he: 'וביום שישי? לא, ביום ראשון.', pic: () => street('day', 1) + asks() + S(470, TOM, 'big', { L: [-90, -80], R: [90, -80] }) + ball(566, 442, 32, RED) + dog(640, 360, .85, 'big') },
        { en: 'On Sunday, Tom sleeps.', de: 'Am Sonntag schläft Tom.', he: 'ביום ראשון תום ישן.', pic: () => den() + sofa(450, 360, 1, TEAL) + fig(450, 268, 1.1, TOM, 'sleep', { L: [-60, 60], R: [60, 60] }) + open(450, 350, 1) + zz(550, 180, 1.1, '#8f66e8') + S(110, MIA, 'meh', { L: [-40, 40], R: [40, 40] }, .92, 284) }
      ],
      q: { en: 'What does Tom do on Sunday?', de: 'Was macht Tom am Sonntag?', he: 'מה תום עושה ביום ראשון?' }, a: [{ en: 'He sleeps.', de: 'Er schläft.', he: 'הוא ישן.' }, { en: 'He studies.', de: 'Er lernt.', he: 'הוא לומד.' }, { en: 'He works.', de: 'Er arbeitet.', he: 'הוא עובד.' }], k: { de: 'schläft', he: 'ישן' }, m: { he: { 'עובד': 'לעבוד', 'ישן': 'לישון', 'רביעי': 'יום רביעי', 'חמישי': 'יום חמישי', 'שישי': 'יום שישי' } },
      pic: () => den() + S(300, TOM, 'think', {}, 1.08, 258) + page(500, 210, 1.7, GOLD, at(0, 14, txt('?', 0, 22, 62, '#8f66e8'))) + at(130, 420, open(0, 0, .9))
    }
  };
};
