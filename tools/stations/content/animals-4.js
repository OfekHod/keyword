// Spot small and flying animals
module.exports = K => {
  const { S, fig, say, at, ln, pa, el, re, ci, g, sh, lin, rad, many, drop, sun, cloud, heart, que, bang, tear, zz, home, bedroom, bed, table, cafe, coffee, room, flower, note$, chair, clip, notes, txt, clock, TOM, NOA, MIA, LENA, BEN, GRANNY, RED, GREEN, BLUE, WOOD, WATER, PINK, TEAL, W, H } = K;
  const A = require('./animals-2.js').parts(K), { park, tr, sky, stone } = require('./nature.js').parts(K);
  const sea = (y = 300, o = '') => sky() + sun(660, 74, 30) + cloud(180, 80, 1.1, '#fff') + re(0, y, W, H - y, 0, lin(['#4fb4e2', '#1f6fae'])) + many(9, i => ln(`M${i * 96 - 10} ${y + 26 + i % 3 * 46}q16 -9 32 0t32 0`, '#fff', 5, 'opacity=".55"')) + o;
  const tank = (x, y, k, inn = '', o = '') => at(x, y, sh(0, 104, 190, 14) + re(-172, -96, 344, 196, 12, lin(['#c4ecfb', '#6cc0ea']), 'opacity=".95"') + pa('M-172 60Q-60 40 40 62T172 56V88Q172 100 160 100H-160Q-172 100 -172 88z', '#f0d090') + ln('M-130 66q-14 -30 0 -56t0 -46M-108 66q14 -24 0 -46M132 66q14 -30 0 -56', '#4c9a45', 9) + inn + ci(70, -40, 6, '#fff', 'opacity=".7"') + ci(84, -64, 4, '#fff', 'opacity=".7"') + `<rect x="-172" y="-112" width="344" height="212" rx="12" fill="none" stroke="#dff2fb" stroke-width="9"/>` + ln('M-150 -84V60', '#fff', 9, 'opacity=".6"') + o, k);
  const perch = (x, y) => at(x, y, re(-90, 0, 180, 13, 6, lin(WOOD)) + re(-7, 0, 14, 250, 5, '#8a5a30') + el(0, 250, 60, 13, '#6d4024'));
  const beachChair = (x, y, k = 1) => at(x, y, re(-60, -110, 16, 220, 5, lin(WOOD)) + re(-60, 10, 130, 18, 5, lin(WOOD)) + re(54, 20, 14, 90, 4, '#8a5029') + re(-56, -100, 100, 74, 8, lin(TEAL)) + re(-46, 20, 14, 90, 4, '#8a5029'), k);
  return {
    lines: [
      { en: 'The eagle flies high above the mountain.', he: 'הנשר עף גבוה מעל ההר.', pic: () => sky('#6fbcf0', '#eaf7fb') + cloud(120, 330, 1.2, '#fff') + cloud(680, 300, 1.2, '#fff') + pa('M120 512L384 280L650 512z', lin(['#b9c8dc', '#7f97b5'])) + pa('M320 336L384 280L450 338L416 352L384 330L350 354z', '#fff') + pa('M0 470Q200 420 384 460T768 450V512H0z', lin(['#a9d968', '#6cb24a'])) + A.eagle(384, 160, 1.15, -6) },
      { en: 'The whale is big, and the ant is small.', he: 'הלווייתן גדול, והנמלה קטנה.', pic: () => sea(300) + A.whale(330, 270, 1.05) + pa('M0 380H768V512H0z', 'none') + pa('M480 512Q560 400 768 396V512z', lin(['#ffe9b8', '#eabf78'])) + A.ant(660, 420, .5) },
      { en: 'The frog is eating a fly.', he: 'הצפרדע אוכלת זבוב.', pic: () => park() + el(384, 440, 300, 50, lin(WATER)) + el(300, 430, 150, 30, '#4a9a40') + A.frog(300, 330, 1.45) + ln('M318 332Q430 330 520 232', '#ff7f98', 13) + ci(520, 230, 13, '#ff7f98') + A.fly(536, 218, 1.05) },
      { en: 'The bee and the butterfly love flowers.', he: 'הדבורה והפרפר אוהבים פרחים.', pic: () => park() + many(7, i => flower(60 + i * 110, 380 + i % 2 * 30, ['#ff7b6b', '#fff', '#c39bff', '#ff8fb3'][i % 4], 3.2)) + A.bee(250, 240, 1.25) + A.butterfly(520, 230, 1.25, 10) + at(384, 120, heart(0, 0, .5, '#ef3f57')) },
      { en: 'The mosquito does not let me sleep!', he: 'היתוש לא נותן לי לישון!', pic: () => bedroom('night') + bed(330, 380, 1.3, at(-126, -8, fig(0, 60, .84, BEN, 'angry', { L: 0, R: 0 })), BLUE) + A.mosquito(420, 190, 1.35) + ln('M520 150q20 -20 40 0t40 0t40 0', '#ffe27a', 7) + clock(80, 90, 44, 3, 0) },
      { en: 'A pigeon is sitting on my chair.', he: 'יונה יושבת על הכיסא שלי.', pic: () => K.street('day', 1) + beachChair(420, 370, 1.15) + A.pigeon(420, 292, 1.05) + S(150, TOM, 'surp', { R: [90, -20] }, .98, 268) + coffee(238, 246, .55) },
      { q: { en: 'Is that a shark?', he: 'זה כריש?' }, a: { en: 'No, it is only a dolphin!', he: '[לא], זה רק [דולפין]!' }, pic: () => sea(330) + A.dolphin(430, 230, 1.15, -14) + ln('M590 370q-10 -40 -40 -50M620 370q0 -40 16 -56M300 380q10 -30 -4 -50', '#dff4fd', 9) + pa('M0 430Q140 400 250 512H0z', lin(['#ffe9b8', '#eabf78'])) + S(110, BEN, 'scared', { L: [-46, -90], R: [46, -90] }, .86, 288) + say(170, 20, 170, 110, A.shark(0, 6, .34) , 1) },
      { q: { en: 'Is the spider dangerous?', he: 'העכביש מסוכן?' }, a: { en: 'No, but it is on your head!', he: '[לא], אבל הוא על ה[ראש] שלך!' }, m: { he: { 'שלך': 'שלך' } }, pic: () => home('day', { noframe: 1 }) + S(260, TOM, 'surp', { L: [-70, -30], R: [70, -30] }, 1.05, 268) + A.spider(262, 96, 1.15) + S(590, MIA, 'big', { L: [-100, -50] }, .98, 268) }
    ],
    story: {
      t: { en: 'The parrot wants it too', de: '', he: 'גם התוכי רוצה' },
      s: [
        { en: 'Noa buys an aquarium for her turtle.', he: 'נועה קונה אקווריום לצב שלה.', pic: () => room('#dff3ee', '#c5e8df', '#b98357', '#80532f') + drop(re(60, 130, 648, 14, 4, lin(WOOD))) + many(6, i => at(120 + i * 106, 92, ci(0, 0, 36, '#bfe6f8', 'stroke="#fff" stroke-width="5"') + A.fish(0, 6, .42))) + tank(430, 330, 1.05, A.turtle(-10, 26, .9)) + re(200, 440, 460, 80, 6, lin(WOOD)) + S(130, NOA, 'big', { R: [96, -30] }, .8, 300) + note$(214, 270, .6, -10) },
        { en: "Granny's parrot sees that.", he: 'התוכי של סבתא רואה את זה.', pic: () => home('day', { nowin: 1, noframe: 1 }) + perch(230, 280) + A.parrot(230, 184, 1.05, 'happy') + ln('M310 150L420 220', '#e23c6a', 8, 'stroke-dasharray="2 20"') + table(560, 420, .9, 230) + tank(560, 320, .85, A.turtle(-10, 26, .9)) },
        { en: '"Me too! Me too!" he shouts.', he: '"גם אני! גם אני!" הוא צועק.', pic: () => home('day', { nowin: 1, noframe: 1 }) + perch(300, 330) + A.parrot(300, 230, 1.3, 'big', { up: 1 }) + bang(500, 170, 150) + bang(600, 200, 120) + bang(110, 190, 110) + S(660, GRANNY, 'surp', {}, .8, 300) },
        { en: 'He flies straight into the water!', he: 'הוא עף ישר למים!', pic: () => home('day', { nowin: 1, noframe: 1 }) + table(480, 430, 1, 270) + tank(480, 330, 1, A.turtle(40, 30, .8)) + g(A.parrot(0, 0, .95, 'surp', { up: 1 }), 'translate(420 180) rotate(150)') + ln('M100 110Q240 40 350 110', '#fff', 11, 'stroke-dasharray="2 22"') + [[340, 210], [560, 190], [610, 230], [300, 250], [520, 150]].map(p => tear(p[0], p[1], 2)).join('') },
        { en: 'Now the parrot is wet, and the turtle laughs.', he: 'עכשיו התוכי רטוב, והצב צוחק.', pic: () => home('day', { nowin: 1, noframe: 1 }) + table(384, 420, 1.2, 300) + tank(520, 316, .9, A.turtle(-20, 26, 1, 'big')) + A.parrot(200, 284, 1.05, 'surp', { wet: 1 }) + el(200, 408, 80, 13, '#7cc8ee', 'opacity=".8"') + S(690, NOA, 'big', {}, .001, 300) }
      ],
      q: { en: 'Who flies into the water?', he: 'מי עף למים?' }, a: [{ en: 'The parrot.', he: 'התוכי.' }, { en: 'The turtle.', he: 'הצב.' }, { en: 'The dog.', he: 'הכלב.' }], k: { he: 'התוכי' },
      m: { he: {} },
      pic: () => home('day', { nowin: 1, noframe: 1 }) + table(384, 420, 1.1, 280) + tank(384, 316, 1.1, que(0, 50, 140)) + [[200, 190], [560, 180], [384, 160]].map(p => tear(p[0], p[1], 2)).join('')
    }
  };
};
