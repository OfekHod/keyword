// Tell the time
module.exports = K => {
  const { street, home, bedroom, cafe, office, station, trainSide, half, door, table, desk, fig, S, dog, at, g, say, thinkB, clip, re, ci, el, ln, pa, lin, rad, sh, drop, gloss, digits, coffee, suitcase, mob, heart, que, bang, no, ok, txt, zz, sun, clock, many, lines, sweat, warm, hand, GREEN, BLUE, RED, GOLD, TEAL, PURP, ORG, WOOD, STEEL, MIA, TOM, NOA, DANIEL, LENA, BEN, GRANNY } = K;
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  const den = (n = 'day', s = '') => home(n, { noframe: 1, nowin: 1 }) + s;
  const bench = (x, y, k = 1) => at(x, y, sh(0, 62, 170, 12) + re(-160, -70, 320, 22, 6, lin(WOOD)) + re(-160, -40, 320, 22, 6, lin(WOOD)) + re(-168, 0, 336, 24, 6, lin(WOOD)) + re(-140, 22, 16, 40, 3, '#5b6680') + re(124, 22, 16, 40, 3, '#5b6680') + re(-140, -74, 14, 80, 3, '#5b6680') + re(126, -74, 14, 80, 3, '#5b6680'), k);
  const track = (h, m, s = '', tr = '') => station(tr) + re(0, 330, 768, 66, 0, lin(['#a9b4c2', '#8a96a8'])) + ln('M0 366H768', '#5b6680', 7) + ln('M384 60V92', '#4f6480', 8) + clock(384, 150, 64, h, m) + s;   // the platform with its clock
  const nap = (x, m = 'sleep') => bench(x, 412, .9) + fig(x, 312, .92, LENA, m, { L: [-50, 60], R: [50, 60] }) + re(x - 48, 402, 42, 28, 12, '#3a4870') + re(x + 6, 402, 42, 28, 12, '#34406a') + re(x - 44, 412, 32, 56, 12, '#3a4870') + re(x + 12, 412, 32, 56, 12, '#34406a') + el(x - 28, 474, 25, 10, '#5a3a26') + el(x + 32, 474, 25, 10, '#5a3a26') + suitcase(x + 150, 412, .72, RED);
  return {
    lines: [
      { en: "It's three o'clock.", de: 'Es ist drei Uhr.', he: 'השעה שלוש.', pic: () => street('day', 1) + clock(384, 236, 160, 3, 0) + S(110, MIA, 'happy', { R: [80, -50] }, .85, 294) },
      { en: "It's half past three.", de: 'Es ist halb vier.', he: 'השעה שלוש וחצי.', pic: () => cafe() + clock(384, 236, 160, 3, 30) + S(660, DANIEL, 'happy', { L: [-80, -50] }, .85, 294) },
      { en: "It's a quarter past three.", he: 'השעה שלוש ורבע.', pic: () => den() + clock(384, 236, 160, 3, 15) + S(110, TOM, 'happy', { R: [80, -50] }, .85, 294) },
      { en: "I've been waiting for an hour!", de: 'Ich warte schon eine Stunde!', pic: () => cafe() + fig(384, 286, 1, GRANNY, 'meh', { L: [-60, 40], R: [60, 40] }) + table(384, 402, 1.1, 180) + clock(170, 170, 78, 3, 0) + clock(600, 170, 78, 4, 0) + coffee(300, 370, .7, { empty: 1 }) },
      { en: "We don't have time!", de: 'Wir haben keine Zeit!', he: 'אין לנו זמן!', pic: () => street('day', 3) + clock(640, 130, 76, 8, 58) + g(S(250, TOM, 'scared', { L: [-90, 20], R: [96, -10] }), 'rotate(7 250 380)') + g(S(440, MIA, 'scared', { L: [-90, 20], R: [96, -10] }), 'rotate(7 440 380)') + lines(40, 300, 1) + sweat(330, 130, 1.1) },
      { en: 'Just a minute!', de: 'Nur eine Minute!', he: 'רק דקה!', pic: () => den('eve') + door(560, 420, 1.45, TEAL, { open: 1, s: '' }) + `<g ${clip(re(470, 100, 180, 320, 0, '#000'))}>` + S(566, LENA, 'happy', { L: [-50, -40], R: [40, -92] }, 1, 262) + '</g>' + K.dots(620, 90, .1) + S(180, MIA, 'meh', { L: [-30, 40], R: [30, 40] }, 1, 268) + clock(296, 120, 56, 7, 5) + say(380, 14, 130, 100, digits('1', 0, 32, 84, TEAL), 0) },
      { q: { en: 'What time is it?', de: 'Wie spät ist es?', he: 'מה השעה?' }, a: { en: "It's seven o'clock.", de: 'Es ist [sieben] Uhr.', he: 'השעה [שבע].' }, pic: () => street('eve', 2) + S(150, BEN, 'happy', { R: [70, -50] }) + right(150, 124, 104, que(0, 32, 88)) + S(600, GRANNY, 'happy', { L: [-80, -50] }) + left(600, 170, 136, clock(0, 0, 58, 7, 0)) },
      { q: { en: 'When are you coming?', de: 'Wann kommst du?', he: 'מתי אתה בא?' }, a: { en: "At eight o'clock.", de: '[Um] acht Uhr.', he: '[בשעה] שמונה.' }, pic: () => half(cafe() + S(170, LENA, 'happy', { R: [56, -70] }) + mob(226, 200, .38, '', 8) + say(220, 14, 124, 104, que(0, 32, 88), 1), street('day', 4) + S(610, TOM, 'big', { L: [-56, -70] }) + mob(552, 200, .38, '', -8) + say(410, 14, 160, 130, clock(0, 0, 54, 8, 0), 0)) }
    ],
    story: {
      t: { en: 'Lena and the train', de: 'Lena und der Zug', he: 'לנה והרכבת' },
      s: [
        { en: "The train comes at eight o'clock.", de: 'Der Zug kommt um acht Uhr.', he: 'הרכבת באה בשעה שמונה.', pic: () => track(7, 30) + S(170, LENA, 'happy', { R: [60, 40] }) + suitcase(280, 412, .8, RED) + K.thinkB(456, 180, 290, 190, trainSide(0, 32, .24, RED) + clock(0, -40, 38, 8, 0), 230, 190) },
        { en: { de: 'It\'s half past seven. "So early!"', he: 'It\'s half past seven. "It\'s early!"' }, de: 'Es ist halb acht. „So früh!“', he: 'השעה שבע וחצי. "מוקדם!"', pic: () => track(7, 30, nap(300, 'big') + bang(560, 250, 1)) + ok(470, 190, .7) },
        { en: '"Just five minutes ..."', de: '„Nur fünf Minuten ...“', he: '"רק חמש דקות..."', pic: () => track(7, 40, nap(384)) + zz(480, 220, 1.3, '#8f66e8') + say(170, 130, 150, 116, digits('5', 0, 34, 92, TEAL), 1) },
        { en: 'The train comes. Lena sleeps.', de: 'Der Zug kommt. Lena schläft.', he: 'הרכבת באה. לנה ישנה.', pic: () => station(trainSide(330, 240, .95, RED)) + clock(384, 60, 50, 8, 0) + nap(384) + zz(480, 230, 1.3, '#fff') },
        { en: { de: "Oh no! Nine o'clock! So late!", he: "Oh no! Nine! It's late!" }, de: 'Oh nein! Neun Uhr! So spät!', he: 'אוי לא! תשע! מאוחר!', pic: () => track(9, 0) + S(230, LENA, 'scared', { L: [-90, -96], R: [90, -96] }, 1.08, 258) + suitcase(110, 412, .72, RED) + bang(520, 330, 130) + trainSide(700, 330, .16, RED) + lines(560, 350, .4) }
      ],
      q: { en: 'When does the train come?', de: 'Wann kommt der Zug?', he: 'מתי הרכבת באה?' }, a: [{ en: "At eight o'clock.", de: 'Um acht Uhr.', he: 'בשעה שמונה.' }, { en: "At three o'clock.", de: 'Um drei Uhr.', he: 'בשעה שלוש.' }, { en: "At ten o'clock.", de: 'Um zehn Uhr.', he: 'בשעה עשר.' }], k: { de: 'acht', he: 'שמונה' }, m: { de: { oh: '' }, he: { 'אוי': '' } },
      pic: () => station(trainSide(470, 250, .9, RED)) + S(150, LENA, 'think', {}, .95, 276) + at(400, 190, drop(ci(0, 0, 92, '#fff')) + que(0, 48, 136))
    }
  };
};
