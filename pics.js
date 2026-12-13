// KeyWord: the picture cards. Each picture with the things that are really in it, in English (checked by eye).
// The list between the <pics> marks is made by tools/pics/make.py; the pictures are pics/<f>.webp.
// KW_PIC_MAP(words) finds, per course, the words whose main English meaning is one of those things.
(function (root) {
  // <pics>
  const KW_PICS = [
    { f: 'b01_family_dinner', tags: ["family", "mother", "father", "child", "boy", "table", "eat", "cat", "window", "chair", "plant", "lamp"] },
    { f: 'b02_rain_dog', tags: ["rain", "umbrella", "dog", "house", "night", "woman", "man", "friend", "tree", "evening"] },
    { f: 'b03_hello_door', tags: ["woman", "hello", "house", "door", "window", "roof"] },
    { f: 'b04_bench_talk', tags: ["man", "woman", "bench", "tree", "talk", "speak", "flower", "cloud", "autumn"] },
    { f: 'b05_three_friends_bye', tags: ["friend", "three", "goodbye", "girl", "boy", "children", "street", "tree"] },
    { f: 'b06_cafe_table', tags: ["coffee", "milk", "glass", "cake", "cup", "table", "chair"] },
    { f: 'b07_water_bread', tags: ["man", "water", "glass", "bread", "drink", "table"] },
    { f: 'b08_cafe_bill_beer', tags: ["beer", "glass", "woman", "man", "waiter", "bill", "table", "chair", "window"] },
    { f: 'b09_station_ticket', tags: ["train", "station", "man", "paper"] },
    { f: 'b10_hotel_street_taxi', tags: ["hotel", "street", "taxi", "car", "woman", "suitcase", "tree", "city"] },
    { f: 'b11_bathroom', tags: ["toilet", "bathroom", "sink", "mirror", "towel", "plant"] },
    { f: 'b12_shop_pay', tags: ["woman", "money", "pay", "shop", "fruit", "bottle", "basket", "seller"] },
    { f: 'b13_apples_bananas', tags: ["apple", "banana", "two", "red", "yellow", "table", "fruit"] },
    { f: 'b14_girl_balloons', tags: ["girl", "balloon", "child", "tree", "park", "dress", "red"] },
    { f: 'b15_dog_cat', tags: ["dog", "cat", "big", "small", "grey", "brown"] },
    { f: 'b16_shop_open', tags: ["shop", "open", "fruit", "vegetables", "man", "bag", "buy", "tree"] },
    { f: 'b17_big_small_house', tags: ["house", "sky", "cloud", "grass", "door", "window", "flower"] },
    { f: 'b18_road_far', tags: ["man", "road", "far", "mountain", "go", "walk", "backpack", "tree"] },
    { f: 'b19_city_bus', tags: ["city", "bus", "street", "bicycle", "building", "tree", "red"] },
    { f: 'b20_farm', tags: ["farm", "cow", "horse", "barn", "fence", "field", "countryside", "grass"] },
    { f: 'b21_night_bed', tags: ["night", "bed", "sleep", "woman", "moon", "star", "window", "lamp"] },
    { f: 'b22_evening_clock', tags: ["evening", "sunset", "sun", "man", "clock", "window", "sofa", "plant"] },
    { f: 'b23_early_sunrise', tags: ["early", "morning", "sun", "man", "coffee", "cup", "kitchen", "window"] },
    { f: 'b24_late_desk', tags: ["late", "night", "woman", "laptop", "lamp", "clock", "moon", "desk", "star", "work"] },
    { f: 'b25_neighbours', tags: ["neighbour", "man", "woman", "old", "house", "garden", "fence", "flower"] },
    { f: 'b26_weather', tags: ["weather", "sun", "cloud", "rainbow", "rain", "house", "tree"] },
    { f: 'b27_phone_sofa', tags: ["woman", "phone", "sofa", "tea", "cup", "laptop", "clock", "lamp", "plant", "talk"] },
    { f: 'b28_market', tags: ["market", "bread", "milk", "cheese", "egg", "man", "woman", "buy", "seller", "bottle"] },
    { f: 'b29_clock_calendar', tags: ["clock", "calendar", "week", "apple", "fruit", "bowl", "kitchen"] },
    { f: 'b30_icecream_park', tags: ["boy", "girl", "ice cream", "eat", "park", "tree", "water", "children"] },
    { f: 'b31_snowman', tags: ["snow", "winter", "children", "snowman", "tree", "hat", "scarf", "cold"] },
    { f: 'b32_night_street_closed', tags: ["night", "street", "shop", "closed", "lamp", "house", "window"] },
    { f: 'b33_taxi_pay', tags: ["taxi", "car", "money", "pay", "man", "driver", "city"] },
    { f: 'b34_big_beer_small_water', tags: ["beer", "glass", "table", "plant"] },
    { f: 'b35_family_train', tags: ["family", "train", "station", "suitcase", "father", "boy", "girl", "walk", "go"] },
    { f: 'b36_grandparents_birds', tags: ["grandmother", "grandfather", "bird", "bench", "tree", "old", "apple"] },
    { f: 'b37_mother_baby', tags: ["mother", "baby", "dog", "woman", "living room", "armchair", "window", "plant"] },
    { f: 'b38_ten_eggs', tags: ["egg", "kitchen", "pot", "soup"] },
    { f: 'b39_handshake', tags: ["man", "woman", "hello", "bicycle", "meet", "door", "wall"] },
    { f: 'b40_crossroads', tags: ["woman", "map", "sign", "road", "tourist", "hat", "mountain"] },
    { f: 'b41_classroom', tags: ["teacher", "school", "class", "students", "board", "desk", "speak", "window", "children"] },
    { f: 'b42_friends_hug', tags: ["friend", "woman", "door", "flower", "bag", "come", "lamp", "house"] }
  ];
  // </pics>

  // The single-word pictures (pics/s/<f>.webp): one thing or one doing each. Made by tools/pics/singles.py.
  // <singles>
  const KW_SINGLES = [
    { f: "coffee", en: ["coffee"], kind: 'thing', step: 2 },
    { f: "run", en: ["run"], kind: 'action' },
    { f: "swim", en: ["swim"], kind: 'action' },
    { f: "ticket", en: ["ticket"], kind: 'thing', step: 2 }
  ];
  // </singles>

  // A meaning as it is compared: lower case, "to " and articles off, (notes) off, one spelling (grey, gray)
  const SAME = { grey: 'gray', neighbour: 'neighbor', colour: 'color', children: 'child', people: 'person', telephone: 'phone', 'mobile phone': 'phone', 'cell phone': 'phone' };
  const NOT = { Star: 1 };   // German der Star is a celebrity (a star in the sky is der Stern)
  function norm(s) {
    s = String(s).toLowerCase().replace(/\s*\([^)]*\)/g, ' ').replace(/^\s*(to|the|a|an)\s+/, '').replace(/\s+/g, ' ').trim();
    return SAME[s] || s;
  }
  function forms(s) {   // the meaning and its singular / plural
    const out = [s];
    if (/[^s]s$/.test(s)) out.push(s.slice(0, -1));
    else out.push(s + 's');
    return out;
  }
  // The main sense of a word: its first meaning, split where it gives two (a, b / c). A verb is told by its "to ".
  function senses(w) {
    const first = String(w.en[0] || '');
    // a note that makes it another thing than the pictures show: to go by car, a cold you catch, hello on the phone, glass the material, old of a thing
    if (NOT[w.id] || /\((by vehicle|illness|[^)]*phone|material|things?\b)/.test(first)) return { list: [], verb: /^\s*to\s/i.test(first) };
    return { list: first.split(/[,/]/).map(norm).filter(Boolean), verb: /^\s*to\s/i.test(first) };
  }
  const VERBS = { eat: 1, drink: 1, talk: 1, speak: 1, pay: 1, buy: 1, go: 1, walk: 1, sleep: 1, work: 1, meet: 1, come: 1 };
  // tag -> the ids of the words that show it; and every word's meanings (all of them), to keep wrong chips away from the picture
  function map(words) {
    const byTag = {}, want = {};
    KW_PICS.forEach(function (p) { p.tags.forEach(function (t) { const k = norm(t), l = want[k] || (want[k] = []); if (l.indexOf(t) < 0) l.push(t); }); });
    words.forEach(function (w) {
      if (!w.en || !w.en.length) return;
      const s = senses(w);
      s.list.forEach(function (m) {
        forms(m).forEach(function (f) {
          (want[f] || []).forEach(function (tag) {
            if (!!VERBS[tag] !== s.verb) return;   // "train" is not trainieren, "rain" is der Regen
            const ids = byTag[tag] || (byTag[tag] = []);
            if (ids.indexOf(w.id) < 0) ids.push(w.id);
          });
        });
      });
    });
    return byTag;
  }
  // Every meaning of a word (not only the main one), as compared: a wrong chip must not mean anything in the picture
  function allMeanings(w) {
    const out = [];
    (w.en || []).forEach(function (e) { String(e).split(/[,/]/).forEach(function (m) { m = norm(m); if (m) out.push.apply(out, forms(m)); }); });
    return out;
  }
  // A single picture -> the ids of the words that are it, by their main English meaning (a doing to a verb, a thing to a noun)
  function singleMap(words) {
    const want = {}, out = {};
    KW_SINGLES.forEach(function (p) { p.en.forEach(function (e) { const k = norm(e); (want[k] = want[k] || []).push(p); }); });
    words.forEach(function (w) {
      if (!w.en || !w.en.length || w.fn) return;
      const s = senses(w);
      s.list.forEach(function (m) {
        forms(m).forEach(function (f) {
          (want[f] || []).forEach(function (p) {
            if ((p.kind === 'action') !== s.verb) return;
            const ids = out[p.f] || (out[p.f] = []);
            if (ids.indexOf(w.id) < 0) ids.push(w.id);
          });
        });
      });
    });
    return out;
  }
  root.KW_PICS = KW_PICS;
  root.KW_SINGLES = KW_SINGLES;
  root.KW_PIC_MAP = map;
  root.KW_SINGLE_MAP = singleMap;
  root.KW_PIC_MEANS = allMeanings;
  root.KW_PIC_NORM = norm;
  if (typeof module !== 'undefined' && module.exports) module.exports = { pics: KW_PICS, singles: KW_SINGLES, map: map, singleMap: singleMap, meanings: allMeanings, norm: norm };
})(typeof self !== 'undefined' ? self : this);
