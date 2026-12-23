// Order in a café
module.exports = K => {
  const { cafe, table, fig, S, dog, at, say, thinkB, ln, heart, coffee, cake, bottle, que, bang, no, txt, zz, sweat, steam, re, el, ci, lin, sh, drop, glass, dots, clock, warm, MIA, TOM, LENA, DANIEL, NOA, WHITE, WATER, GOLD, BROWN } = K;
  const bar = (o = '') => cafe() + sh(384, 500, 380, 14) + drop(re(-10, 338, 790, 26, 6, lin(['#e0a468', '#b87440']))) + re(0, 362, 768, 150, 0, lin(['#a56b41', '#6d4024'])) + o;   // the counter; people behind it stand at y 250
  const tea = (x, y, k = 1) => coffee(x, y, k, { c: ['#fff6d8', '#f0cf86', '#c99a3a'] }), milk = (x, y, k = 1) => at(x, y, sh(0, 44, 34, 7) + drop(re(-24, -34, 48, 78, 8, lin(['#ffffff', '#e3ebf5']))) + ln('M-24 -34L0 -58L24 -34', '#8ecbff', 12) + re(-24, -6, 48, 22, 0, '#8ecbff')), sugar = (x, y, k = 1) => at(x, y, [[-16, 0], [16, 0], [0, -26]].map(([a, b]) => drop(re(a - 14, b - 14, 28, 28, 5, lin(['#ffffff', '#dde4ee'])))).join(''), k), salt = (x, y, k = 1) => at(x, y, sh(0, 42, 24, 6) + drop(re(-20, -30, 40, 72, 9, lin(['#ffffff', '#d5dbe6']))) + re(-20, -40, 40, 16, 6, '#8b96aa') + txt('S', 0, 20, 34, '#4a5470'), k);
  return {
    lines: [
      { en: { de: "I'd like a coffee, please.", he: 'I want a coffee, please.' }, de: 'Ich möchte einen Kaffee, bitte.', he: 'אני רוצה קפה, בבקשה.', pic: () => bar() + fig(200, 250, 1, DANIEL, 'happy', { R: [70, 40] }) + S(560, MIA, 'big', { L: [-80, -40] }) + say(330, 40, 170, 130, coffee(-4, 6, .9), 0) },
      { en: 'A tea with milk, please.', de: 'Einen Tee mit Milch, bitte.', he: 'תה עם חלב, בבקשה.', pic: () => bar() + fig(180, 250, 1, DANIEL, 'happy') + S(600, LENA, 'happy', { L: [-80, -40] }) + say(290, 30, 230, 140, tea(-50, 8, .8) + txt('+', 14, 18, 50, '#8b96aa') + milk(66, 4, .8), 0) },
      { en: 'A water and a cake, please.', de: 'Ein Wasser und einen Kuchen, bitte.', he: 'מים ועוגה, בבקשה.', pic: () => bar(glass(330, 280, .42, .7, WATER) + cake(440, 316, .8)) + fig(180, 250, 1, DANIEL, 'happy', { R: [96, 30] }) + S(620, TOM, 'love', { L: [-70, -30], R: [50, -20] }) },
      { en: 'The coffee is without sugar.', de: 'Der Kaffee ist ohne Zucker.', he: 'הקפה בלי סוכר.', pic: () => cafe() + table(384, 340, 1.3, 210) + coffee(290, 280, 1.7) + at(520, 270, sugar(0, 10, 1.3) + no(0, 0, 66, 12)) },
      { q: { en: 'What do you drink?', de: 'Was trinkst du?', he: 'מה אתה שותה?' }, a: { en: 'I drink tea.', de: 'Ich trinke [Tee].', he: 'אני שותה [תה].' }, pic: () => cafe() + table(384, 350, 1, 200) + fig(180, 270, .95, MIA, 'happy', { R: [70, -40] }) + fig(590, 270, .95, TOM, 'big', { L: [-90, 20] }) + tea(480, 300, .9) + say(240, 40, 150, 110, que(0, 34, 90), 1) },
      { q: { en: 'With milk?', de: 'Mit Milch?', he: 'עם חלב?' }, a: { en: 'No, without milk, please.', de: '[Nein], [ohne] Milch, bitte.', he: '[לא], [בלי] חלב, בבקשה.' }, pic: () => bar(coffee(380, 300, .9)) + fig(210, 250, 1, DANIEL, 'happy', { R: [100, 20] }) + milk(322, 262, .9) + S(600, LENA, 'meh', { L: [-90, -50] }) + say(420, 30, 130, 104, no(0, 0, 32, 9), 0) }
    ],
    story: {
      t: { en: 'The wrong sugar', de: 'Der falsche Zucker', he: 'הסוכר הלא נכון' },
      s: [
        { en: { de: 'Lena is in the café. She is tired.', he: 'Lena is in a café. She is tired.' }, de: 'Lena ist im Café. Sie ist müde.', he: 'לנה בבית קפה. היא עייפה.', pic: () => cafe() + S(384, LENA, 'sleep', {}, 1.1, 262) + zz(470, 160, 1, '#8f66e8') + clock(620, 130, 60, 7, 0) },
        { en: '"A coffee with sugar, please!"', de: '„Einen Kaffee mit Zucker, bitte!“', he: '"קפה עם סוכר, בבקשה!"', pic: () => bar() + fig(180, 250, 1, DANIEL, 'happy') + S(610, LENA, 'sleep', { L: [-80, -30] }) + say(280, 30, 240, 140, coffee(-54, 8, .8) + txt('+', 14, 18, 50, '#8b96aa') + sugar(70, 12, .9), 0) },
        { en: 'But Daniel takes the salt.', de: 'Aber Daniel nimmt das Salz.', he: 'אבל דניאל לוקח את המלח.', pic: () => bar(coffee(360, 300, 1.1)) + fig(230, 250, 1.05, DANIEL, 'happy', { R: [112, -40] }) + at(362, 205, salt(0, 0, 1.1), 1, 160) + [[352, 246], [366, 258], [358, 270], [372, 240]].map(p => ci(p[0], p[1], 3.5, '#fff')).join('') + sugar(560, 316, 1) + que(620, 180, 100) },
        { en: 'Lena drinks.', de: 'Lena trinkt.', he: 'לנה שותה.', pic: () => cafe() + table(384, 400, 1.2, 200) + fig(384, 280, 1.2, LENA, 'happy', { L: [-30, -44], R: [30, -44] }) + coffee(384, 210, .95) + steam(384, 160, .8) },
        { en: 'Oh no! Now she is awake!', de: 'Oh nein! Jetzt ist sie wach!', he: 'אוי לא! עכשיו היא ערה!', pic: () => cafe() + S(384, LENA, 'surp', { L: [-110, -100], R: [110, -100] }, 1.15, 262) + bang(170, 220, 150) + bang(600, 220, 150) + at(150, 420, coffee(0, 0, .9), 1, 70) }
      ],
      q: { en: 'What is in the coffee?', de: 'Was ist im Kaffee?', he: 'מה יש בקפה?' }, a: [{ en: 'Salt.', de: 'Salz.', he: 'מלח.' }, { en: 'Sugar.', de: 'Zucker.', he: 'סוכר.' }, { en: 'Milk.', de: 'Milch.', he: 'חלב.' }], k: { de: 'Salz', he: 'מלח' }, m: { de: { oh: '' }, he: { 'אוי': '' } },
      pic: () => cafe() + table(384, 380, 1.3, 220) + coffee(384, 300, 1.9) + sugar(180, 330, 1.2) + salt(590, 320, 1.3) + que(384, 190, 120)
    }
  };
};
