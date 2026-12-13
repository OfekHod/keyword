// KeyWord: the beginner's first steps, per course. A player who picks "Beginner" at the start
// plays these three groups in order (as group rounds) before the game opens up.
// Each list holds word ids of the course's words file.
(function (root) {
  const N = ['Step 1 · People', 'Step 2 · Travel words', 'Step 3 · First sentences'];
  // the line on each round's opening screen
  const A = ['The words for people, and how to say yes, no and hello.', 'Eight words every traveler needs on day one.', 'Four verbs, then your first sentences: build them from tiles, then write them.'];
  const S = {
    de: [['ich', 'du', 'er', 'sie', 'wir', 'ja', 'nein', 'hallo'], ['Wasser', 'Kaffee', 'Brot', 'Hotel', 'Bahnhof', 'Toilette', 'Fahrkarte', 'Straße'], ['sein', 'haben', 'möchten', 'gehen']],
    es: [['yo', 'tú', 'él', 'ella', 'nosotros', 'sí', 'no', 'hola'], ['agua', 'café', 'pan', 'hotel', 'estación', 'baño', 'billete', 'calle'], ['ser', 'tener', 'querer', 'ir']],
    he: [['אני', 'אתה', 'הוא', 'היא', 'אנחנו', 'כן', 'לא', 'שלום'], ['מים', 'קפה', 'לחם', 'מלון~malon', 'תחנה', 'שירותים', 'כרטיס', 'רחוב'], ['להיות', 'יש', 'לרצות', 'ללכת']],
    el: [['εγώ', 'εσύ', 'αυτός', 'αυτή', 'εμείς', 'ναι', 'όχι', 'γεια σου'], ['νερό', 'καφές', 'ψωμί', 'ξενοδοχείο', 'σταθμός', 'τουαλέτα', 'εισιτήριο', 'δρόμος'], ['είμαι', 'έχω', 'θέλω', 'πάω']],
    ru: [['я', 'ты', 'он', 'она', 'мы', 'да', 'нет', 'привет'], ['вода', 'кофе', 'хлеб', 'гостиница', 'станция', 'туалет', 'билет', 'улица'], ['быть', 'у меня есть', 'хотеть', 'идти']],
    pl: [['ja', 'ty', 'on', 'ona', 'my', 'tak', 'nie', 'cześć'], ['woda', 'kawa', 'chleb', 'hotel', 'dworzec', 'toaleta', 'bilet', 'ulica'], ['być', 'mieć', 'chcieć', 'iść']]
  };
  // Step 3 ends with short sentences of those words: built from tiles first, typed later. [sentence, English]
  const T = {
    de: [['Ich möchte Wasser', 'I want water'], ['Wir möchten Kaffee', 'We want coffee'], ['Ich habe eine Fahrkarte', 'I have a ticket'], ['Wo ist die Toilette?', 'Where is the toilet?']],
    es: [['Yo quiero agua', 'I want water'], ['Nosotros queremos café', 'We want coffee'], ['Yo tengo un billete', 'I have a ticket'], ['¿Dónde está el baño?', 'Where is the bathroom?']],
    he: [['אני רוצה מים', 'I want water'], ['אנחנו רוצים קפה', 'We want coffee'], ['יש לי כרטיס', 'I have a ticket'], ['איפה השירותים?', 'Where is the toilet?']],
    el: [['Θέλω νερό', 'I want water'], ['Θέλουμε καφέ', 'We want coffee'], ['Έχω εισιτήριο', 'I have a ticket'], ['Πού είναι η τουαλέτα;', 'Where is the toilet?']],
    ru: [['Я хочу воду', 'I want water'], ['Мы хотим кофе', 'We want coffee'], ['У меня есть билет', 'I have a ticket'], ['Где туалет?', 'Where is the toilet?']],
    pl: [['Chcę wodę', 'I want water'], ['Chcemy kawę', 'We want coffee'], ['Mam bilet', 'I have a ticket'], ['Gdzie jest toaleta?', 'Where is the toilet?']]
  };
  // A1 and A2 start with one warm-up round of ten words at their level
  const W1 = {
    de: ['Haus', 'Arbeit', 'Freund', 'Familie', 'heute', 'morgen', 'essen', 'trinken', 'billig', 'teuer'],
    es: ['casa', 'trabajo', 'amigo', 'familia', 'hoy', 'mañana~tomorrow', 'comer', 'beber', 'barato', 'caro'],
    he: ['בית', 'עבודה', 'חבר', 'משפחה', 'היום', 'מחר', 'לאכול', 'לשתות', 'זול', 'יקר'],
    el: ['σπίτι', 'δουλειά', 'φίλος', 'οικογένεια', 'σήμερα', 'αύριο', 'τρώω', 'πίνω', 'φτηνός', 'ακριβός'],
    ru: ['дом', 'работа', 'друг', 'семья', 'сегодня', 'завтра', 'есть', 'пить', 'дешёвый', 'дорогой'],
    pl: ['dom', 'praca', 'przyjaciel', 'rodzina', 'dzisiaj', 'jutro', 'jeść', 'pić', 'tani', 'drogi']
  };
  const W2 = {
    de: ['Termin', 'buchen', 'Rechnung', 'Verspätung', 'Nachbar', 'Wetter', 'ändern', 'bezahlen', 'früh', 'spät'],
    es: ['cita', 'reservar', 'recibo', 'retraso', 'vecino', 'tiempo', 'cambiar', 'pagar', 'temprano', 'tarde~late'],
    he: ['תור', 'להזמין', 'קבלה', 'חשבון', 'שכן', 'מזג אוויר', 'לשנות', 'לשלם', 'מוקדם', 'מאוחר'],
    el: ['ραντεβού', 'κλείνω', 'απόδειξη', 'καθυστέρηση', 'γείτονας', 'καιρός', 'αλλάζω', 'πληρώνω', 'νωρίς', 'αργά'],
    ru: ['приём', 'бронировать', 'чек', 'опаздывать', 'сосед', 'погода', 'менять', 'платить', 'рано', 'поздно'],
    pl: ['wizyta', 'rezerwować', 'paragon', 'opóźnienie', 'sąsiad', 'pogoda', 'zmieniać', 'płacić', 'wcześnie', 'późno']
  };
  const out = {};
  Object.keys(S).forEach(function (c) { out[c] = S[c].map(function (ids, i) { const g = { id: 'starter' + (i + 1), name: N[i], about: A[i], words: ids }; if (i === 2) g.sents = T[c]; return g; });
    out[c].warm = [{ id: 'starterA1', name: 'Warm-up · Everyday life', about: 'Ten words of your day: home, work, people, food and prices.', words: W1[c] },
      { id: 'starterA2', name: 'Warm-up · Out and about', about: 'Ten words for appointments, travel and paying.', words: W2[c] }];
  });
  root.KW_STARTER = out;
  if (typeof module !== 'undefined') module.exports = out;
})(typeof self !== 'undefined' ? self : this);
