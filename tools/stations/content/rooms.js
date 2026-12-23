// Furnish a room
module.exports = K => {
  const { home, bedroom, door, win, table, sofa, bed, rug, frame, dark, warm, S, fc, fig, at, say, sh, drop, el, ci, re, pa, ln, lin, rad, clip, many, path, knock, lines, bulb, txt, que, book, seaPic, street, arrowG, MIA, TOM, WOOD, TEAL, RED, PURP, BLUE, GREEN, GOLD, PINK, ORG, WHITE } = K;
  const shelf = (x, y, k = 1) => at(x, y, sh(0, 4, 116, 13) + drop(re(-104, -256, 208, 256, 6, lin(WOOD))) + many(3, r => re(-92, -244 + r * 81, 184, 70, 3, '#6d4024') + many(6, i => { const h = 44 + (i * 7 + r * 5) % 17; return re(-84 + i * 28, -174 + r * 81 - h, 22, h, 3, lin([RED, TEAL, GOLD, BLUE, PURP, GREEN, PINK][(i + r * 2) % 7], 0)) + re(-84 + i * 28, -166 + r * 81 - h, 22, 6, 0, '#fff', 'opacity=".6"'); })), k);
  const flamp = (x, y, k = 1, on = 1) => at(x, y, (on ? ci(0, -250, 150, rad([['#fff3b0@.75', 0], ['#fff3b0@0', 1]], .5, .5, .5)) : '') + sh(0, 4, 50, 9) + el(0, 0, 44, 10, '#6b5442') + re(-5, -240, 10, 240, 3, '#8a6f58') + pa('M-62 -214L-38 -296H38L62 -214z', lin(ORG)) + el(0, -214, 62, 10, on ? '#fff3b8' : '#c9843c'), k);
  const tlamp = (x, y, k = 1) => at(x, y, el(0, 0, 34, 9, '#6b5442') + re(-6, -60, 12, 60, 4, '#8a6f58') + pa('M-52 -52L-30 -118H30L52 -52z', lin(ORG)) + el(0, -52, 52, 9, '#fff3b8'), k);
  const flat = (o = '', n) => home('day', { noframe: 1, nowin: n }) + door(130, 430, 1.2, GREEN) + o;
  const wide = o => home('day', { noframe: 1, nowin: 1 }) + door(130, 430, 1.2, GREEN) + win(400, 60, 280, 236, 'day') + o;
  const inWin = (m, a) => `<g ${clip('<rect x="380" y="0" width="330" height="302"/>')}>` + fig(560, 262, 1.02, MIA, m, a) + '</g>' + re(382, 300, 316, 18, 5, '#f3ede2');
  return {
    lines: [
      { en: 'The sofa is in the living room.', de: 'Das Sofa steht im Wohnzimmer.', he: 'הספה בסלון.', m: { de: { steht: 'stehen' } }, pic: () => home('day') + rug(384, 462, 330, TEAL) + sofa(384, 366, 1.12, PURP) + flamp(690, 440, .92) },
      { en: 'There is only a bed in the bedroom.', de: 'Im Schlafzimmer steht nur ein Bett.', he: 'בחדר השינה יש רק מיטה.', m: { de: { steht: 'stehen' }, he: { 'השינה': 'חדר שנה' } }, pic: () => bedroom('day') + bed(370, 352, 1.2, '', BLUE) },
      { en: 'I need more light.', de: 'Ich brauche mehr Licht.', he: 'אני צריך עוד אור.', pic: () => home('night', { noframe: 1 }) + dark(.34) + warm(300, 330, 190, .5) + S(280, TOM, 'meh', { L: [-46, 50], R: [46, 50], front: book(0, 46, 1.2, 0, RED) }, 1.02, 264) + say(390, 40, 210, 170, bulb(-34, 6, .62) + txt('+', 58, 30, 84, '#62b645'), 1) },
      { q: { en: 'Where do I put the lamp?', de: 'Wohin stelle ich die Lampe?', he: 'איפה לשים את המנורה?' }, a: { en: 'On the table.', de: 'Auf den [Tisch].', he: 'על [השולחן].' }, m: { de: { stelle: 'stellen' } }, pic: () => home('day', { nowin: 1 }) + table(560, 366, 1, 170) + S(230, TOM, 'think', { R: [104, -10] }, 1, 264) + tlamp(342, 262, 1.05) + path('M400 180Q490 130 550 250', '#8f66e8', 11) + pa('M528 244L574 238L556 282z', '#8f66e8') + que(560, 170, 110) },
      { q: { en: 'What is on the shelf?', de: 'Was steht im Regal?', he: 'מה יש על המדף?' }, a: { en: 'Lots of books.', de: 'Viele [Bücher].', he: 'הרבה [ספרים].' }, m: { de: { 'Bücher': 'Buch', steht: 'stehen' }, he: { 'ספרים': 'ספר~sefer' } }, pic: () => home('day', { nowin: 1, noframe: 1 }) + shelf(440, 446, 1.45) + S(150, MIA, 'think', { R: [70, -40] }, .98, 268) + que(690, 250, 130) },
      { en: 'I put the book on the table.', de: 'Ich lege das Buch auf den Tisch.', he: 'אני שם את הספר על השולחן.', m: { he: { 'שם': 'לשים', 'הספר': 'ספר~sefer' } }, pic: () => home('day', { noframe: 1 }) + table(480, 356, 1.1, 190) + S(230, TOM, 'happy', { R: [150, -4] }, 1, 264) + at(430, 270, book(0, 0, 1.35, -8, RED)) + arrowG(540, 250, .7, 90, GREEN) }
    ],
    story: {
      t: { en: 'The new sofa', de: 'Das neue Sofa', he: 'הספה החדשה' },
      s: [
        { en: 'Tom has new furniture for the living room.', de: 'Tom hat neue Möbel für das Wohnzimmer.', he: 'לתום יש רהיטים חדשים לסלון.', pic: () => flat(shelf(300, 420, .8) + sofa(560, 380, .72, RED) + flamp(690, 420, .85) + S(420, TOM, 'big', { L: [-86, -90], R: [86, -90] }, .98, 270)) },
        { en: 'He puts the sofa in front of the door.', de: 'Er stellt das Sofa vor die Tür.', he: 'הוא שם את הספה לפני הדלת.', pic: () => flat(sofa(190, 392, .8, RED) + S(476, TOM, 'happy', { L: [-108, 40], R: [-84, 66] }, .98, 270) + lines(590, 330, .9)) },
        { en: { de: 'A picture, a lamp, a shelf: great!', he: 'A picture, a lamp, a rug: great!' }, de: 'Ein Bild, eine Lampe, ein Regal: super!', he: 'תמונה, מנורה, שטיח: נהדר!', pic: () => home('day', { noframe: 1, nowin: 1 }) + door(130, 430, 1.2, GREEN) + rug(470, 456, 250, TEAL) + frame(270, 60, 210, 150, seaPic(190, 130)) + shelf(620, 410, .98) + flamp(300, 440, .9) + sofa(150, 396, .6, RED) + S(460, TOM, 'love', { L: [-86, -80], R: [80, -80] }, .94, 268) },
        { en: 'Mia is here, but Tom cannot open up.', de: 'Mia ist da, aber Tom kann nicht öffnen.', he: 'מיה פה, אבל תום לא יכול לפתוח.', pic: () => flat(knock(100, 220, .9) + knock(168, 180, .7) + sofa(190, 392, .8, RED) + say(210, 30, 170, 140, at(0, 4, fc(MIA, 'meh', .52)), 1) + S(520, TOM, 'scared', { L: [-84, -84], R: [84, -84] }, .98, 270)) },
        { en: { de: 'Now Mia always comes through the window.', he: 'Now Mia always comes in through the window.' }, de: 'Jetzt kommt Mia immer durch das Fenster.', he: 'עכשיו מיה נכנסת תמיד דרך החלון.', pic: () => wide(inWin('big', { L: [-96, -86], R: [90, 10] }) + sofa(150, 396, .7, RED) + S(300, TOM, 'shy', {}, .92, 280)) }
      ],
      q: { en: { de: 'How does Mia get into the flat?', he: 'How does Mia come in?' }, de: 'Wie kommt Mia in die Wohnung?', he: 'איך מיה נכנסת?' }, a: [{ en: 'Through the window.', de: 'Durch das Fenster.', he: 'דרך החלון.' }, { en: 'Through the door.', de: 'Durch die Tür.', he: 'דרך הדלת.' }, { en: { de: 'Not at all.', he: "She doesn't come in." }, de: 'Gar nicht.', he: 'היא לא נכנסת.' }], k: { de: 'Fenster', he: 'החלון' }, m: { he: { 'שם': 'לשים' } },
      pic: () => wide('') + S(300, MIA, 'think', {}, .98, 270) + que(130, 300, 130) + que(540, 240, 150)
    }
  };
};
