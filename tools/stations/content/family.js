// Talk about your family
module.exports = K => {
  const { street, home, cafe, table, sofa, fig, S, dog, dhead, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, heart, coffee, que, bang, no, txt, star, warm, rug, GREEN, BLUE, RED, GOLD, TEAL, PURP, ORG, STEEL, WOOD, MIA, TOM, NOA, DANIEL, LENA, GRANNY, GRANDAD } = K;
  const bust = (L, m = 'happy', k = .7, x = 0, y = 0) => at(x, y, `<g ${clip(re(-74, -90, 148, 146, 0, '#000'))}>` + fig(0, 92, 1, L, m, { L: 0, R: 0 }) + '</g>', k);
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const MOM = { t: RED, h: '#4a2e24', girl: 1 }, DAD = { t: GREEN, h: '#6b625a' }, SIS = { t: ORG, h: '#3a2620', girl: 1 };   // Mia's parents and her sister
  // a photo: its edge is what cuts the people off
  const photo = (x, y, w, h, s, r = 0, k = 1) => at(x, y, drop(re(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 8, '#fff')) + `<g ${clip(re(-w / 2, -h / 2, w, h, 3, '#000'))}>` + re(-w / 2, -h / 2, w, h, 0, lin(['#bfe6f7', '#fdf0cf'])) + s + '</g>', k, r);
  return {
    lines: [
      { en: 'This is my family.', de: 'Das ist meine Familie.', he: 'זאת המשפחה שלי.', m: { de: { meine: 'mein' } }, pic: () => home('day', { noframe: 1, nowin: 1 }) + photo(440, 220, 470, 300, fig(-170, 60, .8, DAD, 'happy') + fig(-60, 66, .8, MOM, 'big') + fig(170, 60, .8, GRANDAD, 'happy') + fig(66, 74, .78, GRANNY, 'big') + fig(0, 140, .62, MIA, 'big')) + S(110, MIA, 'big', { R: [96, -30] }) },
      { en: 'These are my parents.', de: 'Das sind meine Eltern.', he: 'אלה ההורים שלי.', m: { de: { meine: 'mein' } }, pic: () => street('day', 2) + S(150, MIA, 'big', { R: [100, -20] }) + S(400, DAD, 'happy', { R: [80, 20] }, 1.02, 264) + S(560, MOM, 'big', { L: [-80, 20], R: [90, -80] }, 1.02, 264) + at(480, 130, heart(0, 0, .45, '#ef3f57')) },
      { en: "Noa is Tom's daughter.", de: 'Noa ist Toms Tochter.', he: 'נועה היא הבת של תום.', pic: () => street('day', 1) + S(290, TOM, 'love', { R: [86, 60] }, 1.1, 256) + fig(470, 306, .82, NOA, 'big', { legs: 1, L: [-104, 0], R: [86, -90] }) + at(390, 130, heart(0, 0, .5, '#ef3f57')) },
      { q: { en: 'Do you have a brother?', de: 'Hast du einen Bruder?', he: 'יש לך אח?' }, a: { en: 'No, I have a sister.', de: 'Nein, ich habe eine [Schwester].', he: 'לא, יש לי [אחות].' }, pic: () => cafe() + S(130, DANIEL, 'happy', { R: [80, -50] }) + right(130, 190, 116, bust(K.P.BOY, 'happy', .62, -34, 10) + why(48)) + S(640, MIA, 'big', { L: [-110, 20] }) + photo(450, 274, 130, 150, fig(0, 40, .82, SIS, 'big'), -5) },
      { q: { en: 'Is that your father?', de: 'Ist das dein Vater?', he: 'זה אבא שלך?' }, a: { en: "Yes, and that's my mother.", de: 'Ja, und das ist meine [Mutter].', he: 'כן, וזאת [אמא] שלי.' }, m: { de: { meine: 'mein' } }, pic: () => home('eve', { noframe: 1, nowin: 1 }) + photo(260, 150, 170, 200, fig(0, 60, 1.05, DAD, 'happy'), -3) + photo(500, 150, 170, 200, fig(0, 60, 1.05, MOM, 'big'), 3) + fig(110, 350, .78, LENA, 'think', { legs: 1, R: [80, -80] }) + que(196, 330, 90) + fig(620, 350, .78, MIA, 'big', { legs: 1, L: [-90, -80] }) }
    ],
    story: {
      t: { en: "Tom's son", de: 'Toms Sohn', he: 'הבן של תום' },
      s: [
        { en: '"Do you have children, Tom?"', de: '„Hast du Kinder, Tom?“', he: '"יש לך ילדים, תום?"', pic: () => cafe() + S(180, DANIEL, 'happy', { R: [80, -40] }) + right(180, 190, 116, bust(K.P.KID, 'happy', .5, -52, 14) + bust(K.P.BOY, 'happy', .5, 6, 14) + why(62, 56)) + S(590, TOM, 'happy', {}) },
        { en: '"Yes, a daughter and a son."', de: '„Ja, eine Tochter und einen Sohn.“', he: '"כן, בת ובן."', pic: () => cafe() + S(130, DANIEL, 'big', {}, .88, 290) + S(560, TOM, 'love', { L: [-80, -60], R: [80, -60] }, 1.05, 262) + left(550, 220, 130, at(-60, 4, heart(0, 0, .46, '#f3719f')) + txt('+', 0, 18, 54, '#8b96aa') + at(60, 4, heart(0, 0, .46, '#3f8ee6'))) },
        { en: { de: '"My daughter\'s name is Noa."', he: '"My daughter is Noa."' }, de: '„Meine Tochter heißt Noa.“', he: '"הבת שלי היא נועה."', pic: () => cafe() + S(120, DANIEL, 'happy', {}, .88, 290) + fig(384, 300, .88, NOA, 'big', { legs: 1, L: [-90, -80], R: [90, -80] }) + S(620, TOM, 'big', { L: [-130, 20] }) },
        { en: '"And your son?"', de: '„Und dein Sohn?“', he: '"והבן שלך?"', pic: () => cafe() + S(250, DANIEL, 'think', { R: [40, -30] }, 1.05, 262) + right(256, 200, 124, bust({ t: STEEL, h: '#8b96aa', s: ['#dfe4ee', '#b8c2d1'] }, 'happy', .68, -36, 10) + why(52)) + S(620, TOM, 'wink', {}, 1, 266) },
        { en: '"Woof!" says Max.', de: '„Wuff!“, sagt Max.', he: '"הב!" אומר מקס.', pic: () => cafe() + dog(384, 300, 1.4, 'big') + at(384, 130, heart(0, 0, .5, '#ef3f57')) + S(120, DANIEL, 'surp', { L: [-70, -90], R: [70, -90] }, .9, 286) + S(650, TOM, 'big', { L: [-150, 40] }, .95, 272) }
      ],
      q: { en: { de: "What is the son's name?", he: 'Who is the son?' }, de: 'Wie heißt der Sohn?', he: 'מי הבן?' }, a: [{ en: 'Max.', de: 'Max.', he: 'מקס.' }, { en: 'Noa.', de: 'Noa.', he: 'נועה.' }, { en: 'Daniel.', de: 'Daniel.', he: 'דניאל.' }], k: { de: 'Max', he: 'מקס' }, m: { de: { wuff: '', meine: 'mein' }, he: { 'הב': '' } },
      pic: () => cafe() + S(384, TOM, 'love', { L: [-100, 30], R: [100, 30] }, 1, 266) + que(170, 330, 200) + que(600, 330, 200, BLUE)
    }
  };
};
