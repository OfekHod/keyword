// The train platform's living parts (alive.js scene; pics/live/platform.webp): the cat on the bench, the pigeons, clouds for the four skies, leaves.
// node tools/stations/live.mjs platform
const { lv } = require('./lv.js');
module.exports = K => () => {
  const { at, ln, pa, ci, el, lin, rad } = K, F = ['#f3b169', '#dd8a3c', '#a95f22'], D = '#2a1c14';
  const cat = lv('ctail', ln('M34 108Q92 106 84 58Q80 34 98 26', F[1], 15) + ln('M85 52Q82 36 97 27', '#fff3de', 15), 34, 108) +
    lv('cbody', pa('M-40 120Q-50 48 -22 30H22Q50 48 40 120Q0 134 -40 120z', lin(F)) + el(0, 84, 19, 32, '#fff3de') + pa('M-38 66q14 -2 20 6M-40 84q13 -2 19 6M38 66q-14 -2 -20 6M40 84q-13 -2 -19 6', 'none', `stroke="${F[2]}" stroke-width="5" stroke-linecap="round" opacity=".55"`) + el(-15, 124, 15, 8.5, '#fff3de') + el(15, 124, 15, 8.5, '#fff3de'), 0, 128) +
    lv('chead', pa('M-45 -18L-42 -66L-10 -44zM45 -18L42 -66L10 -44z', F[1]) + pa('M-38 -32L-36 -54L-20 -43zM38 -32L36 -54L20 -43z', '#f7b1b4') + ci(0, 0, 48, rad([[F[0], 0], [F[0], .4], [F[1], 1]])) + pa('M-10 -46L-6 -28L0 -42L6 -28L10 -46z', F[2], 'opacity=".6"') + el(0, 19, 24, 16, '#fff3de') + ci(-18, -4, 10.5, '#d9f070') + el(-18, -4, 4.5, 9, D) + ci(18, -4, 10.5, '#d9f070') + el(18, -4, 4.5, 9, D) + ci(-15.5, -8, 2.6, '#fff') + ci(20.5, -8, 2.6, '#fff') + pa('M-6 10H6L0 17z', '#f08a96') + ln('M0 18Q-6 26 -12 21M0 18Q6 26 12 21', D, 3.5) + ln('M-26 14L-58 8M-26 20L-58 24M26 14L58 8M26 20L58 24', '#fff', 2, 'opacity=".8"'), 0, 34) +
    lv('clid', ci(-18, -4, 12.5, F[0]) + ci(18, -4, 12.5, F[0]) + ln('M-27 -3Q-18 6 -9 -3M9 -3Q18 6 27 -3', D, 4.5), 0, 34);
  const G = ['#c3cbdb', '#8d98b0', '#626c86'];   // a pigeon looks to the left; its feet at 0,0
  const legs = ln('M-3 -14V0M7 -14V0M-3 0h-8M7 0h-8', '#e8785a', 3.5);
  const pig = lv('pbody', legs + pa('M-24 -38Q-14 -56 10 -44Q34 -32 60 -20Q40 -12 22 -12Q-18 -6 -24 -38z', lin(G)) + pa('M-6 -42Q14 -42 44 -22Q18 -14 0 -24z', '#75809b') + ln('M8 -30L32 -22M4 -25L24 -18', '#4b546c', 4), 0, 0) +
    lv('phead', pa('M-26 -26Q-34 -58 -26 -66H-12Q-4 -50 -4 -32z', lin(['#5f9f94', '#8a6fb8'], 90)) + ci(-20, -68, 11.5, G[1]) + pa('M-30 -70L-42 -64L-30 -62z', '#e9b25a') + ci(-23, -70, 3.2, '#ff8a4a') + ci(-23, -70, 1.7, D), -14, -34);
  const fly = lv('fbody', pa('M-30 0Q-24 -14 0 -12Q30 -8 58 4Q30 12 6 12Q-26 14 -30 0z', lin(G)) + ci(-33, -7, 10, G[1]) + pa('M-42 -9L-53 -4L-42 -2z', '#e9b25a') + ci(-36, -9, 1.8, D), 0, 0) +
    lv('fwing', pa('M-12 0Q-8 -50 22 -70Q24 -46 38 -44Q30 -30 34 -22Q22 -14 18 0z', lin(['#e8ecf5', '#8d98b0'])), 2, -2);
  const PUFF = '<rect x="-84" y="-18" width="164" height="38" rx="19"/><circle cx="-46" cy="-16" r="26"/><circle cx="-10" cy="-32" r="36"/><circle cx="32" cy="-20" r="29"/>';
  const cloud = (n, c) => lv(n, `<g opacity="${n === 'cloud2' ? .55 : .94}"><g ${K.clip(PUFF)}>` + K.re(-96, -70, 192, 94, 0, lin([[c[0], 0], [c[0], .45], [c[1], 1]])) + '</g></g>', 0, 0);
  const leaf = (n, c) => lv(n, pa('M0 -16Q15 -6 0 18Q-15 -6 0 -16z', lin([c[0], c[1]])) + ln('M0 -10V22', c[2], 2), 0, 0);
  return at(110, 110, cat) + at(330, 120, pig) + at(480, 100, fly) + at(120, 340, cloud('cloud0', ['#ffd9c4', '#f0a9a4'])) + at(330, 340, cloud('cloud1', ['#ffffff', '#cfe4f7'])) + at(540, 340, cloud('cloud2', ['#6a74a8', '#4b5488'])) + at(120, 440, cloud('cloud3', ['#ffc09a', '#e0788a'])) +
    at(330, 450, leaf('leaf0', ['#ffc23d', '#e8862e', '#a85a1c'])) + at(390, 450, leaf('leaf1', ['#f58a4a', '#d2482f', '#8c2a1e'])) + at(450, 450, leaf('leaf2', ['#cfe07a', '#7fae3f', '#4d7a28']));
};
