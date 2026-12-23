// Say what you wear
module.exports = K => {
  const { street, home, bedroom, room, desk, S, dog, at, say, thinkB, que, bang, txt, re, ci, el, pa, ln, lin, sh, drop, star, many, bed, rug, P, RED, BLUE, GOLD, TEAL, GREEN, MIA, TOM, LENA, BEN, DANIEL } = K;
  const BLACK = ['#5a6072', '#2f3446', '#171a26'], NAVY = ['#5b6da6', '#3a4870', '#28335a'], WH = ['#ffffff', '#eef2f8', '#cfd8e4'];
  const hanger = (x, y, k = 1) => at(x, y, ln('M0 -92V-104Q0 -120 14 -118M-60 -66L0 -92L60 -66', '#8b96aa', 6), k);
  const tee = (x, y, k, c, s = '') => at(x, y, drop(pa('M-34 -70Q0 -50 34 -70L96 -40L78 6L54 -6V88H-54V-6L-78 6L-96 -40z', lin(c, 60))) + s, k);
  const shirt = (x, y, k, c) => at(x, y, drop(pa('M-34 -72Q0 -60 34 -72L84 -50L106 72L74 80L56 8V96H-56V8L-74 80L-106 72L-84 -50z', lin(c, 60))) + pa('M-34 -74L0 -44L-24 -30L-46 -66zM34 -74L0 -44L24 -30L46 -66z', '#fff', `stroke="${c[2]}" stroke-width="3"`) + ln('M0 -40V94', c[2], 3) + many(5, i => ci(0, -24 + i * 26, 4, '#9aa8bc')) + re(18, -10, 26, 28, 3, 'none', `stroke="${c[2]}" stroke-width="3"`), k);
  const jacket = (x, y, k, c) => at(x, y, drop(pa('M-34 -74Q0 -58 34 -74L90 -50L112 84L74 92L62 20V112H-62V20L-74 92L-112 84L-90 -50z', lin(c, 60))) + pa('M-34 -76L0 20L-34 -10L-52 -62zM34 -76L0 20L34 -10L52 -62z', c[0]) + ln('M0 20V110', '#fff', 4, 'opacity=".5"') + ci(12, 44, 5, '#ffd24a') + ci(12, 76, 5, '#ffd24a') + ln('M-46 60H-22M22 60H46', c[2], 6), k);
  const trousers = (x, y, k, c = NAVY) => at(x, y, drop(pa('M-52 -90H52L66 110H16L0 -20L-16 110H-66z', lin(c, 0))) + re(-54, -96, 108, 18, 6, c[2]) + ln('M0 -78V-30', c[2], 4) + ci(0, -87, 5, '#ffd24a'), k);
  const dress = (x, y, k, c) => at(x, y, drop(pa('M-34 -84L-22 -84Q0 -56 22 -84L34 -84L44 -20L92 104Q0 128 -92 104L-44 -20z', lin(c, 60))) + re(-45, -26, 90, 14, 6, c[2]) + many(4, i => ln(`M${-30 + i * 20} -8L${-54 + i * 36} 106`, c[2], 3, 'opacity=".45"')), k);
  const shoe = (x, y, k = 1, c = RED, r = 0) => at(x, y, sh(6, 34, 84, 9) + drop(pa('M-64 -34Q-40 -20 -20 -36Q10 -6 50 -2Q84 4 84 26H-66Q-74 -4 -64 -34z', lin(c))) + re(-68, 22, 154, 13, 6, '#fff') + ln('M-14 -28L6 -40M2 -16L24 -28M20 -6L40 -16', '#fff', 5), k, r);
  // what is left of it when Max has had it
  const chewed = (x, y, k) => at(x, y, sh(6, 34, 84, 9) + drop(pa('M-52 -14L-40 -24L-30 -12L-18 -34L-6 -16L10 -10L22 2L34 -8L44 8L58 2L54 22H-60Q-66 0 -52 -14z', lin(RED))) + pa('M-68 22H40L46 35H20L12 28L2 35H-62z', '#fff') + ln('M-14 -28L-34 -58L-20 -70M8 -8L30 -34L44 -28', '#fff', 5) + ln('M-40 0l14 10M-4 4l12 10', '#7d1c22', 4), k);
  const redS = () => el(-26, 205, 30, 14, RED[1]) + el(28, 205, 30, 14, RED[1]) + ln('M-46 214H-6M8 214H50', '#fff', 5);
  const gown = c => pa('M-58 60V6Q-58 -34 0 -36Q58 -34 58 6V60L92 172Q0 190 -92 172z', lin(c, 35)) + re(-58, 52, 116, 13, 5, c[2]);
  const store = () => room('#fdeef0', '#f7d3d8', '#b98357', '#80532f') + re(60, 60, 648, 9, 4, '#8b96aa');
  return {
    lines: [
      { en: 'I am wearing a red dress.', de: 'Ich trage ein rotes Kleid.', he: 'אני לובשת שמלה אדומה.', pic: () => home('day', { noframe: 1 }) + S(300, Object.assign({}, MIA, { t: RED }), 'big', { L: [-100, 20], R: [100, 20], front: gown(RED) }, 1.05, 250) + star(150, 150, 22, '#ffc53a') + star(430, 110, 16, '#ffc53a') },
      { en: 'My trousers are very big!', de: 'Meine Hose ist sehr groß!', he: 'המכנסיים שלי מאוד גדולים!', m: { de: { Meine: 'mein' } }, pic: () => bedroom('day') + S(300, TOM, 'surp', { L: [-110, 60], R: [110, 60], front: pa('M-108 66H108L118 196H20L0 130L-20 196H-118z', lin(NAVY, 0)) + re(-112, 58, 224, 18, 7, NAVY[2]) }, 1.08, 246) },
      { en: 'The shirt is white, the jacket is black.', de: 'Das Hemd ist weiß, die Jacke ist schwarz.', he: 'החולצה לבנה, המעיל שחור.', m: { he: { 'לבנה': 'לבן' } }, pic: () => store() + hanger(230, 226, 1.4) + shirt(230, 240, 1.4, WH) + hanger(540, 226, 1.4) + jacket(540, 240, 1.4, BLACK) },
      { en: 'The shoes are new.', de: 'Die Schuhe sind neu.', he: 'הנעליים חדשות.', m: { he: { 'חדשות': 'חדש' } }, pic: () => store() + desk(150, 350, 468, 150) + shoe(290, 306, 1.25, GREEN) + shoe(490, 306, 1.25, GREEN) + star(200, 180, 22, '#ffc53a') + star(384, 150, 30, '#ffc53a') + star(590, 190, 20, '#ffc53a') },
      { en: 'I need new clothes.', de: 'Ich brauche neue Kleidung.', he: 'אני צריך בגדים חדשים.', pic: () => home('day', { nowin: 1, noframe: 1 }) + S(230, BEN, 'sad', { L: [-90, 20], R: [90, 20], front: ci(-24, 30, 13, '#ffe0c0') + ci(26, 70, 17, '#ffe0c0') + ln('M-58 106L-46 94L-32 106L-16 94L0 106L18 94L32 106L46 94L58 106', '#2f7d38', 5) + ci(-22, 150, 11, '#ffe0c0') }) + thinkB(340, 40, 330, 240, tee(-76, 0, .72, RED) + trousers(76, 0, .8), 290, 160) },
      { q: { en: 'What are you wearing today?', de: 'Was trägst du heute?', he: 'מה אתה לובש היום?' }, a: { en: 'A blue T-shirt.', de: 'Ein [blaues] [T-Shirt].', he: '[טי שרט] [כחול].' }, pic: () => bedroom('day') + S(150, LENA, 'happy', { R: [70, -50] }) + S(420, Object.assign({}, TOM, { t: ['#f3efe8', '#e2dccf', '#bdb4a4'] }), 'big', { L: [-104, -30], R: [104, -30] }) + tee(420, 306, 1.15, BLUE, star(0, 20, 24, '#fff')) + que(230, 120, 90) },
      { q: { en: { de: 'What kind of dress would you like?', he: 'Which dress do you want?' }, de: 'Was für ein Kleid möchten Sie?', he: 'איזו שמלה את רוצה?' }, a: { en: { de: 'A blue one, please.', he: 'A blue dress, please.' }, de: 'Ein [blaues], bitte.', he: 'שמלה [כחולה], בבקשה.' }, m: { he: { 'כחולה': 'כחול' } }, pic: () => store() + [[250, RED], [390, BLUE], [530, GOLD]].map(([x, c]) => hanger(x, 180, 1) + dress(x, 190, .98, c)).join('') + S(104, P.SELL, 'happy', { R: [70, 0] }) + S(668, LENA, 'love', { L: [-210, 40] }) }
    ],
    story: {
      t: { en: 'The new shoes', de: 'Die neuen Schuhe', he: 'הנעליים החדשות' },
      s: [
        { en: 'Daniel has new shoes.', de: 'Daniel hat neue Schuhe.', he: 'לדניאל יש נעליים חדשות.', pic: () => home() + S(330, DANIEL, 'big', { L: [-90, -90], R: [90, -90], front: redS() }, 1.05, 250) + dog(560, 380, .75, 'sly') },
        { en: 'They are red and very beautiful.', de: 'Sie sind rot und sehr schön.', he: 'הן אדומות ומאוד יפות.', pic: () => home('day', { nowin: 1, noframe: 1 }) + rug(384, 430, 300, TEAL) + shoe(250, 370, 1.5, RED) + shoe(520, 370, 1.5, RED) + star(140, 220, 22, '#ffc53a') + star(384, 180, 30, '#ffc53a') + star(630, 220, 24, '#ffc53a') },
        { en: 'In the morning there is only one shoe.', de: 'Am Morgen ist nur ein Schuh da.', he: 'בבוקר יש רק נעל אחת.', pic: () => bedroom('day') + bed(200, 330, .74, '', TEAL) + S(460, DANIEL, 'surp', { L: [-50, -90], R: [50, -90] }) + shoe(630, 430, .9, RED) + que(660, 330, 100) },
        { en: '"Max, where is my shoe?"', de: '„Max, wo ist mein Schuh?“', he: '"מקס, איפה הנעל שלי?"', pic: () => home('day', { nowin: 1 }) + S(200, DANIEL, 'angry', { R: [40, 20] }) + say(270, 30, 240, 150, shoe(-30, 6, .8, RED) + txt('?', 82, 28, 70, '#8f66e8'), 1) + dog(590, 340, 1, 'up') },
        { en: 'Max has the shoe!', de: 'Max hat den Schuh!', he: 'הנעל אצל מקס!', pic: () => home('day', { noframe: 1 }) + dog(240, 330, 1.2, 'sly') + chewed(480, 420, 1.35) + many(9, i => ci(350 + i * 38, 474 + i % 3 * 9, 5 + i % 3, RED[1])) + bang(620, 260, 130) },
        { en: 'Now Daniel needs new shoes.', de: 'Jetzt braucht Daniel neue Schuhe.', he: 'עכשיו דניאל צריך נעליים חדשות.', pic: () => street('day', 2) + S(230, DANIEL, 'meh', { front: el(-26, 206, 27, 12, '#ffe0c0') + el(28, 206, 27, 12, '#ffe0c0') }) + thinkB(330, 30, 320, 200, shoe(-68, 0, .74, BLUE) + shoe(68, 6, .74, BLUE), 290, 160) + dog(620, 380, .76, 'big') }
      ],
      q: { en: 'What does Daniel need now?', de: 'Was braucht Daniel jetzt?', he: 'מה דניאל צריך עכשיו?' }, a: [{ en: 'New shoes.', de: 'Neue Schuhe.', he: 'נעליים חדשות.' }, { en: 'A new shirt.', de: 'Ein neues Hemd.', he: 'חולצה חדשה.' }, { en: 'New trousers.', de: 'Eine neue Hose.', he: 'מכנסיים חדשים.' }], k: { de: 'Schuhe', he: 'נעליים' }, m: { he: { 'חדשות': 'חדש', 'החדשות': 'חדש' } },
      pic: () => store() + S(150, DANIEL, 'think') + shoe(560, 420, 1, BLUE) + hanger(430, 180, 1) + shirt(430, 192, 1, WH) + trousers(650, 180, 1) + que(384, 400, 140)
    }
  };
};
