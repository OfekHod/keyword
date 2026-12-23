// Say how old you are
module.exports = K => {
  const { street, home, kitchen, cafe, office, table, desk, fig, S, dog, dhead, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, gloss, digits, ball, bigcake, present, balloons, garland, confetti, hatP, paper, heart, que, bang, no, txt, star, notes, warm, many, GREEN, BLUE, RED, GOLD, TEAL, PURP, ORG, PINK, P, MIA, TOM, NOA, DANIEL, LENA, BEN, GRANNY, GRANDAD } = K;
  const bust = (L, m = 'happy', k = .7, x = 0, y = 0) => at(x, y, `<g ${clip(re(-74, -90, 148, 146, 0, '#000'))}>` + fig(0, 92, 1, L, m, { L: 0, R: 0 }) + '</g>', k);
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const BABY = { t: GOLD, h: '#8a5a2c', bald: 1 }, curl = () => ln('M-4 -140q-10 -16 6 -20t10 12', '#8a5a2c', 6) + ci(0, -58, 9, '#8ecbff') + ci(0, -58, 4, '#fff');   // a curl and a dummy
  const fest = (s = '') => home('day', { noframe: 1, nowin: 1 }) + garland(14) + s;
  // Granny's cake: so many candles that they say everything
  const cakeG = (x, y, k = 1) => bigcake(x, y, k, 13);
  return {
    lines: [
      { en: 'The baby is one year old.', de: 'Das Baby ist ein Jahr alt.', he: 'התינוק בן שנה.', pic: () => fest(balloons(110, 200, 1.1)) + fig(300, 316, .92, BABY, 'happy', { L: [-86, -40], R: [86, -40], top: curl() }) + table(384, 410, 1.35, 230) + bigcake(530, 344, .72, 1) + digits('1', 530, 210, 130, RED) },
      { en: 'The girl is eight years old.', de: 'Das Mädchen ist acht Jahre alt.', he: 'הילדה בת שמונה.', pic: () => fest(balloons(680, 190, 1)) + fig(230, 290, .98, NOA, 'big', { legs: 1, L: [-90, -80], R: [90, -80], top: hatP(TEAL) }) + desk(390, 390, 300, 110) + bigcake(530, 330, .92, 8) + digits('8', 530, 200, 130, PURP) },
      { en: "It's the boy's birthday today.", de: 'Der Junge hat heute Geburtstag.', he: 'לילד יש היום יום הולדת.', pic: () => fest(balloons(110, 170, 1.1) + balloons(660, 170, 1.1)) + fig(384, 300, .98, P.BOY, 'love', { legs: 1, L: [-76, 30], R: [76, 30], top: hatP(PINK) }) + present(384, 318, 1.25, BLUE) + present(190, 440, 1, GREEN) + present(590, 440, 1, GOLD) },
      { en: 'Name and age, please.', de: 'Name und Alter, bitte.', he: 'שם וגיל, בבקשה.', m: { he: { 'שם': 'שם~shem' } }, pic: () => office() + fig(590, 262, 1, P.LADY, 'happy', { L: [-80, -30] }) + desk(410, 356, 340, 154) + left(590, 250, 150, bust(MIA, 'happy', .74, -58, 14) + txt('+', 8, 18, 46, '#8b96aa') + digits('?', 66, 34, 96, BLUE)) + paper(480, 346, 90, 26, 2) + S(170, MIA, 'happy', { R: [70, 20] }) },
      { q: { en: 'Is Max old?', de: 'Ist Max alt?', he: 'מקס זקן?' }, a: { en: 'No, he is young.', de: 'Nein, er ist [jung].', he: 'לא, הוא [צעיר].' }, pic: () => street('day', 2) + S(130, GRANDAD, 'happy', { R: [70, -50] }) + right(130, 190, 116, at(-34, 8, g(dhead('happy'), 'scale(.7)')) + why(52)) + dog(380, 340, 1.05, 'big', 'run') + ball(310, 440, 30, RED) + S(670, MIA, 'big', { L: [-80, -60] }, .92, 280) },
      { q: { en: 'How old are you?', de: 'Wie alt bist du?', he: 'בן כמה אתה?' }, a: { en: "I'm twenty years old.", de: 'Ich bin zwanzig Jahre [alt].', he: 'אני בן [עשרים].' }, pic: () => cafe() + S(150, MIA, 'happy', { R: [70, -50] }) + right(150, 124, 104, que(0, 32, 88)) + S(600, DANIEL, 'big', { L: [-80, -40], R: [16, 30] }) + left(600, 180, 122, digits('20', 0, 34, 94, PURP)) }
    ],
    story: {
      t: { en: "Granny's birthday", de: 'Omas Geburtstag', he: 'יום הולדת לסבתא' },
      s: [
        { en: "It's Granny's birthday today.", de: 'Oma hat heute Geburtstag.', he: 'לסבתא יש היום יום הולדת.', pic: () => fest(balloons(110, 180, 1.1) + balloons(660, 180, 1.1)) + fig(384, 250, 1.05, GRANNY, 'big', { L: [-90, -40], R: [90, -40], top: at(0, -16, hatP(GOLD)) }) + desk(184, 400, 400, 100) + cakeG(384, 344, .95) },
        { en: '"How old are you?" asks Noa.', de: '„Wie alt bist du?“, fragt Noa.', he: '"בת כמה את?" שואלת נועה.', pic: () => fest(balloons(690, 170, 1)) + fig(190, 290, .92, NOA, 'think', { legs: 1, R: [80, -60] }) + say(216, 60, 150, 116, que(0, 36, 96), 1) + S(560, GRANNY, 'surp', { L: [-50, -30], R: [50, -30] }, 1.02, 264) },
        { en: '"I\'m twenty years old!"', de: '„Ich bin zwanzig Jahre alt!“', he: '"אני בת עשרים!"', pic: () => fest(balloons(690, 170, 1)) + S(510, GRANNY, 'wink', { L: [-80, -50], R: [70, 20] }, 1.1, 256) + left(496, 230, 146, digits('20', 0, 42, 116, PURP)) + fig(140, 320, .78, NOA, 'surp', { legs: 1 }) },
        { en: '"No, Mia is twenty!"', de: '„Nein, Mia ist zwanzig!“', he: '"לא, מיה בת עשרים!"', pic: () => fest() + fig(180, 290, .92, NOA, 'big', { legs: 1, R: [104, -30] }) + digits('20', 440, 134, 104, PURP) + S(440, MIA, 'big', { L: [-50, 40], R: [50, 40] }, .88, 300) + S(660, GRANNY, 'think', {}, .95, 276) },
        { en: '"Then I\'m twenty too!"', de: '„Dann bin ich auch zwanzig!“', he: '"אז גם אני בת עשרים!"', pic: () => fest() + confetti(24, 200) + S(384, GRANNY, 'big', { L: [-104, -100], R: [104, -100] }, 1.12, 246) + notes(200, 200, 1.2) + notes(540, 190, 1.1, '#e23c6a') + S(120, MIA, 'big', { L: [-60, 40], R: [60, -20] }, .85, 296) + fig(640, 320, .78, NOA, 'big', { legs: 1, L: [-84, -90], R: [84, -90] }) }
      ],
      q: { en: 'Whose birthday is it?', de: 'Wer hat Geburtstag?', he: 'למי יש יום הולדת?' }, a: [{ en: "Granny's.", de: 'Oma.', he: 'לסבתא.' }, { en: "Noa's.", de: 'Noa.', he: 'לנועה.' }, { en: "Mia's.", de: 'Mia.', he: 'למיה.' }], k: { de: 'Oma', he: 'לסבתא' }, m: { he: { 'את': 'את' } },
      pic: () => fest() + fig(384, 340, .72, NOA, 'think', { legs: 1 }) + S(160, GRANNY, 'think', {}, .92, 284) + S(610, MIA, 'think', {}, .92, 284) + at(384, 130, present(0, 0, 1.2, PURP)) + que(520, 170, 120)
    }
  };
};
