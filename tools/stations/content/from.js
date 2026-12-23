// Say where you are from
module.exports = K => {
  const { street, home, cafe, station, trainSide, room, houses, view, fig, S, dog, at, g, say, thinkB, clip, re, ci, el, ln, pa, lin, rad, sh, drop, heart, coffee, suitcase, que, bang, no, txt, sun, cloud, door, pin, FL, path, sweat, W, H, RED, GREEN, GOLD, WOOD, BLUE, MIA, TOM, NOA, DANIEL, LENA } = K;
  const bust = (L, m = 'happy', k = .7, x = 0, y = 0) => at(x, y, `<g ${clip(re(-74, -90, 148, 146, 0, '#000'))}>` + fig(0, 92, 1, L, m, { L: 0, R: 0 }) + '</g>', k);
  const right = (x, w, h, s) => say(x + 16, 14, w, h, s, 1), left = (x, w, h, s) => say(x - 16 - w, 14, w, h, s, 0);
  const flag = (f, x, y, w = 110, k = 1) => at(x, y, drop(re(-w / 2 - 3, -w * .3 - 3, w + 6, w * .6 + 6, 8, '#dfe5ee')) + `<g ${clip(re(-w / 2, -w * .3, w, w * .6, 6, '#000'))}>` + FL[f](-w / 2, -w * .3, w, w * .6) + '</g>', k);
  // Berlin: the television tower and the gate; both stand on y 0
  const tower = (x, y, k = 1) => at(x, y, pa('M-9 0L-4 -150H4L9 0z', lin(['#dfe5ee', '#9aa6b8'])) + ci(0, -160, 20, rad(['#fff', '#c3ccd9', '#7f8ba0'])) + ln('M-19 -158H19', '#5b6680', 4) + ln('M0 -180V-240', '#c8485a', 5), k);
  const gate = (x, y, k = 1) => at(x, y, re(-92, -14, 184, 14, 2, '#c9ac7c') + [0, 1, 2, 3, 4, 5].map(i => re(-86 + i * 32, -84, 14, 72, 2, lin(['#f6e3bd', '#d3b27c'], 0))).join('') + re(-94, -104, 188, 22, 3, lin(['#f8e7c4', '#d9b984'])) + re(-60, -122, 120, 20, 3, lin(['#f3dfb6', '#cfae78'])) + pa('M-24 -122q4 -20 14 -20t10 8t10 -8t14 20z', '#4f9a86') + ln('M0 -138V-156', '#4f9a86', 4), k);
  const berlin = (k = 1, x = 0, y = 0) => at(x, y, tower(62, 50, .56) + gate(-20, 50, .72), k);
  const plan = (s = '') => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + sun(660, 70, 26) + cloud(120, 76, 1, '#fff') + s;
  const tag = (x, y, L) => at(x, y, drop(re(-34, -34, 68, 62, 8, '#fff')) + bust(L, 'happy', .36, 0, 4));   // whose door it is
  return {
    lines: [
      { en: "I'm from Berlin.", de: 'Ich komme aus Berlin.', he: 'אני מברלין.', pic: () => station(trainSide(560, 240, .9, RED)) + S(190, DANIEL, 'big', { R: [70, -50] }) + suitcase(80, 408, .8) + say(220, 14, 260, 170, berlin(1.15, 0, 10), 1) },
      { en: 'I live in the city.', de: 'Ich wohne in der Stadt.', he: 'אני גר בעיר.', pic: () => plan(tower(560, 300, 1.05) + houses(330, 1) + g(houses(392, 3), 'translate(-40 0)')) + re(0, 390, W, 130, 0, lin(['#e9dfd0', '#c3b49c'])) + S(384, TOM, 'big', { L: [-96, -40], R: [96, -40] }, 1.02, 272) },
      { en: { de: 'My country is called Israel.', he: 'My country is Israel.' }, de: 'Mein Land heißt Israel.', he: 'הארץ שלי היא ישראל.', m: { de: { Israel: '' } }, pic: () => cafe() + S(260, DANIEL, 'big', { L: [-14, 26], R: [110, -20] }, 1.08, 262) + flag('israel', 520, 220, 250) },
      { q: { en: 'Where are you from?', de: 'Woher kommst du?', he: 'מאיפה אתה?' }, a: { en: { de: "I'm from Israel.", he: "I'm Israeli." }, de: 'Ich [komme] aus Israel.', he: 'אני [ישראלי].' }, m: { de: { Israel: '' } }, pic: () => cafe() + S(150, MIA, 'happy', { R: [70, -50] }) + right(150, 124, 104, que(0, 32, 88)) + S(600, DANIEL, 'big', { L: [-80, -40] }) + left(600, 200, 120, flag('israel', 0, 0, 130)) },
      { q: { en: 'Where do you live?', de: 'Wo wohnst du?', he: 'איפה אתה גר?' }, a: { en: 'Here, in the city.', de: 'Hier, in der [Stadt].', he: 'פה, [בעיר].' }, pic: () => street('day', 3) + S(140, LENA, 'happy', { R: [70, -50] }) + right(140, 124, 104, que(0, 32, 88)) + S(620, TOM, 'big', { L: [-120, -60] }) + drop(pin(440, 250, .9)) + ln('M440 256V330', '#ef4b45', 6, 'stroke-dasharray="2 14"') },
      { q: { en: 'In Hebrew?', he: 'בעברית?' }, a: { en: 'No, in English, please.', he: 'לא, [באנגלית], בבקשה.' }, pic: () => street('day', 2) + S(150, DANIEL, 'happy', { R: [70, -50] }) + right(150, 200, 116, flag('israel', -26, 0, 104) + txt('?', 62, 24, 66, '#8f66e8')) + S(610, TOM, 'shy', { L: [-80, -50], R: [80, -50] }) + left(610, 170, 116, flag('uk', 0, 0, 114)) }
    ],
    story: {
      t: { en: 'Where do I live?', de: 'Wo wohne ich?', he: 'איפה אני גרה?' },
      s: [
        { en: 'Mia lives in Berlin now.', de: 'Mia wohnt jetzt in Berlin.', he: 'מיה גרה עכשיו בברלין.', pic: () => plan(tower(600, 396, 1.3) + gate(400, 396, 1.45)) + re(0, 390, W, 130, 0, lin(['#e9dfd0', '#c3b49c'])) + S(170, MIA, 'big', { L: [-90, -96], R: [90, -96] }) + suitcase(300, 414, .8) },
        { en: 'The city is big!', de: 'Die Stadt ist groß!', he: 'העיר גדולה!', pic: () => plan(tower(384, 200, .8) + g(houses(260, 0), 'translate(0 0)') + g(houses(360, 2), 'translate(-50 0)') + g(houses(460, 4), 'translate(0 10)')) + re(0, 462, W, 60, 0, '#cfc2ae') + fig(384, 410, .38, MIA, 'surp', { legs: 1, L: [-70, -90], R: [70, -90] }) },
        { en: '"Oh! Where do I live?"', de: '„Oh! Wo wohne ich?“', he: '"אוי! איפה אני גרה?"', pic: () => plan() + re(0, 390, W, 130, 0, lin(['#e9dfd0', '#c3b49c'])) + [110, 384, 658].map(x => re(x - 128, 96, 250, 300, 4, lin(['#ffd9a0', '#f0b070'])) + door(x - 4, 392, .95, GREEN)).join('') + S(384, MIA, 'scared', { L: [-90, -50], R: [90, -50] }) + que(200, 130, 110) + que(568, 130, 110) },
        { en: 'Tom and Max are coming.', de: 'Tom und Max kommen.', he: 'תום ומקס באים.', pic: () => plan() + re(0, 390, W, 130, 0, lin(['#e9dfd0', '#c3b49c'])) + [110, 384, 658].map(x => re(x - 128, 96, 250, 300, 4, lin(['#ffd9a0', '#f0b070'])) + door(x - 4, 392, .95, GREEN)).join('') + S(210, TOM, 'big', { R: [92, -92] }) + dog(350, 350, .95, 'big', 'run') + S(660, MIA, 'sad', {}) },
        { en: 'Mia, you live here!', de: 'Mia, du wohnst hier!', he: 'מיה, את גרה פה!', pic: () => plan() + re(0, 390, W, 130, 0, lin(['#e9dfd0', '#c3b49c'])) + re(250, 40, 330, 356, 4, lin(['#ffd9a0', '#f0b070'])) + door(384, 394, 1.35, GREEN) + tag(530, 190, MIA) + S(400, MIA, 'shy', { L: [-50, -30], R: [50, -30] }, .95, 270) + S(120, TOM, 'big', { R: [130, -40] }) + dog(660, 360, .95, 'big') }
      ],
      q: { en: 'Where does Mia live?', de: 'Wo wohnt Mia?', he: 'איפה מיה גרה?' }, a: [{ en: 'In Berlin.', de: 'In Berlin.', he: 'בברלין.' }, { en: 'In Israel.', de: 'In Israel.', he: 'בישראל.' }, { en: 'In the café.', de: 'Im Café.', he: 'בבית קפה.' }], k: { de: 'Berlin', he: 'בברלין' }, m: { de: { oh: '' }, he: { 'את': 'את', 'אוי': '' } },
      pic: () => plan(g(houses(396, 1), '')) + re(0, 390, W, 130, 0, lin(['#e9dfd0', '#c3b49c'])) + S(384, MIA, 'think', { R: [40, -30] }) + drop(pin(180, 330, 1.2)) + que(590, 250, 170)
    }
  };
};
