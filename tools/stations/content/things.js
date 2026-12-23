// Say where things are
module.exports = K => {
  const { street, home, bedroom, room, hall, table, desk, door, win, curtains, rug, fig, S, dog, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, gloss, coffee, steam, heart, que, bang, no, ok, txt, star, warm, many, arrowG, cross, GREEN, BLUE, RED, GOLD, TEAL, PURP, ORG, PINK, WOOD, BROWN, MIA, TOM, NOA, DANIEL, LENA, BEN, GRANNY, GRANDAD } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const den = (n = 'day', s = '') => home(n, { noframe: 1, nowin: 1 }) + s;
  const chair = (x, y, k = 1) => at(x, y, sh(0, 124, 74, 11) + ln('M-46 10V120M46 10V120', '#6b4326', 13) + ln('M-52 -4V-120M52 -4V-120', '#8a5a36', 13) + drop(re(-60, -132, 120, 26, 9, lin(WOOD)) + re(-48, -88, 96, 18, 7, lin(WOOD))) + re(-48, -52, 96, 18, 7, lin(WOOD)) + drop(re(-66, -8, 132, 28, 10, lin(WOOD))), k);
  // a bed on high legs: there is room under it
  const highbed = (x, y, k = 1, c = BLUE) => at(x, y, sh(0, 168, 250, 14) + re(-240, -96, 24, 264, 8, lin(WOOD)) + re(216, -20, 24, 188, 8, lin(WOOD)) + re(-220, 10, 440, 46, 8, '#f4ead8') + re(-222, 48, 444, 20, 5, lin(WOOD)) + re(-206, -34, 130, 54, 24, lin(['#fff', '#dfe4ee'])) + pa('M-90 0Q60 -36 220 -6V50H-90Q-106 20 -90 0z', lin(c)) + pa('M-90 0Q-74 14 -84 30Q-60 16 -52 -8z', '#fff', 'opacity=".5"'), k);
  const cupboard = (x, y, k = 1, inn = '') => at(x, y, sh(0, 6, 150, 13) + drop(re(-130, -330, 260, 334, 8, lin(WOOD))) + re(-114, -314, 228, 302, 4, lin(['#6d4326', '#4a2c18'])) + `<g ${clip(re(-114, -314, 228, 302, 4, '#000'))}>` + inn + '</g>' + pa('M-130 -330L-206 -306V24L-130 4z', lin(['#d99a5e', '#a5673a'])) + pa('M130 -330L206 -306V24L130 4z', lin(['#c98a52', '#94592f'])) + ci(-194, -140, 7, '#ffd24a') + ci(194, -140, 7, '#ffd24a'), k);
  const OPA = Object.assign({}, GRANDAD, { spec: 0 }), specs = (y = -136) => at(0, y, ln('M-34 0H34', '#5a4a6a', 4) + ci(-18, 0, 15, '#dff4fb') + ci(18, 0, 15, '#dff4fb') + `<circle cx="-18" r="15" fill="none" stroke="#e23c6a" stroke-width="6"/><circle cx="18" r="15" fill="none" stroke="#e23c6a" stroke-width="6"/>`);   // his glasses, up in his hair
  const opa = (x, m, a = {}, k = 1, y = 268) => fig(x, y, k, OPA, m, Object.assign({ legs: 1, top: specs() }, a));
  const pair = (x, y, k = 1) => at(x, y, specs(0), k);
  return {
    lines: [
      { en: 'The coffee is on the table.', de: 'Der Kaffee ist auf dem Tisch.', he: 'הקפה על השולחן.', pic: () => den() + table(384, 330, 1.3, 210) + coffee(384, 262, 1.7) + arrowG(384, 80, .9, 90) },
      { en: 'Max is under the bed.', de: 'Max ist unter dem Bett.', he: 'מקס מתחת למיטה.', pic: () => bedroom('day') + highbed(330, 274, 1.12) + dog(270, 392, .92, 'sly', 'lie') + S(690, NOA, 'think', { L: [-60, -20] }, .7, 324) },
      { en: 'There is a chair there.', de: 'Da ist ein Stuhl.', he: 'יש שם כיסא.', pic: () => den() + S(180, MIA, 'big', { R: [120, -20], L: [-60, 50] }, 1.02, 266) + arrowG(370, 246, .9, 0) + chair(560, 320, 1.25) },
      { q: { en: 'Where is Noa?', de: 'Wo ist Noa?', he: 'איפה נועה?' }, a: { en: 'In the wardrobe!', de: 'Im [Schrank]!', he: '[בארון]!' }, pic: () => den() + cupboard(510, 446, 1.05, fig(0, -160, .86, NOA, 'big', { legs: 1, L: [-80, -70], R: [80, -70] })) + S(140, TOM, 'think', { R: [70, -50] }) + right(140, 124, 104, que(0, 32, 88)) },
      { q: { en: 'Who is there at the window?', de: 'Wer ist da am Fenster?', he: 'מי שם בחלון?' }, a: { en: 'Granny!', de: '[Oma]!', he: '[סבתא]!' }, pic: () => den() + drop(re(394, 66, 292, 272, 8, '#fff')) + `<g ${clip(re(408, 80, 264, 244, 3, '#000'))}>` + street('day', 2) + fig(540, 262, 1.15, GRANNY, 'big', { L: [-70, 60], R: [80, -84] }) + '</g>' + ln('M540 80V120', '#fff', 1) + re(382, 330, 316, 18, 6, '#f3ede2') + S(170, LENA, 'surp', { R: [70, -50] }) + right(170, 124, 104, que(0, 32, 88)) }
    ],
    story: {
      t: { en: "Grandpa's glasses", de: 'Opas Brille', he: 'המשקפיים של סבא' },
      s: [
        { en: '"Where are my glasses?"', de: '„Wo ist meine Brille?“', he: '"איפה המשקפיים שלי?"', pic: () => den() + opa(270, 'think', { L: [-90, 0], R: [70, -40] }, 1.12, 256) + say(350, 14, 230, 130, pair(-40, 0, 1.2) + why(62), 1) },
        { en: 'On the table? No.', de: 'Auf dem Tisch? Nein.', he: 'על השולחן? לא.', pic: () => den() + table(500, 370, 1.2, 190) + coffee(430, 322, .9) + K.book(570, 340, .8) + opa(210, 'meh', { R: [104, 40] }, 1, 268) + no(500, 220, 44, 12) },
        { en: 'Under the bed? No.', de: 'Unter dem Bett? Nein.', he: 'מתחת למיטה? לא.', pic: () => bedroom('day') + highbed(480, 274, 1, PURP) + dog(420, 384, .8, 'surp', 'lie') + g(opa(150, 'sad', { L: [-50, 60], R: [90, 60] }, 1, 268), 'rotate(8 150 470)') + no(500, 180, 44, 12) },
        { en: { de: 'At the door? No.', he: 'By the door? No.' }, de: 'An der Tür? Nein.', he: 'ליד הדלת? לא.', pic: () => hall() + door(520, 420, 1.45, GREEN) + opa(250, 'cry', { L: [-80, -20], R: [104, -10] }, 1, 268) + no(694, 210, 44, 12) },
        { en: '"There! On your head!"', de: '„Da! Auf dem Kopf!“', he: '"שם! על הראש!"', pic: () => den() + opa(470, 'surp', { L: [-70, -70], R: [30, -128] }, 1.15, 262) + warm(470, 104, 90, .9) + pair(470, 105, 1.3) + arrowG(330, 104, .9, 0) + fig(170, 296, .9, NOA, 'big', { legs: 1, L: [-60, 40], R: [92, -100] }) }
      ],
      q: { en: 'Where are the glasses?', de: 'Wo ist die Brille?', he: 'איפה המשקפיים?' }, a: [{ en: 'On his head.', de: 'Auf dem Kopf.', he: 'על הראש.' }, { en: 'On the table.', de: 'Auf dem Tisch.', he: 'על השולחן.' }, { en: 'Under the bed.', de: 'Unter dem Bett.', he: 'מתחת למיטה.' }], k: { de: 'Kopf', he: 'הראש' }, m: { de: { meine: 'mein' } },
      pic: () => den() + say(270, 40, 230, 150, pair(0, 0, 2), 1) + que(590, 260, 190) + fig(170, 268, 1, OPA, 'think', { legs: 1 })
    }
  };
};
