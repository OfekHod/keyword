// Ask the way
module.exports = K => {
  const { street, wall, hotelOut, stationOut, S, dog, at, say, que, no, re, ci, pa, ln, lin, sh, drop, arrowG, suitcase, bag, road, homeAt, tree, leaves, many, sweat, fc, star, RED, BLUE, GOLD, ORG, GREEN, MIA, TOM, BEN, GRANNY } = K;
  const GUEST = { t: RED, h: '#1f1a18', s: ['#c98a5e', '#925a36'] };
  // a town from above: blocks, streets, the way drawn on it
  const town = (d, o = '') => wall('#dfe3ea', '#c9d0da') + many(4, r => many(5, c => at(76 + c * 154, 66 + r * 128, drop(re(-56, -42, 112, 84, 8, lin([['#ffd9a0', '#f0b070'], ['#f7b5a0', '#e08a78'], ['#fff0c8', '#ecd090'], ['#b5e36a', '#7fc255'], ['#bfe0d8', '#8cc0b6']][(r * 2 + c) % 5]))) + ln('M-56 0H56', '#000', 3, 'opacity=".12"')))) + ln(d, '#ef4b45', 13, 'stroke-dasharray="3 24"') + o;
  const left = (x, y, k = 1) => arrowG(x, y, k, 180, BLUE), right = (x, y, k = 1) => arrowG(x, y, k, 0, RED);
  const taxi = (x, y, k) => at(x, y, sh(0, 50, 120, 12) + re(-84, 34, 34, 22, 6, '#2f3650') + re(50, 34, 34, 22, 6, '#2f3650') + pa('M-74 -44L-54 -96H54L74 -44z', lin(GOLD)) + pa('M-60 -46L-45 -86H45L60 -46z', '#4a5470') + drop(re(-92, -46, 184, 88, 22, lin(GOLD))) + ci(-68, -8, 12, '#ef4b45') + ci(68, -8, 12, '#ef4b45') + re(-34, -4, 68, 24, 4, '#fff') + re(-30, -116, 60, 20, 5, '#2f3650'), k);
  const bush = x => at(x, 300, tree(0, 0, .6, leaves([['#bfe86a', '#6fbd48'], ['#9ad95a', '#4f9f40']], 30)));
  return {
    lines: [
      { q: { en: { de: 'Excuse me, where is the station?', he: 'Excuse me, where is the train station?' }, de: 'Entschuldigung, wo ist der Bahnhof?', he: 'סליחה, איפה תחנת הרכבת?' }, a: { en: 'Left here, and then right.', de: 'Hier [links] und dann [rechts].', he: 'פה [שמאלה], ואז [ימינה].' }, m: { he: { 'תחנת': 'תחנה' } }, pic: () => street('day', 1) + S(130, MIA, 'surp', { R: [70, -40] }) + say(180, 20, 210, 150, stationOut(0, 56, .5), 1) + S(620, BEN, 'happy', { L: [-90, -40] }) + say(420, 24, 190, 120, left(-44, 0, .58) + right(44, 0, .58), 0) },
      { en: 'Straight ahead here, please.', de: 'Hier geradeaus, bitte.', he: 'פה ישר, בבקשה.', m: { he: { 'ישר': '' } }, pic: () => road() + bush(120) + bush(650) + taxi(384, 420, 1) + arrowG(384, 200, 1.7, -90, GREEN) },
      { en: 'I live in this street.', de: 'Ich wohne in dieser Straße.', he: 'אני גר ברחוב הזה.', pic: () => street('day', 4) + homeAt(420, 380, 1.5) + S(170, TOM, 'big', { R: [100, -40] }) + dog(620, 390, .66, 'happy') },
      { en: 'We go right, not left!', de: 'Wir gehen rechts, nicht links!', he: 'אנחנו הולכים ימינה, לא שמאלה!', pic: () => street('day', 2) + S(300, TOM, 'think', { L: [-110, -40] }) + S(470, MIA, 'angry', { R: [110, -40] }) + left(110, 200, 1) + no(110, 200, 56, 13) + right(664, 200, 1.2) },
      { q: { en: 'Is the hotel far?', de: 'Ist das Hotel weit?', he: 'המלון רחוק?' }, a: { en: 'No, it is very near.', de: '[Nein], es ist sehr [nah].', he: '[לא], הוא מאוד [קרוב].' }, m: { he: { 'המלון': 'מלון~malon' } }, pic: () => street('day', 3) + hotelOut(570, 400, 1.15) + S(130, GUEST, 'think', { R: [92, 60] }) + suitcase(226, 410, .7, BLUE) + S(370, MIA, 'big', { R: [110, -40] }) + que(200, 110, 90) },
      { q: { en: 'Can you help me?', de: 'Können Sie mir helfen?', he: 'אתה יכול לעזור לי?' }, a: { en: { de: 'Yes, gladly!', he: 'Yes, sure!' }, de: '[Ja], [gern]!', he: '[כן], [בטח]!' }, pic: () => street('day', 4) + S(230, GRANNY, 'sad', { L: [-86, 60], R: [86, 60] }, .9, 278) + bag(136, 384, .62, ORG) + bag(324, 384, .62, RED) + sweat(300, 150, 1) + S(570, BEN, 'big', { L: [-110, 20], R: [80, -90] }) }
    ],
    story: {
      t: { en: 'Tom can help', de: 'Tom kann helfen', he: 'תום יכול לעזור' },
      s: [
        { en: { de: 'At the station a man is looking for his hotel.', he: 'Near the station a man is looking for his hotel.' }, de: 'Am Bahnhof sucht ein Mann sein Hotel.', he: 'ליד התחנה איש מחפש את המלון שלו.', pic: () => street('day', 1) + stationOut(170, 398, .9) + hotelOut(630, 398, .8) + S(410, GUEST, 'think', { L: [-90, 60], R: [40, -50] }) + suitcase(316, 412, .7, BLUE) + que(490, 140, 110) },
        { en: '"I can help!" says Tom.', de: '„Ich kann helfen!“, sagt Tom.', he: '"אני יכול לעזור!" אומר תום.', pic: () => street('day', 1) + stationOut(130, 398, .8) + S(540, TOM, 'big', { L: [-40, 20], R: [84, -100] }) + S(340, GUEST, 'happy', { L: [-90, 60] }) + suitcase(246, 412, .7, BLUE) + star(660, 110, 26, '#ffc53a') },
        { en: { de: 'They go left, then right, then left.', he: 'They go left, right and left.' }, de: 'Sie gehen links, dann rechts, dann links.', he: 'הם הולכים שמאלה, ימינה ושמאלה.', pic: () => town('M614 480V386H308V258H614V130H154V60', left(460, 386, .75) + right(460, 258, .75) + left(384, 130, .75) + at(596, 440, fc(TOM, 'big', .62)) + at(676, 446, fc(GUEST, 'happy', .62))) },
        { en: 'It is very far. The man is tired.', de: 'Es ist sehr weit. Der Mann ist müde.', he: 'זה רחוק מאוד. האיש עייף.', pic: () => street('eve', 3) + S(530, TOM, 'happy', { R: [110, -30] }) + S(270, GUEST, 'sleep', { L: [-94, 60], R: [60, 90] }) + suitcase(176, 414, .7, BLUE) + sweat(340, 150, 1.2) + sweat(180, 160, 1) },
        { en: { de: 'And the hotel? It is at the station!', he: 'And the hotel? It is near the station!' }, de: 'Und das Hotel? Es ist am Bahnhof!', he: 'והמלון? הוא ליד התחנה!', pic: () => street('night', 1) + stationOut(170, 398, .95) + hotelOut(610, 398, 1.05, 'night') + S(330, TOM, 'shy', { R: [60, -60] }, .85, 290) + S(450, GUEST, 'surp', { L: [-60, -90], R: [60, -90] }, .85, 290) }
      ],
      q: { en: 'Where is the hotel?', de: 'Wo ist das Hotel?', he: 'איפה המלון?' }, a: [{ en: { de: 'At the station.', he: 'Near the station.' }, de: 'Am Bahnhof.', he: 'ליד התחנה.' }, { en: { de: 'At the café.', he: 'Near the café.' }, de: 'Am Café.', he: 'ליד בית הקפה.' }, { en: 'Very far.', de: 'Sehr weit.', he: 'רחוק מאוד.' }], k: { de: 'Bahnhof', he: 'התחנה' }, m: { he: { 'והמלון': 'מלון~malon', 'המלון': 'מלון~malon' } },
      pic: () => town('M154 60V130H614V258H308V386H614V480', at(384, 250, drop(ci(0, 0, 100, '#fff')) + hotelOut(0, 76, .52)) + que(590, 340, 180))
    }
  };
};
