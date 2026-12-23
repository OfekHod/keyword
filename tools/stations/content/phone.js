// Call someone
module.exports = K => {
  const { fc, street, home, bedroom, cafe, room, wall, half, fig, S, dog, at, say, thinkB, que, bang, dots, txt, re, ci, ln, lin, sh, drop, mob, phone, table, sofa, clock, heart, star, notes, sweat, door, INK, RED, BLUE, GOLD, TEAL, PURP, PINK, GREEN, ORG, WHITE, MIA, TOM, LENA, NOA, BEN, DANIEL, GRANNY } = K;
  const MUM = { t: RED, h: '#5a3424', girl: 1, bun: 1 };
  // on the phone: the phone at the ear
  const call = (x, L, m, o = {}, k = .95, y = 268) => S(x, L, m, Object.assign({ R: [50, -70] }, o), k, y) + mob(x + 54 * k, y - 90 * k, .42, '', 8);
  const callL = (x, L, m, o = {}, k = .95, y = 268) => S(x, L, m, Object.assign({ L: [-50, -70] }, o), k, y) + mob(x - 54 * k, y - 90 * k, .42, '', -8);
  const keys = () => re(-80, -156, 160, 312, 0, lin(['#eaf6fb', '#c9e4f0'])) + [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => ci(-48 + (i % 3) * 48, -60 + Math.floor(i / 3) * 50, 20, '#fff') + txt(n, -48 + (i % 3) * 48, -51 + Math.floor(i / 3) * 50, 26, INK)).join('') + ci(0, 108, 24, '#4fc05a') + ln('M-9 104q9 14 18 0', '#fff', 7);
  const ring = (x, y, k = 1, c = '#8f66e8') => at(x, y, ln('M-70 -40Q-92 0 -70 40M-96 -58Q-128 0 -96 58M70 -40Q92 0 70 40M96 -58Q128 0 96 58', c, 9), k);
  const plain = (a, b) => room(a, b);
  return {
    lines: [
      { en: { de: 'I would like to call my mother.', he: 'I want to call my mum.' }, de: 'Ich möchte meine Mutter anrufen.', he: 'אני רוצה להתקשר לאמא.', m: { de: { meine: 'mein' } }, pic: () => home('day', { nowin: 1, noframe: 1 }) + S(200, LENA, 'happy', { R: [90, -10] }) + mob(306, 232, .6, '', 6) + thinkB(370, 30, 300, 260, at(0, 40, fig(0, 34, .95, MUM, 'happy', { L: 0, R: 0 })) + at(100, -60, heart(0, 0, .3, '#ef3f57')), 280, 160) },
      { en: 'Daniel is still on the phone.', de: 'Daniel telefoniert noch.', he: 'דניאל עדיין מדבר בטלפון.', m: { he: { 'מדבר': 'לדבר' } }, pic: () => cafe() + call(470, DANIEL, 'big', { L: [-90, -20] }) + say(530, 30, 150, 110, dots(0, 0, 1.2, '#8f66e8'), 1) + S(230, TOM, 'meh', { L: [-60, 50] }) + clock(90, 220, 54, 11, 0) },
      { en: { de: 'The call is for you!', he: 'You have a phone call!' }, de: 'Der Anruf ist für dich!', he: 'יש לך טלפון!', pic: () => home('day', { nowin: 1, noframe: 1 }) + S(190, TOM, 'happy', { R: [120, -20] }) + mob(330, 226, .85, ci(0, -14, 24, '#4fc05a') + ln('M-9 -18q9 14 18 0', '#fff', 7), 6) + ring(330, 220, .8) + S(590, NOA, 'surp', { L: [-80, -70], R: [60, -80] }, .78, 304) },
      { en: { de: 'My mother likes talking on the phone.', he: 'My mum likes talking on the phone.' }, de: 'Meine Mutter telefoniert gern.', he: 'אמא שלי אוהבת לטלפן.', m: { de: { Meine: 'mein' } }, pic: () => home('eve', { noframe: 1 }) + call(340, MUM, 'love', { L: [-80, -60] }, 1.08, 246) + at(210, 100, heart(0, 0, .4, '#ef3f57')) + clock(110, 210, 60, 10, 0) },
      { en: { de: 'I have a new phone.', he: 'I have a new mobile phone.' }, de: 'Ich habe ein neues Telefon.', he: 'יש לי טלפון נייד חדש.', m: { he: { 'חדש': 'חדש' } }, pic: () => street('day', 2) + phone(480, 256, 1.05, keys(), 8) + S(200, BEN, 'big', { R: [130, -30], L: [-80, -90] }) + star(330, 90, 20, '#ffc53a') + star(640, 130, 26, '#ffc53a') },
      { en: 'Thank you, goodbye!', de: 'Danke, auf Wiederhören!', he: 'תודה, להתראות!', pic: () => half(plain('#ffe9c9', '#ffd9a8') + call(170, MIA, 'big', { L: [-90, -96] }), plain('#e3edf5', '#c7d8e6') + callL(610, BEN, 'big', { R: [90, -96] })) + at(384, 300, drop(ci(0, 0, 54, '#ef4b45', 'stroke="#fff" stroke-width="6"')) + ln('M-24 8q24 -24 48 0', '#fff', 14)) },
      { q: { en: 'What is your phone number?', de: 'Wie ist deine Telefonnummer?', he: 'מה מספר הטלפון שלך?' }, a: { en: 'Five, three, eight.', de: 'Fünf, [drei], [acht].', he: 'חמש, [שלוש], [שמונה].' }, pic: () => street('day', 3) + S(190, DANIEL, 'happy', { R: [90, 0] }) + mob(294, 240, .66, '', 6) + que(180, 100, 90) + S(580, MIA, 'big', { L: [-70, -50] }) + say(330, 24, 200, 130, txt('538', 0, 28, 76, '#2f8f45'), 0) },
      { q: { en: 'Can you say that again?', de: 'Können Sie das noch einmal sagen?', he: 'אתה יכול להגיד את זה עוד פעם?' }, a: { en: { de: 'Gladly, the number is five.', he: 'Sure, the number is five.' }, de: '[Gern], die [Nummer] ist fünf.', he: '[בטח], [המספר] הוא חמש.' }, pic: () => half(plain('#dff3ee', '#c5e8df') + call(170, GRANNY, 'think', { L: [-50, -80] }) + que(300, 130, 90), plain('#ffe9c9', '#ffd9a8') + callL(610, TOM, 'big') + say(420, 20, 130, 130, txt('5', 0, 34, 96, '#2f8f45'), 0)) }
    ],
    story: {
      t: { en: "Mia's number", de: 'Mias Nummer', he: 'המספר של מיה' },
      s: [
        { en: 'Ben calls Mia.', de: 'Ben ruft Mia an.', he: 'בן מתקשר למיה.', pic: () => home('day', { nowin: 1, noframe: 1 }) + call(240, BEN, 'big', { L: [-80, 40] }) + thinkB(380, 40, 260, 220, at(0, 14, fc(MIA, 'happy', .95)), 330, 170) },
        { en: '"Hello?" says a woman.', de: '„Hallo?“, sagt eine Frau.', he: '"הלו?" אומרת אישה.', pic: () => half(plain('#ffe9c9', '#ffd9a8') + call(180, BEN, 'surp', { L: [-80, -60] }), plain('#e8dcf6', '#d3c0ec') + callL(600, GRANNY, 'happy') + que(470, 130, 90)) },
        { en: '"That is not Mia\'s number!" says Ben.', de: '„Das ist nicht Mias Nummer!“, sagt Ben.', he: '"זה לא המספר של מיה!" אומר בן.', pic: () => home('day', { nowin: 1, noframe: 1 }) + S(230, BEN, 'scared', { L: [-60, -90], R: [120, -20] }) + phone(470, 270, .95, keys(), 6) + K.no(620, 160, 62, 14) + sweat(310, 150, 1) },
        { en: { de: 'But they talk on the phone for an hour!', he: 'But they talk for an hour!' }, de: 'Aber sie telefonieren eine Stunde!', he: 'אבל הם מדברים שעה!', pic: () => half(plain('#ffe9c9', '#ffd9a8') + call(170, BEN, 'big', { L: [-90, -80] }), plain('#e8dcf6', '#d3c0ec') + callL(610, GRANNY, 'big', { R: [90, -80] })) + clock(384, 150, 84, 4, 0) + at(384, 330, heart(0, 0, .6, '#ef3f57')) },
        { en: '"That is my granny!" says Mia.', de: '„Das ist meine Oma!“, sagt Mia.', he: '"זאת סבתא שלי!" אומרת מיה.', pic: () => home('eve', { nowin: 1, noframe: 1 }) + call(250, GRANNY, 'big', { L: [-80, 20] }) + S(560, MIA, 'surp', { L: [-130, -20], R: [80, -90] }) + bang(420, 170, 120) + dog(400, 420, .55, 'sly') },
        { en: 'Now Granny calls Ben every day.', de: 'Jetzt ruft Oma Ben jeden Tag an.', he: 'עכשיו סבתא מתקשרת לבן כל יום.', pic: () => bedroom('day') + S(300, BEN, 'sleep', { R: [100, -20] }, 1.02, 258) + mob(430, 236, 1, at(0, 8, fc(GRANNY, 'big', .6)), 6) + ring(430, 230, .95) + clock(110, 130, 58, 7, 0) }
      ],
      q: { en: 'Who is the woman?', de: 'Wer ist die Frau?', he: 'מי האישה?' }, a: [{ en: "Mia's granny.", de: 'Mias Oma.', he: 'סבתא של מיה.' }, { en: { de: "Ben's mother.", he: "Ben's mum." }, de: 'Bens Mutter.', he: 'אמא של בן.' }, { en: 'Lena.', de: 'Lena.', he: 'לנה.' }], k: { de: 'Oma', he: 'סבתא' }, m: { de: { ruft: 'anrufen', meine: 'mein' }, he: { 'בן': '', 'לבן': '' } },
      pic: () => half(plain('#ffe9c9', '#ffd9a8') + call(180, BEN, 'think'), plain('#8a90c0', '#5f659a') + que(576, 330, 220))
    }
  };
};
