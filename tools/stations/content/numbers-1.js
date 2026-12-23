// Count to ten
module.exports = K => {
  const { street, home, cafe, office, beach, table, sofa, door, fig, S, dog, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, digits, ball, cake, apple, box, bag, que, bang, no, txt, lines, rug, many, GREEN, BLUE, BROWN, WOOD, RED, GOLD, STEEL, PURP, TEAL, ORG, PINK, MIA, TOM, NOA, DANIEL, LENA, BEN, GRANDAD } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0);
  const bar = (o = '') => sh(384, 500, 380, 14) + drop(re(-10, 338, 790, 26, 6, lin(['#e0a468', '#b87440']))) + re(0, 362, 768, 150, 0, lin(['#a56b41', '#6d4024'])) + o;
  const den = (s = '') => home('day', { noframe: 1, nowin: 1 }) + s, COL = [RED, ORG, GOLD, GREEN, TEAL, BLUE, PURP, PINK, RED, GREEN];
  const count = (from, n, x, y, dx, s = 76) => many(n, i => digits(from + i, x + i * dx, y - (i % 2) * 22, s, COL[(from + i - 1) % 10]));
  const hide = (y = 330, m = 'happy') => `<g ${clip(re(400, 0, 368, 420, 0, '#000'))}>` + fig(560, y, .9, TOM, m) + '</g>' + sofa(560, 384, .82, PURP);   // Tom behind the sofa: the bigger y, the less of him is seen
  return {
    lines: [
      { en: 'One, two, three!', de: 'Eins, zwei, drei!', he: 'אחת, שתיים, שלוש!', pic: () => street('day', 1) + S(120, NOA, 'big', { R: [100, -20] }, .82, 306) + [[310, RED], [470, BLUE], [630, GREEN]].map(([x, c], i) => ball(x, 380, 58, c) + digits(i + 1, x, 290, 120, c)).join('') },
      { en: 'Three cakes, please!', de: 'Drei Kuchen, bitte!', he: 'שלוש עוגות, בבקשה!', pic: () => cafe() + fig(140, 250, 1, DANIEL, 'happy') + S(640, LENA, 'big', { L: [-80, -40] }) + bar(cake(280, 314, .66) + cake(396, 314, .66) + cake(512, 314, .66)) + left(630, 130, 108, digits('3', 0, 34, 92, PURP)) + S(640, LENA, 'big', { L: [-80, -40] }) },
      { en: 'Six and four is ten.', de: 'Sechs und vier ist zehn.', he: 'שש וארבע זה עשר.', pic: () => home('day', { noframe: 1, nowin: 1 }) + digits('6', 150, 190, 130, RED) + txt('+', 270, 178, 90, '#6b5442') + digits('4', 384, 190, 130, GREEN) + txt('=', 500, 178, 90, '#6b5442') + digits('10', 632, 190, 130, PURP) + K.desk(50, 380, 668, 110) + many(6, i => apple(110 + (i % 3) * 58 + (i > 2 ? 0 : 0), i > 2 ? 308 : 356, 1, RED)) + many(4, i => apple(500 + (i % 2) * 62, i > 1 ? 308 : 356, 1, GREEN)) },
      { q: { en: 'How many fish?', de: 'Wie viele Fische?', he: 'כמה דגים?' }, a: { en: 'Zero!', de: '[Null]!', he: '[אפס]!' }, pic: () => beach() + S(180, MIA, 'surp', { R: [60, -50] }) + right(180, 124, 104, que(0, 32, 88)) + S(560, GRANDAD, 'shy', { L: [-70, 20], R: [90, -30] }) + left(560, 130, 108, digits('0', 0, 34, 92, RED)) + ln('M646 232L742 60V260', '#7a4a22', 6) + at(410, 440, sh(0, 34, 44, 8) + pa('M-42 -34H42L32 34H-32z', lin(STEEL, 0)) + el(0, -34, 42, 11, '#5b6680') + ln('M-42 -34Q0 -100 42 -34', '#76839a', 5)) },
      { q: { en: 'Seven?', de: 'Sieben?', he: 'שבע?' }, a: { en: 'No, eight!', de: 'Nein, [acht]!', he: 'לא, [שמונה]!' }, pic: () => street('day', 3) + re(420, 40, 330, 358, 4, lin(['#fff0c8', '#ecd090'])) + door(660, 396, 1.1, BLUE) + drop(re(622, 60, 76, 66, 10, '#fff')) + txt('8', 660, 113, 58, '#3f8ee6') + S(150, BEN, 'think', { R: [66, 40], L: [-66, 40] }) + box(150, 318, .8) + right(150, 170, 112, digits('7', -30, 34, 92, RED) + txt('?', 44, 26, 74, '#8f66e8')) + S(500, GRANDAD, 'happy', { R: [70, -80] }, .92, 280) + left(510, 120, 104, digits('8', 0, 34, 92, BLUE)) },
      { q: { en: 'How many?', de: 'Wie viele?', he: 'כמה?' }, a: { en: 'Five!', de: '[Fünf]!', he: '[חמש]!' }, pic: () => den() + S(120, TOM, 'happy', { R: [80, -40] }) + right(120, 124, 104, que(0, 32, 88)) + fig(640, 300, .82, NOA, 'big', { legs: 1, L: [-80, -60], R: [80, -60] }) + say(470, 60, 130, 104, digits('5', 0, 34, 92, GOLD), 0) + many(5, i => ball([270, 356, 442, 313, 399][i], i > 2 ? 372 : 446, 40, [RED, GREEN, BLUE, GOLD, PURP][i])) }
    ],
    story: {
      t: { en: 'Where is Tom?', de: 'Wo ist Tom?', he: 'איפה תום?' },
      s: [
        { en: '"One, two, three, four ..."', de: '„Eins, zwei, drei, vier ...“', he: '"אחת, שתיים, שלוש, ארבע..."', pic: () => den() + fig(210, 300, .86, NOA, 'happy', { legs: 1, L: [-20, -90], R: [20, -90] }) + count(1, 4, 330, 130, 105) + S(530, TOM, 'wink', { L: [-60, 20], R: [90, -20] }, .86, 296) + dog(650, 400, .6, 'big') + lines(420, 340, .6) },
        { en: '"Five, six, seven, eight ..."', de: '„Fünf, sechs, sieben, acht ...“', he: '"חמש, שש, שבע, שמונה..."', pic: () => den() + fig(180, 300, .86, NOA, 'happy', { legs: 1, L: [-20, -90], R: [20, -90] }) + count(5, 4, 330, 130, 105) + hide(330, 'wink') + dog(330, 400, .6, 'up') },
        { en: '"Nine, ten! I\'m coming!"', de: '„Neun, zehn! Ich komme!“', he: '"תשע, עשר! אני באה!"', pic: () => den() + fig(250, 270, 1, NOA, 'big', { legs: 1, L: [-90, -96], R: [90, -96] }) + count(9, 2, 440, 150, 150, 110) + hide(372) },
        { en: 'Where is Tom?', de: 'Wo ist Tom?', he: 'איפה תום?', pic: () => den() + rug(300, 460, 250, TEAL) + fig(230, 290, .9, NOA, 'think', { legs: 1, L: [-80, 20], R: [80, 20] }) + que(370, 210, 150) + hide(372) + dog(90, 400, .6, 'sly') },
        { en: '"Woof! Tom is here!"', de: '„Wuff! Tom ist hier!“', he: '"הב! תום פה!"', pic: () => den() + hide(300, 'surp') + dog(330, 350, 1, 'woof') + K.arrowG(430, 230, .9, -14) + fig(130, 296, .86, NOA, 'big', { legs: 1, L: [-86, -90], R: [86, -90] }) + bang(690, 200, 120) }
      ],
      q: { en: 'Who says "ten"?', de: 'Wer sagt „zehn“?', he: 'מי אומר "עשר"?' }, a: [{ en: 'Noa.', de: 'Noa.', he: 'נועה.' }, { en: 'Tom.', de: 'Tom.', he: 'תום.' }, { en: 'Max.', de: 'Max.', he: 'מקס.' }], k: { de: 'Noa', he: 'נועה' }, m: { de: { wuff: '' }, he: { 'הב': '' } },
      pic: () => den() + fig(384, 306, .84, NOA, 'think', { legs: 1 }) + S(150, TOM, 'think', {}, .92, 284) + dog(620, 370, .95, 'sly') + digits('10', 384, 140, 120, GREEN) + que(530, 150, 110)
    }
  };
};
