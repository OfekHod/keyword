// Count to twenty
module.exports = K => {
  const { street, home, cafe, office, hall, room, table, desk, door, bus, fig, S, dog, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, gloss, digits, cake, que, bang, no, txt, zz, sweat, many, key, suitcase, clock, GREEN, BLUE, RED, GOLD, TEAL, PURP, ORG, PINK, WOOD, BROWN, STEEL, P, MIA, TOM, NOA, DANIEL, LENA, BEN, GRANNY, GRANDAD } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0);
  const bar = (o = '') => sh(384, 500, 380, 14) + drop(re(-10, 338, 790, 26, 6, lin(['#e0a468', '#b87440']))) + re(0, 362, 768, 150, 0, lin(['#a56b41', '#6d4024'])) + o;
  const step = (x, y, n, c) => drop(re(x, y, 150, 440 - y, 6, lin([c[0], c[1]]))) + re(x, y, 150, 14, 5, '#fff', 'opacity=".5"') + digits(n, x + 75, y + 84, 72, c);
  const egg = (x, y, k = 1) => at(x, y, el(0, 0, 21, 27, rad(['#fffaf0', '#f6ddbd', '#d9b088'])) + gloss(-7, -10, 5, 8), k);
  const slip = (x, y, n, k = 1, r = 0) => at(x, y, drop(re(-44, -34, 88, 68, 6, '#fff6b8')) + txt(n, 0, 17, 46, '#3b3f52'), k, r);   // the slip with one's number
  // where one waits for one's number: the board says whose turn it is
  const wait = (n, s = '') => office({ n: 'day' }) + drop(re(478, 24, 230, 130, 14, '#2a3048')) + re(490, 36, 206, 106, 8, '#141a30') + (n ? txt(n, 593, 122, 92, '#ff6a4d') : '') + fig(610, 262, .95, P.LADY, 'happy', { L: [-70, 40] }) + desk(470, 350, 298, 160) + s;
  const chair = (x, y) => re(x - 62, y - 90, 124, 110, 16, lin(BLUE)) + re(x - 70, y + 14, 140, 30, 10, lin([BLUE[1], BLUE[2]])) + ln(`M${x - 54} ${y + 44}V${y + 110}M${x + 54} ${y + 44}V${y + 110}`, '#5b6680', 10);
  const sit = (x, L, m, a = {}) => chair(x, 368) + fig(x, 300, .92, L, m, a) + re(x - 50, 392, 44, 30, 12, '#3a4870') + re(x + 6, 392, 44, 30, 12, '#34406a') + re(x - 46, 404, 34, 66, 12, '#3a4870') + re(x + 12, 404, 34, 66, 12, '#34406a') + el(x - 30, 474, 26, 11, '#5a3a26') + el(x + 32, 474, 26, 11, '#5a3a26');
  return {
    lines: [
      { en: 'Eleven, twelve, thirteen!', de: 'Elf, zwölf, dreizehn!', he: 'אחת עשרה, שתים עשרה, שלוש עשרה!', pic: () => street('day', 1) + sh(400, 442, 300, 14) + step(150, 346, 11, ORG) + step(310, 314, 12, GREEN) + step(470, 282, 13, PURP) + fig(545, 144, .66, NOA, 'big', { legs: 1, L: [-86, -30], R: [86, -30] }) + dog(70, 380, .7, 'up') },
      { en: 'Twenty cakes, please!', de: 'Zwanzig Kuchen, bitte!', he: 'עשרים עוגות, בבקשה!', pic: () => cafe() + fig(160, 250, 1, DANIEL, 'surp', { L: [-80, -60], R: [80, -60] }) + bar() + S(610, TOM, 'love', { L: [-80, -40] }) + left(610, 280, 140, digits('20', -54, 36, 100, PURP) + cake(70, 10, .85)) },
      { en: 'Bus number seventeen!', de: 'Bus Nummer siebzehn!', he: 'אוטובוס מספר שבע עשרה!', pic: () => street('day', 3) + bus(450, 340, 1.02, RED, [0, 0, 0, 0]) + drop(re(350, 146, 180, 104, 12, '#2a3048')) + txt('17', 440, 226, 84, '#ffd24a') + S(100, MIA, 'big', { R: [80, -90] }) },
      { q: { en: 'Room fourteen?', de: 'Zimmer vierzehn?', he: 'חדר ארבע עשרה?' }, a: { en: 'No, sixteen!', de: 'Nein, [sechzehn]!', he: 'לא, [שש עשרה]!' }, pic: () => hall() + door(384, 400, 1.3, BLUE) + drop(re(334, 126, 100, 72, 10, '#fff')) + txt('16', 384, 180, 54, '#3f8ee6') + S(130, BEN, 'think', { R: [70, -40] }) + suitcase(46, 420, .7) + right(130, 150, 108, digits('14', -20, 26, 70, RED) + txt('?', 50, 22, 58, '#8f66e8')) + S(640, LENA, 'happy', { L: [-110, -50] }) + left(650, 130, 104, digits('16', 0, 26, 74, BLUE)) },
      { q: { en: 'Eleven or twelve?', de: 'Elf oder zwölf?', he: 'אחת עשרה או שתים עשרה?' }, a: { en: 'Twelve!', de: '[Zwölf]!', he: '[שתים עשרה]!' }, pic: () => home('day', { noframe: 1, nowin: 1 }) + S(120, GRANNY, 'think', { R: [80, -40] }) + right(120, 220, 112, digits('11', -62, 26, 70, RED) + txt('/', 0, 22, 56, '#8b96aa') + digits('12', 62, 26, 70, GREEN)) + fig(650, 290, .86, NOA, 'big', { legs: 1, L: [-86, -60], R: [86, -60] }) + left(650, 140, 110, digits('12', 0, 28, 78, GREEN)) + table(390, 380, 1.1, 185) + drop(re(262, 296, 256, 82, 12, lin(['#c9d3df', '#94a2b6']))) + many(12, i => egg(287 + (i % 6) * 41, i > 5 ? 354 : 314, .72)) }
    ],
    story: {
      t: { en: 'Number nineteen', de: 'Nummer neunzehn', he: 'מספר תשע עשרה' },
      s: [
        { en: 'Lena has number nineteen.', de: 'Lena hat Nummer neunzehn.', he: 'ללנה יש מספר תשע עשרה.', pic: () => wait('') + S(270, LENA, 'happy', { R: [110, -40] }, 1.05, 262) + slip(400, 206, 19, 1.7, 6) },
        { en: '"Number seventeen, please!"', de: '„Nummer siebzehn, bitte!“', he: '"מספר שבע עשרה, בבקשה!"', pic: () => wait(17) + sit(230, LENA, 'meh', { R: [40, 10] }) + slip(274, 306, 19, .8) + S(420, GRANDAD, 'happy', { R: [70, -20] }, .9, 284) + slip(488, 262, 17, .8) },
        { en: '"Number eighteen, please!"', de: '„Nummer achtzehn, bitte!“', he: '"מספר שמונה עשרה, בבקשה!"', pic: () => wait(18) + sit(230, LENA, 'sleep', { R: [40, 40] }) + slip(274, 336, 19, .8) + zz(290, 170, .9, '#8f66e8') + S(420, GRANNY, 'happy', { R: [70, -20] }, .9, 284) + slip(488, 262, 18, .8) },
        { en: '"Number nineteen? Hello?"', de: '„Nummer neunzehn? Hallo?“', he: '"מספר תשע עשרה? הלו?"', pic: () => wait(19, que(420, 230, 130)) + sit(230, LENA, 'sleep', { R: [40, 40] }) + slip(274, 336, 19, .8) + zz(290, 170, 1.2, '#8f66e8') },
        { en: '"Number twenty!" Oh no, Lena!', de: '„Nummer zwanzig!“ Oh nein, Lena!', he: '"מספר עשרים!" אוי לא, לנה!', pic: () => wait(20) + S(230, LENA, 'cry', { L: [-90, -96], R: [90, -96] }, 1.05, 262) + slip(120, 420, 19, 1, -14) + S(420, BEN, 'big', { R: [70, -20] }, .9, 284) + slip(488, 262, 20, .8) + bang(110, 220, 110) }
      ],
      q: { en: 'What number does Lena have?', de: 'Welche Nummer hat Lena?', he: 'איזה מספר יש ללנה?' }, a: [{ en: 'Nineteen.', de: 'Neunzehn.', he: 'תשע עשרה.' }, { en: 'Twenty.', de: 'Zwanzig.', he: 'עשרים.' }, { en: 'Twelve.', de: 'Zwölf.', he: 'שתים עשרה.' }], k: { de: 'Neunzehn', he: 'תשע עשרה' }, m: { de: { oh: '' }, he: { 'אוי': '' } },
      pic: () => wait('') + S(240, LENA, 'think', { R: [110, -40] }, 1.05, 262) + slip(376, 210, '?', 1.7, 6)
    }
  };
};
