// Question and answer cards (German course): a German question, and a short German answer to build or write.
// A round of three of them comes instead of a round of sentences, now and then (app.js: sentenceCard).
// Each pair: [level 1-5, question, its English, the question's words (ids), answer, its English, the answer's words (ids)].
// The answer's [bracketed] words are its key words: the gaps of its template. Words not listed (ich, ist, der, in, und...)
// are small function words. The level grows from short A1 exchanges to longer A2 answers with a past tense or a
// second clause. Choosing and grading are here too (pure, tested in test.js); the cards themselves are in app.js.
(function (root) {
  const LIST = [
    // ---- level 1: a short question, an answer of a few words
    [1, 'Wie heißt du?', 'What is your name?', ['wie', 'heißen'], 'Ich [heiße] Anna.', 'My name is Anna.', ['heißen']],
    [1, 'Woher kommst du?', 'Where are you from?', ['woher', 'kommen'], 'Ich [komme] aus Berlin.', 'I am from Berlin.', ['kommen']],
    [1, 'Wo wohnst du?', 'Where do you live?', ['wo', 'wohnen'], 'Ich [wohne] in Hamburg.', 'I live in Hamburg.', ['wohnen']],
    [1, 'Wie geht es dir?', 'How are you?', ['wie', 'gehen'], 'Mir geht es [gut], [danke].', 'I am fine, thanks.', ['gehen', 'gut', 'danke']],
    [1, 'Wo ist der Bahnhof?', 'Where is the station?', ['wo', 'Bahnhof'], 'Der [Bahnhof] ist [dort].', 'The station is over there.', ['Bahnhof', 'dort']],
    [1, 'Wie alt bist du?', 'How old are you?', ['wie', 'alt'], 'Ich bin [zwanzig] Jahre [alt].', 'I am twenty years old.', ['zwanzig', 'Jahr', 'alt']],
    [1, 'Was trinkst du?', 'What are you drinking?', ['was', 'trinken'], 'Ich [trinke] [Kaffee].', 'I am drinking coffee.', ['trinken', 'Kaffee']],
    [1, 'Was isst du gern?', 'What do you like to eat?', ['was', 'essen', 'gern'], 'Ich [esse] gern [Fisch].', 'I like to eat fish.', ['essen', 'gern', 'Fisch']],
    [1, 'Hast du Hunger?', 'Are you hungry?', ['Hunger'], '[Ja], ich habe [Hunger].', 'Yes, I am hungry.', ['ja', 'Hunger']],
    [1, 'Wie spät ist es?', 'What time is it?', ['wie', 'spät'], 'Es ist [drei] [Uhr].', 'It is three o\'clock.', ['drei', 'Uhr']],
    [1, 'Bist du müde?', 'Are you tired?', ['müde'], '[Nein], ich bin nicht [müde].', 'No, I am not tired.', ['nein', 'müde']],
    [1, 'Wer ist das?', 'Who is that?', ['wer'], 'Das ist mein [Bruder].', 'That is my brother.', ['Bruder']],
    [1, 'Was ist das?', 'What is that?', ['was'], 'Das ist ein [Apfel].', 'That is an apple.', ['Apfel']],
    [1, 'Wo ist die Toilette?', 'Where is the toilet?', ['wo', 'Toilette'], 'Die [Toilette] ist [hier] [links].', 'The toilet is here on the left.', ['Toilette', 'hier', 'links']],
    [1, 'Wie ist das Wetter?', 'What is the weather like?', ['wie', 'Wetter'], 'Das [Wetter] ist [schön].', 'The weather is nice.', ['Wetter', 'schön']],
    [1, 'Hast du ein Auto?', 'Do you have a car?', ['Auto'], '[Nein], ich habe ein [Fahrrad].', 'No, I have a bicycle.', ['nein', 'Fahrrad']],
    // ---- level 2: a longer answer, more words of the day
    [2, 'Was machst du heute?', 'What are you doing today?', ['was', 'machen', 'heute'], '[Heute] [spiele] ich [Fußball].', 'Today I am playing football.', ['heute', 'spielen', 'Fußball']],
    [2, 'Wann beginnt der Kurs?', 'When does the course start?', ['wann', 'beginnen', 'Kurs'], 'Der [Kurs] [beginnt] um [neun] [Uhr].', 'The course starts at nine o\'clock.', ['Kurs', 'beginnen', 'neun', 'Uhr']],
    [2, 'Was kostet das Brot?', 'How much is the bread?', ['was', 'kosten', 'Brot'], 'Das [Brot] [kostet] [zwei] [Euro].', 'The bread costs two euros.', ['Brot', 'kosten', 'zwei', 'Euro']],
    [2, 'Wohin fährst du?', 'Where are you going?', ['wohin', 'fahren'], 'Ich [fahre] in die [Stadt].', 'I am going into town.', ['fahren', 'Stadt']],
    [2, 'Wo arbeitet deine Mutter?', 'Where does your mother work?', ['wo', 'arbeiten', 'Mutter'], 'Sie [arbeitet] in einem [Krankenhaus].', 'She works in a hospital.', ['arbeiten', 'Krankenhaus']],
    [2, 'Hast du Geschwister?', 'Do you have brothers or sisters?', ['Geschwister'], '[Ja], ich habe [zwei] [Schwestern].', 'Yes, I have two sisters.', ['ja', 'zwei', 'Schwester']],
    [2, 'Was ist dein Hobby?', 'What is your hobby?', ['was', 'Hobby'], 'Mein [Hobby] ist [Musik].', 'My hobby is music.', ['Hobby', 'Musik']],
    [2, 'Wie kommst du zur Arbeit?', 'How do you get to work?', ['wie', 'kommen', 'Arbeit'], 'Ich [fahre] mit dem [Bus].', 'I go by bus.', ['fahren', 'Bus']],
    [2, 'Möchtest du einen Tee?', 'Would you like a tea?', ['möchten', 'Tee'], '[Nein], [danke], [lieber] einen [Kaffee].', 'No, thanks, a coffee instead.', ['nein', 'danke', 'lieber', 'Kaffee']],
    [2, 'Wann hast du Geburtstag?', 'When is your birthday?', ['wann', 'Geburtstag'], 'Ich habe im [Mai] [Geburtstag].', 'My birthday is in May.', ['Mai', 'Geburtstag']],
    [2, 'Wie viel kostet die Jacke?', 'How much is the jacket?', ['wie viel', 'kosten', 'Jacke'], 'Die [Jacke] [kostet] [fünfzig] [Euro].', 'The jacket costs fifty euros.', ['Jacke', 'kosten', 'fünfzig', 'Euro']],
    [2, 'Wo kann ich Brot kaufen?', 'Where can I buy bread?', ['wo', 'können', 'Brot', 'kaufen'], 'In der [Bäckerei] an der [Ecke].', 'At the bakery on the corner.', ['Bäckerei', 'Ecke']],
    [2, 'Welche Farbe hat dein Auto?', 'What colour is your car?', ['welche', 'Farbe', 'Auto'], 'Mein [Auto] ist [rot].', 'My car is red.', ['Auto', 'rot']],
    [2, 'Was trinkst du zum Frühstück?', 'What do you drink for breakfast?', ['was', 'trinken', 'Frühstück'], 'Ich [trinke] [Tee] mit [Milch].', 'I drink tea with milk.', ['trinken', 'Tee', 'Milch']],
    [2, 'Wie ist deine Wohnung?', 'What is your flat like?', ['wie', 'Wohnung'], 'Meine [Wohnung] ist [klein], aber [schön].', 'My flat is small but nice.', ['Wohnung', 'klein', 'schön']],
    [2, 'Was sind Sie von Beruf?', 'What do you do for a living?', ['was', 'Beruf'], 'Ich bin [Lehrer].', 'I am a teacher.', ['Lehrer']],
    // ---- level 3: helping verbs, verbs in two parts, times
    [3, 'Wann stehst du am Morgen auf?', 'When do you get up in the morning?', ['wann', 'aufstehen', 'Morgen'], 'Ich [stehe] um [sieben] [Uhr] [auf].', 'I get up at seven o\'clock.', ['aufstehen', 'sieben', 'Uhr']],
    [3, 'Kannst du schwimmen?', 'Can you swim?', ['können', 'schwimmen'], '[Ja], ich kann sehr [gut] [schwimmen].', 'Yes, I can swim very well.', ['ja', 'können', 'sehr', 'gut', 'schwimmen']],
    [3, 'Was möchtest du am Wochenende machen?', 'What would you like to do at the weekend?', ['was', 'möchten', 'Wochenende', 'machen'], 'Ich möchte [wandern] [gehen].', 'I would like to go hiking.', ['möchten', 'wandern', 'gehen']],
    [3, 'Wo treffen wir uns?', 'Where shall we meet?', ['wo', 'treffen'], 'Wir [treffen] uns vor dem [Kino].', 'We meet in front of the cinema.', ['treffen', 'Kino']],
    [3, 'Warum lernst du Deutsch?', 'Why are you learning German?', ['warum', 'lernen'], 'Ich [lerne] Deutsch für meine [Arbeit].', 'I am learning German for my job.', ['lernen', 'Arbeit']],
    [3, 'Musst du heute arbeiten?', 'Do you have to work today?', ['müssen', 'heute', 'arbeiten'], '[Nein], [heute] habe ich [frei].', 'No, today I have the day off.', ['nein', 'heute', 'frei']],
    [3, 'Um wie viel Uhr fährt der Zug ab?', 'What time does the train leave?', ['wie viel', 'Uhr', 'Zug', 'abfahren'], 'Der [Zug] [fährt] um [zehn] [Uhr] [ab].', 'The train leaves at ten o\'clock.', ['Zug', 'abfahren', 'zehn', 'Uhr']],
    [3, 'Was hast du in der Tasche?', 'What do you have in your bag?', ['was', 'Tasche'], 'Ich habe ein [Buch] und mein [Handy] in der [Tasche].', 'I have a book and my phone in my bag.', ['Buch', 'Handy', 'Tasche']],
    [3, 'Darf ich hier rauchen?', 'May I smoke here?', ['dürfen', 'hier', 'rauchen'], '[Nein], [hier] ist das Rauchen [verboten].', 'No, smoking is not allowed here.', ['nein', 'hier', 'rauchen', 'verboten']],
    [3, 'Wie lange dauert der Film?', 'How long is the film?', ['wie lange', 'dauern', 'Film'], 'Der [Film] [dauert] [zwei] [Stunden].', 'The film lasts two hours.', ['Film', 'dauern', 'zwei', 'Stunde']],
    [3, 'Wo ist mein Schlüssel?', 'Where is my key?', ['wo', 'Schlüssel'], 'Dein [Schlüssel] [liegt] auf dem [Tisch].', 'Your key is on the table.', ['Schlüssel', 'liegen', 'Tisch']],
    [3, 'Kommst du mit ins Kino?', 'Are you coming to the cinema with me?', ['mitkommen', 'Kino'], '[Gern], ich [komme] [mit].', 'Sure, I am coming along.', ['gern', 'mitkommen']],
    [3, 'Wann kommt der Bus?', 'When does the bus come?', ['wann', 'kommen', 'Bus'], 'Der [Bus] [kommt] in [fünf] [Minuten].', 'The bus comes in five minutes.', ['Bus', 'kommen', 'fünf', 'Minute']],
    // ---- level 4: the spoken past, because, that, when
    [4, 'Was hast du gestern gemacht?', 'What did you do yesterday?', ['was', 'gestern', 'machen'], '[Gestern] habe ich meine [Oma] [besucht].', 'Yesterday I visited my grandma.', ['gestern', 'Oma', 'besuchen']],
    [4, 'Warum kommst du so spät?', 'Why are you so late?', ['warum', 'kommen', 'spät'], 'Der [Bus] ist zu [spät] [gekommen].', 'The bus came too late.', ['Bus', 'spät', 'kommen']],
    [4, 'Wo warst du im Urlaub?', 'Where were you on holiday?', ['wo', 'Urlaub'], 'Ich war zwei [Wochen] am [Meer].', 'I was by the sea for two weeks.', ['zwei', 'Woche', 'Meer']],
    [4, 'Hast du schon gegessen?', 'Have you eaten already?', ['schon', 'essen'], '[Ja], ich habe [schon] [gegessen].', 'Yes, I have already eaten.', ['ja', 'schon', 'essen']],
    [4, 'Warum bist du müde?', 'Why are you tired?', ['warum', 'müde'], 'Weil ich [schlecht] [geschlafen] habe.', 'Because I slept badly.', ['schlecht', 'schlafen']],
    [4, 'Was machst du, wenn es regnet?', 'What do you do when it rains?', ['was', 'machen', 'wenn', 'regnen'], 'Wenn es [regnet], [lese] ich ein [Buch].', 'When it rains, I read a book.', ['regnen', 'lesen', 'Buch']],
    [4, 'Wann bist du nach Hause gekommen?', 'When did you come home?', ['wann', 'kommen'], 'Ich bin um [elf] [Uhr] nach Hause [gekommen].', 'I came home at eleven o\'clock.', ['elf', 'Uhr', 'kommen']],
    [4, 'Weißt du, wo die Post ist?', 'Do you know where the post office is?', ['wissen', 'wo', 'Post'], 'Die [Post] ist [gleich] neben der [Bank].', 'The post office is right next to the bank.', ['Post', 'gleich', 'Bank']],
    [4, 'Glaubst du, dass es morgen regnet?', 'Do you think it will rain tomorrow?', ['glauben', 'dass', 'morgen', 'regnen'], 'Ich [glaube], dass [morgen] die [Sonne] [scheint].', 'I think the sun will shine tomorrow.', ['glauben', 'morgen', 'Sonne', 'scheinen']],
    [4, 'Was hast du deiner Mutter geschenkt?', 'What did you give your mother?', ['was', 'Mutter', 'schenken'], 'Ich habe ihr [Blumen] [geschenkt].', 'I gave her flowers.', ['Blume', 'schenken']],
    [4, 'Wie lange wohnst du schon hier?', 'How long have you been living here?', ['wie lange', 'wohnen', 'schon', 'hier'], 'Ich [wohne] seit [drei] [Jahren] [hier].', 'I have been living here for three years.', ['wohnen', 'drei', 'Jahr', 'hier']],
    [4, 'Warum gehst du zum Arzt?', 'Why are you going to the doctor?', ['warum', 'gehen', 'Arzt'], 'Weil ich [Fieber] habe und mein [Kopf] [wehtut].', 'Because I have a fever and my head hurts.', ['Fieber', 'Kopf', 'wehtun']],
    [4, 'Was machst du nach der Arbeit?', 'What do you do after work?', ['was', 'machen', 'Arbeit'], 'Nach der [Arbeit] [gehe] ich oft [spazieren].', 'After work I often go for a walk.', ['Arbeit', 'oft', 'spazieren gehen']],
    [4, 'Was hast du im Supermarkt gekauft?', 'What did you buy at the supermarket?', ['was', 'Supermarkt', 'kaufen'], 'Ich habe [Brot], [Käse] und [Obst] [gekauft].', 'I bought bread, cheese and fruit.', ['Brot', 'Käse', 'Obst', 'kaufen']],
    // ---- level 5: longer answers, two clauses, the past
    [5, 'Was hast du gemacht, nachdem du aufgestanden bist?', 'What did you do after you got up?', ['was', 'machen', 'nachdem', 'aufstehen'], 'Nachdem ich [aufgestanden] bin, habe ich [geduscht] und [gefrühstückt].', 'After I got up, I had a shower and breakfast.', ['aufstehen', 'duschen', 'frühstücken']],
    [5, 'Warum hast du mich nicht angerufen?', 'Why didn\'t you call me?', ['warum', 'anrufen'], 'Ich [hatte] keine [Zeit], weil ich so viel [arbeiten] [musste].', 'I had no time because I had to work so much.', ['hatte', 'Zeit', 'viel', 'arbeiten', 'müssen']],
    [5, 'Wie war deine Reise nach Italien?', 'How was your trip to Italy?', ['wie', 'Reise'], 'Die [Reise] war [toll], aber das [Wetter] war leider [schlecht].', 'The trip was great, but unfortunately the weather was bad.', ['Reise', 'toll', 'Wetter', 'leider', 'schlecht']],
    [5, 'Was würdest du machen, wenn du viel Geld hättest?', 'What would you do if you had a lot of money?', ['was', 'machen', 'wenn', 'viel', 'Geld'], 'Ich würde eine [Reise] um die [Welt] [machen].', 'I would take a trip around the world.', ['Reise', 'Welt', 'machen']],
    [5, 'Gehst du heute joggen, obwohl es regnet?', 'Are you going jogging today although it is raining?', ['heute', 'joggen', 'obwohl', 'regnen'], '[Ja], ich [gehe] [trotzdem], denn ich [laufe] gern im [Regen].', 'Yes, I am going anyway, because I like running in the rain.', ['ja', 'gehen', 'trotzdem', 'laufen', 'gern', 'Regen']],
    [5, 'Wo hast du deinen Mann kennengelernt?', 'Where did you meet your husband?', ['wo', 'Mann', 'kennenlernen'], 'Ich habe ihn vor zehn [Jahren] im [Urlaub] [kennengelernt].', 'I met him on holiday ten years ago.', ['zehn', 'Jahr', 'Urlaub', 'kennenlernen']],
    [5, 'Was hat der Arzt gesagt?', 'What did the doctor say?', ['was', 'Arzt', 'sagen'], 'Er hat [gesagt], dass ich drei [Tage] im [Bett] [bleiben] soll.', 'He said that I should stay in bed for three days.', ['sagen', 'drei', 'Tag', 'Bett', 'bleiben', 'sollen']],
    [5, 'Warum hast du die Wohnung nicht genommen?', 'Why didn\'t you take the flat?', ['warum', 'Wohnung', 'nehmen'], 'Die [Miete] war zu [teuer], und die [Küche] war zu [klein].', 'The rent was too expensive, and the kitchen was too small.', ['Miete', 'teuer', 'Küche', 'klein']],
    [5, 'Was hast du am Wochenende gemacht, als es so heiß war?', 'What did you do at the weekend, when it was so hot?', ['was', 'Wochenende', 'machen', 'als', 'heiß'], 'Wir sind an den [See] [gefahren] und haben dort [gegrillt].', 'We drove to the lake and had a barbecue there.', ['See', 'fahren', 'dort', 'grillen']],
    [5, 'Wusstest du, dass Paul eine neue Stelle hat?', 'Did you know that Paul has a new job?', ['wissen', 'dass', 'neu', 'Stelle'], '[Ja], er hat es mir [gestern] am [Telefon] [erzählt].', 'Yes, he told me yesterday on the phone.', ['ja', 'gestern', 'Telefon', 'erzählen']],
    [5, 'Warum hast du deinen Job gekündigt?', 'Why did you quit your job?', ['warum', 'Job', 'kündigen'], 'Weil ich eine [Stelle] [gefunden] habe, die mir [besser] [gefällt].', 'Because I found a job that I like better.', ['Stelle', 'finden', 'besser', 'gefallen']]
  ];

  // ---- the numbers of the game: how many words make a friend's level open, how many pairs a round needs
  const QA = {
    levels: 5,
    friendsFor: [0, 0, 40, 90, 160, 260],   // friends (words known by meaning) that open level 1..5
    goodFor: 3,          // pairs of the level below answered well (typed forms) that open a level at half the friends
    minShare: 0.5,       // at least this share of a question's words already in play
    size: 3              // pairs in a round
  };

  // A pair as an object: the answer's tokens (punctuation kept on the word), which of them are gaps, the plain answer
  function parse(t, k) {
    const toks = String(t[4]).split(/\s+/).filter(Boolean), gaps = [];
    const words = toks.map(function (x, i) {
      const m = /^([^\[]*)\[([^\]]+)\](.*)$/.exec(x);
      if (!m) return x;
      gaps.push(i);
      return m[1] + m[2] + m[3];
    });
    return { k: k, key: t[1], lvl: t[0], q: t[1], qen: t[2], qids: t[3].slice(), a: words.join(' '), aen: t[5], aids: t[6].slice(), toks: words, gaps: gaps };
  }
  const PAIRS = LIST.map(parse);
  const byKey = {};
  PAIRS.forEach(function (p) { byKey[p.key] = p; });
  // [en-qa] Another course's pairs in place of the German ones, under the same rules (course.js: the English courses take
  // theirs from en-qa.js). The bank is changed in place, so what holds LIST, PAIRS or byKey sees the new pairs.
  function use(list) {
    LIST.length = 0;
    PAIRS.length = 0;
    Object.keys(byKey).forEach(function (k) { delete byKey[k]; });
    (list || []).forEach(function (t, k) { const p = parse(t, k); LIST.push(t); PAIRS.push(p); byKey[p.key] = p; });
    return api;
  }

  // A word of the template without the punctuation around it (Bahnhof, from "Bahnhof." or "„Bahnhof“,")
  function bare(x) { return String(x).replace(/^[„“”"»«‚‘'(\[¿¡–-]+|[.,!?;:"“”»«‘’)\]…–-]+$/g, ''); }
  // The gap words of a pair, bare
  function gapWords(p) { return p.gaps.map(function (i) { return bare(p.toks[i]); }); }

  // The share of a question's words already in play (inPlay: id → true). A question of function words only: 1.
  function share(p, inPlay) {
    if (!p.qids.length) return 1;
    let n = 0;
    p.qids.forEach(function (id) { if (inPlay(id)) n++; });
    return n / p.qids.length;
  }
  // The highest level open now. friends: how many words are friends; good: { level: pairs of it answered well }.
  // A level opens with enough friends, or with half of them when the level below went well.
  function level(friends, good) {
    let lv = 1;
    for (let d = 2; d <= QA.levels; d++) {
      const need = QA.friendsFor[d], well = (good && good[d - 1]) || 0;
      if (friends >= need || (well >= QA.goodFor && friends >= need / 2)) lv = d; else break;
    }
    return lv;
  }
  // The pairs that may come: open level, not reported, every answer word a friend, most of the question in play.
  // o = { inPlay(id), friend(id), level, flagged: { key: true }, early }. Each: { p, share }.
  // early (a new game's first rounds): the level-1 pairs may come before their words are friends or in play (they come
  // as tiles, with both meanings shown); round() takes the ones with the most of the question in play first.
  function eligible(o) {
    const out = [];
    PAIRS.forEach(function (p) {
      if (p.lvl > o.level || (o.flagged && o.flagged[p.key])) return;
      const sh = share(p, o.inPlay);
      if (!(o.early && p.lvl === 1) && (!p.aids.every(o.friend) || sh < QA.minShare)) return;
      out.push({ p: p, share: sh });
    });
    return out;
  }
  // The card form for a pair's confidence (the sentences' ladder, engine.js SENT): easy to hard
  // tiles: all the answer's words as tiles, put in order, with both meanings shown;
  // pick: the answer's template, its gaps filled from tiles (two of them do not belong), the question's English gone;
  // type: the template, its gap words typed; free: the whole answer typed (its words all mastered).
  // o = { typed: typing allowed, mastered: every answer word mastered, long: too many words to order (it starts at pick) }.
  // S: engine.js SENT.
  function form(v, o, S) {
    o = o || {};
    if (v < S.seenAt) return o.long ? 'pick' : 'tiles';
    if (v < S.readAt || !o.typed) return 'pick';
    if (v < S.writeAt || !o.mastered) return 'type';
    return 'free';
  }
  // How many pairs of each level went well (at the first typed form or above). vals: { key: confidence now }.
  function goodByLevel(vals, S) {
    const out = {};
    Object.keys(vals || {}).forEach(function (k) { const p = byKey[k]; if (p && vals[k] >= S.readAt) out[p.lvl] = (out[p.lvl] || 0) + 1; });
    return out;
  }
  // A round from the pool [{ p, share, v, fresh, seen, late }] (seen: place in the recent list, 0 never; late: 0-1 how
  // overdue). Like the sentences: one known (typed form), one being learned, one new; the new ones with the most words in
  // play first, then the easiest level. Pairs of the last two rounds wait. Easiest card first, so the round gets harder.
  function round(pool, size, recentLen, S, rnd) {
    rnd = rnd || Math.random;
    const lately = (recentLen || 0) - 2 * size;
    let use = pool.filter(function (x) { return !x.seen || x.seen <= lately; });
    if (use.length < size) use = pool.slice();
    use.forEach(function (x) { x.score = x.v - 0.2 * (x.late || 0) + 0.05 * rnd(); });
    const byScore = function (a, b) { return a.score - b.score; };
    const fresh = use.filter(function (x) { return x.fresh; }).sort(function (a, b) { return (b.share - a.share) || (a.p.lvl - b.p.lvl) || (a.score - b.score); });
    const low = use.filter(function (x) { return !x.fresh && x.v < S.readAt; }).sort(byScore);
    const high = use.filter(function (x) { return !x.fresh && x.v >= S.readAt; }).sort(byScore);
    const groups = { high: high, low: low, fresh: low.length >= 8 ? [] : fresh };   // many still being learned: no new ones for now
    const plan = ['high', 'low', 'fresh', 'low', 'fresh', 'high'], fill = ['low', 'fresh', 'high'], out = [];
    for (let k = 0; out.length < size && k < size * 3; k++) {
      let g = groups[plan[k % plan.length]];
      if (!g.length) g = groups[fill.find(function (n) { return groups[n].length; }) || 'low'];
      if (!g.length) g = fresh;
      const x = g.shift();
      if (!x) break;
      if (out.indexOf(x) < 0) out.push(x);
    }
    out.sort(function (a, b) { return (a.v - b.v) || (a.p.lvl - b.p.lvl); });
    return out;
  }
  // Which round comes: questions and sentences take turns; one that cannot fill a round leaves it to the other.
  function roundKind(last, qaOk, sentOk) {
    if (qaOk && (last !== 'qa' || !sentOk)) return 'qa';
    return sentOk ? 'sent' : qaOk ? 'qa' : '';
  }
  // Two tiles that do not belong, for a pick card: gap words of other pairs (the same level first), not in this answer.
  function decoys(p, n, rnd) {
    rnd = rnd || Math.random;
    const mine = {};
    p.toks.forEach(function (x) { mine[bare(x).toLowerCase()] = true; });
    const cands = [];
    PAIRS.forEach(function (o) {
      if (o === p) return;
      gapWords(o).forEach(function (w) { if (!mine[w.toLowerCase()] && cands.every(function (c) { return c.w !== w; })) cands.push({ w: w, d: Math.abs(o.lvl - p.lvl), r: rnd() }); });
    });
    cands.sort(function (a, b) { return (a.d - b.d) || (a.r - b.r); });
    return cands.slice(0, n).map(function (c) { return c.w; });
  }
  // The template as shown: each token a fixed word or a gap; free: every word a gap (its punctuation stays)
  function template(p, free) {
    return p.toks.map(function (x, i) {
      const gap = free || p.gaps.indexOf(i) >= 0, w = bare(x), at = x.indexOf(w);
      return gap ? { gap: true, w: w, pre: x.slice(0, at), post: x.slice(at + w.length) } : { gap: false, w: x };
    });
  }

  const api = { LIST: LIST, PAIRS: PAIRS, byKey: byKey, QA: QA, parse: parse, bare: bare, gapWords: gapWords, share: share, level: level, eligible: eligible,
    form: form, goodByLevel: goodByLevel, round: round, roundKind: roundKind, decoys: decoys, template: template };
  api.use = use;   // [en-qa], [he-qa]: another course's own pairs (course.js)
  root.KW_QA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : this);
