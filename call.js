// KeyWord: a phone call, at the end of Small Talk Express (rides.js): a ringing phone, full screen: a café owner calls
// (German: Jonas, Hebrew: Noa), talks for 15 seconds with live captions (tap a word: its meaning and its recording; pause,
// say again, slower, a time bar), hangs up, and a few questions check what was understood. Courses without a call: the
// ride ends without one (KW_CALL.has). The files are in calls/. Made from the mock
// "Jonas is calling" (artifact 5dd066d4). Voices: ElevenLabs (dialogue-v3) via Leonardo; word times measured from the voice.
(function (root) {
  'use strict';
  const COURSE = (root.KW_COURSE && root.KW_COURSE.id) || 'de';
  const KEY = 'kw.call.' + COURSE;
  const write = function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } };

  const CALLERS = {
    de: {
      name: 'Jonas', sub: 'Café Jonas · mobile', pic: 'calls/jonas.jpg', audio: 'calls/jonas.wav', rtl: false, rec: {"hallo": ["hallo", "audio/hallo.mp3"], "schön": ["schön", "audio/schoen.mp3"], "dass": ["dass", "audio/dass.mp3"], "du": ["du", "audio/du.mp3"], "da": ["da", "audio/da.mp3"], "bist": ["sein", "audio/sein.mp3"], "komm": ["kommen", "audio/kommen.mp3"], "rein": ["herein", "audio/herein.mp3"], "es": ["es", "audio/es.mp3"], "ist": ["sein", "audio/sein.mp3"], "kalt": ["kalt", "audio/kalt.mp3"], "draußen": ["draußen", "audio/draussen.mp3"], "ich": ["ich", "audio/ich.mp3"], "bin": ["sein", "audio/sein.mp3"], "und": ["und", "audio/und.mp3"], "hier": ["hier", "audio/hier.mp3"], "mein": ["mein", "audio/mein.mp3"], "kleines": ["klein", "audio/klein.mp3"], "café": ["Café", "audio/das-caf.mp3"], "wir": ["wir", "audio/wir.mp3"], "haben": ["haben", "audio/haben.mp3"], "frischen": ["frisch", "audio/frisch.mp3"], "kaffee": ["Kaffee", "audio/der-kaffee.mp3"], "warmen": ["warm", "audio/warm.mp3"], "apfelkuchen": ["Kuchen", "audio/der-kuchen.mp3"], "besten": ["gut", "audio/gut.mp3"], "in": ["in", "audio/in.mp3"], "stadt": ["Stadt", "audio/die-stadt.mp3"], "setz": ["sich setzen", "audio/sich-setzen.mp3"], "dich": ["dich", "audio/dich.mp3"], "wo": ["wo", "audio/wo.mp3"], "willst": ["wollen", "audio/wollen.mp3"], "was": ["was", "audio/was.mp3"], "möchtest": ["möchten", "audio/moechten.mp3"], "trinken": ["trinken", "audio/trinken.mp3"]}, shift: 0.3, wt: [[0.36, 0.78], [0.89, 0.98], [0.98, 1.242], [1.242, 1.362], [1.362, 1.664], [1.664, 1.77], [2.09, 2.264], [2.264, 2.508], [2.508, 2.788], [2.788, 2.858], [2.858, 3.099], [3.099, 3.44], [4.15, 4.26], [4.26, 4.645], [4.645, 4.83], [5.0, 5.14], [5.14, 5.367], [5.367, 5.557], [5.557, 5.737], [5.737, 5.987], [5.987, 6.216], [6.216, 6.4], [6.83, 7.01], [7.01, 7.29], [7.29, 7.5], [7.5, 7.77], [7.95, 8.415], [8.415, 8.96], [9.28, 9.57], [9.57, 9.66], [9.66, 9.974], [9.974, 10.255], [10.255, 10.487], [10.487, 10.727], [10.727, 10.86], [11.44, 11.662], [11.662, 11.934], [11.934, 12.144], [12.144, 12.374], [12.374, 12.55], [12.94, 13.02], [13.02, 13.34], [13.34, 13.45], [13.45, 13.68]],
      ph: [[0.06, 0.48, 'Hallo!'], [0.59, 1.47, 'Schön, dass du da bist.'], [1.79, 3.14, 'Komm rein, es ist kalt draußen.'], [3.85, 4.53, 'Ich bin Jonas,'],
        [4.70, 6.10, 'und das hier ist mein kleines Café.'], [6.53, 7.47, 'Wir haben frischen Kaffee,'], [7.65, 8.66, 'warmen Apfelkuchen'],
        [8.98, 10.56, 'und den besten Kakao in der Stadt.'], [11.14, 12.25, 'Setz dich, wo du willst.'], [12.64, 13.38, 'Was möchtest du trinken?']],
      sent: [[[0, 1], 'Hi! Nice that you\'re here.'], [[2], 'Come in, it\'s cold outside.'], [[3, 4], 'I\'m Jonas, and this is my little café.'],
        [[5, 6, 7], 'We have fresh coffee, warm apple cake and the best hot chocolate in town.'], [[8], 'Sit wherever you like.'], [[9], 'What would you like to drink?']],
      dict: {
        hallo: ['hello'], 'schön': ['nice, lovely'], dass: ['that'], du: ['you'], da: ['here, there', 'du bist da = you\'re here'], bist: ['are', 'du bist = you are (sein)'],
        komm: ['come', 'komm rein = come in'], rein: ['in, inside'], es: ['it'], ist: ['is'], kalt: ['cold'], 'draußen': ['outside'],
        ich: ['I'], bin: ['am', 'ich bin = I am (sein)'], jonas: ['Jonas', 'a name'], und: ['and'], das: ['this, that'], hier: ['here'], mein: ['my'],
        kleines: ['small, little', 'klein + -es (das Café)'], 'café': ['café'], wir: ['we'], haben: ['have'], frischen: ['fresh', 'frisch + -en'],
        kaffee: ['coffee', 'der Kaffee'], warmen: ['warm', 'warm + -en'], apfelkuchen: ['apple cake', 'der Apfel + der Kuchen'], den: ['the', 'den: der after "haben"'],
        besten: ['best', 'gut → besser → am besten'], kakao: ['hot chocolate, cocoa', 'der Kakao'], in: ['in'], der: ['the', 'in der Stadt: die → der after "in" (where?)'],
        stadt: ['town, city', 'die Stadt'], setz: ['sit', 'setz dich = sit down'], dich: ['yourself', 'setz dich = sit down'], wo: ['where'], willst: ['want', 'du willst = you want (wollen)'],
        was: ['what'], 'möchtest': ['would like', 'du möchtest = you would like'], trinken: ['to drink']
      },
      quiz: [
        { q: 'Wie heißt er?', hint: 'What\'s his name?', opts: ['Jakob', 'Jonas', 'Jan'], ok: [1], clip: [3.8, 4.6] },
        { q: 'Wie ist es draußen?', hint: 'What\'s it like outside?', pics: true, opts: [['❄️', 'kalt'], ['☀️', 'warm'], ['🌧️', 'nass']], ok: [0], clip: [1.75, 3.2] },
        { q: 'Was gibt es im Café?', hint: 'Tap the 3 things he has', pics: true, opts: [['☕', 'Kaffee'], ['🍕', 'Pizza'], ['🥧', 'Apfelkuchen'], ['🍺', 'Bier'], ['🍫', 'Kakao'], ['🍵', 'Tee']], ok: [0, 2, 4], clip: [6.5, 10.6] },
        { q: 'Was fragt er dich?', hint: 'What does he ask you?', opts: ['What would you like to drink?', 'Where do you live?', 'How old are you?'], ok: [0], clip: [12.6, 13.45] }
      ]
    },
    he: {
      name: 'Noa · נועה', sub: 'Café Noa · mobile', pic: 'calls/noa.jpg', audio: 'calls/noa.wav', rtl: true, rec: {"שלום": ["שלום", "audio-he/shalom.mp3"], "איזה": ["איזה", "audio-he/eize.mp3"], "כיף": ["כיף", "audio-he/kef.mp3"], "שבאת": ["לבוא", "audio-he/lavo.mp3"], "תיכנס": ["להיכנס", "audio-he/lehikanes.mp3"], "קר": ["קר", "audio-he/kar.mp3"], "בחוץ": ["בחוץ", "audio-he/bachutz.mp3"], "אני": ["אני", "audio-he/ani.mp3"], "וזה": ["זה", "audio-he/ze.mp3"], "בית": ["בית", "audio-he/bayit.mp3"], "הקפה": ["קפה", "audio-he/kafe.mp3"], "הקטן": ["קטן", "audio-he/katan.mp3"], "שלי": ["שלי", "audio-he/sheli.mp3"], "יש": ["יש", "audio-he/yesh.mp3"], "קפה": ["קפה", "audio-he/kafe.mp3"], "טרי": ["טרי", "audio-he/tari.mp3"], "עוגת": ["עוגה", "audio-he/uga.mp3"], "תפוחים": ["תפוח", "audio-he/tapuach.mp3"], "חמה": ["חם", "audio-he/cham.mp3"], "והשוקו": ["שוקו", "audio-he/shoko.mp3"], "הכי": ["הכי", "audio-he/hachi.mp3"], "טוב": ["טוב", "audio-he/tov.mp3"], "בעיר": ["עיר", "audio-he/ir.mp3"], "שב": ["לשבת", "audio-he/lashevet.mp3"], "איפה": ["איפה", "audio-he/eifo.mp3"], "שאתה": ["אתה", "audio-he/ata.mp3"], "רוצה": ["לרצות", "audio-he/lirtzot.mp3"], "מה": ["מה", "audio-he/ma.mp3"], "תרצה": ["לרצות", "audio-he/lirtzot.mp3"], "לשתות": ["לשתות", "audio-he/lishtot.mp3"]}, shift: 0.3, wt: [[0.35, 1.0], [1.28, 1.617], [1.617, 1.993], [1.993, 2.23], [2.62, 3.175], [3.175, 3.493], [3.493, 3.93], [4.88, 5.185], [5.185, 5.49], [5.64, 5.938], [5.938, 6.156], [6.156, 6.504], [6.504, 6.872], [6.872, 7.08], [7.66, 7.81], [7.81, 8.163], [8.163, 8.361], [8.361, 8.74], [8.9, 9.173], [9.173, 9.617], [9.617, 9.96], [10.36, 10.802], [10.802, 11.371], [11.371, 11.611], [11.611, 11.98], [12.67, 12.87], [12.87, 13.067], [13.067, 13.559], [13.559, 13.76], [14.23, 14.36], [14.36, 14.55], [14.55, 15.01]],
      ph: [[0.05, 0.70, 'שלום!'], [0.98, 1.93, 'איזה כיף שבאת.'], [2.32, 3.63, 'תיכנס, קר בחוץ.'], [4.58, 5.19, 'אני נועה,'],
        [5.34, 6.78, 'וזה בית הקפה הקטן שלי.'], [7.36, 8.44, 'יש לנו קפה טרי,'], [8.60, 9.66, 'עוגת תפוחים חמה,'],
        [10.06, 11.68, 'והשוקו הכי טוב בעיר.'], [12.37, 13.46, 'שב איפה שאתה רוצה.'], [13.93, 14.71, 'מה תרצה לשתות?']],
      sent: [[[0, 1], 'Hi! So nice that you came.'], [[2], 'Come in, it\'s cold outside.'], [[3, 4], 'I\'m Noa, and this is my little café.'],
        [[5, 6, 7], 'We have fresh coffee, warm apple cake and the best chocolate milk in town.'], [[8], 'Sit wherever you like.'], [[9], 'What would you like to drink?']],
      dict: {
        'שלום': ['hello', 'shalom'], 'איזה': ['what a…', 'eize'], 'כיף': ['fun', 'kef · איזה כיף = how nice'], 'שבאת': ['that you came', 'she-bata · ש + באת'],
        'תיכנס': ['come in', 'tikanes'], 'קר': ['cold', 'kar'], 'בחוץ': ['outside', 'ba-chutz · ב + חוץ'], 'אני': ['I', 'ani'], 'נועה': ['Noa', 'a name'],
        'וזה': ['and this', 've-ze · ו + זה'], 'בית': ['house', 'beit · בית קפה = café'], 'הקפה': ['the coffee', 'ha-kafe · בית הקפה = the café'],
        'הקטן': ['the small', 'ha-katan'], 'שלי': ['my, mine', 'sheli'], 'יש': ['there is', 'yesh · יש לנו = we have'], 'לנו': ['to us', 'lanu'],
        'קפה': ['coffee', 'kafe'], 'טרי': ['fresh', 'tari'], 'עוגת': ['cake (of)', 'ugat · עוגה → עוגת תפוחים'], 'תפוחים': ['apples', 'tapuchim'],
        'חמה': ['warm', 'chama · feminine: עוגה'], 'והשוקו': ['and the chocolate milk', 've-ha-shoko · ו + ה + שוקו'], 'הכי': ['the most', 'hachi'],
        'טוב': ['good', 'tov · הכי טוב = the best'], 'בעיר': ['in the city', 'ba-ir · ב + עיר'], 'שב': ['sit', 'shev'], 'איפה': ['where', 'eifo'],
        'שאתה': ['that you', 'she-ata · ש + אתה'], 'רוצה': ['want', 'rotze'], 'מה': ['what', 'ma'], 'תרצה': ['would you like', 'tirtze'], 'לשתות': ['to drink', 'lishtot']
      },
      quiz: [
        { q: 'איך קוראים לה?', hint: 'What\'s her name?', opts: ['נעמה', 'נועה', 'נוי'], ok: [1], clip: [4.5, 5.25] },
        { q: 'איך בחוץ?', hint: 'What\'s it like outside?', pics: true, opts: [['❄️', 'קר'], ['☀️', 'חם'], ['🌧️', 'גשום']], ok: [0], clip: [2.25, 3.7] },
        { q: 'מה יש בבית הקפה?', hint: 'Tap the 3 things she has', pics: true, opts: [['☕', 'קפה'], ['🍕', 'פיצה'], ['🥧', 'עוגת תפוחים'], ['🍺', 'בירה'], ['🍫', 'שוקו'], ['🍵', 'תה']], ok: [0, 2, 4], clip: [7.3, 11.75] },
        { q: 'מה היא שואלת אותך?', hint: 'What does she ask you?', opts: ['What would you like to drink?', 'Where do you live?', 'How old are you?'], ok: [0], clip: [13.9, 14.8] }
      ]
    }
  };
  // English (en: for German speakers, eh: for Hebrew speakers): Maya, one voice and picture for both, the meanings in the
  // learner's language (ml: the meaning key's label, mlName: its name in the tips, mdir: the meanings' direction).
  // Word times: faster-whisper (small.en) word stamps inside each phrase's span measured from the voice's energy.
  const MAYA = {
    name: 'Maya', sub: 'Café Maya · mobile', pic: 'calls/maya.jpg', audio: 'calls/maya.wav', rtl: false, shift: 0,
    rec: { hello: ['hello', 'audio-en/w-hello.mp3'], nice: ['nice', 'audio-en/w-nice.mp3'], to: ['to', 'audio-en/w-to.mp3'], see: ['to see', 'audio-en/w-to-see.mp3'], you: ['you', 'audio-en/you.mp3'],
      come: ['come in', 'audio-en/w-come-in.mp3'], in: ['in', 'audio-en/w-in.mp3'], 'it\'s': ['it', 'audio-en/it.mp3'], cold: ['cold', 'audio-en/cold.mp3'], outside: ['outside', 'audio-en/outside.mp3'],
      'i\'m': ['I', 'audio-en/i.mp3'], and: ['and', 'audio-en/and.mp3'], this: ['this', 'audio-en/this.mp3'], is: ['to be', 'audio-en/to-be.mp3'], my: ['my', 'audio-en/my.mp3'],
      little: ['small, little', 'audio-en/small-or-little.mp3'], 'café': ['café', 'audio-en/cafe.mp3'], we: ['we', 'audio-en/we.mp3'], have: ['to have', 'audio-en/to-have.mp3'],
      fresh: ['fresh', 'audio-en/fresh.mp3'], coffee: ['coffee', 'audio-en/coffee.mp3'], warm: ['warm', 'audio-en/warm.mp3'], apple: ['apple', 'audio-en/apple.mp3'], cake: ['cake', 'audio-en/cake.mp3'],
      best: ['best', 'audio-en/best.mp3'], hot: ['hot', 'audio-en/hot.mp3'], chocolate: ['chocolate', 'audio-en/chocolate.mp3'], town: ['city, town', 'audio-en/city-or-town.mp3'],
      sit: ['to sit', 'audio-en/to-sit.mp3'], wherever: ['where', 'audio-en/where.mp3'], like: ['to like', 'audio-en/to-like.mp3'], what: ['what', 'audio-en/what.mp3'], drink: ['to drink', 'audio-en/to-drink.mp3'] },
    wt: [[0.2, 0.78], [0.77, 1.13], [1.13, 1.24], [1.24, 1.51], [1.51, 2.21], [2.54, 2.62], [2.62, 2.97], [2.97, 3.25], [3.25, 3.57], [3.57, 4.22], [4.95, 5.12], [5.12, 5.57],
      [5.96, 6.16], [6.16, 6.29], [6.29, 6.63], [6.63, 6.88], [6.88, 7.07], [7.07, 7.64], [8.29, 8.44], [8.44, 8.63], [8.63, 8.84], [8.84, 9.56], [9.68, 10.02], [10.02, 10.36], [10.36, 10.75],
      [11.13, 11.28], [11.28, 11.43], [11.43, 11.85], [11.85, 12.17], [12.17, 12.57], [12.57, 12.75], [12.75, 13.13], [13.57, 13.8], [13.8, 14.02], [14.02, 14.26], [14.26, 14.66],
      [15.33, 15.43], [15.43, 15.55], [15.55, 15.63], [15.63, 15.84], [15.84, 15.95], [15.95, 16.34]],
    ph: [[0.2, 0.78, 'Hello!'], [0.77, 2.21, 'Nice to see you.'], [2.54, 4.22, 'Come in, it\'s cold outside.'], [4.95, 5.57, 'I\'m Maya,'],
      [5.96, 7.64, 'and this is my little café.'], [8.29, 9.56, 'We have fresh coffee,'], [9.68, 10.75, 'warm apple cake,'],
      [11.13, 13.13, 'and the best hot chocolate in town.'], [13.57, 14.66, 'Sit wherever you like.'], [15.33, 16.34, 'What would you like to drink?']]
  };
  CALLERS.en = Object.assign({}, MAYA, {
    ml: 'DE', mlName: 'German', mdir: 'ltr',
    sent: [[[0, 1], 'Hallo! Schön, dich zu sehen.'], [[2], 'Komm rein, es ist kalt draußen.'], [[3, 4], 'Ich bin Maya, und das ist mein kleines Café.'],
      [[5, 6, 7], 'Wir haben frischen Kaffee, warmen Apfelkuchen und den besten Kakao der Stadt.'], [[8], 'Setz dich, wo du willst.'], [[9], 'Was möchtest du trinken?']],
    dict: {
      hello: ['hallo'], nice: ['schön, nett', 'nice to see you = schön, dich zu sehen'], to: ['zu'], see: ['sehen'], you: ['du, dich'],
      come: ['kommen', 'come in = komm rein'], in: ['in, herein', 'come in = komm rein · in town = in der Stadt'], 'it\'s': ['es ist', 'it\'s = it is'], cold: ['kalt'], outside: ['draußen'],
      'i\'m': ['ich bin', 'I\'m = I am'], maya: ['Maya', 'ein Name'], and: ['und'], this: ['das, dies'], is: ['ist', 'to be: I am, you are, it is'], my: ['mein'], little: ['klein'], 'café': ['Café'],
      we: ['wir'], have: ['haben'], fresh: ['frisch'], coffee: ['Kaffee'], warm: ['warm'], apple: ['Apfel', 'apple cake = Apfelkuchen'], cake: ['Kuchen'], the: ['der, die, das'],
      best: ['beste, am besten', 'good → better → best'], hot: ['heiß', 'hot chocolate = Kakao'], chocolate: ['Schokolade', 'hot chocolate = Kakao'], town: ['Stadt'],
      sit: ['sitzen, sich setzen', 'sit = setz dich'], wherever: ['wo (auch immer)', 'sit wherever you like = setz dich, wo du willst'], like: ['mögen', 'would like = möchten'],
      what: ['was'], would: ['würde', 'would you like = möchtest du'], drink: ['trinken']
    },
    quiz: [
      { q: 'What\'s her name?', hint: 'Wie heißt sie?', opts: ['Mia', 'Maya', 'May'], ok: [1], clip: [4.9, 5.65] },
      { q: 'What\'s it like outside?', hint: 'Wie ist es draußen?', pics: true, opts: [['❄️', 'cold'], ['☀️', 'warm'], ['🌧️', 'wet']], ok: [0], clip: [2.5, 4.3] },
      { q: 'What does the café have?', hint: 'Tippe die 3 Sachen, die sie hat', pics: true, opts: [['☕', 'coffee'], ['🍕', 'pizza'], ['🥧', 'apple cake'], ['🍺', 'beer'], ['🍫', 'hot chocolate'], ['🍵', 'tea']], ok: [0, 2, 4], clip: [8.2, 13.2] },
      { q: 'What does she ask you?', hint: 'Was fragt sie dich?', opts: ['Was möchtest du trinken?', 'Wo wohnst du?', 'Wie alt bist du?'], ok: [0], clip: [15.25, 16.45] }
    ]
  });
  CALLERS.eh = Object.assign({}, MAYA, {
    ml: 'עב', mlName: 'Hebrew', mdir: 'rtl',
    sent: [[[0, 1], 'שלום! נעים לראות אותך.'], [[2], 'תיכנס, קר בחוץ.'], [[3, 4], 'אני מאיה, וזה בית הקפה הקטן שלי.'],
      [[5, 6, 7], 'יש לנו קפה טרי, עוגת תפוחים חמה והשוקו החם הכי טוב בעיר.'], [[8], 'שב איפה שאתה רוצה.'], [[9], 'מה תרצה לשתות?']],
    dict: {
      hello: ['שלום'], nice: ['נחמד, נעים', 'nice to see you = נעים לראות אותך'], to: ['ל־'], see: ['לראות'], you: ['אתה, אותך'],
      come: ['לבוא', 'come in = תיכנס'], in: ['בתוך, פנימה', 'come in = תיכנס · in town = בעיר'], 'it\'s': ['זה', 'it\'s = it is'], cold: ['קר'], outside: ['בחוץ'],
      'i\'m': ['אני', 'I\'m = I am'], maya: ['מאיה', 'שם'], and: ['ו־'], this: ['זה'], is: ['הוא, זה', 'to be: I am, you are, it is'], my: ['שלי'], little: ['קטן'], 'café': ['בית קפה'],
      we: ['אנחנו'], have: ['יש (לנו)', 'we have = יש לנו'], fresh: ['טרי'], coffee: ['קפה'], warm: ['חם, חמים'], apple: ['תפוח', 'apple cake = עוגת תפוחים'], cake: ['עוגה'], the: ['ה־'],
      best: ['הכי טוב', 'good → better → best'], hot: ['חם', 'hot chocolate = שוקו חם'], chocolate: ['שוקולד', 'hot chocolate = שוקו חם'], town: ['עיר'],
      sit: ['לשבת', 'sit = שב'], wherever: ['איפה ש…', 'sit wherever you like = שב איפה שאתה רוצה'], like: ['לאהוב, לרצות', 'would like = לרצות'],
      what: ['מה'], would: ['היה…', 'would you like = תרצה'], drink: ['לשתות']
    },
    quiz: [
      { q: 'What\'s her name?', hint: 'איך קוראים לה?', opts: ['Mia', 'Maya', 'May'], ok: [1], clip: [4.9, 5.65] },
      { q: 'What\'s it like outside?', hint: 'איך בחוץ?', pics: true, opts: [['❄️', 'cold'], ['☀️', 'warm'], ['🌧️', 'wet']], ok: [0], clip: [2.5, 4.3] },
      { q: 'What does the café have?', hint: 'לחצו על 3 הדברים שיש לה', pics: true, opts: [['☕', 'coffee'], ['🍕', 'pizza'], ['🥧', 'apple cake'], ['🍺', 'beer'], ['🍫', 'hot chocolate'], ['🍵', 'tea']], ok: [0, 2, 4], clip: [8.2, 13.2] },
      { q: 'What does she ask you?', hint: 'מה היא שואלת אותך?', opts: ['מה תרצה לשתות?', 'איפה אתה גר?', 'בן כמה אתה?'], ok: [0], clip: [15.25, 16.45] }
    ]
  });

  let open = false;   // (the circles' call at a 4th friend is gone with the circles: the call is Small Talk Express's, at its end)
  // the sound may only start after the player has touched the page. iOS counts only a lifted finger (touchend, click),
  // not a finger put down, and mutes made sound under the silent switch unless the page says it plays like a player
  let ac = null;
  function unlock() {
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) { /* older Safari */ }
    ac = root.KW_SND ? root.KW_SND.ctx() : ac;   // (a fresh one if the engine made one anew)   // (sound.js: the one engine, so the game's tap wakes it too)
    if (ac && ac.state !== 'running') {
      try { ac.resume(); const b = ac.createBufferSource(); b.buffer = ac.createBuffer(1, 1, 22050); b.connect(ac.destination); b.start(0); } catch (e) { /* not now */ }
    }
  }
  if (CALLERS[COURSE]) ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) { root.addEventListener(ev, unlock, true); });

  let host = null, after = null;   // after: told how the call ended ('done' or 'later'), once it is closed (a ride's call)
  function start(n, cb) {
    if (open) return;
    open = true; after = cb || null;
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) { /* nothing focused */ }
    host = document.createElement('div');
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000';
    document.body.appendChild(host);
    const R = host.attachShadow({ mode: 'open' });
    R.innerHTML = '<style>' + CSS + '</style>' + HTML;
    run(R, CALLERS[COURSE], n);
  }
  function close(state, n) {
    open = false;
    if (host) {
      const h = host;
      host = null;
      if (h.animate) h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: 'forwards' }).onfinish = function () { h.remove(); };
      else h.remove();
    }
    const cb = after;
    after = null;
    if (cb) setTimeout(function () { cb(state || 'later'); }, 0);
  }
  // ring(cb): the call now (Small Talk Express, at the end of its line); cb(how) once it is over
  root.KW_CALL = { due: function () {}, ring: function (cb) { if (!CALLERS[COURSE] || open) { if (cb) setTimeout(function () { cb(''); }, 0); return false; } start(0, cb); return true; }, open: function () { return open; }, reset: function () { write(null); }, has: function () { return !!CALLERS[COURSE]; } };

const CSS = `
:host{--ink:#fff;--dim:rgba(255,255,255,.5);--warm:#ffb547;--green:#34c759;--red:#ff3b30;all:initial}
*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}
button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;padding:0}
button:focus-visible{outline:2px solid var(--warm);outline-offset:3px}
#wrap{position:fixed;inset:0;background:rgba(8,6,5,.94);color:var(--ink);font:16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;align-items:center;justify-content:center;animation:kin .35s ease-out}
@keyframes kin{from{opacity:0}}
#phone{position:relative;width:100vw;height:100dvh;overflow:hidden;background:#000}
@media(min-width:700px){#phone{height:min(94dvh,860px);width:calc(min(94dvh,860px) * .5);border-radius:44px;box-shadow:0 0 0 10px #1c1c1e,0 30px 90px rgba(0,0,0,.7)}}
#bg{position:absolute;inset:-70px;background:var(--pic) center 25%/cover;filter:blur(28px) brightness(.45) saturate(1.2);transform:scale(1.1);transition:filter .8s}
#phone.incall #bg{filter:blur(40px) brightness(.28) saturate(1.1)}
.scr{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:calc(54px + env(safe-area-inset-top)) 22px calc(30px + env(safe-area-inset-bottom))}
.scr[hidden]{display:none!important}
.av{border-radius:50%;background:var(--pic) center 22%/170%;box-shadow:0 10px 40px rgba(0,0,0,.5)}
.hs{width:30px;height:30px;fill:#fff}
.down{transform:rotate(135deg)}
#s-ring .lbl{font-size:15px;font-weight:600;color:var(--dim)}
#s-ring h2{margin:6px 0 2px;font-size:38px;font-weight:700;text-align:center}
#s-ring .sub{font-size:16px;font-weight:600;color:var(--dim)}
#ringer{position:relative;margin:auto 0;width:150px;height:150px}
#ringer .av{position:absolute;inset:0}
#ringer i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,255,255,.5);animation:wave 2.4s infinite ease-out}
#ringer i:nth-child(2){animation-delay:.8s}#ringer i:nth-child(3){animation-delay:1.6s}
@keyframes wave{from{transform:scale(1);opacity:.8}to{transform:scale(2.1);opacity:0}}
#phone.buzz #ringer,#phone.buzz h2{animation:buzz .5s linear}
@keyframes buzz{0%,100%{transform:none}10%,30%,50%,70%,90%{transform:translateX(-3px) rotate(-1deg)}20%,40%,60%,80%{transform:translateX(3px) rotate(1deg)}}
#acts{width:100%;display:flex;justify-content:space-between;align-items:flex-end;padding:0 18px}
.act{position:relative;display:flex;flex-direction:column;align-items:center;gap:8px;font-size:14px;font-weight:600;touch-action:none;user-select:none;-webkit-user-select:none}
.act b{position:relative;z-index:2;width:72px;height:72px;border-radius:50%;display:grid;place-items:center;will-change:transform}
.act.no b{background:var(--red)}
.act.yes b{background:var(--green)}
.act.yes:not(.drag) b{animation:hop 1.4s infinite}
@keyframes hop{0%,60%,100%{transform:none}70%{transform:translateY(-12px)}80%{transform:none}88%{transform:translateY(-5px)}}
.act.yes .up{position:absolute;bottom:100%;left:50%;margin:0 0 8px -6px;width:12px;height:44px;opacity:.7;pointer-events:none}
.act.yes .up i{position:absolute;left:0;width:12px;height:12px;border-left:3px solid #fff;border-top:3px solid #fff;transform:rotate(45deg);animation:chev 1.4s infinite;opacity:0}
.act.yes .up i:nth-child(1){top:24px}.act.yes .up i:nth-child(2){top:12px;animation-delay:.15s}.act.yes .up i:nth-child(3){top:0;animation-delay:.3s}
@keyframes chev{0%,100%{opacity:0}40%{opacity:1}}
.act.drag .up{opacity:0}
#slide{position:relative;width:100%;height:76px;margin-top:22px;border-radius:999px;background:rgba(255,255,255,.14);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);touch-action:none;overflow:hidden;user-select:none;-webkit-user-select:none}
#slide .fill{position:absolute;left:0;top:0;bottom:0;width:76px;border-radius:999px;background:linear-gradient(90deg,rgba(52,199,89,.15),rgba(52,199,89,.55))}
#slide .knob{position:absolute;left:4px;top:4px;width:68px;height:68px;border-radius:50%;background:var(--green);display:grid;place-items:center;z-index:2;box-shadow:0 4px 14px rgba(0,0,0,.35);will-change:transform}
#slide .txt{position:absolute;inset:0;display:grid;place-items:center;padding-left:60px;font-weight:700;font-size:18px;background:linear-gradient(90deg,rgba(255,255,255,.35) 0%,#fff 45%,rgba(255,255,255,.35) 60%) 0/200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 2.2s linear infinite}
@keyframes shine{from{background-position:120% 0}to{background-position:-80% 0}}
.later{margin-top:14px;padding:10px 16px;border-radius:999px;font-size:14.5px;font-weight:600;color:rgba(255,255,255,.75);background:rgba(255,255,255,.08);min-height:44px}
.later:hover{background:rgba(255,255,255,.14)}
/* answering: like a phone does it, the ringing screen gives way and the call screen settles in */
#s-ring.going #acts,#s-ring.going #slide,#s-ring.going .later{transition:transform .35s cubic-bezier(.4,0,1,1),opacity .3s;transform:translateY(40px);opacity:0}
#s-ring.going #ringer,#s-ring.going .lbl,#s-ring.going h2,#s-ring.going .sub{transition:opacity .3s;opacity:0}
#s-call{display:grid;grid-template-rows:auto minmax(0,1fr) auto auto auto;justify-items:center;padding-top:calc(40px + env(safe-area-inset-top));transition:opacity .45s}
#chead{display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
#cav{position:relative;width:96px;height:96px;margin-bottom:10px;cursor:pointer}
#cav .av{position:absolute;inset:0;z-index:1}
#cav .ring{position:absolute;inset:0;border-radius:50%;background:rgba(52,199,89,.35)}
#cav .ring.b{background:rgba(52,199,89,.18)}
#s-call h3{margin:0;font-size:26px;font-weight:700}
#ctime{font-size:15px;font-weight:600;color:var(--dim);font-variant-numeric:tabular-nums}
#ctime.mail{color:var(--warm)}
#subs{position:relative;width:100%;height:100%;overflow:hidden;display:flex;flex-direction:column;justify-content:center;text-align:center;padding:10px 2px;transition:opacity .3s}
#subs.off{opacity:0;pointer-events:none}
#prev{font-size:14px;font-weight:600;color:var(--dim);margin-bottom:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#line{font-size:28px;font-weight:800;line-height:1.28}
#line w{display:inline-block;padding:0 2px;border-radius:8px;color:rgba(255,255,255,.35);transition:color .12s,transform .12s,background .15s;cursor:pointer}
#line w.said{color:#fff}
#line w.now{color:var(--warm);transform:translateY(-2px) scale(1.06)}
#line w.pick{background:rgba(255,181,71,.22);color:var(--warm)}
#en{margin-top:10px;font-size:15px;font-weight:600;color:#ffd99a;min-height:21px;opacity:0;transition:.25s}
#en.show{opacity:1}
#nocc{position:absolute;left:0;right:0;top:46%;text-align:center;color:var(--dim);font-weight:700;font-size:15px;opacity:0;transition:.3s;pointer-events:none}
#phone.nocc #nocc{opacity:1}
#tbar{width:100%;padding:6px 4px 0;touch-action:none;cursor:pointer;user-select:none;-webkit-user-select:none}
#tbar .tk{position:relative;height:22px}
#tbar .tk::before{content:"";position:absolute;left:0;right:0;top:9px;height:4px;border-radius:4px;background:rgba(255,255,255,.2)}
#tbar .tf{position:absolute;left:0;top:9px;height:4px;border-radius:4px;background:#fff}
#tbar .tn{position:absolute;top:3px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.4);transition:transform .15s}
#tbar.drag .tn{transform:scale(1.35)}
#tbar .tick{position:absolute;top:6px;width:2px;height:10px;margin-left:-1px;border-radius:1px;background:rgba(255,255,255,.35)}
#tbar .tt{display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:var(--dim);font-variant-numeric:tabular-nums}
#keys{width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:14px 10px;margin:8px 0 22px}
.key{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:rgba(255,255,255,.85)}
.key b{width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:grid;place-items:center;font-size:23px;transition:background .15s,color .15s}
.key.on b{background:#fff;color:#111}
#hang{width:72px;height:72px;border-radius:50%;background:var(--red);display:grid;place-items:center;box-shadow:0 8px 24px rgba(255,59,48,.35)}
#bub{position:absolute;z-index:5;left:0;top:0;max-width:240px;padding:11px 14px 12px;border-radius:16px;background:#fff;color:#1c1c1e;box-shadow:0 10px 30px rgba(0,0,0,.5);transform:translate(-50%,calc(-100% - 14px)) scale(.9);opacity:0;pointer-events:none;transition:opacity .15s,transform .15s;text-align:center}
#bub.show{opacity:1;transform:translate(-50%,calc(-100% - 14px));pointer-events:auto}
#bub::after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#fff}
#bub b{display:block;font-size:21px;font-weight:800}
#bub span{display:block;font-size:16px;font-weight:700;color:#8a5a12}
#bub em{display:block;font-style:normal;font-size:13px;font-weight:600;color:#8e8e93;margin-top:3px}
#bub button{margin-top:8px;padding:7px 11px;border-radius:999px;background:#1c1c1e;color:#fff;font-weight:700;font-size:14px;min-height:36px}
#coach{position:absolute;inset:0;z-index:12;display:none}
#coach.on{display:block}
#spot{position:absolute;border-radius:20px;border:2px solid var(--warm);box-shadow:0 0 0 9999px rgba(0,0,0,.74);transition:all .35s cubic-bezier(.2,.8,.2,1);pointer-events:none}
#tip{position:absolute;left:16px;right:16px;padding:15px 16px 12px;border-radius:20px;background:#fff;color:#1c1c1e;box-shadow:0 12px 30px rgba(0,0,0,.4);transition:top .35s cubic-bezier(.2,.8,.2,1)}
#tipt{font-size:17px;font-weight:700;line-height:1.3}
#tipt small{display:block;font-size:14px;font-weight:500;color:#6b7280;margin-top:3px}
.trow{display:flex;align-items:center;justify-content:space-between;margin-top:10px}
.trow small{font-weight:700;color:#8e8e93;font-size:13px}
#tipgo{padding:10px 18px;border-radius:999px;background:var(--green);color:#fff;font-weight:800;font-size:16px;min-height:44px}
#vm{position:absolute;left:14px;right:14px;top:calc(50px + env(safe-area-inset-top));z-index:9;padding:14px 16px;border-radius:22px;background:rgba(40,40,44,.92);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);display:flex;gap:12px;align-items:center;transform:translateY(-260%);transition:transform .45s cubic-bezier(.2,.9,.3,1.2);cursor:pointer}
#vm.show{transform:none}
#vm .av{width:44px;height:44px;flex:none}
#vm div{flex:1;font-size:14px;font-weight:600;color:var(--dim)}
#vm div b{display:block;color:#fff;font-size:15.5px}
#vm span{font-size:22px}
#ended{position:absolute;left:50%;top:calc(120px + env(safe-area-inset-top));transform:translateX(-50%) scale(.8);padding:10px 18px;border-radius:999px;background:var(--red);font-weight:700;font-size:15px;opacity:0;transition:.35s;z-index:7;white-space:nowrap}
#ended.show{opacity:1;transform:translateX(-50%)}
#s-quiz{justify-content:flex-end;padding:0;
  --g-bg:#f6f5f1;--g-card:#fff;--g-ink:#1f2328;--g-muted:#6b7280;--g-line:#e3e1da;--g-accent:#3b5bdb;--g-good:#2f9e44;--g-good-bg:#ebfbee;--g-bad:#e03131;--g-bad-bg:#fff0f0}
@media(prefers-color-scheme:dark){#s-quiz{--g-bg:#15171a;--g-card:#1e2125;--g-ink:#e9ecef;--g-muted:#9aa1ab;--g-line:#30343a;--g-accent:#748ffc;--g-good:#51cf66;--g-good-bg:#17291c;--g-bad:#ff6b6b;--g-bad-bg:#2e1a1a}}
#sheet{width:100%;max-height:92%;overflow:auto;background:var(--g-bg);color:var(--g-ink);border-radius:24px 24px 0 0;padding:18px 16px calc(16px + env(safe-area-inset-bottom));transform:translateY(100%);transition:transform .55s cubic-bezier(.2,.9,.25,1)}
#sheet.up{transform:none}
#qhead{display:flex;align-items:center;gap:10px;margin-bottom:10px}
#qhead .av{width:40px;height:40px;flex:none;box-shadow:none}
#qhead div{flex:1;font-size:13px;color:var(--g-muted)}
#qhead div b{display:block;color:var(--g-ink);font-size:16px;font-weight:600}
#replay{display:flex;align-items:center;gap:6px;padding:8px 12px;border-radius:12px;border:2px solid color-mix(in srgb,var(--g-good) 40%,var(--g-line));color:var(--g-good);font-weight:700;font-size:15px;min-height:44px}
#replay .hs{width:18px;height:18px;fill:currentColor}
#qbar{height:8px;border-radius:4px;background:var(--g-line);overflow:hidden;margin-bottom:12px}
#qbar i{display:block;height:100%;width:0;border-radius:4px;background:linear-gradient(90deg,color-mix(in srgb,var(--g-accent) 70%,#fff),var(--g-accent));transition:width .6s cubic-bezier(.16,1,.3,1)}
#qcard{background:var(--g-card);border:1px solid color-mix(in srgb,var(--g-ink) 16%,var(--g-line));border-left:5px solid var(--g-accent);border-radius:12px;padding:16px 14px 14px}
#q h4{margin:0 0 2px;font-size:24px;font-weight:600;line-height:1.2}
#q .hint{font-size:14px;color:var(--g-muted);margin-bottom:14px}
#q .opts{display:grid;gap:9px}
#q .opts.pics{grid-template-columns:repeat(3,1fr)}
.opt{padding:12px 14px;border-radius:12px;background:var(--g-card);border:2px solid var(--g-line);color:var(--g-ink);font-weight:600;font-size:18px;text-align:start;min-height:50px;transition:background .15s,border-color .15s,transform .1s}
.pics .opt{text-align:center;padding:10px 4px;font-size:14px}
.pics .opt big{display:block;font-size:32px;line-height:1.2}
.opt:active{transform:scale(.97)}
.opt.ok{background:var(--g-good-bg);border-color:var(--g-good);color:var(--g-good)}
.opt.no{background:var(--g-bad-bg);border-color:var(--g-bad);color:var(--g-bad);animation:no .4s}
@keyframes no{20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
#q .hear{margin-top:12px;padding:9px 14px;border-radius:12px;border:2px solid color-mix(in srgb,var(--g-accent) 35%,var(--g-line));color:var(--g-accent);font-weight:600;font-size:15px;min-height:44px}
#done{text-align:center}
#done h4{margin:4px 0}
#done p{margin:0 0 14px;color:var(--g-muted)}
.gbtn{display:block;width:100%;padding:13px;border-radius:12px;font-weight:700;font-size:18px;min-height:52px;background:var(--g-good);color:#fff;box-shadow:0 2px 0 color-mix(in srgb,var(--g-good) 70%,#000);margin-top:8px}
.gbtn.q{background:none;box-shadow:none;border:2px solid color-mix(in srgb,var(--g-accent) 35%,var(--g-line));color:var(--g-accent);font-size:16px}
#qlater{display:block;width:100%;margin-top:12px;padding:10px;border-radius:12px;color:var(--g-muted);font-size:14.5px;font-weight:600;min-height:44px}
#qlater:hover{background:color-mix(in srgb,var(--g-ink) 6%,transparent)}
#q .script p{margin:0 0 10px;font-size:17px;font-weight:600}
#q .script p span{display:block;font-weight:400;font-size:14px;color:var(--g-muted)}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const HTML = `
<div id="wrap"><div id="phone">
  <div id="bg"></div>
  <section class="scr" id="s-ring">
    <div class="lbl">Incoming call</div>
    <h2 class="cname"></h2>
    <div class="sub csub"></div>
    <div id="ringer"><i></i><i></i><i></i><div class="av"></div></div>
    <div id="acts">
      <button class="act no" id="decline"><b><svg class="hs down" viewBox="0 0 24 24"><path id="hsp" d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg></b>Decline</button>
      <button class="act yes" id="accept"><span class="up"><i></i><i></i><i></i></span><b><svg class="hs" viewBox="0 0 24 24"><use href="#hsp"/></svg></b>Swipe up</button>
    </div>
    <div id="slide"><div class="fill"></div><div class="knob"><svg class="hs" viewBox="0 0 24 24"><use href="#hsp"/></svg></div><div class="txt">slide to answer</div></div>
    <button class="later" id="rlater">🙈 Not now, call me another time</button>
  </section>
  <section class="scr" id="s-call" hidden>
    <div id="chead">
      <div id="cav"><div class="ring b"></div><div class="ring"></div><div class="av"></div></div>
      <h3 class="cname"></h3>
      <div id="ctime">00:00</div>
    </div>
    <div id="subs"><div id="prev"></div><div id="line"></div><div id="en"></div></div>
    <div id="tbar"><div class="tk"><div class="tf"></div><div class="tn"></div></div><div class="tt"><span id="tcur">0:00</span><span id="tlen">0:00</span></div></div>
    <div id="keys">
      <button class="key" id="k-hold"><b>⏸</b><span>pause</span></button>
      <button class="key" id="k-again"><b>↺</b>say again</button>
      <button class="key" id="k-slow"><b>🐢</b><span>slower</span></button>
      <button class="key on" id="k-cc"><b>CC</b>captions</button>
      <button class="key" id="k-en"><b>EN</b>meaning</button>
      <button class="key" id="k-help"><b>?</b>how it works</button>
    </div>
    <button id="hang" aria-label="Hang up"><svg class="hs down" viewBox="0 0 24 24"><use href="#hsp"/></svg></button>
  </section>
  <div id="nocc">Just listening… (CC shows the words)</div>
  <section class="scr" id="s-quiz" hidden>
    <div id="sheet">
      <div id="qhead"><div class="av"></div><div><b class="qwho"></b>after the call</div><button id="replay"><svg class="hs" viewBox="0 0 24 24"><use href="#hsp"/></svg>Again</button></div>
      <div id="qbar"><i></i></div>
      <div id="qcard"><div id="q"></div></div>
      <button id="qlater">🙈 Too much for now? Call me another time</button>
    </div>
  </section>
  <div id="vm"><div class="av"></div><div><b class="vmt"></b>tap to listen</div><span>▶</span></div>
  <div id="ended">Call ended · <span id="etime">0:00</span></div>
  <div id="coach"><div id="spot"></div><div id="tip"><div id="tipt"></div><div class="trow"><small id="tipn"></small><button id="tipgo">Next</button></div></div></div>
  <div id="bub" role="dialog"><b></b><span></span><em></em><button id="bubsay">🔊 Say it slowly</button></div>
</div></div>`;

function run(R, C, circleN) {
  const $ = id => R.getElementById(id), phone = $('phone'), A = new Audio(), A2 = new Audio();
  A.preload = A2.preload = 'auto';
  let W = [], SENT = [], LEN = 0, gone = false;
  const syl = t => Math.max(1, (t.toLowerCase().match(/[aeiouäöüy]+/g) || []).length || Math.ceil(t.replace(/[^\u05d0-\u05ea]/g, '').length / 2)) + 0.6;
  const clean = t => t.replace(/[.,!?]/g, '');
  const sh = C.shift || 0;
  C.ph.forEach(([s, e, text], ph) => {
    const ws = text.split(' '), tot = ws.reduce((a, t) => a + syl(t), 0);
    let at = s + sh;
    ws.forEach(t => { const d = (e - s) * syl(t) / tot, m = C.wt && C.wt[W.length]; W.push(m ? { t, s: m[0], e: m[1], ph } : { t, s: at, e: at + d, ph }); at += d; });
  });
  SENT = C.sent.map(x => ({ en: x[1], s: C.ph[x[0][0]][0] + sh, e: C.ph[x[0][x[0].length - 1]][1] + sh, w: W.map((w, i) => i).filter(i => x[0].includes(W[i].ph)) }));
  phone.style.setProperty('--pic', 'url(' + C.pic + ')');
  R.querySelectorAll('.cname').forEach(n => n.textContent = C.name);
  R.querySelector('.csub').textContent = C.sub;
  const first = C.name.split(' ')[0];
  R.querySelector('.qwho').textContent = 'What did ' + first + ' say?';
  R.querySelector('.vmt').textContent = 'Voicemail from ' + first;
  $('subs').dir = C.rtl ? 'rtl' : 'ltr';
  // the meanings in the learner's language (English courses: German or Hebrew), its own direction and key label
  const mdir = C.mdir || 'ltr';
  $('en').dir = mdir; $('bub').querySelector('span').dir = mdir; $('bub').querySelector('em').dir = 'auto';
  $('k-en').querySelector('b').textContent = C.ml || 'EN';
  A.src = C.audio; A2.src = C.audio;

  // sound: the voice plays straight from its player (iOS mutes it when it goes through made sound), and small made tones
  unlock();
  function tone(f, t0, dur, vol, type) {
    if (root.KW_SND) ac = root.KW_SND.live() || null;   // (sound.js: now or not at all; a stalled clock would keep it for a burst later)
    if (!ac || ac.state !== 'running') return;
    try {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(root.KW_SND ? root.KW_SND.out(ac) : ac.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) { /* a closed or interrupted audio: no tone */ }
  }
  const now = () => ac ? ac.currentTime : 0;
  // iOS lets a player start later only if a touch started it once: answering does that
  // (the players are never muted otherwise, so a prime always ends unmuted, also when two overlap)
  function prime(a) { if (inCall) return; try { a.muted = true; const p = a.play(); const back = () => { if (!inCall) a.pause(); a.muted = false; }; if (p && p.then) p.then(back, back); else back(); } catch (e) { a.muted = false; } }

  // ---- 1. the phone rings
  let ringT = null, ringing = false;
  function ringOnce() {
    if (!ringing || gone) return;
    const t = now() + 0.05, n = [1318.5, 1568, 1975.5, 1568, 1318.5, 1568, 2349.3, 1975.5];
    n.forEach((f, i) => { tone(f, t + i * 0.14, 0.5, 0.09); tone(f / 2, t + i * 0.14, 0.35, 0.04, 'triangle'); });
    phone.classList.remove('buzz'); void phone.offsetWidth; phone.classList.add('buzz');
    if (navigator.vibrate) try { navigator.vibrate([200, 100, 200]); } catch (e) { /* no vibration */ }
    ringT = setTimeout(ringOnce, 2600);
  }
  function show(id) { ['s-ring', 's-call', 's-quiz'].forEach(s => $(s).hidden = s !== id); }
  function ring() { resetAnswer(); $('s-ring').classList.remove('going'); show('s-ring'); ringing = true; ringOnce(); }

  // answering: drag the green button up, slide the knob across, or tap; the handle follows the finger smoothly
  let mail = false;
  function easeDrag(el, axis, max, onDone, onMove) {
    let target = 0, pos = 0, raf = 0, live = false, done = false, x0 = 0, moved = false;
    const put = v => { el.style.transform = axis === 'x' ? 'translateX(' + v + 'px)' : 'translateY(' + -v + 'px)'; if (onMove) onMove(v / max()); };
    const loop = () => {
      pos += (target - pos) * (done ? 0.18 : 0.35);
      if (Math.abs(target - pos) < 0.3) pos = target;
      put(pos);
      raf = pos !== target || live ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    return {
      down(e) { if (!ringing || done) return false; live = true; moved = false; x0 = axis === 'x' ? e.clientX : e.clientY; kick(); return true; },
      move(e) {
        if (!live) return;
        const d = axis === 'x' ? e.clientX - x0 : x0 - e.clientY;
        if (Math.abs(d) > 6) moved = true;
        target = Math.max(0, Math.min(max(), d));
        if (target > max() * 0.7) { live = false; done = true; target = max(); kick(); onDone(); }
      },
      up() { if (!live) return; live = false; if (!moved) { done = true; onDone(); return; } target = 0; kick(); },
      reset() { live = false; done = false; target = pos = 0; put(0); }
    };
  }
  const knob = $('slide').querySelector('.knob'), fill = $('slide').querySelector('.fill'), txt = $('slide').querySelector('.txt');
  const slideMax = () => $('slide').clientWidth - knob.offsetWidth - 8;
  const sl = easeDrag(knob, 'x', slideMax, answer, p => { fill.style.width = (76 + p * slideMax()) + 'px'; txt.style.opacity = 1 - p * 1.4; });
  const acc = $('accept'), accB = acc.querySelector('b');
  const ac2 = easeDrag(accB, 'y', () => 150, answer, p => { accB.style.boxShadow = '0 0 0 ' + (p * 14) + 'px rgba(52,199,89,.25)'; });
  function bind(el, d) {
    el.addEventListener('pointerdown', e => { if (d.down(e)) { el.setPointerCapture(e.pointerId); if (el === acc) acc.classList.add('drag'); } });
    el.addEventListener('pointermove', e => d.move(e));
    // the finger lifting is the touch iOS accepts: a slide answers mid-move, so the players are readied here
    el.addEventListener('pointerup', () => { d.up(); if (el === acc && ringing) acc.classList.remove('drag'); if (!inCall) { unlock(); prime(A); prime(A2); } });
    el.addEventListener('pointercancel', () => d.up());
  }
  bind($('slide'), sl); bind(acc, ac2);
  function resetAnswer() { sl.reset(); ac2.reset(); acc.classList.remove('drag'); fill.style.width = ''; txt.style.opacity = ''; accB.style.boxShadow = ''; }
  function answer() {
    if (!ringing) { if (!inCall && !gone) resetAnswer(); return; }   // (not ringing: the handle goes back, never left stuck up)
    ringing = false; clearTimeout(ringT);
    // the call goes on first; the sound after, each part on its own (a phone whose audio throws never stops the answer)
    setTimeout(() => $('s-ring').classList.add('going'), 180);   // the buttons drop away, the name fades
    setTimeout(startCall, 520);
    try { unlock(); } catch (e) { /* no sound */ }
    try { prime(A); prime(A2); } catch (e) { /* no sound */ }
    try { tone(880, now(), 0.08, 0.12); tone(1320, now() + 0.07, 0.18, 0.1); } catch (e) { /* no sound */ }
  }
  function decline() {
    if (!ringing) return;
    ringing = false; clearTimeout(ringT);
    unlock(); prime(A); prime(A2);
    tone(620, now(), 0.12, 0.1); tone(460, now() + 0.12, 0.2, 0.1);
    show('');
    setTimeout(() => { if (gone) return; tone(1568, now(), 0.25, 0.08); tone(2093, now() + 0.12, 0.35, 0.07); $('vm').classList.add('show'); }, 1800);
    vmT = setTimeout(() => { if (!inCall) later(); }, 14000);   // the message not heard: it waits for another time
  }
  let vmT = null;
  $('vm').addEventListener('click', () => { clearTimeout(vmT); $('vm').classList.remove('show'); mail = true; startCall(); });
  $('decline').addEventListener('click', decline);
  $('rlater').addEventListener('click', () => { ringing = false; clearTimeout(ringT); later(); });
  $('qlater').addEventListener('click', later);
  function later() { if (gone) return; gone = true; clearTimeout(ringT); A.pause(); A2.pause(); inCall = false; end(); close('later', circleN); }
  function finished() { if (gone) return; gone = true; A.pause(); A2.pause(); end(); close('done'); }

  // ---- 2. the call
  let cur = -1, t0 = 0, inCall = false, bubW = -1, wordStop = 0, showEn = false, slowI = 0, seeking = false;
  const SPEEDS = [1, 0.8, 0.6];
  function startCall() {
    if (gone) return;
    show('s-call'); phone.classList.add('incall'); inCall = true;
    $('s-call').style.opacity = 0; requestAnimationFrame(() => $('s-call').style.opacity = 1);
    $('ctime').classList.toggle('mail', mail);
    $('cav').animate([{ transform: 'scale(.82)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.9,.3,1)' });
    $('keys').animate([{ transform: 'translateY(16px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, delay: 120, fill: 'backwards', easing: 'ease-out' });
    t0 = performance.now(); cur = -1; try { A.currentTime = 0; A2.pause(); } catch (e) { /* not loaded yet: it starts at 0 anyway */ } wordStop = 0; showSent(0); ticks();
    setTimeout(() => { if (inCall) play(); }, mail ? 700 : 1100);
  }
  // if the phone refuses to start the voice without a touch, it shows paused, and the next touch on the call starts it
  let blocked = false;
  function play() { unlock(); A.muted = false; A2.pause(); wordStop = 0; A.playbackRate = SPEEDS[slowI]; A.preservesPitch = true; blocked = false; holdKey(false); A.play().catch(() => { if (inCall && !gone) { blocked = true; holdKey(true); } }); }
  R.addEventListener('touchend', () => { if (blocked && inCall && A.paused) play(); }, true);
  function hold() { A.pause(); holdKey(true); }
  function holdKey(on) { $('k-hold').classList.toggle('on', on); $('k-hold').querySelector('b').textContent = on ? '▶' : '⏸'; $('k-hold').querySelector('span').textContent = on ? 'go on' : 'pause'; }
  function sentAt(t) { let k = 0; SENT.forEach((x, i) => { if (t >= x.s - 0.25) k = i; }); return k; }
  function fit() {
    const box = $('subs'), line = $('line');
    let fs = 28;
    line.style.fontSize = fs + 'px';
    while (fs > 16 && box.scrollHeight > box.clientHeight + 1) { fs -= 1; line.style.fontSize = fs + 'px'; }
  }
  function showSent(k) {
    if (k === cur) return;
    cur = k;
    $('line').innerHTML = SENT[k].w.map(i => '<w data-i="' + i + '">' + W[i].t + '</w>').join(' ');
    $('prev').textContent = k > 0 ? SENT[k - 1].w.map(i => W[i].t).join(' ') : '';
    $('en').textContent = SENT[k].en;
    hideBub(); fit();
  }
  root.addEventListener('resize', fit);
  let lv = 0;
  function level() {
    if (A.paused) return (lv *= 0.85);
    // the rings move with the words: loud inside a word's time, a small flutter so it looks like a voice
    const t = A.currentTime, on = W.some(w => t >= w.s && t <= w.e);
    const m = on ? 0.55 + 0.35 * Math.abs(Math.sin(t * 23)) : 0;
    return (lv = lv * 0.7 + m * 0.3);
  }
  function frame() {
    if (gone) return;
    requestAnimationFrame(frame);
    if (wordStop && A2.currentTime >= wordStop) { A2.pause(); wordStop = 0; }
    if (!inCall) return;
    const t = A.currentTime;
    const s = Math.floor((performance.now() - t0) / 1000);
    $('ctime').textContent = (mail ? 'Voicemail · ' : '') + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    if (!seeking) showSent(sentAt(t));
    barPaint(t);
    $('line').querySelectorAll('w').forEach(n => { const w = W[+n.dataset.i]; n.classList.toggle('said', t >= w.s); n.classList.toggle('now', t >= w.s && t < w.e + 0.05); });
    const v = level(), rs = $('cav').querySelectorAll('.ring');
    rs[0].style.transform = 'scale(' + (1 + v * 0.3) + ')'; rs[1].style.transform = 'scale(' + (1 + v * 0.6) + ')';
  }
  requestAnimationFrame(frame);
  A.addEventListener('ended', () => { if (inCall && !seeking) setTimeout(hangUp, 700); });

  $('k-hold').addEventListener('click', () => { if (A.paused) { hideBub(); play(); } else hold(); });
  $('k-again').addEventListener('click', () => { const into = A.currentTime - SENT[cur].s, k = into > 1.2 || cur === 0 ? cur : cur - 1; hideBub(); cur = -1; A.currentTime = Math.max(0, SENT[k].s - 0.08); showSent(k); play(); });
  $('k-slow').addEventListener('click', () => { slowI = (slowI + 1) % SPEEDS.length; $('k-slow').classList.toggle('on', slowI > 0); $('k-slow').querySelector('span').textContent = slowI ? SPEEDS[slowI] + '×' : 'slower'; A.playbackRate = SPEEDS[slowI]; });
  let ccOn = true;
  $('k-cc').addEventListener('click', () => { ccOn = !ccOn; $('subs').classList.toggle('off', !ccOn); phone.classList.toggle('nocc', !ccOn); $('k-cc').classList.toggle('on', ccOn); hideBub(); });
  $('k-en').addEventListener('click', () => { showEn = !showEn; $('en').classList.toggle('show', showEn); $('k-en').classList.toggle('on', showEn); });
  $('k-help').addEventListener('click', () => coach());
  $('cav').addEventListener('click', () => $('k-hold').click());
  $('hang').addEventListener('click', hangUp);

  // a word tapped: the call holds, its meaning shows, and the game's own recording of it is said; tapped again or anywhere
  // else: the bubble goes and the call goes on (if it was going)
  let bubWas = false;
  function recOf(i) { return (C.rec || {})[clean(W[i].t).toLowerCase()] || null; }
  function sayPart(s, e, r) { A2.pause(); if (A2.getAttribute('src') !== C.audio) A2.src = C.audio; A2.currentTime = Math.max(0, s); A2.playbackRate = r; A2.preservesPitch = true; wordStop = e; A2.play().catch(() => {}); }
  function sayWord(i, r) {
    const rc = recOf(i);
    if (rc) { A2.pause(); wordStop = 0; A2.src = rc[1]; A2.playbackRate = r; A2.preservesPitch = true; A2.play().catch(() => {}); }
    else sayPart(W[i].s - 0.05, W[i].e + 0.08, r);
  }
  function showBub(i, node) {
    if (bubW < 0) bubWas = !A.paused;
    hold();
    const w = W[i], d = C.dict[clean(w.t).toLowerCase()] || ['—'];
    bubW = i;
    $('bub').querySelector('b').textContent = clean(w.t);
    $('bub').querySelector('span').textContent = d[0];
    $('bub').querySelector('em').textContent = d[1] || '';
    const rc = recOf(i);
    $('bubsay').textContent = '🔊 ' + (rc && clean(rc[0]).toLowerCase() !== clean(w.t).toLowerCase() ? rc[0] + ', slowly' : 'Say it slowly');
    $('line').querySelectorAll('w').forEach(n => n.classList.toggle('pick', n === node));
    const r = node.getBoundingClientRect(), p = phone.getBoundingClientRect();
    $('bub').style.left = Math.max(130, Math.min(p.width - 130, r.left - p.left + r.width / 2)) + 'px';
    $('bub').style.top = (r.top - p.top) + 'px';
    $('bub').classList.add('show');
  }
  function closeBub() { const go = bubW >= 0 && bubWas && inCall; hideBub(); bubWas = false; if (go) play(); }
  function hideBub() { bubW = -1; $('bub').classList.remove('show'); $('line').querySelectorAll('w.pick').forEach(n => n.classList.remove('pick')); }
  $('line').addEventListener('click', e => { const n = e.target.closest('w'); if (!n) return; e.stopPropagation(); const i = +n.dataset.i; if (bubW === i) { closeBub(); return; } showBub(i, n); sayWord(i, 1); });
  $('bubsay').addEventListener('click', e => { e.stopPropagation(); if (bubW >= 0) sayWord(bubW, 0.7); });
  $('bub').addEventListener('click', e => e.stopPropagation());
  $('s-call').addEventListener('click', e => { if (bubW >= 0 && !e.target.closest('w')) { e.stopPropagation(); closeBub(); } }, true);

  // the time bar: drag it to go back (or on); a mark where each sentence starts
  const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function dur() { return LEN || (isFinite(A.duration) && A.duration > 0 ? (LEN = A.duration) : 15); }
  function ticks() {
    $('tbar').querySelectorAll('.tick').forEach(n => n.remove());
    const put = () => { SENT.forEach(x => { const d = document.createElement('i'); d.className = 'tick'; d.style.left = (100 * x.s / dur()) + '%'; $('tbar').querySelector('.tk').appendChild(d); }); $('tlen').textContent = fmt(dur()); };
    if (isFinite(A.duration) && A.duration > 0) put(); else A.addEventListener('loadedmetadata', function f() { A.removeEventListener('loadedmetadata', f); LEN = 0; put(); });
  }
  function barPaint(t) {
    const p = Math.max(0, Math.min(1, t / dur())) * 100;
    $('tbar').querySelector('.tf').style.width = p + '%'; $('tbar').querySelector('.tn').style.left = p + '%';
    $('tcur').textContent = fmt(t);
  }
  {
    const bar = $('tbar'), tk = bar.querySelector('.tk');
    let was = false;
    const at = e => { const r = tk.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * dur(); };
    bar.addEventListener('pointerdown', e => {
      if (!inCall) return;
      bar.setPointerCapture(e.pointerId); seeking = true; was = !A.paused || bubWas; A.pause(); hideBub(); bubWas = false; bar.classList.add('drag');
      A.currentTime = at(e); cur = -1; showSent(sentAt(A.currentTime));
    });
    bar.addEventListener('pointermove', e => { if (!seeking) return; A.currentTime = at(e); showSent(sentAt(A.currentTime)); });
    const up = () => { if (!seeking) return; seeking = false; bar.classList.remove('drag'); if (was) play(); else holdKey(true); };
    bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  }

  // the tips, only when asked for (the ? key)
  let cstep = 0, cplay = false;
  const TIPS = [
    ['#line', 'Tap any word', 'You see what it means, and hear it said.'],
    ['#k-hold', 'Pause anytime', 'Or tap the picture. Tap again and the call goes on.'],
    ['#k-again', 'Missed something?', 'The sentence is said again.'],
    ['#tbar', 'Go back in time', 'Drag the bar. Each mark is the start of a sentence.'],
    ['#k-slow', 'Too fast?', 'Slow it down. Tap again for even slower.'],
    ['#k-en', 'The whole sentence in ' + (C.mlName || 'English'), 'And CC hides the words, for a real listening test.']
  ];
  function coach() { cplay = !A.paused; hold(); cstep = 0; $('coach').classList.add('on'); tipShow(); }
  function tipShow() {
    const [sel, h, sub] = TIPS[cstep], el = R.querySelector(sel), r = el.getBoundingClientRect(), p = phone.getBoundingClientRect(), pad = 8;
    const sp = $('spot').style;
    sp.left = (r.left - p.left - pad) + 'px'; sp.top = (r.top - p.top - pad) + 'px'; sp.width = (r.width + pad * 2) + 'px'; sp.height = (r.height + pad * 2) + 'px';
    $('tipt').innerHTML = h + '<small>' + sub + '</small>';
    $('tipn').textContent = (cstep + 1) + ' / ' + TIPS.length;
    $('tipgo').textContent = cstep === TIPS.length - 1 ? 'Got it' : 'Next';
    const below = r.top - p.top < p.height * 0.45, tip = $('tip');
    tip.style.top = below ? (r.bottom - p.top + 18) + 'px' : (r.top - p.top - 18 - tip.offsetHeight) + 'px';
  }
  function tipNext() {
    if (++cstep < TIPS.length) { tipShow(); return; }
    $('coach').classList.remove('on');
    if (cplay && inCall) setTimeout(play, 300);
  }
  $('coach').addEventListener('click', e => { e.stopPropagation(); tipNext(); });

  // ---- 3. the call ends: the line's three beeps, then what was said is asked back
  function hangUp() {
    if (!inCall) return;
    inCall = false; A.pause(); A2.pause(); wordStop = 0; hideBub(); $('coach').classList.remove('on');
    [0, 0.32, 0.64].forEach(d => tone(425, now() + d, 0.2, 0.08, 'square'));
    const s = Math.floor((performance.now() - t0) / 1000);
    $('etime').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    $('ended').classList.add('show');
    $('s-call').style.opacity = 0;
    setTimeout(() => { if (gone) return; $('ended').classList.remove('show'); phone.classList.remove('incall', 'nocc'); quiz(); }, 1600);
  }
  let qi = 0, got = 0, resume = false;
  function quiz() {
    show('s-quiz');
    if (!resume) { qi = 0; got = 0; }
    resume = false;
    requestAnimationFrame(() => requestAnimationFrame(() => $('sheet').classList.add('up')));
    ask();
  }
  function ask() {
    const Q = C.quiz;
    $('qbar').firstChild.style.width = (100 * qi / Q.length) + '%';
    if (qi >= Q.length) return finish();
    $('qlater').hidden = false;
    const q = Q[qi], picked = {};
    let firstTry = true;
    $('q').innerHTML = '<h4 dir="auto">' + q.q + '</h4><div class="hint" dir="' + mdir + '">' + q.hint + '</div><div class="opts' + (q.pics ? ' pics' : '') + '">' +
      q.opts.map((o, i) => '<button class="opt" dir="auto" data-i="' + i + '">' + (q.pics ? '<big>' + o[0] + '</big>' + o[1] : o) + '</button>').join('') +
      '</div><button class="hear">🔊 Hear that part again</button>';
    $('q').animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    $('q').querySelector('.hear').addEventListener('click', () => sayPart(q.clip[0] + sh, q.clip[1] + sh, 1));
    $('q').querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      if (picked[i]) return;
      if (q.ok.includes(i)) {
        picked[i] = true; b.classList.add('ok');
        const n = Object.keys(picked).length;
        tone(784 * Math.pow(1.122, n), now(), 0.25, 0.08);
        if (n === q.ok.length) { if (firstTry) got++; tone(1568, now() + 0.12, 0.35, 0.07); setTimeout(() => { qi++; ask(); }, 750); }
      } else {
        firstTry = false; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
        tone(180, now(), 0.18, 0.08, 'triangle');
      }
    }));
  }
  function finish() {
    const n = C.quiz.length, all = got === n;
    $('qlater').hidden = true;
    $('q').innerHTML = '<div id="done"><div style="font-size:44px">' + (all ? '🎉' : '👍') + '</div><h4>' + got + ' / ' + n + ' first try</h4><p>' +
      (all ? 'You understood the whole call.' : 'You got the call. Listen again and catch the rest.') + '</p>' +
      '<button class="gbtn" id="cont">Continue</button><button class="gbtn q" id="callback">Call ' + first + ' back</button><button class="gbtn q" id="script">Read the call</button></div>';
    if (all) [0, 0.1, 0.2, 0.32].forEach((d, i) => tone([1047, 1319, 1568, 2093][i], now() + d, 0.4, 0.07));
    $('cont').addEventListener('click', finished);
    $('callback').addEventListener('click', callBack);
    $('script').addEventListener('click', () => {
      $('q').innerHTML = '<h4>The call</h4><div class="script">' + SENT.map(x => '<p dir="auto">' + x.w.map(i => W[i].t).join(' ') + '<span dir="' + mdir + '">' + x.en + '</span></p>').join('') + '</div><button class="gbtn" id="cont2">Continue</button><button class="gbtn q" id="cb2">Call ' + first + ' back</button>';
      $('cont2').addEventListener('click', finished);
      $('cb2').addEventListener('click', callBack);
    });
  }
  function callBack() { $('sheet').classList.remove('up'); setTimeout(() => { if (gone) return; mail = false; show(''); setTimeout(ring, 500); }, 450); }
  $('replay').addEventListener('click', () => { resume = qi < C.quiz.length; callBack(); });

  // the game's keys rest while the phone is up
  function key(e) {
    if (gone) return;
    e.stopImmediatePropagation();
    if ($('coach').classList.contains('on') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tipNext(); }
    else if (e.key === 'Enter' && ringing) { e.preventDefault(); answer(); }
    else if (e.key === ' ' && inCall) { e.preventDefault(); $('k-hold').click(); }
    else if (e.key === 'ArrowLeft' && inCall) $('k-again').click();
    else if (e.key === 'Escape') { if (ringing) decline(); else closeBub(); }
  }
  root.addEventListener('keydown', key, true);
  function end() { root.removeEventListener('keydown', key, true); root.removeEventListener('resize', fit); }

  ring();
}
})(typeof self !== 'undefined' ? self : this);
