// KeyWord: "Who took the key?" — a suspect lineup card, in every course.
// Someone took the key; a witness describes them in 2 to 4 short sentences of the course's language; the player taps the
// one who did it. A wrong pick is stamped INNOCENT and the game says what is true of that person ("No! Number two. She
// isn't wearing glasses."). Each clue is a listening answer for its words.
// The case maker is pure (tested in test.js): exactly one suspect fits every clue, every clue rules someone out (each
// clue after the first is needed: some suspect fails only that one), and no suspect is impossible (no woman with a
// beard; grey hair goes with old age). The sentences come from per-language predicate tables below, never typed by hand
// per case, so a clue and its feedback always match. The card itself (play) is drawn inside the game's card by app.js.
(function (root) {
  'use strict';

  // ---- what a suspect looks like
  const HAIR = ['black', 'brown', 'blond', 'red', 'grey'];
  const BOOLS = ['glasses', 'jacket', 'beard', 'hat', 'scarf', 'tie', 'curly'];
  const NEG_OK = { glasses: 1, jacket: 1, beard: 1, hat: 1, scarf: 1, tie: 1, item: 1 };   // a clue that may be said negated ("no glasses")
  // things a suspect holds: their picture is one of the game's emoji icons (icons/<file>.png)
  const ITEMS = { water: 'droplet', coffee: 'hot-beverage', bread: 'bread', ticket: 'ticket', tea: 'teacup-without-handle', beer: 'beer-mug',
    cake: 'shortcake', apple: 'red-apple', book: 'closed-book', flower: 'tulip', umbrella: 'umbrella', banana: 'banana', newspaper: 'newspaper' };
  const ITEM_KEYS = Object.keys(ITEMS);

  // ---- the course: the language its sentences are in, and the language of their meanings
  const LANG = { de: 'de', es: 'es', he: 'he', el: 'el', ru: 'ru', pl: 'pl', en: 'en', eh: 'en' };
  const MEAN = { de: 'en', es: 'en', he: 'en', el: 'en', ru: 'en', pl: 'en', en: 'de', eh: 'he' };

  // ---- the words of each course (ids of its words file) a clue is made of. null: the course has no such word, so
  // that clue is never asked (it may still be said as feedback). The English courses use their base course's ids.
  const IDS = {
    de: { man: 'Mann', woman: 'Frau', tall: 'groß', short: 'klein', old: 'alt', young: 'jung', glasses: 'Brille', hair: 'Haar',
      black: 'schwarz', brown: 'braun', blond: 'blond', red: 'rot', grey: 'grau', curly: 'lockig', jacket: 'Jacke', beard: 'Bart', hat: 'Hut', scarf: 'Schal', tie: 'Krawatte',
      water: 'Wasser', coffee: 'Kaffee', bread: 'Brot', ticket: 'Fahrkarte', tea: 'Tee', beer: 'Bier', cake: 'Kuchen', apple: 'Apfel', book: 'Buch',
      flower: 'Blume', umbrella: 'Schirm', banana: 'Banane', newspaper: 'Zeitung' },
    es: { man: 'hombre', woman: 'mujer', tall: 'alto', short: 'bajo', old: 'viejo', young: 'joven', glasses: 'gafas', hair: 'pelo',
      black: 'negro', brown: null, blond: 'rubio', red: null, grey: null, curly: 'rizado', jacket: 'chaqueta', beard: 'barba', hat: 'sombrero', scarf: 'bufanda', tie: 'corbata',
      water: 'agua', coffee: 'café', bread: 'pan', ticket: 'billete', tea: 'té', beer: 'cerveza', cake: 'tarta', apple: 'manzana', book: 'libro',
      flower: 'flor', umbrella: 'paraguas', banana: 'plátano', newspaper: 'periódico' },
    he: { man: 'גבר', woman: 'אישה', tall: 'גבוה', short: 'נמוך', old: 'זקן~zaken', young: 'צעיר', glasses: 'משקפיים', hair: 'שיער',
      black: 'שחור', brown: 'חום~chum', blond: 'בלונדיני', red: null, grey: 'אפור', curly: 'מתולתל', jacket: 'מעיל', beard: 'זקן', hat: 'כובע', scarf: 'צעיף', tie: 'עניבה',
      water: 'מים', coffee: 'קפה', bread: 'לחם', ticket: 'כרטיס', tea: 'תה', beer: 'בירה', cake: 'עוגה', apple: 'תפוח', book: 'ספר~sefer',
      flower: 'פרח', umbrella: 'מטרייה', banana: 'בננה', newspaper: 'עיתון' },
    el: { man: 'άντρας', woman: 'γυναίκα', tall: 'ψηλός', short: 'κοντός', old: null, young: 'νέος', glasses: 'γυαλιά', hair: 'μαλλιά',
      black: 'μαύρος', brown: null, blond: null, red: 'κόκκινος', grey: null, curly: 'σγουρός', jacket: 'μπουφάν', beard: 'γένια', hat: 'καπέλο', scarf: 'κασκόλ', tie: 'γραβάτα',
      water: 'νερό', coffee: 'καφές', bread: 'ψωμί', ticket: 'εισιτήριο', tea: 'τσάι', beer: 'μπίρα', cake: 'κέικ', apple: 'μήλο', book: 'βιβλίο',
      flower: 'λουλούδι', umbrella: 'ομπρέλα', banana: 'μπανάνα', newspaper: 'εφημερίδα' },
    ru: { man: 'мужчина', woman: 'женщина', tall: 'высокий', short: 'низкий', old: 'старый', young: 'молодой', glasses: 'очки', hair: 'волосы',
      black: 'чёрный', brown: null, blond: 'светлый', red: null, grey: null, curly: 'кудрявый', jacket: 'куртка', beard: 'борода', hat: 'шляпа', scarf: 'шарф', tie: 'галстук',
      water: 'вода', coffee: 'кофе', bread: 'хлеб', ticket: 'билет', tea: 'чай', beer: 'пиво', cake: 'торт', apple: 'яблоко', book: 'книга',
      flower: 'цветок', umbrella: 'зонтик', banana: 'банан', newspaper: 'газета' },
    pl: { man: 'mężczyzna', woman: 'kobieta', tall: 'wysoki', short: 'niski', old: 'stary', young: 'młody', glasses: 'okulary', hair: 'włosy',
      black: 'czarny', brown: 'brązowy', blond: null, red: null, grey: null, curly: 'kręcony', jacket: 'kurtka', beard: 'broda', hat: 'kapelusz', scarf: 'szalik', tie: 'krawat',
      water: 'woda', coffee: 'kawa', bread: 'chleb', ticket: 'bilet', tea: 'herbata', beer: 'piwo', cake: 'ciasto', apple: 'jabłko', book: 'książka',
      flower: 'kwiat', umbrella: 'parasol', banana: 'banan', newspaper: 'gazeta' }
  };
  IDS.en = IDS.de;
  IDS.eh = IDS.he;

  // ---- the sentences, per language. An entry is a string, or { m, f } where the form follows the suspect's sex; an
  // array is [said, negated]. {P} is the subject pronoun (de, en, he, ru), {L} Hebrew lo/la, {G} Russian nego/neyo.
  // hair.<colour>, item.<thing>; curly negated is "straight hair" (said as feedback only, never asked).
  const MF = function (m, f) { return { m: m, f: f }; };
  const TX = {};
  TX.de = (function () {
    const t = { P: MF('Er', 'Sie'),
      thief: MF('Der Täter ist ein Mann.', 'Die Täterin ist eine Frau.'), is: MF('Er ist ein Mann.', 'Sie ist eine Frau.'),
      caught: 'Gefasst!', no: ['eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs'].map(function (n) { return 'Nein! Nummer ' + n + '.'; }),
      tall: '{P} ist groß.', short: '{P} ist klein.', old: '{P} ist alt.', young: '{P} ist jung.',
      glasses: ['{P} trägt eine Brille.', '{P} trägt keine Brille.'], jacket: ['{P} trägt eine Jacke.', '{P} trägt keine Jacke.'],
      beard: ['{P} hat einen Bart.', '{P} hat keinen Bart.'], hat: ['{P} trägt einen Hut.', '{P} trägt keinen Hut.'],
      scarf: ['{P} trägt einen Schal.', '{P} trägt keinen Schal.'], tie: ['{P} trägt eine Krawatte.', '{P} trägt keine Krawatte.'],
      curly: ['{P} hat lockige Haare.', '{P} hat glatte Haare.'] };
    [['black', 'schwarze'], ['brown', 'braune'], ['blond', 'blonde'], ['red', 'rote'], ['grey', 'graue']].forEach(function (h) { t['hair.' + h[0]] = '{P} hat ' + h[1] + ' Haare.'; });
    [['water', 'Wasser', 'kein Wasser'], ['coffee', 'einen Kaffee', 'keinen Kaffee'], ['bread', 'ein Brot', 'kein Brot'], ['ticket', 'eine Fahrkarte', 'keine Fahrkarte'],
      ['tea', 'einen Tee', 'keinen Tee'], ['beer', 'ein Bier', 'kein Bier'], ['cake', 'einen Kuchen', 'keinen Kuchen'], ['apple', 'einen Apfel', 'keinen Apfel'],
      ['book', 'ein Buch', 'kein Buch'], ['flower', 'eine Blume', 'keine Blume'], ['umbrella', 'einen Schirm', 'keinen Schirm'], ['banana', 'eine Banane', 'keine Banane'],
      ['newspaper', 'eine Zeitung', 'keine Zeitung']].forEach(function (x) { t['item.' + x[0]] = ['{P} hat ' + x[1] + '.', '{P} hat ' + x[2] + '.']; });
    return t;
  })();
  TX.en = (function () {
    const t = { P: MF('He', 'She'),
      thief: MF('The thief is a man.', 'The thief is a woman.'), is: MF('He is a man.', 'She is a woman.'),
      caught: MF('Got him!', 'Got her!'), no: ['one', 'two', 'three', 'four', 'five', 'six'].map(function (n) { return 'No! Number ' + n + '.'; }),
      tall: '{P} is tall.', short: '{P} is short.', old: '{P} is old.', young: '{P} is young.',
      glasses: ['{P} wears glasses.', '{P} doesn\'t wear glasses.'], jacket: ['{P} is wearing a jacket.', '{P} isn\'t wearing a jacket.'],
      beard: ['{P} has a beard.', '{P} doesn\'t have a beard.'], hat: ['{P} is wearing a hat.', '{P} isn\'t wearing a hat.'],
      scarf: ['{P} is wearing a scarf.', '{P} isn\'t wearing a scarf.'], tie: ['{P} is wearing a tie.', '{P} isn\'t wearing a tie.'],
      curly: ['{P} has curly hair.', '{P} has straight hair.'] };
    HAIR.forEach(function (h) { t['hair.' + h] = '{P} has ' + h + ' hair.'; });
    [['water', 'water', 'any water'], ['coffee', 'a coffee', 'a coffee'], ['bread', 'bread', 'any bread'], ['ticket', 'a ticket', 'a ticket'], ['tea', 'a tea', 'a tea'],
      ['beer', 'a beer', 'a beer'], ['cake', 'a cake', 'a cake'], ['apple', 'an apple', 'an apple'], ['book', 'a book', 'a book'], ['flower', 'a flower', 'a flower'],
      ['umbrella', 'an umbrella', 'an umbrella'], ['banana', 'a banana', 'a banana'], ['newspaper', 'a newspaper', 'a newspaper']].forEach(function (x) {
      t['item.' + x[0]] = ['{P} has ' + x[1] + '.', '{P} doesn\'t have ' + x[2] + '.'];
    });
    return t;
  })();
  TX.es = (function () {
    const t = { thief: MF('El ladrón es un hombre.', 'La ladrona es una mujer.'), is: MF('Es un hombre.', 'Es una mujer.'),
      caught: MF('¡Lo tenemos!', '¡La tenemos!'), no: ['uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis'].map(function (n) { return '¡No! El número ' + n + '.'; }),
      tall: MF('Es alto.', 'Es alta.'), short: MF('Es bajo.', 'Es baja.'), old: MF('Es viejo.', 'Es vieja.'), young: 'Es joven.',
      glasses: ['Lleva gafas.', 'No lleva gafas.'], jacket: ['Lleva una chaqueta.', 'No lleva chaqueta.'],
      beard: ['Tiene barba.', 'No tiene barba.'], hat: ['Lleva un sombrero.', 'No lleva sombrero.'],
      scarf: ['Lleva una bufanda.', 'No lleva bufanda.'], tie: ['Lleva una corbata.', 'No lleva corbata.'],
      curly: ['Tiene el pelo rizado.', 'Tiene el pelo liso.'],
      'hair.black': 'Tiene el pelo negro.', 'hair.brown': 'Tiene el pelo castaño.', 'hair.blond': 'Tiene el pelo rubio.',
      'hair.red': MF('Es pelirrojo.', 'Es pelirroja.'), 'hair.grey': 'Tiene el pelo canoso.' };
    [['water', 'agua', 'agua'], ['coffee', 'un café', 'café'], ['bread', 'pan', 'pan'], ['ticket', 'un billete', 'billete'], ['tea', 'un té', 'té'],
      ['beer', 'una cerveza', 'cerveza'], ['cake', 'una tarta', 'tarta'], ['apple', 'una manzana', 'ninguna manzana'], ['book', 'un libro', 'ningún libro'],
      ['flower', 'una flor', 'ninguna flor'], ['umbrella', 'un paraguas', 'paraguas'], ['banana', 'un plátano', 'ningún plátano'], ['newspaper', 'un periódico', 'ningún periódico']].forEach(function (x) {
      t['item.' + x[0]] = ['Tiene ' + x[1] + '.', 'No tiene ' + x[2] + '.'];
    });
    return t;
  })();
  TX.he = (function () {
    const t = { P: MF('הוא', 'היא'), L: MF('לו', 'לה'),
      thief: MF('הגנב הוא גבר.', 'הגנבת היא אישה.'), is: MF('הוא גבר.', 'היא אישה.'),
      caught: MF('תפסנו אותו!', 'תפסנו אותה!'), no: ['אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש'].map(function (n) { return 'לא! מספר ' + n + '.'; }),
      tall: MF('הוא גבוה.', 'היא גבוהה.'), short: MF('הוא נמוך.', 'היא נמוכה.'), old: MF('הוא זקן.', 'היא זקנה.'), young: MF('הוא צעיר.', 'היא צעירה.'),
      glasses: ['יש {L} משקפיים.', 'אין {L} משקפיים.'],
      jacket: [MF('הוא לובש מעיל.', 'היא לובשת מעיל.'), MF('הוא לא לובש מעיל.', 'היא לא לובשת מעיל.')],
      beard: ['יש {L} זקן.', 'אין {L} זקן.'],
      hat: [MF('הוא חובש כובע.', 'היא חובשת כובע.'), MF('הוא לא חובש כובע.', 'היא לא חובשת כובע.')],
      scarf: ['יש {L} צעיף.', 'אין {L} צעיף.'], tie: ['יש {L} עניבה.', 'אין {L} עניבה.'],
      curly: ['יש {L} שיער מתולתל.', 'יש {L} שיער חלק.'] };
    [['black', 'שחור'], ['brown', 'חום'], ['blond', 'בלונדיני'], ['red', 'ג\'ינג\'י'], ['grey', 'אפור']].forEach(function (h) { t['hair.' + h[0]] = 'יש {L} שיער ' + h[1] + '.'; });
    [['water', 'מים'], ['coffee', 'קפה'], ['bread', 'לחם'], ['ticket', 'כרטיס'], ['tea', 'תה'], ['beer', 'בירה'], ['cake', 'עוגה'], ['apple', 'תפוח'], ['book', 'ספר'],
      ['flower', 'פרח'], ['umbrella', 'מטרייה'], ['banana', 'בננה'], ['newspaper', 'עיתון']].forEach(function (x) { t['item.' + x[0]] = ['יש {L} ' + x[1] + '.', 'אין {L} ' + x[1] + '.']; });
    return t;
  })();
  TX.el = (function () {
    const t = { thief: MF('Ο κλέφτης είναι άντρας.', 'Η κλέφτρα είναι γυναίκα.'), is: MF('Είναι άντρας.', 'Είναι γυναίκα.'),
      caught: MF('Τον πιάσαμε!', 'Την πιάσαμε!'), no: ['ένα', 'δύο', 'τρία', 'τέσσερα', 'πέντε', 'έξι'].map(function (n) { return 'Όχι! Το νούμερο ' + n + '.'; }),
      tall: MF('Είναι ψηλός.', 'Είναι ψηλή.'), short: MF('Είναι κοντός.', 'Είναι κοντή.'), old: MF('Είναι ηλικιωμένος.', 'Είναι ηλικιωμένη.'), young: MF('Είναι νέος.', 'Είναι νέα.'),
      glasses: ['Φοράει γυαλιά.', 'Δεν φοράει γυαλιά.'], jacket: ['Φοράει μπουφάν.', 'Δεν φοράει μπουφάν.'],
      beard: ['Έχει γένια.', 'Δεν έχει γένια.'], hat: ['Φοράει καπέλο.', 'Δεν φοράει καπέλο.'],
      scarf: ['Φοράει κασκόλ.', 'Δεν φοράει κασκόλ.'], tie: ['Φοράει γραβάτα.', 'Δεν φοράει γραβάτα.'],
      curly: ['Έχει σγουρά μαλλιά.', 'Έχει ίσια μαλλιά.'] };
    [['black', 'μαύρα'], ['brown', 'καστανά'], ['blond', 'ξανθά'], ['red', 'κόκκινα'], ['grey', 'γκρίζα']].forEach(function (h) { t['hair.' + h[0]] = 'Έχει ' + h[1] + ' μαλλιά.'; });
    [['water', 'νερό', 'νερό'], ['coffee', 'έναν καφέ', 'καφέ'], ['bread', 'ψωμί', 'ψωμί'], ['ticket', 'ένα εισιτήριο', 'εισιτήριο'], ['tea', 'ένα τσάι', 'τσάι'],
      ['beer', 'μια μπίρα', 'μπίρα'], ['cake', 'ένα κέικ', 'κέικ'], ['apple', 'ένα μήλο', 'μήλο'], ['book', 'ένα βιβλίο', 'βιβλίο'], ['flower', 'ένα λουλούδι', 'λουλούδι'],
      ['umbrella', 'μια ομπρέλα', 'ομπρέλα'], ['banana', 'μια μπανάνα', 'μπανάνα'], ['newspaper', 'μια εφημερίδα', 'εφημερίδα']].forEach(function (x) {
      t['item.' + x[0]] = ['Έχει ' + x[1] + '.', 'Δεν έχει ' + x[2] + '.'];
    });
    return t;
  })();
  TX.ru = (function () {
    const t = { P: MF('Он', 'Она'), G: MF('него', 'неё'),
      thief: MF('Вор — мужчина.', 'Воровка — женщина.'), is: MF('Это мужчина.', 'Это женщина.'),
      caught: MF('Попался!', 'Попалась!'), no: ['один', 'два', 'три', 'четыре', 'пять', 'шесть'].map(function (n) { return 'Нет! Номер ' + n + '.'; }),
      tall: MF('Он высокий.', 'Она высокая.'), short: '{P} низкого роста.', old: MF('Он старый.', 'Она старая.'), young: MF('Он молодой.', 'Она молодая.'),
      glasses: ['{P} в очках.', '{P} без очков.'], jacket: ['{P} в куртке.', '{P} без куртки.'],
      beard: ['У {G} борода.', 'У {G} нет бороды.'], hat: ['{P} в шляпе.', '{P} без шляпы.'],
      scarf: ['{P} в шарфе.', '{P} без шарфа.'], tie: ['{P} в галстуке.', '{P} без галстука.'],
      curly: ['У {G} кудрявые волосы.', 'У {G} прямые волосы.'] };
    [['black', 'чёрные'], ['brown', 'каштановые'], ['blond', 'светлые'], ['red', 'рыжие'], ['grey', 'седые']].forEach(function (h) { t['hair.' + h[0]] = 'У {G} ' + h[1] + ' волосы.'; });
    [['water', 'вода', 'воды'], ['coffee', 'кофе', 'кофе'], ['bread', 'хлеб', 'хлеба'], ['ticket', 'билет', 'билета'], ['tea', 'чай', 'чая'], ['beer', 'пиво', 'пива'],
      ['cake', 'торт', 'торта'], ['apple', 'яблоко', 'яблока'], ['book', 'книга', 'книги'], ['flower', 'цветок', 'цветка'], ['umbrella', 'зонтик', 'зонтика'],
      ['banana', 'банан', 'банана'], ['newspaper', 'газета', 'газеты']].forEach(function (x) { t['item.' + x[0]] = ['У {G} ' + x[1] + '.', 'У {G} нет ' + x[2] + '.']; });
    return t;
  })();
  TX.pl = (function () {
    const t = { thief: MF('Złodziej to mężczyzna.', 'Złodziejka to kobieta.'), is: MF('To mężczyzna.', 'To kobieta.'),
      caught: MF('Mamy go!', 'Mamy ją!'), no: ['jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć'].map(function (n) { return 'Nie! Numer ' + n + '.'; }),
      tall: MF('Jest wysoki.', 'Jest wysoka.'), short: MF('Jest niski.', 'Jest niska.'), old: MF('Jest stary.', 'Jest stara.'), young: MF('Jest młody.', 'Jest młoda.'),
      glasses: ['Nosi okulary.', 'Nie nosi okularów.'], jacket: ['Ma na sobie kurtkę.', 'Nie ma na sobie kurtki.'],
      beard: ['Ma brodę.', 'Nie ma brody.'], hat: ['Ma na sobie kapelusz.', 'Nie ma na sobie kapelusza.'],
      scarf: ['Ma na sobie szalik.', 'Nie ma na sobie szalika.'], tie: ['Ma na sobie krawat.', 'Nie ma na sobie krawata.'],
      curly: ['Ma kręcone włosy.', 'Ma proste włosy.'] };
    [['black', 'czarne'], ['brown', 'brązowe'], ['blond', 'blond'], ['red', 'rude'], ['grey', 'siwe']].forEach(function (h) { t['hair.' + h[0]] = 'Ma ' + h[1] + ' włosy.'; });
    [['water', 'wodę', 'wody'], ['coffee', 'kawę', 'kawy'], ['bread', 'chleb', 'chleba'], ['ticket', 'bilet', 'biletu'], ['tea', 'herbatę', 'herbaty'], ['beer', 'piwo', 'piwa'],
      ['cake', 'ciasto', 'ciasta'], ['apple', 'jabłko', 'jabłka'], ['book', 'książkę', 'książki'], ['flower', 'kwiat', 'kwiatu'], ['umbrella', 'parasol', 'parasola'],
      ['banana', 'banana', 'banana'], ['newspaper', 'gazetę', 'gazety']].forEach(function (x) { t['item.' + x[0]] = ['Ma ' + x[1] + '.', 'Nie ma ' + x[2] + '.']; });
    return t;
  })();

  // ---- clues: { a: attribute, v: value, neg } — a: sex | height | age | hair | item | one of BOOLS (v true)
  function keyOf(o) { return o.a === 'height' || o.a === 'age' ? o.v : o.a === 'hair' || o.a === 'item' ? o.a + '.' + o.v : o.a; }
  function fill(l, e, sex) {
    const t = TX[l];
    if (e && typeof e === 'object') e = e[sex];
    return String(e).replace('{P}', t.P ? t.P[sex] : '').replace('{L}', t.L ? t.L[sex] : '').replace('{G}', t.G ? t.G[sex] : '');
  }
  // A clue said in language l about a suspect of this sex. The first clue (sex) names the thief; as feedback the sex is "She is a woman".
  function text(l, o, sex, asFact) {
    const t = TX[l];
    if (o.a === 'sex') return fill(l, asFact ? t.is : t.thief, o.v);
    const e = t[keyOf(o)];
    return fill(l, Array.isArray(e) ? e[o.neg ? 1 : 0] : e, sex);
  }
  function holds(p, o) { return (p[o.a] === o.v) !== !!o.neg; }

  // ---- a random suspect; set(p, clue, ok) makes p fit the clue (ok) or fail it, keeping the looks possible
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  const SKIN = ['#f6d3b5', '#eec19c', '#d9a179', '#b8805a', '#8d5a3b'];
  const SHIRT = ['#ef8a62', '#f2b84b', '#6cb5e8', '#7bc47f', '#e57aa8', '#9a8be0', '#f08a8a', '#56c2b0'];
  const PANTS = ['#4a6fa5', '#3f5577', '#6b5b4e', '#556b5d', '#5c4d7d'];
  const COAT = ['#c0603a', '#4f7a5a', '#3e5f8a', '#8a5a3c', '#7a4f86', '#a3473f'];
  function person(r, sex) {
    const old = r() < 0.25;
    const p = { sex: sex || pick(r, ['m', 'f']), height: r() < 0.5 ? 'tall' : 'short', age: old ? 'old' : 'young', hair: old ? 'grey' : pick(r, HAIR.slice(0, 4)),
      curly: r() < 0.3, glasses: r() < 0.35, jacket: r() < 0.4, beard: r() < 0.3, hat: r() < 0.25, scarf: r() < 0.25, tie: r() < 0.2, item: pick(r, ITEM_KEYS),
      skin: pick(r, SKIN), shirt: pick(r, SHIRT), pants: pick(r, PANTS), coat: pick(r, COAT) };
    if (p.sex === 'f') p.beard = false;
    return p;
  }
  function other(r, list, v) { return pick(r, list.filter(function (x) { return x !== v; })); }
  function set(r, p, o, ok) {
    const want = ok !== !!o.neg;   // should p[a] be v?
    if (o.a === 'sex') { p.sex = want ? o.v : o.v === 'm' ? 'f' : 'm'; if (p.sex === 'f') p.beard = false; return; }
    if (o.a === 'height') p.height = want ? o.v : o.v === 'tall' ? 'short' : 'tall';
    else if (o.a === 'age') { p.age = want ? o.v : o.v === 'old' ? 'young' : 'old'; p.hair = p.age === 'old' ? 'grey' : p.hair === 'grey' ? pick(r, HAIR.slice(0, 4)) : p.hair; }
    else if (o.a === 'hair') { p.hair = want ? o.v : other(r, HAIR, o.v); p.age = p.hair === 'grey' ? 'old' : 'young'; }
    else if (o.a === 'item') p.item = want ? o.v : other(r, ITEM_KEYS, o.v);
    else p[o.a] = want ? o.v : !o.v;
    if (p.sex === 'f') p.beard = false;
  }

  // ---- how hard: by how the player does lately (app.js passes the ladder's tier: struggling 0, normal 1, strong 2)
  // 0 struggling: 3 suspects, 2 clues, the text and its English shown; 1 normal: 4-5 suspects, 3 clues, the text shown,
  // the English once solved; 2 strong: 6 suspects, 4 clues with a negation, the text hidden until solved.
  const TIERS = [{ n: [3, 3], k: 2, neg: false, text: true, mean: true }, { n: [4, 4], k: 3, neg: false, text: true, mean: false }, { n: [4, 4], k: 3, neg: true, text: false, mean: false }];   // 3 suspects, then 4, never more

  // Every clue the course could ask about a culprit of this sex, from the words usable now. Each: { a, v, neg, ids }
  function options(c, sex, ok, neg) {
    const W = IDS[c], out = [];
    const add = function (o, ids) { if (ids.every(function (id) { return !!id && ok(id); })) out.push(Object.assign(o, { ids: ids })); };
    ['tall', 'short'].forEach(function (v) { add({ a: 'height', v: v }, [W[v]]); });
    ['old', 'young'].forEach(function (v) { add({ a: 'age', v: v }, [W[v]]); });
    HAIR.forEach(function (h) { add({ a: 'hair', v: h }, [W.hair, W[h]]); });
    add({ a: 'curly', v: true }, [W.curly, W.hair]);
    ['glasses', 'jacket', 'beard', 'hat', 'scarf', 'tie'].forEach(function (b) {
      if (b === 'beard' && sex !== 'm') return;
      add({ a: b, v: true }, [W[b]]);
      if (neg) add({ a: b, v: true, neg: true }, [W[b]]);
    });
    ITEM_KEYS.forEach(function (k) { add({ a: 'item', v: k }, [W[k]]); if (neg) add({ a: 'item', v: k, neg: true }, [W[k]]); });
    return out;
  }
  // Two clues that cannot go together: the same attribute, or age with hair (grey hair is old age)
  function clash(a, b) { return a.a === b.a || (a.a === 'age' && b.a === 'hair') || (a.a === 'hair' && b.a === 'age'); }

  // Does every rule hold? One fits all; each clue rules someone out; each clue after the first is needed (someone fails only it)
  function verify(people, clues, ans) {
    const fit = people.map(function (p) { return clues.every(function (o) { return holds(p, o); }); });
    if (fit.filter(Boolean).length !== 1 || !fit[ans]) return false;
    for (let j = 0; j < clues.length; j++) {
      const fails = people.filter(function (p) { return !holds(p, clues[j]); });
      if (!fails.length) return false;
      if (j > 0 && !people.some(function (p) { return clues.every(function (o, i) { return holds(p, o) === (i !== j); }); })) return false;
    }
    return people.every(function (p) { return !(p.sex === 'f' && p.beard) && ((p.hair === 'grey') === (p.age === 'old')); });
  }

  // A seeded random (tests): mulberry32
  function rng(seed) { let s = seed >>> 0; return function () { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // A case for course c. o = { usable(id), weight(id) (more: asked sooner, e.g. a word due), tier 0-2, rnd,
  // shape: { n: [min, max] suspects, k clues, neg } in place of the tier's (Key Lineup's run) }
  // → { course, lang, mean, tier, people, ans, clues: [{ a, v, neg, ids, text, en }], show } or null (too few words).
  function make(c, o) {
    o = o || {};
    if (!IDS[c]) return null;
    const r = o.rnd || Math.random, W = IDS[c], tier = Math.max(0, Math.min(2, o.tier | 0)), T = o.shape ? Object.assign({}, TIERS[tier], o.shape) : TIERS[tier];
    const ok = function (id) { return !!id && (o.usable ? !!o.usable(id) : true); };
    const weight = function (x) { return x.ids.reduce(function (s, id) { return s + (o.weight ? Math.max(0.05, +o.weight(id) || 0) : 1); }, 0) / x.ids.length; };
    const sexes = ['m', 'f'].filter(function (s) { return ok(W[s === 'm' ? 'man' : 'woman']); });
    if (!sexes.length) return null;
    // o.avoid: the clues of the cases before this one on a ride ([[{ a, v, neg }]]): never the same clues again, and a kind
    // of look not asked yet first
    const usedKind = {}, usedSig = {};
    (o.avoid || []).forEach(function (cl) { cl = (cl || []).filter(function (x) { return x && x.a !== 'sex'; }); cl.forEach(function (x) { usedKind[x.a] = true; }); if (cl.length) usedSig[sig(cl)] = true; });
    for (let attempt = 0; attempt < 40; attempt++) {
      const sex = pick(r, sexes), opts = options(c, sex, ok, T.neg);
      // the clues: a weighted draw, no two that clash; a strong player's case has a negation when one is possible
      const chosen = [], pool = opts.slice();
      // each kind of look (height, hair, glasses, a thing held...) about as likely as another, whatever its number of values
      // (13 things held, 2 heights); a kind an earlier case of the ride asked about: not again while another is possible
      const per = {};
      opts.forEach(function (x) { per[x.a] = (per[x.a] || 0) + 1; });
      const kw = function (x) { return weight(x) / per[x.a]; };
      const draw = function (list) {
        let fine = list.filter(function (x) { return chosen.every(function (y) { return !clash(x, y); }); });
        const fresh = fine.filter(function (x) { return !usedKind[x.a]; });
        if (fresh.length) fine = fresh;
        if (!fine.length) return null;
        let sum = 0;
        fine.forEach(function (x) { sum += kw(x); });
        let at = r() * sum;
        for (let i = 0; i < fine.length; i++) { at -= kw(fine[i]); if (at <= 0) return fine[i]; }
        return fine[fine.length - 1];
      };
      if (T.neg) { const n = draw(pool.filter(function (x) { return x.neg; })); if (n) chosen.push(n); }
      while (chosen.length < T.k - 1) { const x = draw(pool); if (!x) break; chosen.push(x); }
      if (!chosen.length) return null;
      if (usedSig[sig(chosen)]) continue;   // the same clues as an earlier case of the ride: another draw
      for (let i = chosen.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = chosen[i]; chosen[i] = chosen[j]; chosen[j] = t; }
      const clues = [{ a: 'sex', v: sex, ids: [W[sex === 'm' ? 'man' : 'woman']] }].concat(chosen);
      const k = clues.length, n = Math.min(k + 2, Math.max(k + 1, T.n[0] + Math.floor(r() * (T.n[1] - T.n[0] + 1))));   // fewer clues than the tier wants (few words yet): fewer suspects too
      for (let tries = 0; tries < 20; tries++) {
        const cul = person(r, sex);
        clues.forEach(function (x) { set(r, cul, x, true); });
        const people = [cul];
        // one suspect for each clue who fails only that one, then the others fail one at random (after the first)
        for (let i = 0; i < n - 1; i++) {
          const d = person(r), miss = i < k ? i : 1 + Math.floor(r() * (k - 1));
          clues.forEach(function (x, j) { set(r, d, x, j !== miss); });
          if (d.sex === 'f') d.beard = false;
          people.push(d);
        }
        const order = people.map(function (_, i) { return i; });
        for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = order[i]; order[i] = order[j]; order[j] = t; }
        const line = order.map(function (i) { return people[i]; }), ans = order.indexOf(0);
        if (!verify(line, clues, ans)) continue;
        const l = LANG[c], m = MEAN[c];
        return { course: c, lang: l, mean: m, tier: tier, people: line, ans: ans, show: { text: T.text, mean: T.mean },
          clues: clues.map(function (x) { return { a: x.a, v: x.v, neg: !!x.neg, ids: x.ids.slice(), text: text(l, x, sex), en: text(m, x, sex) }; }) };
      }
    }
    return null;
  }

  // a case's clues (not its sex) as one key: { tall } and { glasses } differ, { tall, glasses } is { glasses, tall }
  function sig(cl) { return cl.filter(function (x) { return x.a !== 'sex'; }).map(function (x) { return (x.neg ? '!' : '') + keyOf(x); }).sort().join('+'); }
  // ---- Platform Detective (rides.js): a ride's case. Its clues may use any word of the course a suspect can show (the
  // player's own words asked most, o.usable / o.weight as make's; o.exists(id): the word is in the course), never the
  // clues of an earlier case of the ride (before: their clue lists) and a kind of look not asked yet first, so even the
  // easiest cases (a man or a woman and one more thing) take turns: tall, glasses, a hat, red hair, a banana...
  function rideCase(c, o, before) {
    o = o || {};
    const mine = function (id) { return !!(o.usable && o.usable(id)); }, there = function (id) { return o.exists ? !!o.exists(id) : true; };
    return make(c, { tier: o.tier, rnd: o.rnd, avoid: before || [],
      usable: function (id) { return mine(id) || there(id); },
      weight: function (id) { return mine(id) ? Math.max(1, o.weight ? +o.weight(id) || 0 : 1) * 1.5 : 1; } });
  }
  // A wrong pick: the first clue (in the order heard) that suspect i fails, and what is true of them instead.
  // → { clue: index, no: "No! Number two.", fact: "She isn't wearing glasses.", noEn, factEn }
  function feedback(cs, i) {
    const p = cs.people[i], j = cs.clues.findIndex(function (o) { return !holds(p, o); });
    if (j < 0) return null;
    const o = cs.clues[j];
    let f;   // the suspect's own look: their value (sex, height, age, hair), or the clue turned round (yes/no, a thing held)
    if (o.a === 'sex' || o.a === 'height' || o.a === 'age' || o.a === 'hair') f = { a: o.a, v: p[o.a] };
    else if (o.a === 'item') f = { a: 'item', v: o.v, neg: !o.neg };
    else f = { a: o.a, v: true, neg: !p[o.a] };
    return { clue: j, no: TX[cs.lang].no[i], fact: text(cs.lang, f, p.sex, true), noEn: TX[cs.mean].no[i], factEn: text(cs.mean, f, p.sex, true) };
  }
  // ---- Key Lineup (games/lineup.js): five cases in a row, each a little harder (suspects / clues; the last with a "no")
  const RUN = [{ n: [3, 3], k: 2, neg: false }, { n: [3, 3], k: 2, neg: false }, { n: [4, 4], k: 3, neg: false }, { n: [4, 4], k: 3, neg: false }, { n: [4, 4], k: 3, neg: true }];
  // The run's cases for course c. o = { usable(id): the player's words (friends, known), easy(id): easy course words to top
  // up with, weight(id), rnd }. A case asks the player's words first; too few for its size: easy words join (asked less
  // often), then any word of the course. → [5 cases] or null (a course with no such cases).
  function run(c, o) {
    o = o || {};
    if (!IDS[c]) return null;
    const mine = function (id) { return !!(o.usable && o.usable(id)); }, easy = function (id) { return !!(o.easy && o.easy(id)); };
    const weight = function (id) { return mine(id) ? Math.max(1, o.weight ? +o.weight(id) || 0 : 1) * 3 : easy(id) ? 0.6 : 0.15; };
    const wide = [mine, function (id) { return mine(id) || easy(id); }, function () { return true; }];
    const out = [];
    for (let i = 0; i < RUN.length; i++) {
      const sh = RUN[i];
      let cs = null;
      for (let w = 0; w < wide.length && !cs; w++) {
        for (let t = 0; t < 4 && !cs; t++) {
          const x = make(c, { usable: wide[w], weight: weight, tier: i < 2 ? 0 : i < 3 ? 1 : 2, rnd: o.rnd, shape: sh });
          if (x && x.people.length === sh.n[0] && x.clues.length === sh.k && (!sh.neg || x.clues.some(function (q) { return q.neg; }))) cs = x;
        }
      }
      if (!cs) return null;
      cs.step = i;
      out.push(cs);
    }
    return out;
  }
  function caught(cs) { const s = cs.people[cs.ans].sex; return { text: fill(cs.lang, TX[cs.lang].caught, s), en: fill(cs.mean, TX[cs.mean].caught, s) }; }
  // Each clue's words as listening answers: right when the case was solved and no wrong pick was one this clue rules out
  // (that pick should not have happened had the clue been understood). A word in two clues: right only if both were.
  // wrong: the indexes picked wrongly. → [{ id, ok }]
  function results(cs, wrong, solved, peek) {
    const by = {}, help = {}, order = [];
    cs.clues.forEach(function (o, j) {
      const bad = !solved || (wrong || []).some(function (i) { return !holds(cs.people[i], o); });
      o.ids.forEach(function (id) { if (!(id in by)) { by[id] = true; order.push(id); } if (bad) by[id] = false; if (peek && peek[j]) help[id] = true; });
    });
    return order.map(function (id) { return { id: id, ok: by[id], almost: by[id] && !!help[id] }; });   // its English looked at: almost
  }
  // Every sentence a case of this language can say: the clues, the feedback, the numbers and "Got him!" (the recordings)
  function sentences(l) {
    const t = TX[l], out = {};
    const put = function (s) { out[s] = true; };
    ['m', 'f'].forEach(function (s) {
      put(fill(l, t.thief, s)); put(fill(l, t.is, s)); put(fill(l, t.caught, s));
      Object.keys(t).forEach(function (k) {
        if (/^(P|L|G|thief|is|caught|no)$/.test(k) || (k === 'beard' && s === 'f')) return;
        const e = t[k];
        (Array.isArray(e) ? e : [e]).forEach(function (x) { put(fill(l, x, s)); });
      });
    });
    t.no.forEach(put);
    return Object.keys(out);
  }

  // ------------------------------------------------------------ the drawing: a cozy flat suspect in a soft lineup
  const HAIRC = { black: '#2b2522', brown: '#7a4b2a', blond: '#e8c35e', red: '#c8552b', grey: '#c3c3c6' };
  function shade(hex, k) {   // lighter (k > 0) or darker (k < 0)
    const n = parseInt(hex.slice(1), 16), f = function (x) { return Math.max(0, Math.min(255, Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k)))); };
    return '#' + ((1 << 24) + (f(n >> 16) << 16) + (f(n >> 8 & 255) << 8) + f(n & 255)).toString(16).slice(1);
  }
  // The suspect as an SVG (drawn in 0 0 100 210, feet at 204); a short one is drawn at 80% from the feet.
  // The height lines behind make tall and short easy to see side by side. Shown as a close-up (head and chest); full: the whole body.
  function draw(p, num, full) {
    const hc = HAIRC[p.hair], hd = shade(hc, -0.25), sk = p.skin, sd = shade(sk, -0.12), sh = p.shirt, sl = p.jacket ? p.coat : sh, old = p.age === 'old';
    let g = '<ellipse cx="50" cy="204" rx="25" ry="4.5" fill="#000" opacity=".13"/>';
    // long hair behind (women)
    if (p.sex === 'f') g += p.curly ? '<g fill="' + hc + '"><circle cx="33" cy="52" r="9"/><circle cx="67" cy="52" r="9"/><circle cx="31" cy="66" r="8.5"/><circle cx="69" cy="66" r="8.5"/><circle cx="34" cy="79" r="7.5"/><circle cx="66" cy="79" r="7.5"/></g>'
      : '<path d="M31 42 Q30 22 50 22 Q70 22 69 42 L71 82 Q60 88 50 86 Q40 88 29 82 Z" fill="' + hc + '"/>';
    // legs and shoes
    g += '<rect x="36" y="124" width="12.5" height="74" rx="6" fill="' + p.pants + '"/><rect x="51.5" y="124" width="12.5" height="74" rx="6" fill="' + p.pants + '"/>';
    g += '<rect x="36" y="124" width="5" height="70" rx="2.5" fill="#fff" opacity=".12"/>';
    g += '<ellipse cx="41" cy="199" rx="9.5" ry="4.6" fill="#3a3330"/><ellipse cx="59" cy="199" rx="9.5" ry="4.6" fill="#3a3330"/>';
    // arms, hands
    g += '<rect x="21" y="66" width="11" height="54" rx="5.5" fill="' + sl + '"/><rect x="68" y="66" width="11" height="54" rx="5.5" fill="' + sl + '"/>';
    g += '<circle cx="26.5" cy="121" r="5.6" fill="' + sk + '"/><circle cx="73.5" cy="121" r="5.6" fill="' + sk + '"/>';
    // body: the shirt, a jacket open over it, a tie
    g += '<rect x="30" y="60" width="40" height="68" rx="13" fill="' + sh + '"/><rect x="30" y="60" width="40" height="68" rx="13" fill="url(#susHi)"/>';
    if (p.jacket) g += '<path d="M30 73 Q30 60 43 60 L46 60 L46 128 L37 128 Q30 128 30 120 Z" fill="' + p.coat + '"/><path d="M70 73 Q70 60 57 60 L54 60 L54 128 L63 128 Q70 128 70 120 Z" fill="' + p.coat + '"/>' +
      '<path d="M43 60 L50 74 L46 60 M57 60 L50 74 L54 60" fill="' + shade(p.coat, -0.2) + '"/>';
    if (p.tie) g += '<path d="M47.5 63 L52.5 63 L51.6 67 L54 92 L50 97 L46 92 L48.4 67 Z" fill="#c0392b"/><path d="M47.5 63 L52.5 63 L51.6 67 L48.4 67 Z" fill="#962d22"/>';
    // neck, scarf
    g += '<rect x="45" y="52" width="10" height="11" rx="3" fill="' + sd + '"/>';
    if (p.scarf) g += '<rect x="37" y="56" width="26" height="9" rx="4.5" fill="#d64f6e"/><rect x="53" y="60" width="8" height="24" rx="3.5" fill="#d64f6e"/><path d="M54 78 h6 M54 82 h6" stroke="#fff" stroke-width="1.4" opacity=".7"/>';
    // head, ears
    g += '<circle cx="33.5" cy="41" r="4" fill="' + sd + '"/><circle cx="66.5" cy="41" r="4" fill="' + sd + '"/>';
    g += '<circle cx="50" cy="39" r="17.5" fill="' + sk + '"/><circle cx="50" cy="39" r="17.5" fill="url(#susHi)"/>';
    // hair in front
    if (p.curly) g += '<g fill="' + hc + '"><circle cx="38" cy="27" r="7"/><circle cx="47" cy="22.5" r="7.5"/><circle cx="56" cy="23" r="7.5"/><circle cx="63.5" cy="28" r="6.5"/><circle cx="34" cy="34" r="5"/><circle cx="66" cy="35" r="4.6"/></g>';
    else if (p.sex === 'm') g += '<path d="M32.5 38 Q31 20 50 20 Q69 20 67.5 38 Q63 28 50 28.5 Q38 28 32.5 38 Z" fill="' + hc + '"/>';
    else g += '<path d="M32.5 40 Q32 21 50 21 Q68 21 67.5 40 Q60 30 51 30 Q46 33 38 33 Q34 35 32.5 40 Z" fill="' + hc + '"/>';
    if (p.beard) g += '<path d="M33.5 41 Q34 59 50 60 Q66 59 66.5 41 Q62 50 56 50 Q50 47.5 44 50 Q38 50 33.5 41 Z" fill="' + hc + '"/><path d="M44 50.5 Q50 49 56 50.5 Q50 53.5 44 50.5 Z" fill="' + hd + '"/>';
    // face: eyes with a sparkle, rosy cheeks, a smile; lines when old
    g += '<circle cx="43.5" cy="39.5" r="2.1" fill="#2b2522"/><circle cx="56.5" cy="39.5" r="2.1" fill="#2b2522"/><circle cx="44.2" cy="38.8" r=".7" fill="#fff"/><circle cx="57.2" cy="38.8" r=".7" fill="#fff"/>';
    g += '<ellipse cx="39" cy="45.5" rx="3.6" ry="2.3" fill="#f0788a" opacity=".35"/><ellipse cx="61" cy="45.5" rx="3.6" ry="2.3" fill="#f0788a" opacity=".35"/>';
    if (!p.beard) g += '<path d="M45.5 47 Q50 50.8 54.5 47" stroke="#8a4b3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
    if (old) g += '<path d="M42 31.5 q4 -1.4 8 0 q4 1.4 8 0 M37.6 40.5 l-2 -1 M62.4 40.5 l2 -1" stroke="' + shade(sk, -0.3) + '" stroke-width="1" fill="none" stroke-linecap="round"/>';
    if (p.glasses) g += '<g fill="#fff" fill-opacity=".25" stroke="#2d2a33" stroke-width="1.7"><circle cx="43.5" cy="39.5" r="5.4"/><circle cx="56.5" cy="39.5" r="5.4"/></g><path d="M48.9 39 h2.2 M38.1 38.5 l-4 -1.4 M61.9 38.5 l4 -1.4" stroke="#2d2a33" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
    if (p.hat) g += '<ellipse cx="50" cy="25.5" rx="24" ry="5" fill="#5b4a3f"/><path d="M37 25 Q37 9 50 9 Q63 9 63 25 Z" fill="#6d5a4c"/><rect x="37" y="19.5" width="26" height="4.5" fill="#c9824a"/><ellipse cx="50" cy="25.5" rx="24" ry="5" fill="url(#susHi)"/>';
    let lines = '';
    for (let cm = 120; cm <= 200; cm += 20) { const y = (204 - (cm - 100) * 1.75).toFixed(1); lines += '<line x1="0" x2="100" y1="' + y + '" y2="' + y + '" class="sus-cm"/>'; }
    const s = p.height === 'tall' ? 1 : 0.8, item = 'icons/' + ITEMS[p.item] + '.png';
    if (full) {   // the whole body: the thing held is an emoji icon in the right hand
      g += '<image href="' + item + '" x="59" y="99" width="38" height="38"/>';
      return '<svg viewBox="0 0 100 210" preserveAspectRatio="xMidYMax meet" role="img" aria-label="' + num + '" focusable="false">' + lines + '<g transform="translate(50 204) scale(' + s + ') translate(-50 -204)">' + g + '</g></svg>';
    }
    // The close-up (a bust: head and chest, the crop CLOSE of the same drawing): faces, glasses, hats and hair bigger, and the
    // thing held big in front of the chest. A short one still stands at 80% from the feet, so their head sits lower in the
    // crop, against the same faint height lines. The thing held is drawn after the figure, unscaled, kept inside the crop.
    const big = s === 1 ? { x: 42, y: 72, w: 52 } : { x: 48, y: 81, w: 44 };
    return '<svg viewBox="' + CLOSE + '" preserveAspectRatio="xMidYMax meet" role="img" aria-label="' + num + '" focusable="false">' + lines + '<g transform="translate(50 204) scale(' + s + ') translate(-50 -204)">' + g + '</g>' +
      '<image href="' + item + '" x="' + big.x + '" y="' + big.y + '" width="' + big.w + '" height="' + big.w + '"/></svg>';
  }
  const CLOSE = '8 6 84 120';   // the bust's crop of the 100 x 210 drawing (1.43 times as tall as wide)
  const DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="susHi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".1"/></linearGradient></defs></svg>';

  // ------------------------------------------------------------ the card (in the browser)
  // play(box, cs, host): the lineup and the clue lines inside the game's card (box: its #verbSort). host (app.js): T(text, vars),
  // say(text) → Promise (the course's recording, else a voice; a clip cut off resolves 'stop'), hush(), sfx('wrong' | 'stamp' |
  // 'win' | 'tick'), sub(main, more, kind) (the card's #sub line: always the next thing to do), alive() (the card still on),
  // quiet() (no sound now), reduced(), solved(result) (the case done: { wrong, words }).
  function el(tag, cls, txt) { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function play(box, cs, host) {
    const T = host.T, k = cs.clues.length, st = { heard: 0, ready: false, done: false, wrong: [], talk: 0, peek: {}, seen: {} };
    const wrap = el('div', 'sus sus-n' + cs.people.length + ' sus-t' + cs.tier);
    wrap.innerHTML = DEFS;
    const wall = el('div', 'sus-wall'), list = el('ol', 'sus-clues');
    const rtl = cs.lang === 'he', mrtl = cs.mean === 'he';
    const btns = cs.people.map(function (p, i) {
      const b = el('button', 'sus-p');
      b.type = 'button';
      b.style.setProperty('--i', i);
      b.innerHTML = draw(p, i + 1);
      const tag = el('span', 'sus-num', String(i + 1));
      b.appendChild(tag);
      b.setAttribute('aria-label', T('Number {n}', { n: i + 1 }));
      b.addEventListener('pointerdown', function () { if (st.heard && !st.done && st.wrong.indexOf(i) < 0) b.classList.add('down'); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { b.classList.remove('down'); }); });
      b.addEventListener('click', function (e) { e.stopPropagation(); tap(i); });
      wall.appendChild(b);
      return b;
    });
    const lines = cs.clues.map(function (o, j) {
      const li = el('li', 'sus-clue'), sp = el('button', 'sus-say', '🔊'), tx = el('span', 'sus-tx'), mn = el('span', 'sus-en');
      sp.type = 'button';
      sp.setAttribute('aria-label', T('Play it again'));
      tx.dir = rtl ? 'rtl' : 'ltr'; tx.lang = cs.lang;
      mn.dir = mrtl ? 'rtl' : 'ltr'; mn.lang = cs.mean;
      li.appendChild(sp); li.appendChild(tx); li.appendChild(mn);
      sp.addEventListener('click', function (e) { e.stopPropagation(); if (j < st.heard) again(j); });
      // a line tapped: said again; its writing in the course's language shown first (the owner: a hidden line, its first tap),
      // then its English (a help: the clue's words count as almost)
      li.addEventListener('click', function (e) { e.stopPropagation(); if (j >= st.heard) return; if (showText(j)) st.peek[j] = true; else st.seen[j] = true; paint(); again(j); });
      list.appendChild(li);
      return { li: li, tx: tx, mn: mn };
    });
    wrap.appendChild(wall);
    wrap.appendChild(list);
    box.appendChild(wrap);
    const showText = function (j) { return cs.show.text || st.done || host.quiet() || !!st.seen[j]; };
    function paint() {
      lines.forEach(function (x, j) {
        const o = cs.clues[j];
        x.li.classList.toggle('on', j < st.heard);
        x.tx.textContent = showText(j) ? o.text : '• • •';
        x.tx.classList.toggle('mask', !showText(j));
        x.mn.textContent = st.peek[j] ? o.en : '';   // the English only for a line tapped
      });
    }
    paint();
    const later = function (ms) { return new Promise(function (res) { setTimeout(res, host.reduced() ? Math.min(ms, 120) : ms); }); };
    // The clues, one after another through the game's voice: each waits for the one before to end
    function talk(text) {
      const me = ++st.talk;
      const cap = new Promise(function (res) { setTimeout(function () { res(false); }, Math.min(9000, 1500 + 90 * String(text).length)); });   // a voice that never ends: go on anyway
      return Promise.race([Promise.resolve(host.say(text)), cap]).then(function (v) { return me === st.talk && host.alive() ? v : 'stop'; }, function () { return 'stop'; });
    }
    function listen(j) {
      if (!host.alive() || st.done) return;
      if (j >= k) { ready(); return; }
      st.heard = j + 1;
      paint();
      lines[j].li.classList.add('now');
      host.sub(T('Listen to the witness · clue {a} of {b}', { a: j + 1, b: k }), '', 'listen');
      talk(cs.clues[j].text).then(function (v) {
        lines[j].li.classList.remove('now');
        if (v === 'stop' || !host.alive()) return;
        return later(v === false || host.quiet() ? 1100 : 380).then(function () { listen(j + 1); });
      });
    }
    function ready() {
      st.ready = true;
      wrap.classList.add('ready');
      host.sub(T('Who did it? Tap them.'), showText(-1) ? T('Tap a line for its English.') : T('Tap a line to read it, again for its English.'), 'go');
    }
    function again(j) {   // a line heard again at once (what was being said stops)
      host.hush();
      lines.forEach(function (x) { x.li.classList.remove('now'); });
      lines[j].li.classList.add('now');
      const cut = !st.ready && !st.done ? st.heard - 1 : -1;   // the clue being said when the line was tapped
      talk(cs.clues[j].text).then(function (v) {
        lines[j].li.classList.remove('now');
        if (v === 'stop' || !host.alive() || st.ready || st.done) return;
        listen(j === cut ? cut + 1 : cut);   // then the witness goes on: the cut clue again, and the rest
      });
    }
    function tap(i) {
      if (!st.heard || st.done || st.wrong.indexOf(i) >= 0 || !host.alive()) return;
      if (!st.ready) { st.heard = k; paint(); lines.forEach(function (x) { x.li.classList.remove('now'); }); ready(); }   // picked before the witness was done: every clue shown now
      const b = btns[i];
      b.classList.remove('down');
      if (i === cs.ans) { win(i); return; }
      st.wrong.push(i);
      host.hush();
      st.talk++;
      const f = feedback(cs, i);
      b.classList.add('out');
      const stamp = el('span', 'sus-stamp', T('INNOCENT'));
      b.appendChild(stamp);
      lines.forEach(function (x) { x.li.classList.remove('hit', 'now'); });
      setTimeout(function () { if (host.alive()) host.sfx('stamp'); }, host.reduced() ? 0 : 140);   // the thud as the stamp lands
      if (f) {
        void lines[f.clue].li.offsetWidth;
        lines[f.clue].li.classList.add('hit');   // the clue that rules them out
        host.sub(f.no + ' ' + f.fact, T('Try another one.'), 'bad', rtl, mrtl);
        later(420).then(function () {
          if (!host.alive() || st.done) return;
          const me = st.talk;
          talk(f.no).then(function (v) { if (v !== 'stop' && me === st.talk - 1 && host.alive() && !st.done) talk(f.fact); });
        });
      }
    }
    function win(i) {
      st.done = true;
      st.talk++;
      host.hush();
      wrap.classList.add('solved');
      btns.forEach(function (b, j) { b.disabled = true; if (j !== i) b.classList.add('gone'); });
      btns[i].classList.add('win');
      paint();
      lines.forEach(function (x) { x.li.classList.remove('hit', 'now'); x.li.classList.add('on'); });
      const c = caught(cs);
      host.sub(c.text, c.en, 'good', rtl, mrtl);
      host.sfx('win');
      host.solved({ wrong: st.wrong.slice(), words: results(cs, st.wrong, true, st.peek) });
      later(650).then(function () { if (host.alive()) talk(c.text); });
    }
    function key(e) {
      if (!host.alive()) { document.removeEventListener('keydown', key, true); return; }
      if (/^[1-6]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && +e.key <= btns.length) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) tap(+e.key - 1); }
    }
    document.addEventListener('keydown', key, true);
    host.sub(T('Someone took the key! Listen to the witness.'), '', 'listen');
    later(cs.people.length * 70 + 350).then(function () { listen(0); });
    return { tap: tap, state: st, again: again };
  }

  // (DEFS: the drawing's shared gradient, put once in a page that draws suspects; run / RUN: Key Lineup's five cases)
  const api = { IDS: IDS, TX: TX, LANG: LANG, MEAN: MEAN, ITEMS: ITEMS, HAIR: HAIR, BOOLS: BOOLS, NEG_OK: NEG_OK, TIERS: TIERS, RUN: RUN, DEFS: DEFS,
    make: make, rideCase: rideCase, sig: sig, run: run, holds: holds, text: text, feedback: feedback, caught: caught, results: results, sentences: sentences, verify: verify, rng: rng, options: options, draw: draw, play: play };

  // (the card's texts in German and Hebrew are in ui-de.js and ui-he.js, as every card's)
  root.KW_SUSPECT = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
