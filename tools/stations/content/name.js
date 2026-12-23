// Say your name
module.exports = K => {
  const { street, home, cafe, office, station, trainSide, fig, S, dog, dhead, at, g, say, thinkB, clip, re, ci, ln, pa, lin, drop, heart, coffee, que, bang, no, txt, star, warm, rug, arrowG, RED, GOLD, MIA, TOM, NOA, DANIEL, LENA } = K;
  const bust = (L, m = 'happy', k = .7, x = 0, y = 0) => at(x, y, `<g ${clip(re(-74, -90, 148, 146, 0, '#000'))}>` + fig(0, 92, 1, L, m, { L: 0, R: 0 }) + '</g>', k);   // head and shoulders
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0);   // what someone at x says, to the right or to the left of the head
  const badge = (x, y, k, s) => at(x, y, ln('M0 -62V-46', '#8b96aa', 10) + drop(re(-74, -50, 148, 124, 14, '#fff')) + re(-74, -50, 148, 26, 10, '#ef4b45') + s, k);   // a name badge: a face for the name
  const why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  return {
    lines: [
      { en: "I'm Mia.", de: 'Ich bin Mia.', he: 'אני מיה.', pic: () => street('day', 1) + S(330, MIA, 'big', { L: [-14, 26], R: [80, -70] }, 1.05, 262) + right(350, 190, 122, bust(MIA, 'happy', .7, 0, 10)) },
      { en: "You're Tom.", de: 'Du bist Tom.', he: 'אתה תום.', pic: () => street('day', 3) + S(200, MIA, 'happy', { R: [112, -20] }) + arrowG(370, 246, .9, 0) + S(560, TOM, 'big', { L: [-60, 60] }, 1.05, 262) + right(200, 180, 118, bust(TOM, 'happy', .68, 0, 10)) },
      { en: 'My name is Lena.', de: 'Mein Name ist Lena.', he: 'שמי לנה.', pic: () => office() + S(270, LENA, 'happy', { L: [-60, 70], R: [118, -14] }, 1.08, 262) + badge(520, 240, 1.7, bust(LENA, 'happy', .62, 0, 34)) },
      { en: 'Nice to meet you, Mia!', he: 'נעים מאוד, מיה!', pic: () => street('day', 4) + S(250, TOM, 'big', { R: [128, 20] }, 1.05, 262) + S(520, MIA, 'big', { L: [-128, 20] }, 1.05, 262) + at(385, 160, heart(0, 0, .6, '#ef3f57')) },
      { q: { en: "What's your name?", de: 'Wie heißt du?', he: 'מה שמך?' }, a: { en: { de: "I'm called Tom.", he: 'My name is Tom.' }, de: 'Ich [heiße] Tom.', he: '[שמי] תום.' }, pic: () => street('day', 2) + S(150, MIA, 'happy', { R: [70, -50] }) + right(150, 124, 104, que(0, 32, 88)) + S(590, TOM, 'big', { L: [-80, -40], R: [16, 30] }) + left(590, 160, 112, bust(TOM, 'happy', .64, 0, 10)) },
      { q: { en: 'Are you Lena?', de: 'Bist du Lena?', he: 'את לנה?' }, a: { en: "No, I'm Mia.", de: 'Nein, [ich] bin Mia.', he: 'לא, [אני] מיה.' }, m: { he: { 'את': 'את' } }, pic: () => cafe() + S(150, TOM, 'think', { R: [80, -30] }) + right(150, 190, 116, bust(LENA, 'happy', .62, -34, 10) + why(52)) + S(600, MIA, 'happy', { L: [-70, -60], R: [14, 26] }) + left(600, 124, 104, no(0, 0, 32, 10)) },
      { q: { en: 'Is your name Daniel?', de: 'Heißen Sie Daniel?', he: 'שמך דניאל?' }, a: { en: 'Yes, my name is Daniel.', de: 'Ja, mein [Name] ist Daniel.', he: 'כן, [השם] שלי דניאל.' }, m: { de: { Sie: 'Sie' }, he: { 'השם': 'שם~shem', 'שמך': 'מה שמך~ma shimcha' } }, pic: () => office({ n: 'eve' }) + K.desk(430, 356, 340, 160) + fig(150, 262, 1, K.GRANNY, 'happy', { legs: 1, R: [80, -30] }) + right(150, 190, 116, bust(DANIEL, 'happy', .62, -34, 10) + why(52)) + at(0, 0, fig(600, 262, 1, DANIEL, 'happy', { L: [-70, 40], R: [16, 30] }) + K.desk(430, 356, 340, 160)) + badge(480, 304, .8, bust(DANIEL, 'happy', .62, 0, 34)) }
    ],
    story: {
      t: { en: "And what's your name?", de: 'Und wie heißt du?', he: 'ומה השם שלך?' },
      s: [
        { en: { de: "Hello, I'm Mia!", he: "Hi, I'm Mia!" }, de: 'Hallo, ich bin Mia!', he: 'היי, אני מיה!', pic: () => street('day', 0) + S(210, MIA, 'big', { L: [-14, 26], R: [92, -92] }) + S(500, TOM, 'happy', {}) + dog(650, 366, .85, 'happy') },
        { en: { de: "I'm Tom. And your name?", he: "I'm Tom. And what's your name?" }, de: 'Ich bin Tom. Und dein Name?', he: 'אני תום. ומה השם שלך?', pic: () => street('day', 0) + S(180, MIA, 'surp', { L: [-50, -20], R: [50, -20] }) + S(430, TOM, 'big', { L: [-14, 26], R: [104, 40] }) + dog(610, 340, 1.05, 'up') + say(450, 14, 124, 104, que(0, 32, 88), 1) },
        { en: '"Woof!" says the dog.', de: '„Wuff!“, sagt der Hund.', he: '"הב!" אומר הכלב.', pic: () => street('day', 0) + dog(330, 270, 1.55, 'woof') + say(430, 60, 180, 130, bang(0, 36, 104), 1) + S(110, MIA, 'surp', { R: [60, -60] }, .8, 306) },
        { en: '"Hello, Woof!" says Mia.', de: '„Hallo, Wuff!“, sagt Mia.', he: '"שלום, הב!" אומרת מיה.', pic: () => street('day', 0) + S(230, MIA, 'big', { L: [-60, 60], R: [96, -80] }, 1.05, 262) + dog(560, 330, 1.15, 'meh') + right(236, 210, 116, at(-40, 8, g(dhead('happy'), 'scale(.72)')) + bang(58, 32, 90)) },
        { en: 'No, no! My name is Max!', de: 'Nein, nein! Mein Name ist Max!', he: 'לא, לא! השם שלי מקס!', pic: () => street('day', 0) + dog(384, 268, 1.55, 'angry') + thinkB(490, 24, 240, 170, no(-52, 0, 36, 11) + at(48, 6, g(dhead('big'), 'scale(.8)')), 440, 210) + S(110, MIA, 'shy', {}, .8, 306) }
      ],
      q: { en: "What's the dog's name?", de: 'Wie heißt der Hund?', he: 'מה השם של הכלב?' }, a: [{ en: 'Max.', de: 'Max.', he: 'מקס.' }, { en: 'Woof.', de: 'Wuff.', he: 'הב.' }, { en: 'Tom.', de: 'Tom.', he: 'תום.' }], k: { de: 'Max', he: 'מקס' },
      m: { de: { wuff: '' }, he: { 'הב': '', 'השם': 'שם~shem' } },
      pic: () => street('day', 0) + dog(384, 300, 1.3, 'sly') + que(384, 170, 150) + S(120, MIA, 'think', {}, .84, 296) + S(648, TOM, 'happy', {}, .84, 296)
    }
  };
};
