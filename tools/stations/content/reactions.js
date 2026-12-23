// Show what you feel (Hebrew only)
module.exports = K => {
  const { room, home, bedroom, street, beach, view, fig, S, fc, dog, dhead, at, g, say, thinkB, ln, pa, re, el, ci, sh, drop, lin, rad, clip, star, sun, cloud, heart, notes, que, bang, many, clock, sofa, mob, bed, tear, zz, warm, no, suitcase, alarm, medal, phone, W, H, MIA, TOM, LENA, BEN, GRANNY, GRANDAD, DANIEL, NOA, WOOD, RED, BLUE, GREEN, GOLD, PURP, PINK, TEAL, ORG, STEEL } = K;
  const cone = (x, y, k = 1, n = 1) => at(x, y, pa('M-24 0H24L0 70z', lin(['#f0b45e', '#c67a2e'])) + ln('M-14 6L8 42M14 6L-6 40', '#a85c1e', 3) + many(n, i => ci(i % 2 ? 9 : -5, -12 - i * 34, 27, rad([PINK, GREEN, GOLD, BLUE][i % 4]))), k);
  const bone = (x, y, k = 1, r = 0) => at(x, y, ln('M-30 0H30', '#fff2d8', 15) + [[-36, -9], [-36, 9], [36, -9], [36, 9]].map(p => ci(p[0], p[1], 11, '#fff2d8')).join(''), k, r);
  const isleT = (o = '') => beach() + K.umbrella(150, 300, 1.05, RED) + o;
  return {
    lines: [
      { en: 'Grandma is so proud of Mia!', he: 'סבתא כל כך גאה במיה!', pic: () => home('day', { noframe: 1, nowin: 1 }) + warm(500, 230, 240) + S(500, MIA, 'big', { L: [-60, 60], R: [80, -100] }) + at(500, 300, medal(star(0, 0, 60, '#e8951c')), .3) + S(230, GRANNY, 'love', { L: [-40, -30], R: [40, -30] }) + at(360, 120, heart(0, 0, .5, '#ef3f57')) + star(620, 120, 20, '#ffc53a') + star(400, 210, 13, '#ffc53a') },
      { en: 'Noa is shy and stands behind Tom.', he: 'נועה מתביישת ועומדת מאחורי תום.', pic: () => street('day', 1) + fig(462, 336, .8, NOA, 'shy', { legs: 1, L: [-66, 10], R: [30, -60] }) + S(384, TOM, 'happy', { L: [-90, -60] }, 1.02, 262) + S(150, GRANDAD, 'big', { R: [90, -70] }, .92, 284) },
      { en: 'Lena suffers every morning.', he: 'לנה סובלת כל בוקר.', pic: () => bedroom('day') + bed(300, 360, 1.15, at(-120, -40, fig(0, 40, .9, LENA, 'sick', { L: [-54, -84], R: [54, -84] })), TEAL) + alarm(620, 330, 1.3, 6, 0) + ln('M530 270l-26 -16M524 320h-30M712 270l26 -16', '#ef4b45', 9) },
      { en: 'What a lovely smile!', he: 'איזה חיוך יפה!', pic: () => home('day', { noframe: 1, nowin: 1 }) + warm(384, 260, 300) + dog(384, 210, 1.7, 'happy') + pa('M326 272Q384 330 442 272Q428 322 384 322T326 272z', '#fff', 'stroke="#2a1c14" stroke-width="6" stroke-linejoin="round"') + ln('M350 288V304M372 294V314M396 294V314M418 288V304', '#2a1c14', 3) + star(160, 150, 26, '#ffc53a') + star(610, 150, 26, '#ffc53a') + star(650, 330, 16, '#ffc53a') + star(120, 330, 16, '#ffc53a') },
      { q: { en: 'Are you crying?', he: 'אתה בוכה?' }, a: { en: "No, they're tears of laughter!", he: 'לא, אלה [דמעות] של צחוק!' }, pic: () => home('eve', { noframe: 1, nowin: 1 }) + sofa(480, 370, .95, PURP) + fig(480, 270, 1.05, TOM, 'big', { L: [-20, 50], R: [20, 50] }) + tear(420, 180, 1.8) + tear(540, 180, 1.8) + tear(404, 224, 1.4) + tear(556, 224, 1.4) + S(150, MIA, 'surp', { R: [80, -30] }) + mob(620, 330, .6, `<g transform="scale(.5)">${dhead('sly')}</g>`, 10) },
      { q: { en: 'Are you jealous of me?', he: 'אתה מקנא בי?' }, a: { en: 'Yes! Your ice cream is bigger.', he: 'כן! ה[גלידה] שלך יותר גדולה.' }, pic: () => beach() + fig(210, 300, .92, NOA, 'big', { legs: 1, R: [96, -10] }) + cone(302, 250, 1.1, 4) + S(560, TOM, 'sad', { L: [-86, -10] }) + cone(474, 230, .62, 1) }
    ],
    story: {
      t: { en: 'No need to worry!', he: 'לא צריך לדאוג!' },
      s: [
        { en: 'Tom goes on holiday, and Ben looks after Max.', he: 'תום נוסע לחופשה, ובן שומר על מקס.', pic: () => street('day', 2) + S(620, TOM, 'happy', { L: [-60, 60], R: [60, -90] }) + suitcase(520, 400, .8) + S(170, BEN, 'big', { R: [60, -90] }) + dog(320, 370, .85, 'happy') },
        { en: '"No need to worry!" says Ben.', he: '"לא צריך לדאוג!" אומר בן.', pic: () => street('day', 2) + S(230, BEN, 'big', { R: [90, -60], L: [-90, -40] }, 1.05, 262) + dog(480, 350, 1, 'big') + say(310, 24, 150, 120, K.ok(0, 0, 1), 1) },
        { en: 'But Tom worries every evening.', he: 'אבל תום דואג כל ערב.', pic: () => beach({ n: 'eve' }) + S(230, TOM, 'scared', { L: [-50, -70], R: [50, -70], hat: 'straw' }) + thinkB(370, 40, 330, 220, dog(-60, 10, .62, 'sad') + tear(-104, 20, 1.2) + que(80, 40, 100), 300, 180) },
        { en: 'So Ben sends him a photo.', he: 'אז בן שולח לו תמונה.', pic: () => beach({ n: 'eve' }) + S(170, TOM, 'surp', { R: [100, -20], hat: 'straw' }) + phone(470, 256, 1.2, re(-80, -156, 160, 312, 0, '#8f66e8') + at(0, 0, drop(re(-60, -50, 120, 100, 8, '#fff')) + que(0, 32, 80)), 6) + ln('M590 120l24 -16M600 160h30M590 200l24 14', '#fff', 9) },
        { en: 'Max is on the sofa with a mountain of bones.', he: 'מקס על הספה עם הר של עצמות.', pic: () => home('night', { noframe: 1 }) + sofa(384, 330, 1.25, TEAL) + dog(270, 300, 1.1, 'big') + many(10, i => bone(430 + (i % 4) * 44 + (i > 3 ? 22 : 0) + (i > 7 ? 24 : 0), 356 - (i > 3 ? 28 : 0) - (i > 7 ? 28 : 0), .72, (i * 37) % 50 - 25)) },
        { en: 'Now Tom is glad, and also a bit jealous.', he: 'עכשיו תום שמח, וגם קצת מקנא.', pic: () => beach({ n: 'eve' }) + S(384, TOM, 'think', { L: [-20, 40], R: [60, -60], hat: 'straw' }, 1.05, 268) + thinkB(480, 30, 240, 180, sofa(0, 20, .4, TEAL) + dog(-20, 0, .4, 'big'), 440, 190) + say(110, 60, 150, 120, at(0, 0, bone(0, 0, 1, -20)) + que(50, 0, 40), 0) }
      ],
      m: { he: { 'שמח': 'לשמוח', 'לחופשה': 'חופשה' } },
      q: { en: 'How is Max?', he: 'מה שלום מקס?' }, a: [{ en: 'Very well!', he: 'טוב מאוד!' }, { en: 'He is sad.', he: 'הוא עצוב.' }, { en: 'He is ill.', he: 'הוא חולה.' }], k: { he: 'טוב' },
      pic: () => beach({ n: 'eve' }) + S(170, TOM, 'think', { hat: 'straw' }) + dog(500, 300, 1.2, 'sly') + que(500, 180, 130)
    }
  };
};
