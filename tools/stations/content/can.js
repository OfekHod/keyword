// Say what you can do
module.exports = K => {
  const { street, home, bedroom, beach, cafe, room, sofa, sleepB, fig, S, dog, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, gloss, ball, garland, lamp, clock, notes, moonNight, heart, que, bang, no, ok, txt, zz, star, sweat, warm, many, lines, FL, flower, W, GREEN, BLUE, RED, GOLD, TEAL, PURP, ORG, PINK, MIA, TOM, NOA, DANIEL, LENA, BEN } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const flag = (f, x, y, w = 110) => at(x, y, drop(re(-w / 2 - 3, -w * .3 - 3, w + 6, w * .6 + 6, 8, '#dfe5ee')) + `<g ${clip(re(-w / 2, -w * .3, w, w * .6, 6, '#000'))}>` + FL[f](-w / 2, -w * .3, w, w * .6) + '</g>');
  const fest = (s = '') => home('eve', { noframe: 1, nowin: 1 }) + garland(12) + s;
  const mike = (x, y, r = 0) => at(x, y, ln('M0 0V44', '#3a4256', 11) + ci(0, -8, 17, rad(['#f4f7fb', '#9aa6b8', '#5b6680'])), 1, r);
  // the ring Ben needs in the water: half of it goes behind him
  const ring = () => at(0, 44, el(0, 0, 94, 34, lin(['#ffcf7d', '#fb8f2c'])) + many(4, i => pa(`M${-84 + i * 48} -14l22 -6l6 34l-22 6z`, '#fff')));
  const mat = (m = 'sleep') => at(0, 0, el(384, 450, 190, 34, lin([TEAL[1], TEAL[2]])) + dog(340, 388, 1, m, 'lie'));
  return {
    lines: [
      { en: "I can't sleep.", de: 'Ich kann nicht schlafen.', he: 'אני לא יכול לישון.', pic: () => bedroom('night') + sleepB(310, 370, 1.12, TOM, BLUE, 'surp') + clock(330, 120, 66, 3, 0) + no(150, 190, 50, 12) + at(130, 206, zz(0, 0, .5)) },
      { en: 'Max can swim!', de: 'Max kann schwimmen!', he: 'מקס יודע לשחות!', pic: () => beach() + `<g ${clip(re(0, 0, 768, 300, 0, '#000'))}>` + dog(384, 258, 1.15, 'big', 'head') + '</g>' + ln('M290 300q24 -14 48 0t48 0t48 0t48 0', '#fff', 7) + ln('M230 270L170 250M540 270L600 250', '#fff', 8) + fig(130, 380, .56, NOA, 'big', { legs: 1, L: [-86, -90], R: [86, -90] }) },
      { en: 'Noa dances and sings.', de: 'Noa tanzt und singt.', he: 'נועה רוקדת ושרה.', pic: () => fest() + g(fig(384, 270, 1.02, NOA, 'big', { legs: 1, L: [-100, -80], R: [40, -34] }), 'rotate(-8 384 400)') + mike(436, 214, 24) + notes(180, 210, 1.4) + notes(560, 190, 1.4, '#e23c6a') + notes(600, 350, 1, '#2f8f45') },
      { q: { en: 'Can you swim?', de: 'Kannst du schwimmen?', he: 'אתה יודע לשחות?' }, a: { en: "No, I can't swim.", de: 'Nein, ich kann nicht [schwimmen].', he: 'לא, אני לא יודע [לשחות].' }, pic: () => beach() + S(150, LENA, 'happy', { R: [100, -30] }) + right(150, 124, 104, que(0, 32, 88)) + S(560, BEN, 'scared', { L: [-104, -20], R: [104, -20], front: ring() }) + left(560, 124, 104, no(0, 0, 34, 10)) },
      { q: { en: 'What are you doing there?', de: 'Was machst du da?', he: 'מה אתה עושה שם?' }, a: { en: "I'm playing with Max.", de: 'Ich [spiele] mit Max.', he: 'אני [משחק] עם מקס.' }, m: { he: { 'משחק': 'לשחק' } }, pic: () => street('day', 1) + S(110, MIA, 'happy', { R: [70, -50] }, .92, 282) + right(110, 120, 100, que(0, 32, 84)) + S(360, TOM, 'big', { L: [-80, -40], R: [100, -60] }) + ball(500, 170, 36, RED) + ln('M462 206Q474 188 480 184', '#fff', 6) + dog(620, 330, 1.05, 'big') },
      { q: { en: 'What language do you speak?', de: 'Welche Sprache sprichst du?', he: 'איזו שפה אתה מדבר?' }, a: { en: 'English, and a little Hebrew.', de: 'Englisch und [ein bisschen] Hebräisch.', he: '[אנגלית], וקצת עברית.' }, m: { de: { Englisch: '', 'Hebräisch': '' }, he: { 'מדבר': 'לדבר' } }, pic: () => cafe() + S(150, LENA, 'happy', { R: [70, -50] }) + right(150, 124, 104, que(0, 32, 88)) + S(610, DANIEL, 'happy', { L: [-80, -50] }) + left(610, 260, 124, flag('uk', -46, 0, 124) + flag('israel', 76, 14, 60)) }
    ],
    story: {
      t: { en: 'What can Max do?', de: 'Was kann Max?', he: 'מה מקס יודע לעשות?' },
      s: [
        { en: 'Tom can sing.', de: 'Tom kann singen.', he: 'תום יודע לשיר.', pic: () => fest() + S(384, TOM, 'big', { L: [-100, -60], R: [34, -28] }, 1.12, 254) + mike(428, 200, 20) + notes(180, 200, 1.4) + notes(560, 180, 1.5, '#e23c6a') + notes(590, 330, 1, '#2f8f45') },
        { en: 'Lena can dance.', de: 'Lena kann tanzen.', he: 'לנה יודעת לרקוד.', pic: () => fest() + g(S(384, LENA, 'big', { L: [-104, -100], R: [96, 20] }, 1.12, 250), 'rotate(10 384 420)') + ln('M214 330Q190 380 220 430M554 300Q584 350 560 410', '#fff', 9) + notes(140, 200, 1.1) + star(600, 190, 24, '#ffc53a') + star(650, 260, 16, '#ffc53a') },
        { en: 'Mia speaks three languages.', de: 'Mia spricht drei Sprachen.', he: 'מיה מדברת שלוש שפות.', pic: () => fest() + S(384, MIA, 'big', { L: [-90, -50], R: [90, -50] }, 1.08, 262) + say(80, 60, 190, 130, flag('germany', 0, 0, 124), 1) + say(500, 60, 190, 130, flag('uk', 0, 0, 124), 1) + say(520, 260, 190, 130, flag('israel', 0, 0, 124), 1) },
        { en: '"And what can Max do?"', de: '„Und was kann Max?“', he: '"ומה מקס יודע לעשות?"', pic: () => fest() + S(170, MIA, 'happy', { R: [90, 20] }, .95, 276) + right(174, 130, 106, que(0, 32, 90)) + dog(420, 330, 1.15, 'up') + S(660, LENA, 'happy', { L: [-90, 10] }, .95, 276) },
        { en: 'Max can sleep very well!', de: 'Max kann sehr gut schlafen!', he: 'מקס יודע לישון טוב מאוד!', pic: () => fest() + mat() + zz(405, 300, 1, '#8f66e8') + S(110, TOM, 'big', { L: [-80, -80], R: [80, -80] }, .84, 296) + S(572, MIA, 'big', {}, .84, 296) + S(676, LENA, 'love', {}, .84, 296) }
      ],
      q: { en: 'What can Max do well?', de: 'Was kann Max gut?', he: 'מה מקס יודע לעשות טוב?' }, a: [{ en: 'Sleep.', de: 'Schlafen.', he: 'לישון.' }, { en: 'Dance.', de: 'Tanzen.', he: 'לרקוד.' }, { en: 'Sing.', de: 'Singen.', he: 'לשיר.' }], k: { de: 'Schlafen', he: 'לישון' },
      pic: () => fest() + dog(384, 300, 1.3, 'sly') + que(180, 300, 170) + que(600, 300, 170, BLUE)
    }
  };
};
