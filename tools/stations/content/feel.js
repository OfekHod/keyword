// Say how you feel
module.exports = K => {
  const { street, home, bedroom, cafe, table, fig, S, dog, at, say, thinkB, que, no, txt, re, ci, el, pa, ln, lin, sh, drop, coffee, glass, steam, sleepB, thermo, pizza, bread, sweat, heart, star, scarf, sun, many, bowl, door, lines, W, INK, WATER, RED, BLUE, GOLD, TEAL, ORG, GREEN, MIA, TOM, LENA, NOA, BEN, DANIEL } = K;
  const flake = (x, y, k = 1, c = '#6fb7ea') => at(x, y, [0, 60, 120].map(a => at(0, 0, ln('M0 -46V46M-13 -36L0 -24L13 -36M-13 36L0 24L13 36', c, 8), 1, a)).join(''), k);
  const snowy = () => street('eve', 2) + re(0, 390, W, 130, 0, lin(['#ffffff', '#cfe3f4'])) + many(46, i => ci((i * i * 61 + i * 37) % W, (i * 173 + i * i * 7) % 480, 4 + i % 4, '#fff'));
  const tea = (x, y, k) => coffee(x, y, k, { c: ['#fff6d8', '#f0cf86', '#c99a3a'] });
  return {
    lines: [
      { en: 'I am so happy today!', de: 'Ich bin heute so glücklich!', he: 'אני כל כך שמח היום!', pic: () => street('day', 1) + S(384, TOM, 'big', { L: [-96, -110], R: [96, -110] }, 1.08, 246) + at(210, 150, heart(0, 0, .6, '#ef3f57')) + at(560, 140, heart(0, 0, .7, '#ef3f57')) + star(130, 270, 24, '#ffc53a') + star(650, 270, 28, '#ffc53a') },
      { en: 'The tea is very hot!', de: 'Der Tee ist sehr heiß!', he: 'התה מאוד חם!', m: { he: { 'חם': 'חם', 'קר': 'קר' } }, pic: () => cafe() + fig(190, 270, 1, LENA, 'surp', { L: [-80, -80], R: [84, -50] }) + table(420, 386, 1.2, 210) + tea(450, 300, 1.6) + steam(420, 210, 1.5) + steam(480, 200, 1.5) + sweat(270, 150, 1) },
      { en: 'I am cold.', de: 'Mir ist kalt.', he: 'קר לי.', m: { he: { 'חם': 'חם', 'קר': 'קר' } }, pic: () => snowy() + S(384, MIA, 'scared', { L: [34, 26], R: [-34, 26] }, 1.08, 246) + flake(170, 190, 1.2) + flake(610, 210, 1.4) + ln('M270 200q-12 14 0 28t0 28M498 200q12 14 0 28t0 28', '#6fb7ea', 8) },
      { en: 'I am thirsty.', de: 'Ich habe Durst.', he: 'אני צמאה.', pic: () => street('day', 3) + S(520, MIA, 'silly', { L: [-30, -26] }) + sweat(575, 150, 1) + thinkB(130, 40, 250, 260, glass(0, 0, .72, .85, WATER), 460, 180) },
      { q: { en: { de: 'How are you?', he: 'How do you feel?' }, de: 'Wie geht es dir?', he: 'איך אתה מרגיש?' }, a: { en: 'Not good. I am sick.', de: 'Nicht [gut]. Ich bin [krank].', he: 'לא [טוב]. אני [חולה].' }, pic: () => bedroom('day') + sleepB(270, 330, 1.12, BEN, TEAL, 'sick') + thermo(150, 330, 10) + S(620, MIA, 'sad', { L: [-90, -20] }) + say(440, 26, 120, 100, que(0, 32, 82), 0) },
      { q: { en: 'Are you angry?', de: 'Bist du wütend?', he: 'אתה כועס?' }, a: { en: 'No, I am only hungry!', de: '[Nein], ich habe nur [Hunger]!', he: '[לא], אני רק [רעב]!' }, pic: () => home('day', { nowin: 1 }) + S(180, NOA, 'scared', { R: [60, -80] }, .74, 312) + S(420, TOM, 'angry', { L: [-30, 60], R: [30, 60] }) + say(490, 30, 220, 150, pizza(0, -4, 1), 1) },
      { q: { en: 'Is the coffee warm?', de: 'Ist der Kaffee warm?', he: 'הקפה חם?' }, a: { en: 'No, it is cold.', de: '[Nein], er ist [kalt].', he: '[לא], הוא [קר].' }, m: { he: { 'חם': 'חם', 'קר': 'קר' } }, pic: () => cafe() + fig(610, 270, 1, LENA, 'sad', { L: [-110, 0] }) + fig(150, 270, 1, DANIEL, 'think') + table(384, 386, 1.2, 220) + coffee(384, 296, 1.7, { cold: 1 }) + flake(340, 170, .8) + flake(420, 140, 1) }
    ],
    story: {
      t: { en: 'Why is Max sad?', de: 'Warum ist Max traurig?', he: 'למה מקס עצוב?' },
      s: [
        { en: 'Max is so sad. Why?', de: 'Max ist so traurig. Warum?', he: 'מקס כל כך עצוב. למה?', pic: () => home('day', { nowin: 1 }) + dog(330, 330, 1.05, 'sad') + que(480, 250, 150) + S(640, TOM, 'think', {}, .85, 290) },
        { en: 'Is he sick? No.', de: 'Ist er krank? Nein.', he: 'הוא חולה? לא.', pic: () => home('day', { noframe: 1 }) + dog(384, 330, 1.05, 'sad') + thermo(410, 354, -14) + S(180, TOM, 'think', { R: [100, 10] }) + say(490, 24, 210, 150, at(-34, 10, thermo(0, 0, -20), 2.2) + no(0, 0, 58, 12), 0) },
        { en: 'Is he thirsty? No.', de: 'Hat er Durst? Nein.', he: 'הוא צמא? לא.', pic: () => home('day', { nowin: 1 }) + dog(470, 330, 1.05, 'meh') + bowl(290, 420, .5, BLUE, '', WATER) + S(150, TOM, 'happy', { R: [70, 60] }) + dog(470, 330, 1.05, 'sad') + no(290, 310, 46, 12) },
        { en: 'Is he cold? No.', de: 'Ist ihm kalt? Nein.', he: 'קר לו? לא.', pic: () => home('day') + dog(384, 330, 1.1, 'sad', 'sit', { top: pa('M-46 -26Q-46 -84 0 -84Q46 -84 46 -26z', lin(RED)) + re(-54, -38, 108, 20, 10, '#fff') + ci(0, -88, 14, '#fff') }) + at(384, 330, scarf(GOLD), 1.05) + S(150, TOM, 'big', { R: [90, 20] }) + flake(600, 300, .8) + no(600, 300, 60, 13) },
        { en: 'Then Noa comes home.', de: 'Dann kommt Noa nach Hause.', he: 'ואז נועה באה הביתה.', pic: () => home('day', { nowin: 1, noframe: 1 }) + door(540, 440, 1.4, TEAL, { open: 1 }) + S(540, NOA, 'big', { L: [-86, -90], R: [70, -96] }, .74, 300) + dog(220, 330, 1.05, 'surp') + lines(610, 330, .1) },
        { en: 'Now Max is so happy!', de: 'Jetzt ist Max so glücklich!', he: 'עכשיו מקס כל כך שמח!', pic: () => home() + S(300, NOA, 'love', { R: [90, 40] }, .8, 300) + dog(450, 330, 1.05, 'big') + at(384, 120, heart(0, 0, .8, '#ef3f57')) + at(560, 180, heart(0, 0, .5, '#ef3f57')) + S(660, TOM, 'happy', {}, .85, 290) }
      ],
      q: { en: 'How does Max feel now?', de: 'Wie fühlt sich Max jetzt?', he: 'איך מקס מרגיש עכשיו?' }, a: [{ en: 'Happy.', de: 'Glücklich.', he: 'שמח.' }, { en: 'Sad.', de: 'Traurig.', he: 'עצוב.' }, { en: 'Sick.', de: 'Krank.', he: 'חולה.' }], k: { de: 'Glücklich', he: 'שמח' }, m: { de: { 'fühlt': 'sich fühlen', 'sich': 'sich fühlen' }, he: { 'חם': 'חם', 'קר': 'קר' } },
      pic: () => home('day', { nowin: 1 }) + dog(384, 330, 1.1, 'up') + que(384, 210, 150) + S(140, NOA, 'think', {}, .74, 312) + S(640, TOM, 'think', {}, .9, 278)
    }
  };
};
