// Name the colours
module.exports = K => {
  const { street, home, room, win, desk, door, fig, S, dog, at, say, que, bang, no, re, ci, el, pa, ln, lin, sh, drop, bag, heart, many, clip, g, P, WOOD, RED, BLUE, GOLD, ORG, GREEN, PURP, PINK, MIA, TOM, LENA, NOA, BEN } = K;
  const BLACK = ['#5a6072', '#2f3446', '#171a26'];
  const potP = (x, y, k, c) => at(x, y, sh(0, 62, 62, 9) + `<path d="M-54 -46Q0 -128 54 -46" fill="none" stroke="#8b96aa" stroke-width="5"/>` + drop(pa('M-54 -46H54L46 56Q46 62 38 62H-38Q-46 62 -46 56z', lin(['#ffffff', '#cdd6e2', '#8f9bb0'], 0))) + pa('M-51 -10H51L47 34H-47z', lin(c)) + el(0, -46, 54, 14, c[2]) + el(0, -46, 47, 11, c[1]) + pa('M-40 -42Q-38 -6 -28 -6T-18 -36z', c[1]), k);
  const roller = (x, y, k, c, r = 0) => at(x, y, ln('M0 60V20H52V-20H40', '#5a6076', 8) + re(-10, 50, 20, 70, 8, lin(WOOD)) + drop(re(-46, -36, 90, 34, 10, lin(c))), k, r);
  const splat = (x, y, k, c) => at(x, y, ci(0, 0, 18, c) + many(6, i => ci(Math.cos(i) * 26, Math.sin(i) * 24, 5 + i % 3 * 2, c)), k);
  // Tom's kitchen before (0: white) and after (1: yellow)
  const kit = y => room(...(y ? ['#ffe67a', '#ffc93a', '#e0c49a', '#b8935f'] : ['#ffffff', '#eef1f5', '#cfd4da', '#a3abb5'])) + win(70, 70, 150, 130, 'day') + re(430, 60, 338, 88, 8, lin(y ? ['#fff3a0', '#ffd34a'] : ['#ffffff', '#dfe5ec'])) + ln('M540 60V148M650 60V148', y ? '#e0a92c' : '#b9c4cf', 4) + re(430, 292, 338, 90, 0, lin(y ? ['#fff3a0', '#ffd34a'] : ['#f7fbfc', '#d3dae2'])) + re(418, 276, 350, 20, 5, lin(WOOD)) + ln('M540 300V380M650 300V380', y ? '#e0a92c' : '#b3bfca', 4);
  const yel = s => `<g style="filter:sepia(1) saturate(5) hue-rotate(8deg) brightness(1.12)">${s}</g>`;
  return {
    lines: [
      { en: 'My bag is red.', de: 'Meine Tasche ist rot.', he: 'התיק שלי אדום.', m: { de: { Meine: 'mein' } }, pic: () => street('day', 3) + S(200, MIA, 'big', { R: [100, 40] }) + bag(440, 330, 1.25, RED) },
      { en: 'Max is brown and white.', de: 'Max ist braun und weiß.', he: 'מקס חום ולבן.', m: { he: { 'חום': 'חום~chum' } }, pic: () => room() + dog(384, 270, 1.5, 'big') + splat(130, 220, 2.2, '#a5683a') + splat(640, 220, 2.2, '#ffffff') },
      { en: 'The big house is grey.', de: 'Das große Haus ist grau.', he: 'הבית הגדול אפור.', pic: () => street('day', 1) + at(400, 404, sh(0, 4, 190, 14) + re(-150, -290, 300, 290, 4, lin(['#c3c9d2', '#8a93a1'])) + pa('M-172 -286L0 -376L172 -286z', '#6b7482') + many(9, i => re(-116 + (i % 3) * 84, -260 + Math.floor(i / 3) * 62, 62, 44, 4, '#e6edf4', 'stroke="#fff" stroke-width="4"')) + re(-30, -66, 60, 66, 4, '#5a6270')) + S(110, NOA, 'surp', { R: [70, -90] }, .7, 330) },
      { q: { en: 'What colour is the door?', de: 'Welche Farbe hat die Tür?', he: 'באיזה צבע הדלת?' }, a: { en: 'It is green.', de: 'Sie ist [grün].', he: 'היא [ירוקה].' }, pic: () => home('day', { nowin: 1, noframe: 1 }) + door(420, 450, 1.6, GREEN) + S(160, LENA, 'think', { R: [90, -50] }) + que(640, 250, 150) },
      { q: { en: { de: 'Would you like the black bag?', he: 'Do you want the black bag?' }, de: 'Möchten Sie die schwarze Tasche?', he: 'אתה רוצה את התיק השחור?' }, a: { en: 'No, the blue one, please.', de: '[Nein], die [blaue], bitte.', he: '[לא], את [הכחול], בבקשה.' }, pic: () => room('#fff0d0', '#ffdca0', '#b98357', '#80532f') + fig(110, 262, 1, P.SELL, 'happy', { R: [84, 20] }) + desk(20, 350, 500, 150) + bag(262, 290, .72, BLACK) + bag(424, 290, .72, BLUE) + S(640, BEN, 'big', { L: [-136, 0] }) + no(262, 170, 36, 11) },
      { q: { en: 'Pink or purple?', he: 'ורוד או סגול?' }, a: { en: 'Orange!', he: '[כתום]!' }, pic: () => home('day', { nowin: 1, noframe: 1 }) + S(100, TOM, 'think', { R: [70, -50] }, .9, 278) + potP(250, 410, .9, PINK) + potP(380, 410, .9, PURP) + potP(520, 396, 1.2, ORG) + S(664, NOA, 'big', { L: [-104, 20], R: [70, -96] }, .74, 312) + que(200, 130, 90) }
    ],
    story: {
      t: { en: 'The yellow kitchen', de: 'Die gelbe Küche', he: 'המטבח הצהוב' },
      s: [
        { en: "Tom's kitchen is white.", de: 'Toms Küche ist weiß.', he: 'המטבח של תום לבן.', pic: () => kit(0) + S(290, TOM, 'meh') + dog(480, 400, .62, 'happy') },
        { en: { de: '"I would like a yellow kitchen!" says Noa.', he: '"I want a yellow kitchen!" says Noa.' }, de: '„Ich möchte eine gelbe Küche!“, sagt Noa.', he: '"אני רוצה מטבח צהוב!" אומרת נועה.', pic: () => kit(0) + S(200, NOA, 'big', { L: [-86, -96], R: [70, -60] }, .8, 300) + say(280, 30, 260, 180, `<g ${clip(re(-104, -68, 208, 136, 12, '#000'))}>` + g(kit(1), 'translate(-104 -68) scale(.27)') + '</g>', 1) + S(650, TOM, 'think') },
        { en: { de: 'Tom buys the paint.', he: 'Tom buys paint.' }, de: 'Tom kauft die Farbe.', he: 'תום קונה צבע.', pic: () => street('day', 2) + S(330, TOM, 'big', { L: [-92, 60], R: [92, 60] }) + potP(240, 406, .85, GOLD) + potP(420, 406, .85, GOLD) + dog(610, 390, .66, 'up') },
        { en: 'Now the kitchen is yellow.', de: 'Jetzt ist die Küche gelb.', he: 'עכשיו המטבח צהוב.', pic: () => kit(1) + S(260, TOM, 'big', { R: [110, -50] }) + roller(366, 164, .9, GOLD, 6) + potP(390, 430, .7, GOLD) + S(560, NOA, 'love', { L: [-80, -90], R: [80, -90] }, .74, 312) },
        { en: 'And Max? Max is yellow too!', de: 'Und Max? Max ist auch gelb!', he: 'ומקס? גם מקס צהוב!', pic: () => kit(1) + many(4, i => splat(110 + i * 60, 440 + i % 2 * 30, .5, '#ffc53a')) + el(604, 480, 100, 14, '#ffc53a') + at(570, 440, potP(0, 0, .75, GOLD), 1, 82) + yel(dog(384, 310, 1.25, 'big')) + bang(600, 260, 140) },
        { en: '"Very beautiful!" says Noa.', de: '„Sehr schön!“, sagt Noa.', he: '"יפה מאוד!" אומרת נועה.', pic: () => kit(1) + S(290, NOA, 'love', { R: [96, 40] }, .8, 300) + yel(dog(440, 340, 1, 'happy')) + S(650, TOM, 'surp', { L: [-50, -90], R: [50, -90] }, .9, 278) + at(370, 110, heart(0, 0, .7, '#ef3f57')) }
      ],
      q: { en: 'What colour is Max now?', de: 'Welche Farbe hat Max jetzt?', he: 'באיזה צבע מקס עכשיו?' }, a: [{ en: 'Yellow.', de: 'Gelb.', he: 'צהוב.' }, { en: 'Brown.', de: 'Braun.', he: 'חום.' }, { en: 'White.', de: 'Weiß.', he: 'לבן.' }], k: { de: 'Gelb', he: 'צהוב' }, m: { he: { 'קונה': 'לקנות' } },
      pic: () => room('#e9f1fb', '#cfdff0') + `<g style="filter:grayscale(1) brightness(1.25)" opacity=".85">` + dog(384, 340, 1.2, 'up') + '</g>' + que(384, 200, 150) + splat(130, 160, 1.8, '#ffc53a') + splat(130, 320, 1.8, '#a5683a') + splat(640, 240, 1.8, '#fff')
    }
  };
};
