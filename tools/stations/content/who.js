// Say who someone is
module.exports = K => {
  const { street, home, cafe, office, table, half, room, door, hall, fig, S, dog, dhead, at, g, say, clip, re, ci, el, ln, pa, lin, rad, sh, drop, heart, coffee, que, bang, no, txt, knock, arrowG, warm, rug, ball, GREEN, BLUE, BROWN, WOOD, RED, GOLD, STEEL, P, MIA, TOM, NOA, DANIEL, LENA } = K;
  const bust = (L, m = 'happy', k = .7, x = 0, y = 0) => at(x, y, `<g ${clip(re(-74, -90, 148, 146, 0, '#000'))}>` + fig(0, 92, 1, L, m, { L: 0, R: 0 }) + '</g>', k);
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0), why = (x = 0, s = 70) => txt('?', x, s * .36, s, '#8f66e8');
  // somebody in a coat and a hat behind the glass of the door: only a shadow
  const shadow = (x, y, k = 1) => at(x, y, pa('M-70 210V20Q-70 -30 -20 -40H20Q70 -30 70 20V210z', '#2b2f4a') + ci(0, -74, 42, '#2b2f4a') + pa('M-30 -92Q-62 -88 -60 -46Q-54 -28 -36 -40z', '#2b2f4a') + pa('M30 -92Q62 -88 60 -46Q54 -28 36 -40z', '#2b2f4a') + el(0, -108, 74, 12, '#2b2f4a') + pa('M-44 -110Q-42 -160 0 -160T44 -110z', '#2b2f4a') + pa('M-70 50L-92 120L-66 130z', '#2b2f4a'), k);
  const glass = (x, k = 1) => at(x, 420, re(-112, -360, 224, 362, 8, '#fff') + re(-98, -346, 196, 346, 4, lin(['#ffe9b0', '#f3c987'])) + `<g ${clip(re(-98, -346, 196, 346, 4, '#000'))}>` + shadow(0, -172, .98) + '</g>' + re(-98, -346, 196, 346, 4, '#fff', 'opacity=".18"') + pa('M-60 -346H-20L-70 0H-98V-90z', '#fff', 'opacity=".22"') + ci(80, -160, 9, rad(GOLD)), k);
  const hallway = (s = '') => room('#6b6f9e', '#8b87ad', '#6b5a7c', '#43395a', 400) + s;
  const hat = () => pa('M-74 -46Q0 -66 74 -46Q0 -30 -74 -46z', '#6b4326') + pa('M-46 -50Q-44 -104 0 -104T46 -50Q0 -60 -46 -50z', '#8a5a36') + ln('M-46 -56Q0 -66 46 -56', '#e8574d', 9);
  return {
    lines: [
      { en: { de: 'This is my friend Tom.', he: 'This is Tom, a friend of mine.' }, de: 'Das ist mein Freund Tom.', he: 'זה תום, חבר שלי.', pic: () => street('day', 1) + S(230, MIA, 'big', { R: [100, -20] }) + S(480, TOM, 'big', { R: [92, -92] }, 1.08, 258) + at(355, 150, heart(0, 0, .42, '#ef3f57')) },
      { en: { de: 'This is my friend Lena.', he: 'This is Lena, a friend of mine.' }, de: 'Das ist meine Freundin Lena.', he: 'זאת לנה, חברה שלי.', m: { de: { meine: 'mein' } }, pic: () => cafe() + S(230, MIA, 'big', { R: [100, -20] }) + S(500, LENA, 'happy', { R: [34, -10], L: [-34, -10] }, 1.08, 258) + coffee(504, 262, .72) + at(365, 170, heart(0, 0, .42, '#ef3f57')) },
      { en: { de: 'The child is Noa.', he: 'The girl is Noa.' }, de: 'Das Kind ist Noa.', he: 'הילדה היא נועה.', pic: () => street('day', 3) + S(140, TOM, 'happy', { R: [110, 40] }, 1.05, 262) + fig(384, 300, .88, NOA, 'big', { legs: 1, L: [-90, -70], R: [90, -70] }) + S(640, MIA, 'love', {}) },
      { q: { en: 'Who is the man?', de: 'Wer ist der Mann?', he: 'מי האיש?' }, a: { en: 'He is my friend.', de: 'Er ist mein [Freund].', he: 'הוא [חבר] שלי.' }, pic: () => cafe() + S(130, LENA, 'think', { R: [80, -40] }, .9, 284) + right(130, 124, 104, que(0, 32, 88)) + S(320, MIA, 'big', { R: [60, 40] }, .9, 284) + arrowG(450, 250, .8, 0) + S(600, DANIEL, 'happy', { L: [-34, 6], R: [80, -70] }, 1.08, 258) },
      { q: { en: 'Who is the woman?', de: 'Wer ist die Frau?', he: 'מי האישה?' }, a: { en: 'She is Lena.', de: '[Sie] ist Lena.', he: '[היא] לנה.' }, pic: () => street('day', 2) + S(120, DANIEL, 'think', { R: [80, -40] }, .9, 284) + right(120, 124, 104, que(0, 32, 88)) + S(310, TOM, 'happy', { R: [60, 40] }, .9, 284) + arrowG(445, 250, .8, 0) + S(600, LENA, 'happy', { R: [90, -80] }, 1.08, 258) },
      { q: { en: 'Who is there?', de: 'Wer ist da?', he: 'מי שם?' }, a: { en: "It's me!", de: 'Ich bin [es]!', he: '[זה] אני!' }, pic: () => half(home('eve', { nowin: 1, noframe: 1 }) + S(190, TOM, 'surp', { R: [80, -40] }) + right(190, 124, 104, que(0, 32, 88)), street('eve', 2) + S(580, MIA, 'big', { L: [-150, -30], R: [70, 70] })) + re(366, 100, 36, 300, 4, lin(GREEN, 0)) + ci(384, 262, 8, rad(GOLD)) + knock(412, 220, .7) }
    ],
    story: {
      t: { en: 'Who is that?', de: 'Wer ist das?', he: 'מי זה?' },
      s: [
        { en: '"Who is that?" asks Mia.', de: '„Wer ist das?“, fragt Mia.', he: '"מי זה?" שואלת מיה.', pic: () => hallway(glass(520, 1)) + S(200, MIA, 'scared', { L: [-50, -80], R: [50, -80] }) + right(200, 124, 104, que(0, 32, 88)) },
        { en: 'Is it a man? No.', de: 'Ist es ein Mann? Nein.', he: 'זה איש? לא.', pic: () => hallway(glass(600, .92)) + S(140, MIA, 'think', { R: [40, -30] }, .9, 284) + say(210, 30, 240, 170, bust(P.MAN, 'happy', .95, -44, 14) + no(60, 0, 40, 12), 1) },
        { en: 'Is it a woman? No.', de: 'Ist es eine Frau? Nein.', he: 'זאת אישה? לא.', pic: () => hallway(glass(626, 1)) + S(230, MIA, 'surp', { R: [40, -30] }, .95, 276) + say(296, 30, 190, 170, bust(P.LADY, 'happy', .82, -34, 14) + no(56, 0, 32, 10), 1) },
        { en: 'Is it a child? No.', de: 'Ist es ein Kind? Nein.', he: 'זה ילד? לא.', pic: () => hallway(glass(580, 1.06)) + S(330, MIA, 'scared', { L: [-60, -60], R: [130, -10] }, .95, 276) + say(60, 30, 230, 170, bust(P.BOY, 'happy', .82, -44, 14) + no(56, 0, 36, 11), 0) },
        { en: "It's Max!", de: 'Es ist Max!', he: 'זה מקס!', pic: () => hallway(re(420, 60, 230, 362, 8, '#fff') + re(434, 74, 202, 346, 4, lin(['#fff3c4', '#ffcf7d']))) + warm(530, 260, 230, .5) + pa('M470 300Q440 330 446 440H620Q626 330 596 300z', lin(['#b98455', '#6d4326'])) + dog(533, 230, 1.15, 'big', 'head', { top: hat() }) + ln('M533 300V440', '#4a2c18', 5) + ci(533, 340, 6, '#ffd24a') + ci(533, 384, 6, '#ffd24a') + el(500, 442, 24, 12, '#fff2d8') + el(566, 442, 24, 12, '#fff2d8') + S(200, MIA, 'big', { L: [-80, -80], R: [80, -80] }) + S(340, TOM, 'big', {}, .85, 296) }
      ],
      q: { en: 'Who is it?', de: 'Wer ist es?', he: 'מי זה?' }, a: [{ en: 'Max.', de: 'Max.', he: 'מקס.' }, { en: 'A man.', de: 'Ein Mann.', he: 'איש.' }, { en: 'A child.', de: 'Ein Kind.', he: 'ילד.' }], k: { de: 'Max', he: 'מקס' },
      pic: () => hallway(glass(384, 1.05)) + que(180, 300, 190) + que(600, 300, 190)
    }
  };
};
