// Say what you do for a living
module.exports = K => {
  const { W, H, view, office, kitchen, home, street, bedroom, bed, desk, table, door, fig, S, dog, at, say, thinkB, g, el, ci, re, pa, ln, lin, rad, sh, drop, gloss, clock, coffee, bag, cap, mob, que, bang, heart, star, many, cal, txt, no, houses, sun, cloud, paper, note$, sweat, zz, cross, arrow, P, MIA, TOM, LENA, BEN, GRANNY, RED, BLUE, GOLD, GREEN, STEEL, TEAL, PURP, WOOD, BROWN, ORG } = K;
  const BOSS = P.BOSS, chef = () => re(-40, -164, 80, 34, 5, '#fff', 'stroke="#d5dbe6" stroke-width="2"') + ci(-28, -176, 24, '#fff') + ci(28, -176, 24, '#fff') + ci(0, -186, 28, '#fff');
  const COOK = { t: ['#ffffff', '#e6edf5', '#b9c6d6'], h: '#4a3020' };
  const pan = (x, y, k = 1, r = 0) => at(x, y, ln('M56 0H140', '#3b4259', 16) + pa('M-66 -10H66L52 22H-52z', lin(['#5a6178', '#2a3048'])) + el(0, -10, 66, 13, '#3b4259') + pa('M-40 -14q-6 -40 14 -56q-2 24 14 30q0 -34 22 -46q-2 30 14 36q14 14 6 36z', lin(['#ffd34a', '#ff7a3a'])) + ci(-14, -14, 11, '#e2402f') + ci(16, -14, 11, '#62b645'), k, r);
  const comp = (x, y, k = 1, on = '#bfe6fa') => at(x, y, sh(0, 44, 100, 10) + re(-10, 20, 20, 20, 0, '#2f3650') + re(-40, 36, 80, 9, 4, '#2f3650') + drop(re(-80, -76, 160, 100, 8, '#2f3650')) + re(-72, -68, 144, 84, 3, on), k);
  const tower = (x, y, k, c = BLUE) => at(x, y, sh(0, 4, 170, 14) + drop(re(-130, -400, 260, 400, 6, lin([c[0], c[1], c[2]], 60))) + many(7, r => many(5, i => re(-114 + i * 47, -380 + r * 46, 38, 32, 3, (i + r) % 4 ? '#e4f6ff' : '#fff0b8'))) + re(-40, -54, 80, 54, 4, '#1d2540') + ln('M0 -54V0', '#8ecbff', 5) + re(-60, -66, 120, 12, 4, '#fff'), k);
  const town = () => `<rect width="${W}" height="${H}" fill="${view('day')}"/>` + sun(100, 70, 28) + cloud(250, 90, 1, '#fff') + houses(340, 2) + re(0, 338, W, 180, 0, lin(['#e9dfd0', '#bfb09a']));
  const SOL = { t: ['#b5b97a', '#7f8a4a', '#565f30'], h: '#3a2c22' }, beret = () => pa('M-52 -116Q-60 -152 -4 -152Q62 -150 66 -124Q40 -112 -52 -116z', '#5f6a38') + ci(-30, -126, 5, '#ffd34a');
  const duffel = (x, y, k = 1) => at(x, y, sh(0, 46, 110, 12) + '<path d="M-50 -34Q-40 -80 0 -80T50 -34" fill="none" stroke="#565f30" stroke-width="10"/>' + drop(re(-104, -36, 208, 80, 34, lin(['#a9ae6c', '#7f8a4a', '#565f30']))) + ln('M-56 -34V42M56 -34V42', '#565f30', 7), k);
  const POL = { t: ['#5a7fd0', '#2f4f9e', '#1d3470'], h: '#4a3020' };
  const badge = () => star(-24, 10, 11, '#ffd34a') + ln('M0 -30V100', '#1d3470', 4) + ci(0, 20, 4, '#ffd34a') + ci(0, 50, 4, '#ffd34a');
  const empty = (o = '') => office({ n: 'day' }) + desk(470, 372, 270, 120) + comp(600, 330, .9, '#1a2036') + o;
  return {
    lines: [
      { en: 'My friend is a cook.', de: 'Mein Freund ist Koch.', he: 'החבר שלי שף.', pic: () => kitchen('day') + S(330, COOK, 'big', { top: chef(), L: [-80, -70], R: [90, -10] }, 1, 268) + pan(490, 246, 1.15) + S(120, MIA, 'love', { R: [60, -40] }, .9, 280) },
      { en: 'I work at a big company.', de: 'Ich arbeite bei einer großen Firma.', he: 'אני עובדת בחברה גדולה.', m: { he: { 'עובדת': 'לעבוד', 'בחברה': 'חברה~chevra' } }, pic: () => town() + tower(510, 420, .98) + S(210, LENA, 'happy', { L: [-86, -70], R: [84, 60] }, .9, 282) + bag(292, 382, .42, BROWN) },
      { en: 'My boss is already in the office.', de: 'Mein Chef ist schon im Büro.', he: 'הבוס שלי כבר במשרד.', pic: () => office() + clock(410, 110, 58, 7, 0) + fig(520, 280, 1.02, BOSS, 'happy', { L: [-80, 60], R: [80, -40] }) + desk(330, 370, 400, 130) + comp(420, 326, .9) + coffee(610, 340, .8) + S(140, BEN, 'surp', { L: [-50, 60], R: [60, -70] }, .95, 272) },
      { en: "The job is good, but I don't earn much.", de: 'Der Job ist gut, aber ich verdiene wenig.', he: 'העבודה טובה, אבל אני לא מרוויח הרבה.', pic: () => home('day', { nowin: 1 }) + S(250, K.DANIEL, 'shy', { L: [-90, 0], R: [110, -20] }, 1, 262) + at(378, 236, el(0, 7, 34, 18, '#a86a10') + el(0, 0, 34, 18, lin(['#fff0a8', '#e8a92a']))) + at(560, 250, sh(0, 110, 110, 14) + drop(el(0, 40, 104, 70, lin(PIG))) + ci(-80, 30, 34, PIG[1]) + el(-108, 34, 14, 18, '#d9698c') + ci(-86, 14, 5, '#3a2a20') + pa('M-66 -18l-4 -34l28 16z', '#d9698c') + re(-20, -36, 40, 9, 4, '#a83a5e') + re(-58, 92, 24, 30, 6, '#d9698c') + re(36, 92, 24, 30, 6, '#d9698c') + ln('M102 30q22 -6 14 -24', '#d9698c', 8)) },
      { en: 'My brother is a soldier.', he: 'אח שלי חייל.', pic: () => home('day') + S(300, SOL, 'happy', { L: [-70, 80], R: [80, -10], top: beret(), front: re(-40, 0, 30, 26, 4, '#6d7840') + re(12, 0, 30, 26, 4, '#6d7840') + re(-58, 78, 116, 12, 2, '#4a5228') }) + duffel(150, 430, .85) + S(480, MIA, 'big', { L: [-90, -20], R: [70, -60] }) + at(390, 110, heart(0, 0, .4, '#ef3f57')) },
      { q: { en: "What's your profession?", de: 'Was sind Sie von Beruf?', he: 'מה המקצוע שלך?' }, a: { en: "I'm a police officer.", de: 'Ich bin [Polizist].', he: 'אני [שוטר].' }, pic: () => street('day', 1) + S(180, LENA, 'happy', { R: [80, -40] }) + say(230, 30, 130, 104, que(0, 32, 84), 1) + S(540, POL, 'happy', { L: [-70, 80], R: [58, -124], top: cap(), front: badge() }, 1.05, 262) },
      { q: { en: 'Is that your boss?', de: 'Ist das Ihr Chef?', he: 'זה המנהל שלך?' }, a: { en: { de: "No, that's just a colleague.", he: 'No, he just works here.' }, de: '[Nein], das ist nur ein [Kollege].', he: '[לא], הוא רק [עובד] פה.' }, m: { he: { 'עובד': 'עובד' } }, pic: () => office() + S(130, MIA, 'think', { R: [80, -30] }, .95, 272) + S(330, LENA, 'big', { L: [-50, -30], R: [110, -20] }, .95, 272) + fig(600, 290, 1, BEN, 'silly', { L: [-80, 40], R: [80, 40] }) + desk(470, 376, 280, 120) + coffee(540, 346, .7, { empty: 1 }) + coffee(610, 346, .7, { empty: 1 }) + coffee(672, 346, .7, { empty: 1 }) + say(180, 30, 130, 104, que(0, 32, 84), 1) }
    ],
    story: {
      t: { en: 'Alone in the office', de: 'Allein im Büro', he: 'לבד במשרד' },
      s: [
        { en: 'Ben goes to work early.', de: 'Ben geht früh zur Arbeit.', he: 'בן הולך מוקדם לעבודה.', pic: () => town() + tower(580, 420, .8) + S(240, BEN, 'big', { L: [-76, -60], R: [84, 60] }) + bag(322, 370, .48, BROWN) + clock(400, 90, 54, 7, 0) },
        { en: 'He is alone in the office.', de: 'Er ist allein im Büro.', he: 'הוא לבד במשרד.', pic: () => empty(desk(20, 372, 200, 120) + comp(120, 330, .9, '#1a2036')) + S(350, BEN, 'think', { L: [-70, 70], R: [70, 70] }, .95, 272) },
        { en: { de: '"Where are my colleagues?"', he: '"Where are the employees?"' }, de: '„Wo sind meine Kollegen?“', he: '"איפה העובדים?"', pic: () => empty() + S(260, BEN, 'surp', { L: [-104, 10], R: [104, 10] }, 1.02, 264) + thinkB(340, 24, 280, 170, fig(-70, 30, .6, LENA, 'happy', { L: 0, R: 0 }) + fig(0, 30, .6, BOSS, 'happy', { L: 0, R: 0 }) + que(80, 30, 90), 330, 140) },
        { en: 'He calls the boss.', de: 'Er ruft den Chef an.', he: 'הוא מתקשר לבוס.', pic: () => empty() + fig(230, 320, 1.4, BEN, 'think', { L: [-80, 60], R: [66, -70] }) + mob(326, 226, .56, '', 10) + ln('M372 160q22 24 10 54M398 140q36 40 18 88', '#8f66e8', 9) },
        { en: '"Ben, it\'s the weekend!"', de: '„Ben, heute ist Wochenende!“', he: '"בן, עכשיו סוף שבוע!"', pic: () => bedroom('day') + bed(330, 370, 1.25, at(-100, -60, fig(0, 40, 1, BOSS, 'angry', { L: [-70, 40], R: [62, -60] })), PURP) + mob(286, 246, .42, '', 10) + bang(440, 200, 120) }
      ],
      q: { en: 'Why is Ben alone?', de: 'Warum ist Ben allein?', he: 'למה בן לבד?' }, a: [{ en: "It's the weekend.", de: 'Es ist Wochenende.', he: 'עכשיו סוף שבוע.' }, { en: "It's night.", de: 'Es ist Nacht.', he: 'עכשיו לילה.' }, { en: 'He is ill.', de: 'Er ist krank.', he: 'הוא חולה.' }], k: { de: 'Wochenende', he: 'סוף שבוע' },
      m: { de: { ruft: 'anrufen', an: 'anrufen', kollegen: 'Kollege', meine: 'mein' }, he: { 'בן': '', 'העובדים': 'עובד', 'לבוס': 'בוס' } },
      pic: () => empty() + S(240, BEN, 'think', { R: [50, -50] }, 1, 268) + que(410, 250, 190)
    }
  };
};
const PIG = ['#ffd0de', '#f294b2', '#c75a80'];
