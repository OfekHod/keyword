// KeyWord: the beginner's first steps, per course. A player who picks "Beginner" at the start
// plays these three groups in order (as group rounds) before the game opens up.
// Each list holds word ids of the course's words file.
(function (root) {
  const N = ['Step 1 · People', 'Step 2 · Travel words', 'Step 3 · First verbs'];
  const S = {
    de: [['ich', 'du', 'er', 'sie', 'wir', 'ja', 'nein', 'hallo'], ['Wasser', 'Kaffee', 'Brot', 'Hotel', 'Bahnhof', 'Toilette', 'Fahrkarte', 'Straße'], ['sein', 'haben', 'möchten', 'gehen']],
    es: [['yo', 'tú', 'él', 'ella', 'nosotros', 'sí', 'no', 'hola'], ['agua', 'café', 'pan', 'hotel', 'estación', 'baño', 'billete', 'calle'], ['ser', 'tener', 'querer', 'ir']],
    he: [['אני', 'אתה', 'הוא', 'היא', 'אנחנו', 'כן', 'לא', 'שלום'], ['מים', 'קפה', 'לחם', 'מלון~malon', 'תחנה', 'שירותים', 'כרטיס', 'רחוב'], ['להיות', 'יש', 'לרצות', 'ללכת']],
    el: [['εγώ', 'εσύ', 'αυτός', 'αυτή', 'εμείς', 'ναι', 'όχι', 'γεια σου'], ['νερό', 'καφές', 'ψωμί', 'ξενοδοχείο', 'σταθμός', 'τουαλέτα', 'εισιτήριο', 'δρόμος'], ['είμαι', 'έχω', 'θέλω', 'πάω']],
    ru: [['я', 'ты', 'он', 'она', 'мы', 'да', 'нет', 'привет'], ['вода', 'кофе', 'хлеб', 'гостиница', 'станция', 'туалет', 'билет', 'улица'], ['быть', 'у меня есть', 'хотеть', 'идти']],
    pl: [['ja', 'ty', 'on', 'ona', 'my', 'tak', 'nie', 'cześć'], ['woda', 'kawa', 'chleb', 'hotel', 'dworzec', 'toaleta', 'bilet', 'ulica'], ['być', 'mieć', 'chcieć', 'iść']]
  };
  const out = {};
  Object.keys(S).forEach(function (c) { out[c] = S[c].map(function (ids, i) { return { id: 'starter' + (i + 1), name: N[i], words: ids }; }); });
  root.KW_STARTER = out;
  if (typeof module !== 'undefined') module.exports = out;
})(typeof self !== 'undefined' ? self : this);
