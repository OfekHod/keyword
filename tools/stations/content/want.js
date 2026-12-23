// Say what you want
module.exports = K => {
  const { street, home, cafe, table, desk, fig, S, dog, dhead, at, g, say, thinkB, clip, re, ci, el, ln, pa, lin, rad, sh, drop, gloss, ball, cake, plate, coffee, glass, heart, que, bang, no, txt, zz, sweat, lines, many, steam, hand, GREEN, BLUE, RED, GOLD, TEAL, PURP, WHITE, WATER, MIA, TOM, NOA, DANIEL, LENA, BEN, GRANNY } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const bar = (o = '') => sh(384, 500, 380, 14) + drop(re(-10, 338, 790, 26, 6, lin(['#e0a468', '#b87440']))) + re(0, 362, 768, 150, 0, lin(['#a56b41', '#6d4024'])) + o;
  const tea = (x, y, k = 1) => coffee(x, y, k, { c: ['#fff6d8', '#f0cf86', '#c99a3a'] }), cube = (x, y, k = 1) => at(x, y, drop(re(-15, -15, 30, 30, 5, lin(['#ffffff', '#dde4ee']))), k), water = (x, y, k = 1) => glass(x, y, .4 * k, .72, WATER);
  const crumbs = (x, y) => many(9, i => ci(x + (i * 37) % 110 - 55, y + (i * 13) % 14, 3 + i % 3, i % 3 ? '#eab25c' : '#ffdbe6'));
  const empty = (x, y, k = 1) => at(x, y, sh(0, 30, 84, 9) + el(0, 22, 84, 17, lin(['#fff', '#cfd6e2'])) + el(0, 20, 60, 10, '#e9edf4') + crumbs(0, 14), k);
  return {
    lines: [
      { en: 'I need a coffee.', de: 'Ich brauche einen Kaffee.', he: 'אני צריכה קפה.', pic: () => home('day', { noframe: 1 }) + S(270, LENA, 'sleep', { L: [-40, 94], R: [40, 94] }, 1.1, 256) + zz(180, 130, .8, '#8f66e8') + thinkB(420, 40, 270, 200, coffee(-6, 14, 1.5), 340, 180) },
      { en: "I'll take the cake.", de: 'Ich nehme den Kuchen.', he: 'אני לוקח את העוגה.', pic: () => cafe() + fig(170, 250, 1, DANIEL, 'happy') + bar(empty(400, 312, .9)) + S(590, TOM, 'love', { L: [-112, -20], R: [60, 40] }, 1.05, 262) + cake(456, 218, 1) },
      { en: { de: 'One moment, please!', he: 'Just a moment, please!' }, de: 'Einen Moment, bitte!', he: 'רק רגע, בבקשה!', pic: () => cafe() + S(384, DANIEL, 'scared', { L: [-104, -50], R: [104, -50] }, 1.08, 258) + coffee(266, 172, .8) + coffee(502, 172, .8) + tea(384, 72, .75) + sweat(446, 150, 1) + fig(110, 330, .8, LENA, 'meh', { legs: 1, R: [80, -70] }) + fig(660, 330, .8, BEN, 'meh', { legs: 1, L: [-80, -70] }) },
      { en: 'Just a little sugar, please.', de: 'Nur ein bisschen Zucker, bitte.', he: 'רק קצת סוכר, בבקשה.', pic: () => cafe() + fig(384, 250, 1.1, GRANNY, 'happy', { L: [-60, 60], R: [82, -40] }) + table(384, 392, 1.3, 220) + coffee(290, 330, 1.4, { cold: 1 }) + cube(474, 192, 1.4) + at(560, 350, many(6, i => cube((i % 3) * 32 - 32, i > 2 ? -28 : 0, 1)) + no(0, -14, 58, 11)) },
      { en: 'Give me the ball, Max!', he: 'תן לי את הכדור, מקס!', pic: () => street('day', 2) + fig(210, 290, .92, NOA, 'big', { legs: 1, L: [-60, 40], R: [108, 0] }) + dog(500, 330, 1.2, 'sly') + ball(498, 372, 34, RED) + right(214, 150, 110, ball(0, 0, 32, RED)) },
      { q: { en: { de: 'What would you like?', he: 'What do you want?' }, de: 'Was möchtest du?', he: 'מה אתה רוצה?' }, a: { en: { de: "I'd like a water.", he: 'I want some water.' }, de: 'Ich möchte ein [Wasser].', he: 'אני רוצה [מים].' }, pic: () => cafe() + fig(170, 250, 1, DANIEL, 'happy', { R: [80, -40] }) + bar() + right(170, 124, 104, que(0, 32, 88)) + S(600, BEN, 'happy', { L: [-80, -40] }) + left(600, 160, 124, water(0, 0, .9)) },
      { q: { en: 'Coffee or tea?', de: 'Kaffee oder Tee?', he: 'קפה או תה?' }, a: { en: 'Just water, please.', de: '[Nur] Wasser, bitte.', he: '[רק] מים, בבקשה.' }, pic: () => cafe() + S(220, DANIEL, 'happy', { L: [-108, -20], R: [108, -20] }) + coffee(106, 232, .85) + tea(334, 232, .85) + que(230, 90, 80) + fig(590, 276, 1, MIA, 'happy', { L: [-60, -50] }) + table(590, 392, 1, 150) + left(590, 150, 120, water(0, 0, .86)) }
    ],
    story: {
      t: { en: 'A cake for Noa', de: 'Ein Kuchen für Noa', he: 'עוגה בשביל נועה' },
      s: [
        { en: { de: '"What would you like, Noa?"', he: '"What do you want, Noa?"' }, de: '„Was möchtest du, Noa?“', he: '"מה את רוצה, נועה?"', pic: () => cafe() + fig(200, 250, 1, DANIEL, 'happy', { R: [80, -40] }) + bar(cake(360, 312, .8)) + right(200, 124, 104, que(0, 32, 88)) + fig(570, 306, .82, NOA, 'happy', { legs: 1 }) },
        { en: { de: '"I\'d like a cake!"', he: '"I want a cake!"' }, de: '„Ich möchte einen Kuchen!“', he: '"אני רוצה עוגה!"', pic: () => cafe() + fig(160, 250, 1, DANIEL, 'big') + bar(cake(320, 312, .8)) + fig(580, 280, 1, NOA, 'love', { legs: 1, L: [-80, -60], R: [80, -60] }) + left(580, 190, 136, cake(0, 10, .95)) },
        { en: { de: '"One moment, please!"', he: '"Just a moment, please!"' }, de: '„Einen Moment, bitte!“', he: '"רק רגע, בבקשה!"', pic: () => cafe() + fig(110, 250, 1, DANIEL, 'happy', { L: [-40, 40], R: [74, -80] }) + bar(cake(384, 312, .9)) + fig(650, 306, .82, NOA, 'happy', { legs: 1 }) + dog(500, 372, .72, 'up') },
        { en: 'Max takes the cake.', de: 'Max nimmt den Kuchen.', he: 'מקס לוקח את העוגה.', pic: () => cafe() + dog(330, 270, 1.3, 'sly', 'run') + cake(300, 330, 1, { noplate: 1 }) + lines(610, 260, 1) + crumbs(560, 420) },
        { en: 'Oh no, no cake!', de: 'Oh nein, kein Kuchen!', he: 'אוי לא, אין עוגה!', pic: () => cafe() + fig(170, 250, 1, DANIEL, 'surp', { L: [-80, -70], R: [80, -70] }) + bar(empty(384, 312, 1)) + fig(560, 296, .9, NOA, 'surp', { legs: 1, L: [-80, -90], R: [80, -90] }) + bang(384, 260, 120) + dog(690, 420, .55, 'big') + crumbs(690, 480) }
      ],
      q: { en: 'Who takes the cake?', de: 'Wer nimmt den Kuchen?', he: 'מי לוקח את העוגה?' }, a: [{ en: 'Max.', de: 'Max.', he: 'מקס.' }, { en: 'Noa.', de: 'Noa.', he: 'נועה.' }, { en: 'Daniel.', de: 'Daniel.', he: 'דניאל.' }], k: { de: 'Max', he: 'מקס' }, m: { de: { oh: '' }, he: { 'אוי': '' } },
      pic: () => cafe() + table(384, 380, 1.1, 170) + empty(384, 348, 1.2) + que(384, 290, 150) + S(120, DANIEL, 'think', {}, .84, 296) + dog(250, 430, .5, 'sly') + fig(650, 320, .8, NOA, 'think', { legs: 1 })
    }
  };
};
