// Eat falafel on the street
module.exports = K => {
  const { market, mstall, street, home, table, desk, fig, S, at, say, el, ci, re, pa, ln, lin, rad, sh, drop, gloss, bowl, tom, bottle, glass, steam, que, many, sweat, txt, no, MIA, TOM, LENA, NOA, BEN, RED, BLUE, WHITE, STEEL, BROWN, WATER } = K;
  const fal = (x, y, r = 15) => ci(x, y, r, rad(['#d99a4a', '#a8641f', '#6f3d10'])) + ci(x - r * .3, y - r * .2, r * .13, '#f0c27a') + ci(x + r * .3, y + r * .1, r * .12, '#5a8a2e') + ci(x, y + r * .45, r * .12, '#f0c27a');
  const pita = (x, y, k = 1, r = 0) => at(x, y, pa('M-58 -14q16 -34 36 -18q14 -26 36 -4q26 -20 44 20z', '#6fbf4a') + ci(-34, -22, 13, '#e2402f') + ci(38, -20, 13, '#e2402f') + fal(-14, -26, 18) + fal(16, -28, 18) + fal(0, -10, 16) + drop(pa('M-66 -14Q0 10 66 -14Q66 58 0 60Q-66 58 -66 -14z', lin(['#ffe9bf', '#ecc583', '#c9964a']))) + pa('M-40 -4q4 26 16 22q12 -2 6 -18z', '#fff6e0') + [[-30, 30], [10, 40], [34, 18], [20, 12]].map(p => el(p[0], p[1], 7, 4, '#c98f45', 'opacity=".55"')).join(''), k, r);
  const hummus = (x, y, k = 1) => at(x, y, sh(0, 44, 100, 10) + drop(el(0, 20, 104, 32, lin([BLUE[0], BLUE[2]]))) + el(0, 14, 90, 25, '#f0d9a0') + '<ellipse cx="0" cy="12" rx="62" ry="15" fill="none" stroke="#d9b974" stroke-width="8"/>' + el(0, 12, 34, 9, '#c9a62e') + [[-10, 8], [8, 6], [0, 14], [18, 13]].map(p => ci(p[0], p[1], 7, '#e8c67a')).join('') + ci(-56, 8, 4, '#d8402f') + ci(50, 4, 4, '#d8402f') + pa('M52 18q14 -12 24 0q-10 10 -24 0z', '#4f9f40'), k);
  const bur = (x, y, k = 1, r = 0) => at(x, y, sh(0, 46, 66, 8) + drop(pa('M-66 40Q-72 32 -8 -46Q0 -54 8 -46L68 32Q70 42 60 42z', lin(['#ffd98a', '#dd9a3c', '#a8641f']))) + ln('M-40 26L-4 -24M-12 30L10 -8M18 30L26 12', '#b9742a', 4, 'opacity=".6"') + [[-20, 10], [0, -10], [14, 14], [30, 26], [-34, 30], [-4, 26]].map(p => el(p[0], p[1], 4, 2.4, '#fff6dc')).join(''), k, r);
  const olive = (x, y, k = 1, c = ['#c9d86a', '#8a9a34', '#56641c']) => at(x, y, el(0, 0, 20, 16, rad(c), 'transform="rotate(-18)"') + ci(13, -5, 5, '#e2402f') + gloss(-6, -6, 5, 3), k);
  const salt = (x, y, k = 1, r = 0) => at(x, y, drop(re(-20, -30, 40, 72, 9, lin(['#ffffff', '#d5dbe6']))) + re(-20, -42, 40, 18, 6, '#8b96aa') + txt('S', 0, 20, 34, '#4a5470'), k, r);
  const chili = (x, y, k = 1, r = 0) => at(x, y, drop(pa('M-50 -18Q-56 -2 -30 14Q10 36 62 26Q24 16 8 -10Q-10 -34 -36 -30z', lin(RED))) + ln('M-46 -24Q-60 -30 -62 -46', '#4f9f40', 9) + gloss(-20, -10, 12, 4, 30), k, r);
  const tahini = (x, y, k = 1) => at(x, y, bowl(0, 0, .5, BROWN, '<path d="M-70 -14q60 -30 130 0q-50 24 -100 6" fill="none" stroke="#fffdf4" stroke-width="12" stroke-linecap="round"/>', ['#fbf0d2', '#ead3a0']), k);
  const SELL = { t: RED, h: '#3a2c22', beard: 1 };
  const tub = (x, f) => at(x, 22, many(4, f) + re(-34, -10, 68, 20, 5, lin(STEEL)));
  const goods = () => many(6, i => fal(-190 + i * 22, 20 - i % 2 * 4, 15)) + many(4, i => fal(-168 + i * 22, -4, 15)) + many(2, i => fal(-146 + i * 22, -26, 15)) + tub(0, i => ci(-22 + i * 15, -14, 12, '#e2402f')) + tub(82, i => ci(-22 + i * 15, -14, 13, i % 2 ? '#8fd05a' : '#6fbf4a')) + tub(164, i => olive(-24 + i * 16, -14, .7));
  const stand = (x, y, k, m, o) => mstall(x, y, k, fig(0, -46, .86, SELL, m || 'happy', o || {}), goods(), '#3f8ee6') + at(x, y + 100 * k, ci(0, 0, 56 * k, '#fff8e2') + pita(0, -4, .7 * k));
  const red = Object.assign({}, TOM, { s: ['#ff9a86', '#e2503f'] });
  const flame = (x, y, k = 1, r = 0) => at(x, y, pa('M0 30Q-34 20 -22 -14Q-14 -4 -10 -8Q-14 -44 10 -58Q8 -30 22 -16Q36 20 0 30z', lin(['#ff7a3a', '#ffc53a'])), k, r);
  return {
    lines: [
      { en: 'A falafel in a pita, please.', he: 'פלאפל בפיתה, בבקשה.', pic: () => market() + stand(510, 300, .95) + S(150, MIA, 'big', { R: [90, -30] }) + say(200, 24, 170, 130, pita(0, -6, .95), 1) },
      { en: 'The hummus here is very tasty.', he: 'החומוס פה טעים מאוד.', pic: () => street('day', 2) + fig(384, 256, 1.05, LENA, 'love', { L: [-90, 30], R: [90, -20] }) + table(384, 384, 1.25, 230) + hummus(384, 334, 1.6) + at(482, 214, pa('M-30 -10Q0 -30 30 -10Q26 26 0 30Q-26 26 -30 -10z', lin(['#ffe9bf', '#d9a85c'])) + el(-14, 22, 14, 8, '#f0d9a0')) },
      { en: 'I like tahini with a little salt.', he: 'אני אוהב טחינה עם קצת מלח.', pic: () => home('day', { nowin: 1 }) + fig(200, 270, 1, BEN, 'happy', { R: [150, -60] }) + desk(110, 372, 560, 130) + tahini(430, 320, 1.15) + salt(388, 170, 1.1, 130) + [[408, 226], [420, 246], [406, 262], [430, 270], [416, 284]].map(p => ci(p[0], p[1], 4, '#fff', 'stroke="#cfd6e2" stroke-width="1"')).join('') + pita(600, 330, .9) },
      { en: 'Noa is eating a warm burekas.', he: 'נועה אוכלת בורקס חם.', m: { he: { 'חם': 'חם' } }, pic: () => street('day', 4) + fig(384, 262, 1, NOA, 'big', { legs: 1, L: [-46, 10], R: [46, 10] }) + bur(384, 272, 1.2) + steam(300, 220, .9) + steam(470, 220, .9) },
      { q: { en: 'Do you want it spicy?', he: 'אתה רוצה חריף?' }, a: { en: 'Yes, but only a little!', he: '[כן], אבל רק [קצת]!' }, pic: () => market() + stand(500, 300, .95, 'happy', { L: [-110, -40] }) + chili(384, 220, 1.1, -10) + S(140, BEN, 'shy', { R: [80, -40] }) + say(190, 30, 150, 110, chili(0, 4, .42), 1) },
      { q: { en: 'What is in the salad?', he: 'מה יש בסלט?' }, a: { en: 'There are olives and tomatoes.', he: 'יש [זיתים] ו[עגבניות].' }, m: { he: { 'זיתים': 'זית', 'ועגבניות': 'עגבנייה' } }, pic: () => home('day', { nowin: 1, noframe: 1 }) + fig(160, 256, .98, MIA, 'think', {}) + desk(60, 372, 650, 130) + bowl(440, 300, 1, WHITE, many(9, i => pa(`M${-120 + i * 26} ${-6 - i % 3 * 10}q14 -46 44 -30q4 40 -44 30z`, i % 2 ? '#8fd05a' : '#4f9f40')) + tom(-80, -40, 1.3) + tom(10, -60, 1.4) + tom(90, -36, 1.3) + olive(-34, -52, 1.4) + olive(54, -56, 1.4) + olive(-14, -16, 1.4) + olive(48, -16, 1.4), ['#4f9f40', '#2f7d38']) + que(440, 180, 130) }
    ],
    story: {
      t: { en: 'Very, very spicy', he: 'מאוד מאוד חריף' },
      s: [
        { en: 'Tom and Lena are buying falafel.', he: 'תום ולנה קונים פלאפל.', pic: () => market() + stand(560, 296, .85) + S(120, LENA, 'happy', {}) + S(280, TOM, 'big', { R: [80, -40] }) },
        { en: '"Spicy?", asks the man.', he: '"חריף?" שואל האיש.', pic: () => market() + stand(500, 300, .98, 'happy', { L: [-100, -40], R: [110, -40] }) + chili(400, 210, 1.15) + S(150, TOM, 'think', {}) + que(220, 110, 110) },
        { en: '"Sure! A lot!", says Tom.', he: '"בטח! הרבה!" אומר תום.', pic: () => market() + S(230, TOM, 'big', { L: [-90, -100], R: [90, -80] }, 1.05, 262) + say(330, 24, 260, 180, chili(-60, -40, .75) + chili(70, -40, .75, 12) + chili(4, 6, .75, -8) + chili(70, 50, .75) + chili(-66, 50, .75, 10), 1) + S(650, LENA, 'surp', {}, .85, 292) },
        { en: 'He eats. His face is red!', he: 'הוא אוכל. הפנים שלו אדומות!', pic: () => street('day', 2) + fig(384, 290, 1.4, red, 'scared', { L: [-70, 40], R: [70, 40] }) + pita(384, 360, 1.25) + flame(270, 130, 1.3, -20) + flame(500, 130, 1.3, 20) + sweat(480, 200, 1.1) + sweat(270, 230, .9) },
        { en: 'Tom drinks water, juice and lemonade.', he: 'תום שותה מים, מיץ ולימונדה.', pic: () => street('day', 2) + fig(384, 270, 1.1, red, 'scared', { L: [-30, 20], R: [30, 20] }) + table(384, 400, 1.25, 230) + glass(384, 262, .4, .7, WATER) + glass(250, 346, .42, .2, ['#ffd27a', '#fb9a2c']) + glass(520, 346, .42, .9, ['#fff6b0', '#ffe04a']) + bottle(610, 348, .8) + bottle(164, 348, .8) },
        { en: '"Tasty! But tomorrow nothing spicy."', he: '"טעים! אבל מחר בלי חריף."', pic: () => street('eve', 2) + S(230, TOM, 'shy', { L: [-30, 40], R: [80, -50] }, 1.05, 262) + say(310, 40, 190, 140, chili(0, 4, .8) + no(0, 0, 56, 11), 1) + S(610, LENA, 'big', { L: [-30, 20], R: [30, 20] }) }
      ],
      q: { en: 'Why is Tom red?', he: 'למה תום אדום?' }, a: [{ en: 'The falafel is spicy.', he: 'הפלאפל חריף.' }, { en: 'The sun is hot.', he: 'השמש חמה.' }, { en: 'He is angry.', he: 'הוא כועס.' }], k: { he: 'חריף' },
      m: { he: { 'אוכל': 'לאכול', 'אדומות': 'אדום' } },
      pic: () => street('day', 2) + fig(270, 290, 1.35, red, 'scared', { L: [-80, -30], R: [80, -30] }) + que(560, 290, 210)
    }
  };
};
