// KeyWord stories: short stories written for the game, one list per course (story.js reads them, app.js shows them).
// A story: { id, lvl (0 beginner, 1 A1, 2 A2), step (a beginner story: the step it comes after, 1..10), t: [title, its
//   meaning], s: [[sentence, its meaning], ...], q: [question, its meaning], a: [the right answer, wrong ones ...], ae: the right answer's meaning (AE, at the end),
//   k: the word of the right answer typed by a strong player, m: { form: word id } for a form the game cannot find by
//   itself ('' for a name) }.
// A beginner story uses the words of its step and the steps before it, and a few small ones (und, ist, am …); a tap on
// one teaches it. Every word is a word of the course, or named in m (node story-check.js checks).
// The courses "English for German speakers" (en) and "for Hebrew speakers" (eh) read the same English stories with
// their own meanings.
(function (root) {
  const S = {};

  S.de = [
    // ---- beginner: one story per step
    { id: 'b1', lvl: 0, step: 1, t: ['Groß und klein', 'Tall and short'], s: [
      ['Ein Mann und eine Frau.', 'A man and a woman.'],
      ['Der Mann ist groß.', 'The man is tall.'],
      ['Die Frau ist klein.', 'The woman is short.'],
      ['Ich bin klein. Du bist groß!', 'I am short. You are tall!']],
      q: ['Wer ist klein?', 'Who is short?'], a: ['Die Frau.', 'Der Mann.', 'Du.'], k: 'Frau' },
    { id: 'b2', lvl: 0, step: 2, t: ['Der Bahnhof', 'The station'], s: [
      ['Der Bahnhof ist groß.', 'The station is big.'],
      ['Die Straße ist groß.', 'The street is big.'],
      ['Das Hotel ist klein.', 'The hotel is small.'],
      ['Die Toilette ist klein.', 'The toilet is small.'],
      ['Der Kaffee ist klein, und das Brot ist groß.', 'The coffee is small, and the bread is big.']],
      q: ['Was ist klein?', 'What is small?'], a: ['Das Hotel.', 'Der Bahnhof.', 'Das Brot.'], k: 'Hotel' },
    { id: 'b3', lvl: 0, step: 3, t: ['Kaffee und eine Fahrkarte', 'Coffee and a ticket'], s: [
      ['Wir sind am Bahnhof.', 'We are at the station.'],
      ['Ich habe eine Fahrkarte.', 'I have a ticket.'],
      ['Du hast Wasser und Brot.', 'You have water and bread.'],
      ['Ich möchte Kaffee.', 'I would like coffee.'],
      ['Wir gehen. Der Bahnhof ist groß.', 'We go. The station is big.']],
      q: ['Was möchte ich?', 'What would I like?'], a: ['Kaffee.', 'Wasser.', 'Brot.'], k: 'Kaffee' },
    { id: 'b4', lvl: 0, step: 4, t: ['Zehn Euro', 'Ten euros'], s: [
      ['Ich habe zehn Euro.', 'I have ten euros.'],
      ['Ein Kaffee kostet zwei Euro.', 'A coffee costs two euros.'],
      ['Ein Brot kostet einen Euro.', 'A bread costs one euro.'],
      ['Wir möchten zwei Kaffee und ein Brot.', 'We would like two coffees and a bread.'],
      ['Das sind fünf Euro. Ich habe Geld!', 'That is five euros. I have money!']],
      q: ['Was kostet ein Kaffee?', 'What does a coffee cost?'], a: ['Zwei Euro.', 'Fünf Euro.', 'Zehn Euro.'], k: 'zwei' },
    { id: 'b5', lvl: 0, step: 5, t: ['Kuchen, bitte!', 'Cake, please!'], s: [
      ['Eine Frau und ein Mann möchten Kuchen.', 'A woman and a man would like cake.'],
      ['Sie möchte Tee. Er möchte ein Bier.', 'She would like tea. He would like a beer.'],
      ['Zwei Kuchen, bitte! Danke!', 'Two cakes, please! Thank you!'],
      ['Die Rechnung, bitte.', 'The bill, please.'],
      ['Die Rechnung ist zwanzig Euro. Er hat Geld.', 'The bill is twenty euros. He has money.']],
      q: ['Was möchte die Frau?', 'What would the woman like?'], a: ['Tee.', 'Bier.', 'Wasser.'], k: 'Tee' },
    { id: 'b6', lvl: 0, step: 6, t: ['Wo ist das Hotel?', 'Where is the hotel?'], s: [
      ['Ich bin am Bahnhof.', 'I am at the station.'],
      ['Wo ist das Hotel?', 'Where is the hotel?'],
      ['Ein Mann: Hier links und dort rechts.', 'A man: Here left and there right.'],
      ['Und die Toilette? Dort, geradeaus.', 'And the toilet? There, straight ahead.'],
      ['Das Hotel ist nah. Danke!', 'The hotel is near. Thank you!']],
      q: ['Ist das Hotel weit?', 'Is the hotel far?'], a: ['Es ist nah.', 'Es ist weit.', 'Es ist am Bahnhof.'], k: 'nah' },
    { id: 'b7', lvl: 0, step: 7, t: ['Ich bin Lena', 'I am Lena'], m: { lena: '', wien: '', berlin: '' }, s: [
      ['Ich bin Lena.', 'I am Lena.'],
      ['Ich komme aus Wien.', 'I come from Vienna.'],
      ['Ich wohne in Berlin. Berlin ist eine Stadt.', 'I live in Berlin. Berlin is a city.'],
      ['Ich spreche zwei Sprachen.', 'I speak two languages.'],
      ['Und du? Wo wohnst du?', 'And you? Where do you live?']],
      q: ['Wo wohnt Lena?', 'Where does Lena live?'], a: ['In Berlin.', 'In Wien.', 'Im Hotel.'], k: 'Berlin' },
    { id: 'b8', lvl: 0, step: 8, t: ['Tee jetzt, Kaffee später', 'Tea now, coffee later'], s: [
      ['Es ist Abend.', 'It is evening.'],
      ['Wir sind im Hotel.', 'We are in the hotel.'],
      ['Morgen um zehn Uhr gehen wir.', 'Tomorrow at ten o\'clock we go.'],
      ['Wir haben zwei Fahrkarten.', 'We have two tickets.'],
      ['Jetzt möchte ich Tee. Kaffee später!', 'Now I would like tea. Coffee later!']],
      q: ['Wann gehen wir?', 'When do we go?'], a: ['Morgen um zehn Uhr.', 'Jetzt.', 'Gestern.'], k: 'morgen' },
    { id: 'b9', lvl: 0, step: 9, t: ['Teuer oder billig?', 'Expensive or cheap?'], s: [
      ['Das Geschäft ist offen.', 'The shop is open.'],
      ['Dieser Kuchen kostet fünf Euro. Er ist teuer.', 'This cake costs five euros. It is expensive.'],
      ['Dieser Kuchen kostet zwei Euro. Er ist billig.', 'This cake costs two euros. It is cheap.'],
      ['Ich kaufe den Kuchen für zwei Euro.', 'I buy the cake for two euros.'],
      ['Jetzt ist das Geschäft geschlossen.', 'Now the shop is closed.']],
      q: ['Was ist billig?', 'What is cheap?'], a: ['Der Kuchen für zwei Euro.', 'Der Kuchen für fünf Euro.', 'Das Geschäft.'], k: 'zwei' },
    { id: 'b10', lvl: 0, step: 10, t: ['Entschuldigung!', 'Excuse me!'], m: { wiedersehen: 'auf Wiedersehen' }, s: [
      ['Hallo! Entschuldigung, wo ist der Bahnhof?', 'Hello! Excuse me, where is the station?'],
      ['Geradeaus und links.', 'Straight ahead and left.'],
      ['Ist er weit? Nein, er ist nah.', 'Is it far? No, it is near.'],
      ['Danke! Und wo kaufe ich eine Fahrkarte?', 'Thanks! And where do I buy a ticket?'],
      ['Hier, im Bahnhof. Tschüss! Auf Wiedersehen!', 'Here, in the station. Bye! Goodbye!']],
      q: ['Wo kauft man eine Fahrkarte?', 'Where do you buy a ticket?'], a: ['Im Bahnhof.', 'Im Hotel.', 'Im Geschäft.'], k: 'Bahnhof' },

    // ---- A1
    { id: 'a1-jonas', lvl: 1, t: ['Jonas und der Schnee', 'Jonas and the snow'], m: { jonas: '', münchen: '' }, s: [
      ['Jonas fährt einen Bus in München.', 'Jonas drives a bus in Munich.'],
      ['Er fährt jeden Tag durch die Stadt.', 'He drives through the city every day.'],
      ['Im Winter mag er seinen Beruf nicht so gern.', 'In winter he does not like his job so much.'],
      ['Die Straßen sind oft gefährlich, und es gibt viel Verkehr.', 'The roads are often dangerous, and there is a lot of traffic.'],
      ['Aber am Wochenende fährt er mit seiner Familie in die Berge.', 'But at the weekend he drives to the mountains with his family.'],
      ['Dort ist der Schnee schön, und es gibt keinen Verkehr.', 'There the snow is beautiful, and there is no traffic.']],
      q: ['Warum fährt Jonas am Wochenende in die Berge?', 'Why does Jonas drive to the mountains at the weekend?'],
      a: ['Dort gibt es keinen Verkehr.', 'Er muss dort arbeiten.', 'Die Straßen sind dort gefährlich.'], k: 'Verkehr' },
    { id: 'a1-buero', lvl: 1, t: ['Ein Tag im Büro', 'A day at the office'], m: { lisa: '' }, s: [
      ['Lisa arbeitet in einem Büro.', 'Lisa works in an office.'],
      ['Sie fährt jeden Morgen mit dem Bus.', 'She goes by bus every morning.'],
      ['Um neun Uhr trinkt sie einen Kaffee mit ihrem Kollegen.', 'At nine o\'clock she drinks a coffee with her colleague.'],
      ['Am Mittag essen sie zusammen.', 'At noon they eat together.'],
      ['Am Abend ist sie müde, aber glücklich.', 'In the evening she is tired, but happy.']],
      q: ['Wann trinkt Lisa einen Kaffee?', 'When does Lisa drink a coffee?'], a: ['Um neun Uhr.', 'Am Abend.', 'Am Mittag.'], k: 'neun' },
    { id: 'a1-wohnung', lvl: 1, t: ['Die neue Wohnung', 'The new flat'], m: { tom: '', sara: '' }, s: [
      ['Tom und Sara haben eine neue Wohnung.', 'Tom and Sara have a new flat.'],
      ['Die Wohnung ist hell und hat drei Zimmer.', 'The flat is bright and has three rooms.'],
      ['Die Küche ist klein, aber das Bad ist groß.', 'The kitchen is small, but the bathroom is big.'],
      ['Leider ist die Miete teuer.', 'Unfortunately the rent is expensive.'],
      ['Aber sie wohnen gern dort, denn der Park ist nah.', 'But they like living there, because the park is near.']],
      q: ['Warum wohnen sie gern dort?', 'Why do they like living there?'], a: ['Der Park ist nah.', 'Die Miete ist billig.', 'Die Küche ist groß.'], k: 'Park' },
    { id: 'a1-arzt', lvl: 1, t: ['Max ist krank', 'Max is ill'], m: { max: '' }, s: [
      ['Max ist krank.', 'Max is ill.'],
      ['Er hat Fieber, und sein Kopf tut weh.', 'He has a fever, and his head hurts.'],
      ['Am Montag geht er zum Arzt.', 'On Monday he goes to the doctor.'],
      ['Der Arzt sagt: Bleiben Sie drei Tage im Bett!', 'The doctor says: Stay in bed for three days!'],
      ['Max trinkt viel Tee und schläft viel.', 'Max drinks a lot of tea and sleeps a lot.'],
      ['Am Donnerstag geht es ihm besser.', 'On Thursday he feels better.']],
      q: ['Was hat Max?', 'What does Max have?'], a: ['Fieber.', 'Hunger.', 'Keine Zeit.'], k: 'Fieber' },
    { id: 'a1-markt', lvl: 1, t: ['Samstag auf dem Markt', 'Saturday at the market'], m: { anna: '', mia: '', 'äpfel': 'Apfel' }, s: [
      ['Am Samstag geht Anna auf den Markt.', 'On Saturday Anna goes to the market.'],
      ['Sie kauft Äpfel, Tomaten und Käse.', 'She buys apples, tomatoes and cheese.'],
      ['Das Obst ist frisch und nicht teuer.', 'The fruit is fresh and not expensive.'],
      ['Dann trifft sie ihre Freundin Mia.', 'Then she meets her friend Mia.'],
      ['Zusammen trinken sie einen Tee im Café.', 'Together they drink a tea in the café.']],
      q: ['Wen trifft Anna?', 'Whom does Anna meet?'], a: ['Ihre Freundin Mia.', 'Ihren Bruder.', 'Den Arzt.'], k: 'Freundin' },
    { id: 'a1-geburtstag', lvl: 1, t: ['Pauls Geburtstag', 'Paul\'s birthday'], m: { paul: '', pauls: '' }, s: [
      ['Heute hat Paul Geburtstag.', 'Today is Paul\'s birthday.'],
      ['Er ist dreißig Jahre alt.', 'He is thirty years old.'],
      ['Seine Freunde kommen am Abend.', 'His friends come in the evening.'],
      ['Sie bringen Kuchen und Blumen.', 'They bring cake and flowers.'],
      ['Alle singen und tanzen bis spät in die Nacht.', 'Everyone sings and dances until late at night.']],
      q: ['Wie alt ist Paul?', 'How old is Paul?'], a: ['Dreißig Jahre.', 'Zwanzig Jahre.', 'Vierzig Jahre.'], k: 'dreißig' },

    // ---- A2
    { id: 'a2-zug', lvl: 2, t: ['Der Zug ist weg', 'The train has gone'], m: { lena: '', hamburg: '', ankam: 'ankommen' }, s: [
      ['Letzte Woche wollte Lena nach Hamburg fahren.', 'Last week Lena wanted to go to Hamburg.'],
      ['Sie ist zu spät aufgestanden, weil sie sehr müde war.', 'She got up too late, because she was very tired.'],
      ['Als sie am Bahnhof ankam, war der Zug schon weg.', 'When she arrived at the station, the train had already gone.'],
      ['Sie musste zwei Stunden auf den nächsten Zug warten.', 'She had to wait two hours for the next train.'],
      ['Im Café hat sie dann einen alten Freund getroffen.', 'In the café she then met an old friend.'],
      ['Am Ende war es doch ein schöner Tag.', 'In the end it was a nice day after all.']],
      q: ['Warum ist Lena zu spät aufgestanden?', 'Why did Lena get up too late?'],
      a: ['Sie war sehr müde.', 'Sie war krank.', 'Der Zug war weg.'], k: 'müde' },
    { id: 'a2-job', lvl: 2, t: ['Ein neuer Job', 'A new job'], m: { ben: '', köln: '', dauert: 'dauern', bisschen: 'ein bisschen' }, s: [
      ['Seit einem Monat arbeitet Ben in einer Firma in Köln.', 'For a month Ben has been working at a company in Cologne.'],
      ['Am Anfang war alles neu und ein bisschen schwierig.', 'At first everything was new and a bit difficult.'],
      ['Aber seine Kollegen sind sehr nett und helfen ihm oft.', 'But his colleagues are very nice and often help him.'],
      ['Er verdient mehr Geld als früher.', 'He earns more money than before.'],
      ['Nur der Weg zur Arbeit dauert lange, weil es oft viel Verkehr gibt.', 'Only the way to work takes long, because there is often a lot of traffic.'],
      ['Deshalb möchte er bald näher an der Firma wohnen.', 'That is why he wants to live closer to the company soon.']],
      q: ['Warum dauert der Weg zur Arbeit lange?', 'Why does the way to work take long?'],
      a: ['Es gibt oft viel Verkehr.', 'Er hat kein Auto.', 'Die Firma ist in Berlin.'], k: 'Verkehr' },
    { id: 'a2-meer', lvl: 2, t: ['Urlaub am Meer', 'Holiday by the sea'], m: { lag: 'liegen', geregnet: 'regnen' }, s: [
      ['Im Sommer sind wir mit dem Auto ans Meer gefahren.', 'In summer we drove to the sea.'],
      ['Das Hotel lag direkt am Strand.', 'The hotel was right on the beach.'],
      ['Jeden Morgen sind wir im Meer geschwommen.', 'Every morning we swam in the sea.'],
      ['Am Mittwoch hat es leider den ganzen Tag geregnet.', 'On Wednesday it unfortunately rained all day.'],
      ['Deshalb haben wir ein Museum besucht und Karten gespielt.', 'So we visited a museum and played cards.'],
      ['Trotzdem war der Urlaub wunderbar.', 'Still, the holiday was wonderful.']],
      q: ['Was haben sie am Mittwoch gemacht?', 'What did they do on Wednesday?'],
      a: ['Sie haben ein Museum besucht.', 'Sie sind im Meer geschwommen.', 'Sie haben Fußball gespielt.'], k: 'Museum' },
    { id: 'a2-umzug', lvl: 2, t: ['Der Umzug', 'The move'], m: { julia: '', kaputtgegangen: 'kaputt' }, s: [
      ['Julia ist letzten Monat in eine andere Stadt umgezogen.', 'Julia moved to another town last month.'],
      ['Ihre Freunde haben ihr geholfen, die Möbel zu tragen.', 'Her friends helped her carry the furniture.'],
      ['Leider ist dabei eine Lampe kaputtgegangen.', 'Unfortunately a lamp broke while doing it.'],
      ['Am Abend haben alle zusammen Pizza gegessen.', 'In the evening everyone ate pizza together.'],
      ['Jetzt kennt Julia ihre Nachbarn schon gut.', 'Now Julia already knows her neighbours well.'],
      ['In der neuen Wohnung ist sie sehr glücklich.', 'In the new flat she is very happy.']],
      q: ['Was ist beim Umzug passiert?', 'What happened during the move?'],
      a: ['Eine Lampe ist kaputtgegangen.', 'Das Auto war kaputt.', 'Die Freunde sind nicht gekommen.'], k: 'Lampe' }
  ];

  S.es = [
    { id: 'b1', lvl: 0, step: 1, t: ['Alto y bajo', 'Tall and short'], m: { baja: 'bajo' }, s: [
      ['Un hombre y una mujer.', 'A man and a woman.'],
      ['El hombre es alto.', 'The man is tall.'],
      ['La mujer es baja.', 'The woman is short.'],
      ['Yo soy bajo. ¡Tú eres alto!', 'I am short. You are tall!']],
      q: ['¿Quién es baja?', 'Who is short?'], a: ['La mujer.', 'El hombre.', 'Tú.'], k: 'mujer' },
    { id: 'b2', lvl: 0, step: 2, t: ['La estación', 'The station'], s: [
      ['La estación es grande.', 'The station is big.'],
      ['La calle es grande.', 'The street is big.'],
      ['El hotel es pequeño.', 'The hotel is small.'],
      ['El baño es pequeño.', 'The toilet is small.'],
      ['El café es pequeño y el pan es grande.', 'The coffee is small and the bread is big.']],
      q: ['¿Qué es pequeño?', 'What is small?'], a: ['El hotel.', 'La estación.', 'El pan.'], k: 'hotel' },
    { id: 'b3', lvl: 0, step: 3, t: ['Un café y un billete', 'A coffee and a ticket'], m: { vamos: 'ir' }, s: [
      ['Estamos en la estación.', 'We are at the station.'],
      ['Tengo un billete.', 'I have a ticket.'],
      ['Tú tienes agua y pan.', 'You have water and bread.'],
      ['Quiero un café.', 'I want a coffee.'],
      ['Vamos. La estación es grande.', 'Let\'s go. The station is big.']],
      q: ['¿Qué quiero?', 'What do I want?'], a: ['Un café.', 'Agua.', 'Pan.'], k: 'café' },
    { id: 'b4', lvl: 0, step: 4, t: ['Diez euros', 'Ten euros'], m: { cuesta: 'costar', 'cafés': 'café', euros: 'euro' }, s: [
      ['Tengo diez euros.', 'I have ten euros.'],
      ['Un café cuesta dos euros.', 'A coffee costs two euros.'],
      ['Un pan cuesta un euro.', 'A bread costs one euro.'],
      ['Queremos dos cafés y un pan.', 'We want two coffees and a bread.'],
      ['Son cinco euros. ¡Tengo dinero!', 'That is five euros. I have money!']],
      q: ['¿Cuánto cuesta un café?', 'How much is a coffee?'], a: ['Dos euros.', 'Cinco euros.', 'Diez euros.'], k: 'Dos' },
    { id: 'b5', lvl: 0, step: 5, t: ['¡Tarta, por favor!', 'Cake, please!'], m: { por: 'por favor', favor: 'por favor', tartas: 'tarta', euros: 'euro' }, s: [
      ['Una mujer y un hombre quieren tarta.', 'A woman and a man want cake.'],
      ['Ella quiere té. Él quiere una cerveza.', 'She wants tea. He wants a beer.'],
      ['¡Dos tartas, por favor! ¡Gracias!', 'Two cakes, please! Thank you!'],
      ['La cuenta, por favor.', 'The bill, please.'],
      ['La cuenta es veinte euros. Él tiene dinero.', 'The bill is twenty euros. He has money.']],
      q: ['¿Qué quiere la mujer?', 'What does the woman want?'], a: ['Té.', 'Cerveza.', 'Agua.'], k: 'Té' },
    { id: 'b6', lvl: 0, step: 6, t: ['¿Dónde está el hotel?', 'Where is the hotel?'], s: [
      ['Estoy en la estación.', 'I am at the station.'],
      ['¿Dónde está el hotel?', 'Where is the hotel?'],
      ['Un hombre: Aquí a la izquierda y allí a la derecha.', 'A man: Here to the left and there to the right.'],
      ['¿Y el baño? Allí, recto.', 'And the toilet? There, straight ahead.'],
      ['El hotel está cerca. ¡Gracias!', 'The hotel is near. Thank you!']],
      q: ['¿El hotel está lejos?', 'Is the hotel far?'], a: ['Está cerca.', 'Está lejos.', 'Está en la estación.'], k: 'cerca' },
    { id: 'b7', lvl: 0, step: 7, t: ['Me llamo Lena', 'My name is Lena'], m: { lena: '', viena: '', 'berlín': '', idiomas: 'idioma' }, s: [
      ['Mi nombre es Lena.', 'My name is Lena.'],
      ['Vengo de Viena.', 'I come from Vienna.'],
      ['Vivo en Berlín. Berlín es una ciudad.', 'I live in Berlin. Berlin is a city.'],
      ['Hablo dos idiomas.', 'I speak two languages.'],
      ['¿Y tú? ¿Dónde vives?', 'And you? Where do you live?']],
      q: ['¿Dónde vive Lena?', 'Where does Lena live?'], a: ['En Berlín.', 'En Viena.', 'En el hotel.'], k: 'Berlín' },
    { id: 'b8', lvl: 0, step: 8, t: ['Té ahora, café luego', 'Tea now, coffee later'], m: { vamos: 'ir', 'mañana': 'mañana~tomorrow', billetes: 'billete' }, s: [
      ['Es de noche.', 'It is night.'],
      ['Estamos en el hotel.', 'We are at the hotel.'],
      ['Mañana a las diez vamos.', 'Tomorrow at ten we go.'],
      ['Tenemos dos billetes.', 'We have two tickets.'],
      ['Ahora quiero un té. ¡Café luego!', 'Now I want a tea. Coffee later!']],
      q: ['¿Cuándo vamos?', 'When do we go?'], a: ['Mañana a las diez.', 'Ahora.', 'Ayer.'], k: 'Mañana' },
    { id: 'b9', lvl: 0, step: 9, t: ['La tienda', 'The shop'], m: { esta: 'este~this', abierta: 'abierto', cerrada: 'cerrado', 'pequeña': 'pequeño', esa: 'ese', cuesta: 'costar', euros: 'euro' }, s: [
      ['La tienda está abierta.', 'The shop is open.'],
      ['Esta tarta es grande. Cuesta cinco euros.', 'This cake is big. It costs five euros.'],
      ['Esa tarta es pequeña. Cuesta dos euros.', 'That cake is small. It costs two euros.'],
      ['Compro la tarta pequeña.', 'I buy the small cake.'],
      ['Ahora la tienda está cerrada.', 'Now the shop is closed.']],
      q: ['¿Qué tarta compro?', 'Which cake do I buy?'], a: ['La tarta pequeña.', 'La tarta grande.', 'Dos tartas.'], k: 'pequeña' },
    { id: 'b10', lvl: 0, step: 10, t: ['¡Disculpe!', 'Excuse me!'], s: [
      ['¡Hola! Disculpe, ¿dónde está la estación?', 'Hello! Excuse me, where is the station?'],
      ['Recto y a la izquierda.', 'Straight ahead and to the left.'],
      ['¿Está lejos? No, está cerca.', 'Is it far? No, it is near.'],
      ['¡Gracias! ¿Y dónde compro un billete?', 'Thanks! And where do I buy a ticket?'],
      ['Aquí, en la estación. ¡Adiós!', 'Here, at the station. Goodbye!']],
      q: ['¿Dónde compro un billete?', 'Where do I buy a ticket?'], a: ['En la estación.', 'En el hotel.', 'En la tienda.'], k: 'estación' }
  ];

  S.he = [
    { id: 'b1', lvl: 0, step: 1, t: ['גבוה ונמוך', 'Tall and short'], m: { 'נמוכה': 'נמוך' }, s: [
      ['גבר ואישה.', 'A man and a woman.'],
      ['הגבר גבוה.', 'The man is tall.'],
      ['האישה נמוכה.', 'The woman is short.'],
      ['אני נמוך. אתה גבוה!', 'I am short. You are tall!']],
      q: ['מי נמוכה?', 'Who is short?'], a: ['האישה.', 'הגבר.', 'אתה.'], k: 'אישה' },
    { id: 'b2', lvl: 0, step: 2, t: ['התחנה', 'The station'], m: { 'המלון': 'מלון~malon', 'במלון': 'מלון~malon', 'גדולה': 'גדול', 'קטנים': 'קטן' }, s: [
      ['התחנה גדולה.', 'The station is big.'],
      ['הרחוב גדול.', 'The street is big.'],
      ['המלון קטן.', 'The hotel is small.'],
      ['השירותים קטנים.', 'The toilet is small.'],
      ['הקפה קטן, והלחם גדול.', 'The coffee is small, and the bread is big.']],
      q: ['מה קטן?', 'What is small?'], a: ['המלון.', 'התחנה.', 'הלחם.'], k: 'מלון' },
    { id: 'b3', lvl: 0, step: 3, t: ['קפה וכרטיס', 'Coffee and a ticket'], m: { 'גדולה': 'גדול' }, s: [
      ['אנחנו בתחנה.', 'We are at the station.'],
      ['יש לי כרטיס.', 'I have a ticket.'],
      ['יש לך מים ולחם.', 'You have water and bread.'],
      ['אני רוצה קפה.', 'I want coffee.'],
      ['אנחנו הולכים. התחנה גדולה.', 'We are going. The station is big.']],
      q: ['מה אני רוצה?', 'What do I want?'], a: ['קפה.', 'מים.', 'לחם.'], k: 'קפה' },
    { id: 'b4', lvl: 0, step: 4, t: ['עשרים שקל', 'Twenty shekels'], s: [
      ['יש לי עשרים שקל.', 'I have twenty shekels.'],
      ['קפה עולה עשר שקל.', 'A coffee costs ten shekels.'],
      ['לחם עולה חמש שקל.', 'A bread costs five shekels.'],
      ['אני רוצה קפה ולחם.', 'I want a coffee and a bread.'],
      ['יש לי כסף!', 'I have money!']],
      q: ['כמה עולה קפה?', 'How much is a coffee?'], a: ['עשר שקל.', 'חמש שקל.', 'עשרים שקל.'], k: 'עשר' },
    { id: 'b5', lvl: 0, step: 5, t: ['עוגה, בבקשה!', 'Cake, please!'], m: { 'שתי': 'שתיים', 'עוגות': 'עוגה' }, s: [
      ['אישה וגבר רוצים עוגה.', 'A woman and a man want cake.'],
      ['היא רוצה תה. הוא רוצה מיץ.', 'She wants tea. He wants juice.'],
      ['שתי עוגות, בבקשה! תודה!', 'Two cakes, please! Thank you!'],
      ['חשבון, בבקשה.', 'The bill, please.'],
      ['החשבון עשרים שקל. יש לו כסף.', 'The bill is twenty shekels. He has money.']],
      q: ['מה האישה רוצה?', 'What does the woman want?'], a: ['תה.', 'מיץ.', 'מים.'], k: 'תה' },
    { id: 'b6', lvl: 0, step: 6, t: ['איפה המלון?', 'Where is the hotel?'], m: { 'המלון': 'מלון~malon', 'במלון': 'מלון~malon' }, s: [
      ['אני בתחנה.', 'I am at the station.'],
      ['איפה המלון?', 'Where is the hotel?'],
      ['גבר: פה שמאלה, ושם ימינה.', 'A man: Here to the left, and there to the right.'],
      ['והשירותים? שם, ישר.', 'And the toilet? There, straight ahead.'],
      ['המלון קרוב. תודה!', 'The hotel is near. Thank you!']],
      q: ['המלון רחוק?', 'Is the hotel far?'], a: ['לא, הוא קרוב.', 'כן, הוא רחוק.', 'הוא בתחנה.'], k: 'קרוב' },
    { id: 'b7', lvl: 0, step: 7, t: ['אני לנה', 'I am Lena'], m: { 'במלון': 'מלון~malon', 'לנה': '', 'מווינה': '', 'בווינה': '', 'בברלין': '', 'ברלין': '', 'שתי': 'שתיים', 'שפות': 'שפה' }, s: [
      ['אני לנה.', 'I am Lena.'],
      ['אני באה מווינה.', 'I come from Vienna.'],
      ['אני גרה בברלין. ברלין היא עיר.', 'I live in Berlin. Berlin is a city.'],
      ['אני מדברת שתי שפות.', 'I speak two languages.'],
      ['ואתה? איפה אתה גר?', 'And you? Where do you live?']],
      q: ['איפה לנה גרה?', 'Where does Lena live?'], a: ['בברלין.', 'בווינה.', 'במלון.'], k: 'ברלין' },
    { id: 'b8', lvl: 0, step: 8, t: ['תה עכשיו, קפה אחר כך', 'Tea now, coffee later'], m: { 'המלון': 'מלון~malon', 'במלון': 'מלון~malon', 'בעשר': 'עשר', 'שני': 'שתיים', 'כרטיסים': 'כרטיס', 'אחר': 'אחר כך', 'כך': 'אחר כך' }, s: [
      ['עכשיו ערב.', 'It is evening now.'],
      ['אנחנו במלון.', 'We are at the hotel.'],
      ['מחר בעשר אנחנו הולכים.', 'Tomorrow at ten we go.'],
      ['יש לנו שני כרטיסים.', 'We have two tickets.'],
      ['עכשיו אני רוצה תה. קפה אחר כך!', 'Now I want tea. Coffee later!']],
      q: ['מתי אנחנו הולכים?', 'When do we go?'], a: ['מחר בעשר.', 'עכשיו.', 'אתמול.'], k: 'מחר' },
    { id: 'b9', lvl: 0, step: 9, t: ['החנות', 'The shop'], m: { 'הקטנה': 'קטן', 'פתוחה': 'פתוח', 'סגורה': 'סגור', 'גדולה': 'גדול', 'קטנה': 'קטן', 'יקרה': 'יקר', 'הזאת': 'זה' }, s: [
      ['החנות פתוחה.', 'The shop is open.'],
      ['העוגה הזאת גדולה. היא יקרה.', 'This cake is big. It is expensive.'],
      ['העוגה הזאת קטנה. היא לא יקרה.', 'This cake is small. It is not expensive.'],
      ['אני קונה את העוגה הקטנה.', 'I buy the small cake.'],
      ['עכשיו החנות סגורה.', 'Now the shop is closed.']],
      q: ['איזו עוגה אני קונה?', 'Which cake do I buy?'], a: ['את העוגה הקטנה.', 'את העוגה הגדולה.', 'שתי עוגות.'], k: 'קטנה' },
    { id: 'b10', lvl: 0, step: 10, t: ['סליחה!', 'Excuse me!'], m: { 'במלון': 'מלון~malon', 'רחוקה': 'רחוק', 'קרובה': 'קרוב' }, s: [
      ['שלום! סליחה, איפה התחנה?', 'Hello! Excuse me, where is the station?'],
      ['ישר ואז שמאלה.', 'Straight ahead and then left.'],
      ['היא רחוקה? לא, היא קרובה.', 'Is it far? No, it is near.'],
      ['תודה! ואיפה קונים כרטיס?', 'Thanks! And where do you buy a ticket?'],
      ['פה, בתחנה. להתראות!', 'Here, at the station. Goodbye!']],
      q: ['איפה קונים כרטיס?', 'Where do you buy a ticket?'], a: ['בתחנה.', 'במלון.', 'בחנות.'], k: 'תחנה' }
  ];

  S.el = [
    { id: 'b1', lvl: 0, step: 1, t: ['Ψηλός και κοντός', 'Tall and short'], m: { 'κοντή': 'κοντός' }, s: [
      ['Ένας άντρας και μια γυναίκα.', 'A man and a woman.'],
      ['Ο άντρας είναι ψηλός.', 'The man is tall.'],
      ['Η γυναίκα είναι κοντή.', 'The woman is short.'],
      ['Εγώ είμαι κοντός. Εσύ είσαι ψηλός!', 'I am short. You are tall!']],
      q: ['Ποια είναι κοντή;', 'Who is short?'], a: ['Η γυναίκα.', 'Ο άντρας.', 'Εσύ.'], k: 'γυναίκα' },
    { id: 'b2', lvl: 0, step: 2, t: ['Ο σταθμός', 'The station'], m: { 'μικρό': 'μικρός', 'μικρή': 'μικρός', 'μεγάλο': 'μεγάλος' }, s: [
      ['Ο σταθμός είναι μεγάλος.', 'The station is big.'],
      ['Ο δρόμος είναι μεγάλος.', 'The street is big.'],
      ['Το ξενοδοχείο είναι μικρό.', 'The hotel is small.'],
      ['Η τουαλέτα είναι μικρή.', 'The toilet is small.'],
      ['Ο καφές είναι μικρός και το ψωμί είναι μεγάλο.', 'The coffee is small and the bread is big.']],
      q: ['Τι είναι μικρό;', 'What is small?'], a: ['Το ξενοδοχείο.', 'Ο σταθμός.', 'Το ψωμί.'], k: 'ξενοδοχείο' },
    { id: 'b3', lvl: 0, step: 3, t: ['Καφές και εισιτήριο', 'Coffee and a ticket'], m: { 'σταθμό': 'σταθμός', 'καφέ': 'καφές' }, s: [
      ['Είμαστε στον σταθμό.', 'We are at the station.'],
      ['Έχω ένα εισιτήριο.', 'I have a ticket.'],
      ['Εσύ έχεις νερό και ψωμί.', 'You have water and bread.'],
      ['Θέλω καφέ.', 'I want coffee.'],
      ['Πάμε. Ο σταθμός είναι μεγάλος.', 'Let\'s go. The station is big.']],
      q: ['Τι θέλω;', 'What do I want?'], a: ['Καφέ.', 'Νερό.', 'Ψωμί.'], k: 'Καφέ' },
    { id: 'b4', lvl: 0, step: 4, t: ['Δέκα ευρώ', 'Ten euros'], m: { 'καφέδες': 'καφές' }, s: [
      ['Έχω δέκα ευρώ.', 'I have ten euros.'],
      ['Ένας καφές κοστίζει δύο ευρώ.', 'A coffee costs two euros.'],
      ['Ένα ψωμί κοστίζει ένα ευρώ.', 'A bread costs one euro.'],
      ['Θέλουμε δύο καφέδες και ένα ψωμί.', 'We want two coffees and a bread.'],
      ['Είναι πέντε ευρώ. Έχω λεφτά!', 'That is five euros. I have money!']],
      q: ['Πόσο κοστίζει ένας καφές;', 'How much is a coffee?'], a: ['Δύο ευρώ.', 'Πέντε ευρώ.', 'Δέκα ευρώ.'], k: 'Δύο' },
    { id: 'b5', lvl: 0, step: 5, t: ['Κέικ, παρακαλώ!', 'Cake, please!'], m: { 'χυμό': 'χυμός', 'λογαριασμό': 'λογαριασμός' }, s: [
      ['Μια γυναίκα και ένας άντρας θέλουν κέικ.', 'A woman and a man want cake.'],
      ['Αυτή θέλει τσάι. Αυτός θέλει χυμό.', 'She wants tea. He wants juice.'],
      ['Δύο κέικ, παρακαλώ! Ευχαριστώ!', 'Two cakes, please! Thank you!'],
      ['Τον λογαριασμό, παρακαλώ.', 'The bill, please.'],
      ['Ο λογαριασμός είναι είκοσι ευρώ. Αυτός έχει λεφτά.', 'The bill is twenty euros. He has money.']],
      q: ['Τι θέλει η γυναίκα;', 'What does the woman want?'], a: ['Τσάι.', 'Χυμό.', 'Νερό.'], k: 'Τσάι' },
    { id: 'b6', lvl: 0, step: 6, t: ['Πού είναι το ξενοδοχείο;', 'Where is the hotel?'], m: { 'μακριά': 'μακριά', 'σταθμό': 'σταθμός' }, s: [
      ['Είμαι στον σταθμό.', 'I am at the station.'],
      ['Πού είναι το ξενοδοχείο;', 'Where is the hotel?'],
      ['Ένας άντρας: Εδώ αριστερά και εκεί δεξιά.', 'A man: Here left and there right.'],
      ['Και η τουαλέτα; Εκεί, ευθεία.', 'And the toilet? There, straight ahead.'],
      ['Το ξενοδοχείο είναι κοντά. Ευχαριστώ!', 'The hotel is near. Thank you!']],
      q: ['Είναι μακριά το ξενοδοχείο;', 'Is the hotel far?'], a: ['Όχι, είναι κοντά.', 'Ναι, είναι μακριά.', 'Είναι στον σταθμό.'], k: 'κοντά' },
    { id: 'b7', lvl: 0, step: 7, t: ['Είμαι η Λένα', 'I am Lena'], m: { 'όνομά': 'όνομα', 'λένα': '', 'βιέννη': '', 'βερολίνο': '', 'γλώσσες': 'γλώσσα', 'κι': 'και' }, s: [
      ['Το όνομά μου είναι Λένα.', 'My name is Lena.'],
      ['Έρχομαι από τη Βιέννη.', 'I come from Vienna.'],
      ['Μένω στο Βερολίνο. Το Βερολίνο είναι μια πόλη.', 'I live in Berlin. Berlin is a city.'],
      ['Μιλάω δύο γλώσσες.', 'I speak two languages.'],
      ['Κι εσύ; Πού μένεις;', 'And you? Where do you live?']],
      q: ['Πού μένει η Λένα;', 'Where does Lena live?'], a: ['Στο Βερολίνο.', 'Στη Βιέννη.', 'Στο ξενοδοχείο.'], k: 'Βερολίνο' },
    { id: 'b8', lvl: 0, step: 8, t: ['Τσάι τώρα, καφές αργότερα', 'Tea now, coffee later'], m: { 'εισιτήρια': 'εισιτήριο', 'καφέ': 'καφές' }, s: [
      ['Είναι βράδυ.', 'It is evening.'],
      ['Είμαστε στο ξενοδοχείο.', 'We are at the hotel.'],
      ['Αύριο στις δέκα πάμε.', 'Tomorrow at ten we go.'],
      ['Έχουμε δύο εισιτήρια.', 'We have two tickets.'],
      ['Τώρα θέλω τσάι. Καφέ αργότερα!', 'Now I want tea. Coffee later!']],
      q: ['Πότε πάμε;', 'When do we go?'], a: ['Αύριο στις δέκα.', 'Τώρα.', 'Χθες.'], k: 'Αύριο' },
    { id: 'b9', lvl: 0, step: 9, t: ['Το μαγαζί', 'The shop'], m: { 'ανοιχτό': 'ανοιχτός', 'κλειστό': 'κλειστός', 'μικρό': 'μικρός', 'μεγάλο': 'μεγάλος', 'εκείνο': 'εκείνος' }, s: [
      ['Το μαγαζί είναι ανοιχτό.', 'The shop is open.'],
      ['Αυτό το κέικ είναι μεγάλο. Κοστίζει πέντε ευρώ.', 'This cake is big. It costs five euros.'],
      ['Εκείνο το κέικ είναι μικρό. Κοστίζει δύο ευρώ.', 'That cake is small. It costs two euros.'],
      ['Αγοράζω το μικρό κέικ.', 'I buy the small cake.'],
      ['Τώρα το μαγαζί είναι κλειστό.', 'Now the shop is closed.']],
      q: ['Ποιο κέικ αγοράζω;', 'Which cake do I buy?'], a: ['Το μικρό κέικ.', 'Το μεγάλο κέικ.', 'Δύο κέικ.'], k: 'μικρό' },
    { id: 'b10', lvl: 0, step: 10, t: ['Συγγνώμη!', 'Excuse me!'], m: { 'μακριά': 'μακριά', 'σταθμό': 'σταθμός' }, s: [
      ['Γεια σου! Συγγνώμη, πού είναι ο σταθμός;', 'Hello! Excuse me, where is the station?'],
      ['Ευθεία και αριστερά.', 'Straight ahead and left.'],
      ['Είναι μακριά; Όχι, είναι κοντά.', 'Is it far? No, it is near.'],
      ['Ευχαριστώ! Και πού αγοράζω εισιτήριο;', 'Thanks! And where do I buy a ticket?'],
      ['Εδώ, στον σταθμό. Αντίο!', 'Here, at the station. Goodbye!']],
      q: ['Πού αγοράζω εισιτήριο;', 'Where do I buy a ticket?'], a: ['Στον σταθμό.', 'Στο ξενοδοχείο.', 'Στο μαγαζί.'], k: 'σταθμό' }
  ];

  S.ru = [
    { id: 'b1', lvl: 0, step: 1, t: ['Высокий и низкий', 'Tall and short'], m: { 'низкая': 'низкий' }, s: [
      ['Мужчина и женщина.', 'A man and a woman.'],
      ['Мужчина высокий.', 'The man is tall.'],
      ['Женщина низкая.', 'The woman is short.'],
      ['Я низкий. Ты высокий!', 'I am short. You are tall!']],
      q: ['Кто высокий?', 'Who is tall?'], a: ['Мужчина.', 'Женщина.', 'Я.'], k: 'Мужчина' },
    { id: 'b2', lvl: 0, step: 2, t: ['Станция', 'The station'], m: { 'большая': 'большой', 'маленькая': 'маленький' }, s: [
      ['Станция большая.', 'The station is big.'],
      ['Улица большая.', 'The street is big.'],
      ['Гостиница маленькая.', 'The hotel is small.'],
      ['Туалет маленький.', 'The toilet is small.'],
      ['Кофе маленький, а хлеб большой.', 'The coffee is small, and the bread is big.']],
      q: ['Какая гостиница?', 'What is the hotel like?'], a: ['Маленькая.', 'Большая.', 'Высокая.'], k: 'Маленькая' },
    { id: 'b3', lvl: 0, step: 3, t: ['Кофе и билет', 'Coffee and a ticket'], m: { 'у': 'у меня есть', 'меня': 'у меня есть', 'есть': 'у меня есть', 'станции': 'станция', 'тебя': 'ты', 'большая': 'большой' }, s: [
      ['Мы на станции.', 'We are at the station.'],
      ['У меня есть билет.', 'I have a ticket.'],
      ['У тебя есть вода и хлеб.', 'You have water and bread.'],
      ['Я хочу кофе.', 'I want coffee.'],
      ['Мы идём. Станция большая.', 'We are going. The station is big.']],
      q: ['Что я хочу?', 'What do I want?'], a: ['Кофе.', 'Хлеб.', 'Чай.'], k: 'Кофе' },
    { id: 'b4', lvl: 0, step: 4, t: ['Двадцать рублей', 'Twenty roubles'], m: { 'у': 'у меня есть', 'меня': 'у меня есть', 'есть': 'у меня есть', 'стоит': 'стоить', 'рублей': 'рубль' }, s: [
      ['У меня есть двадцать рублей.', 'I have twenty roubles.'],
      ['Кофе стоит десять рублей.', 'A coffee costs ten roubles.'],
      ['Хлеб стоит пять рублей.', 'A bread costs five roubles.'],
      ['Я хочу кофе и хлеб.', 'I want a coffee and a bread.'],
      ['У меня есть деньги!', 'I have money!']],
      q: ['Сколько стоит кофе?', 'How much is a coffee?'], a: ['Десять рублей.', 'Пять рублей.', 'Двадцать рублей.'], k: 'Десять' },
    { id: 'b5', lvl: 0, step: 5, t: ['Торт, пожалуйста!', 'Cake, please!'], m: { 'есть': 'у меня есть', 'торта': 'торт', 'него': 'он', 'рублей': 'рубль' }, s: [
      ['Женщина и мужчина хотят торт.', 'A woman and a man want cake.'],
      ['Она хочет чай. Он хочет сок.', 'She wants tea. He wants juice.'],
      ['Два торта, пожалуйста! Спасибо!', 'Two cakes, please! Thank you!'],
      ['Счёт, пожалуйста.', 'The bill, please.'],
      ['Счёт — двадцать рублей. У него есть деньги.', 'The bill is twenty roubles. He has money.']],
      q: ['Что хочет женщина?', 'What does the woman want?'], a: ['Чай.', 'Сок.', 'Кофе.'], k: 'Чай' },
    { id: 'b6', lvl: 0, step: 6, t: ['Где гостиница?', 'Where is the hotel?'], m: { 'станции': 'станция' }, s: [
      ['Я на станции.', 'I am at the station.'],
      ['Где гостиница?', 'Where is the hotel?'],
      ['Мужчина: Здесь налево, а там направо.', 'A man: Here to the left, and there to the right.'],
      ['А туалет? Там, прямо.', 'And the toilet? There, straight ahead.'],
      ['Гостиница близко. Спасибо!', 'The hotel is near. Thank you!']],
      q: ['Гостиница далеко?', 'Is the hotel far?'], a: ['Нет, близко.', 'Да, далеко.', 'Она на станции.'], k: 'близко' },
    { id: 'b7', lvl: 0, step: 7, t: ['Меня зовут Лена', 'My name is Lena'], m: { 'меня': 'меня зовут', 'зовут': 'меня зовут', 'лена': '', 'вены': '', 'вене': '', 'берлине': '', 'берлин': '', 'двух': 'два', 'языках': 'язык', 'гостинице': 'гостиница' }, s: [
      ['Меня зовут Лена.', 'My name is Lena.'],
      ['Я из Вены.', 'I am from Vienna.'],
      ['Я живу в Берлине. Берлин — это город.', 'I live in Berlin. Berlin is a city.'],
      ['Я говорю на двух языках.', 'I speak two languages.'],
      ['А ты? Где ты живёшь?', 'And you? Where do you live?']],
      q: ['Где живёт Лена?', 'Where does Lena live?'], a: ['В Берлине.', 'В Вене.', 'В гостинице.'], k: 'Берлине' },
    { id: 'b8', lvl: 0, step: 8, t: ['Чай сейчас, кофе потом', 'Tea now, coffee later'], m: { 'есть': 'у меня есть', 'гостинице': 'гостиница', 'часов': 'час', 'билета': 'билет', 'нас': 'мы' }, s: [
      ['Сейчас вечер.', 'It is evening now.'],
      ['Мы в гостинице.', 'We are at the hotel.'],
      ['Завтра в десять часов мы идём.', 'Tomorrow at ten o\'clock we go.'],
      ['У нас есть два билета.', 'We have two tickets.'],
      ['Сейчас я хочу чай. Кофе потом!', 'Now I want tea. Coffee later!']],
      q: ['Когда мы идём?', 'When do we go?'], a: ['Завтра в десять.', 'Сейчас.', 'Вчера.'], k: 'Завтра' },
    { id: 'b9', lvl: 0, step: 9, t: ['Магазин', 'The shop'], m: { 'стоит': 'стоить', 'открыт': 'открыто', 'закрыт': 'закрыто', 'рублей': 'рубль', 'рубля': 'рубль', 'торта': 'торт' }, s: [
      ['Магазин открыт.', 'The shop is open.'],
      ['Этот торт большой. Он стоит пять рублей.', 'This cake is big. It costs five roubles.'],
      ['Тот торт маленький. Он стоит два рубля.', 'That cake is small. It costs two roubles.'],
      ['Я покупаю маленький торт.', 'I buy the small cake.'],
      ['Сейчас магазин закрыт.', 'Now the shop is closed.']],
      q: ['Какой торт я покупаю?', 'Which cake do I buy?'], a: ['Маленький торт.', 'Большой торт.', 'Два торта.'], k: 'Маленький' },
    { id: 'b10', lvl: 0, step: 10, t: ['Извините!', 'Excuse me!'], m: { 'до': 'до свидания', 'свидания': 'до свидания', 'станции': 'станция', 'купить': 'покупать', 'гостинице': 'гостиница', 'магазине': 'магазин' }, s: [
      ['Привет! Извините, где станция?', 'Hello! Excuse me, where is the station?'],
      ['Прямо и налево.', 'Straight ahead and left.'],
      ['Это далеко? Нет, это близко.', 'Is it far? No, it is near.'],
      ['Спасибо! А где купить билет?', 'Thanks! And where can I buy a ticket?'],
      ['Здесь, на станции. До свидания!', 'Here, at the station. Goodbye!']],
      q: ['Где купить билет?', 'Where can I buy a ticket?'], a: ['На станции.', 'В гостинице.', 'В магазине.'], k: 'станции' }
  ];

  S.pl = [
    { id: 'b1', lvl: 0, step: 1, t: ['Wysoki i niski', 'Tall and short'], m: { 'niska': 'niski' }, s: [
      ['Mężczyzna i kobieta.', 'A man and a woman.'],
      ['Mężczyzna jest wysoki.', 'The man is tall.'],
      ['Kobieta jest niska.', 'The woman is short.'],
      ['Ja jestem niski. Ty jesteś wysoki!', 'I am short. You are tall!']],
      q: ['Kto jest wysoki?', 'Who is tall?'], a: ['Mężczyzna.', 'Kobieta.', 'Ja.'], k: 'Mężczyzna' },
    { id: 'b2', lvl: 0, step: 2, t: ['Dworzec', 'The station'], m: { 'duża': 'duży', 'mała': 'mały' }, s: [
      ['Dworzec jest duży.', 'The station is big.'],
      ['Ulica jest duża.', 'The street is big.'],
      ['Hotel jest mały.', 'The hotel is small.'],
      ['Toaleta jest mała.', 'The toilet is small.'],
      ['Kawa jest mała, a chleb jest duży.', 'The coffee is small, and the bread is big.']],
      q: ['Jaki jest hotel?', 'What is the hotel like?'], a: ['Mały.', 'Duży.', 'Wysoki.'], k: 'Mały' },
    { id: 'b3', lvl: 0, step: 3, t: ['Kawa i bilet', 'Coffee and a ticket'], m: { 'dworcu': 'dworzec', 'wodę': 'woda', 'kawę': 'kawa' }, s: [
      ['Jesteśmy na dworcu.', 'We are at the station.'],
      ['Mam bilet.', 'I have a ticket.'],
      ['Ty masz wodę i chleb.', 'You have water and bread.'],
      ['Chcę kawę.', 'I want coffee.'],
      ['Idziemy. Dworzec jest duży.', 'We are going. The station is big.']],
      q: ['Co chcę?', 'What do I want?'], a: ['Kawę.', 'Wodę.', 'Chleb.'], k: 'Kawę' },
    { id: 'b4', lvl: 0, step: 4, t: ['Dziesięć złotych', 'Ten zlotys'], m: { 'złotych': 'złoty', 'złote': 'złoty', 'dwie': 'dwa', 'kawy': 'kawa' }, s: [
      ['Mam dziesięć złotych.', 'I have ten zlotys.'],
      ['Kawa kosztuje dwa złote.', 'A coffee costs two zlotys.'],
      ['Chleb kosztuje jeden złoty.', 'A bread costs one zloty.'],
      ['Chcemy dwie kawy i chleb.', 'We want two coffees and a bread.'],
      ['To pięć złotych. Mam pieniądze!', 'That is five zlotys. I have money!']],
      q: ['Ile kosztuje kawa?', 'How much is a coffee?'], a: ['Dwa złote.', 'Pięć złotych.', 'Dziesięć złotych.'], k: 'Dwa' },
    { id: 'b5', lvl: 0, step: 5, t: ['Ciasto, proszę!', 'Cake, please!'], m: { 'herbatę': 'herbata', 'ciasta': 'ciasto', 'złotych': 'złoty', 'wodę': 'woda' }, s: [
      ['Kobieta i mężczyzna chcą ciasto.', 'A woman and a man want cake.'],
      ['Ona chce herbatę. On chce sok.', 'She wants tea. He wants juice.'],
      ['Dwa ciasta, proszę! Dziękuję!', 'Two cakes, please! Thank you!'],
      ['Rachunek, proszę.', 'The bill, please.'],
      ['Rachunek to dwadzieścia złotych. On ma pieniądze.', 'The bill is twenty zlotys. He has money.']],
      q: ['Co chce kobieta?', 'What does the woman want?'], a: ['Herbatę.', 'Sok.', 'Wodę.'], k: 'Herbatę' },
    { id: 'b6', lvl: 0, step: 6, t: ['Gdzie jest hotel?', 'Where is the hotel?'], m: { 'dworcu': 'dworzec', 'lewo': 'w lewo', 'prawo': 'w prawo' }, s: [
      ['Jestem na dworcu.', 'I am at the station.'],
      ['Gdzie jest hotel?', 'Where is the hotel?'],
      ['Mężczyzna: Tutaj w lewo, a tam w prawo.', 'A man: Here to the left, and there to the right.'],
      ['A toaleta? Tam, prosto.', 'And the toilet? There, straight ahead.'],
      ['Hotel jest blisko. Dziękuję!', 'The hotel is near. Thank you!']],
      q: ['Czy hotel jest daleko?', 'Is the hotel far?'], a: ['Nie, jest blisko.', 'Tak, jest daleko.', 'Jest na dworcu.'], k: 'blisko' },
    { id: 'b7', lvl: 0, step: 7, t: ['Mam na imię Lena', 'My name is Lena'], m: { 'lena': '', 'wiednia': '', 'wiedniu': '', 'berlinie': '', 'berlin': '', 'hotelu': 'hotel', 'dwóch': 'dwa', 'językach': 'język' }, s: [
      ['Mam na imię Lena.', 'My name is Lena.'],
      ['Jestem z Wiednia.', 'I am from Vienna.'],
      ['Mieszkam w Berlinie. Berlin to miasto.', 'I live in Berlin. Berlin is a city.'],
      ['Mówię w dwóch językach.', 'I speak two languages.'],
      ['A ty? Gdzie mieszkasz?', 'And you? Where do you live?']],
      q: ['Gdzie mieszka Lena?', 'Where does Lena live?'], a: ['W Berlinie.', 'W Wiedniu.', 'W hotelu.'], k: 'Berlinie' },
    { id: 'b8', lvl: 0, step: 8, t: ['Herbata teraz, kawa później', 'Tea now, coffee later'], m: { 'hotelu': 'hotel', 'dziesiątej': 'dziesięć', 'bilety': 'bilet', 'herbatę': 'herbata' }, s: [
      ['Jest wieczór.', 'It is evening.'],
      ['Jesteśmy w hotelu.', 'We are at the hotel.'],
      ['Jutro o dziesiątej idziemy.', 'Tomorrow at ten we go.'],
      ['Mamy dwa bilety.', 'We have two tickets.'],
      ['Teraz chcę herbatę. Kawa później!', 'Now I want tea. Coffee later!']],
      q: ['Kiedy idziemy?', 'When do we go?'], a: ['Jutro o dziesiątej.', 'Teraz.', 'Wczoraj.'], k: 'Jutro' },
    { id: 'b9', lvl: 0, step: 9, t: ['Sklep', 'The shop'], m: { 'duże': 'duży', 'małe': 'mały', 'tamto': 'tamten', 'złotych': 'złoty', 'złote': 'złoty', 'ciasta': 'ciasto' }, s: [
      ['Sklep jest otwarty.', 'The shop is open.'],
      ['To ciasto jest duże. Kosztuje pięć złotych.', 'This cake is big. It costs five zlotys.'],
      ['Tamto ciasto jest małe. Kosztuje dwa złote.', 'That cake is small. It costs two zlotys.'],
      ['Kupuję małe ciasto.', 'I buy the small cake.'],
      ['Teraz sklep jest zamknięty.', 'Now the shop is closed.']],
      q: ['Które ciasto kupuję?', 'Which cake do I buy?'], a: ['Małe ciasto.', 'Duże ciasto.', 'Dwa ciasta.'], k: 'Małe' },
    { id: 'b10', lvl: 0, step: 10, t: ['Przepraszam!', 'Excuse me!'], m: { 'dworcu': 'dworzec', 'hotelu': 'hotel', 'sklepie': 'sklep', 'lewo': 'w lewo', 'do': 'do widzenia', 'widzenia': 'do widzenia' }, s: [
      ['Cześć! Przepraszam, gdzie jest dworzec?', 'Hi! Excuse me, where is the station?'],
      ['Prosto i w lewo.', 'Straight ahead and left.'],
      ['Daleko? Nie, blisko.', 'Far? No, near.'],
      ['Dziękuję! A gdzie kupuję bilet?', 'Thanks! And where do I buy a ticket?'],
      ['Tutaj, na dworcu. Do widzenia!', 'Here, at the station. Goodbye!']],
      q: ['Gdzie kupuję bilet?', 'Where do I buy a ticket?'], a: ['Na dworcu.', 'W hotelu.', 'W sklepie.'], k: 'dworcu' }
  ];

  // English (the en and eh courses): one text, its meaning in German (en) and in Hebrew (eh); {cur} is the course's money
  // (euros, shekels), m the forms each course names itself
  const ENG = [
    { id: 'b1', lvl: 0, step: 1, t: ['Big and small', 'Groß und klein', 'גדול וקטן'], s: [
      ['A man and a woman.', 'Ein Mann und eine Frau.', 'גבר ואישה.'],
      ['The man is big.', 'Der Mann ist groß.', 'הגבר גדול.'],
      ['The woman is small.', 'Die Frau ist klein.', 'האישה קטנה.'],
      ['I am small. You are big!', 'Ich bin klein. Du bist groß!', 'אני קטן. אתה גדול!']],
      q: ['Who is small?', 'Wer ist klein?', 'מי קטנה?'], a: ['The woman.', 'The man.', 'You.'], k: 'woman' },
    { id: 'b2', lvl: 0, step: 2, t: ['The station', 'Der Bahnhof', 'התחנה'], s: [
      ['The station is big.', 'Der Bahnhof ist groß.', 'התחנה גדולה.'],
      ['The street is big.', 'Die Straße ist groß.', 'הרחוב גדול.'],
      ['The hotel is small.', 'Das Hotel ist klein.', 'המלון קטן.'],
      ['The toilet is small.', 'Die Toilette ist klein.', 'השירותים קטנים.'],
      ['The coffee is small, and the bread is big.', 'Der Kaffee ist klein, und das Brot ist groß.', 'הקפה קטן, והלחם גדול.']],
      q: ['What is small?', 'Was ist klein?', 'מה קטן?'], a: ['The hotel.', 'The station.', 'The bread.'], k: 'hotel' },
    { id: 'b3', lvl: 0, step: 3, t: ['Coffee and a ticket', 'Kaffee und eine Fahrkarte', 'קפה וכרטיס'],
      m: { en: { would: 'möchten', like: 'möchten' }, eh: { would: 'לרצות', like: 'לרצות' } }, s: [
      ['We are at the station.', 'Wir sind am Bahnhof.', 'אנחנו בתחנה.'],
      ['I have a ticket.', 'Ich habe eine Fahrkarte.', 'יש לי כרטיס.'],
      ['You have water and bread.', 'Du hast Wasser und Brot.', 'יש לך מים ולחם.'],
      ['I would like a coffee.', 'Ich möchte einen Kaffee.', 'אני רוצה קפה.'],
      ['We go. The station is big.', 'Wir gehen. Der Bahnhof ist groß.', 'אנחנו הולכים. התחנה גדולה.']],
      q: ['What would I like?', 'Was möchte ich?', 'מה אני רוצה?'], a: ['A coffee.', 'Water.', 'Bread.'], k: 'coffee' },
    { id: 'b4', lvl: 0, step: 4, t: ['Twenty {cur}', 'Zwanzig {cur}', 'עשרים {cur}'],
      m: { en: { would: 'möchten', like: 'möchten' }, eh: { would: 'לרצות', like: 'לרצות' } }, s: [
      ['I have twenty {cur}.', 'Ich habe zwanzig {cur}.', 'יש לי עשרים {cur}.'],
      ['A coffee is ten {cur}.', 'Ein Kaffee kostet zehn {cur}.', 'קפה עולה עשר {cur}.'],
      ['A bread is five {cur}.', 'Ein Brot kostet fünf {cur}.', 'לחם עולה חמש {cur}.'],
      ['I would like a coffee and a bread.', 'Ich möchte einen Kaffee und ein Brot.', 'אני רוצה קפה ולחם.'],
      ['I have money!', 'Ich habe Geld!', 'יש לי כסף!']],
      q: ['What is a coffee?', 'Was kostet ein Kaffee?', 'כמה עולה קפה?'], a: ['Ten {cur}.', 'Five {cur}.', 'Twenty {cur}.'], k: 'Ten' },
    { id: 'b5', lvl: 0, step: 5, t: ['Cake, please!', 'Kuchen, bitte!', 'עוגה, בבקשה!'],
      m: { en: { would: 'möchten', like: 'möchten', cakes: 'Kuchen' }, eh: { would: 'לרצות', like: 'לרצות' } }, s: [
      ['A woman and a man would like cake.', 'Eine Frau und ein Mann möchten Kuchen.', 'אישה וגבר רוצים עוגה.'],
      ['She would like tea. He would like milk.', 'Sie möchte Tee. Er möchte Milch.', 'היא רוצה תה. הוא רוצה חלב.'],
      ['Two cakes, please! Thank you!', 'Zwei Kuchen, bitte! Danke!', 'שתי עוגות, בבקשה! תודה!'],
      ['The bill, please.', 'Die Rechnung, bitte.', 'חשבון, בבקשה.'],
      ['The bill is twenty {cur}. He has money.', 'Die Rechnung ist zwanzig {cur}. Er hat Geld.', 'החשבון עשרים {cur}. יש לו כסף.']],
      q: ['What would the woman like?', 'Was möchte die Frau?', 'מה האישה רוצה?'], a: ['Tea.', 'Milk.', 'Water.'], k: 'Tea' },
    { id: 'b6', lvl: 0, step: 6, t: ['Where is the hotel?', 'Wo ist das Hotel?', 'איפה המלון?'], s: [
      ['I am at the station.', 'Ich bin am Bahnhof.', 'אני בתחנה.'],
      ['Where is the hotel?', 'Wo ist das Hotel?', 'איפה המלון?'],
      ['A man: Here left, and there right.', 'Ein Mann: Hier links, und dort rechts.', 'גבר: פה שמאלה, ושם ימינה.'],
      ['And the toilet? There, left.', 'Und die Toilette? Dort, links.', 'והשירותים? שם, שמאלה.'],
      ['The hotel is near. Thank you!', 'Das Hotel ist nah. Danke!', 'המלון קרוב. תודה!']],
      q: ['Is the hotel far?', 'Ist das Hotel weit?', 'המלון רחוק?'], a: ['No, it is near.', 'Yes, it is far.', 'It is at the station.'], k: 'near' },
    { id: 'b7', lvl: 0, step: 7, t: ['My name is Lena', 'Ich heiße Lena', 'קוראים לי לנה'], m: { en: { lena: '', vienna: '', berlin: '', live: 'wohnen', speak: 'sprechen', come: 'kommen' }, eh: { lena: '', vienna: '', berlin: '' } }, s: [
      ['My name is Lena.', 'Mein Name ist Lena.', 'השם שלי לנה.'],
      ['I come from Vienna.', 'Ich komme aus Wien.', 'אני באה מווינה.'],
      ['I live in Berlin. Berlin is a city.', 'Ich wohne in Berlin. Berlin ist eine Stadt.', 'אני גרה בברלין. ברלין היא עיר.'],
      ['I speak two languages.', 'Ich spreche zwei Sprachen.', 'אני מדברת שתי שפות.'],
      ['And you? Where do you live?', 'Und du? Wo wohnst du?', 'ואתה? איפה אתה גר?']],
      q: ['Where does Lena live?', 'Wo wohnt Lena?', 'איפה לנה גרה?'], a: ['In Berlin.', 'In Vienna.', 'In the hotel.'], k: 'Berlin' },
    { id: 'b8', lvl: 0, step: 8, t: ['Tea now, coffee later', 'Tee jetzt, Kaffee später', 'תה עכשיו, קפה אחר כך'],
      m: { en: { would: 'möchten', like: 'möchten' }, eh: { would: 'לרצות', like: 'לרצות' } }, s: [
      ['It is evening.', 'Es ist Abend.', 'עכשיו ערב.'],
      ['We are at the hotel.', 'Wir sind im Hotel.', 'אנחנו במלון.'],
      ['Tomorrow at ten we go.', 'Morgen um zehn gehen wir.', 'מחר בעשר אנחנו הולכים.'],
      ['We have two tickets.', 'Wir haben zwei Fahrkarten.', 'יש לנו שני כרטיסים.'],
      ['Now I would like tea. Coffee later!', 'Jetzt möchte ich Tee. Kaffee später!', 'עכשיו אני רוצה תה. קפה אחר כך!']],
      q: ['When do we go?', 'Wann gehen wir?', 'מתי אנחנו הולכים?'], a: ['Tomorrow at ten.', 'Now.', 'Yesterday.'], k: 'Tomorrow' },
    { id: 'b9', lvl: 0, step: 9, t: ['The shop', 'Das Geschäft', 'החנות'], s: [
      ['The shop is open.', 'Das Geschäft ist offen.', 'החנות פתוחה.'],
      ['This cake is big. It is expensive.', 'Dieser Kuchen ist groß. Er ist teuer.', 'העוגה הזאת גדולה. היא יקרה.'],
      ['This cake is small. It is not expensive.', 'Dieser Kuchen ist klein. Er ist nicht teuer.', 'העוגה הזאת קטנה. היא לא יקרה.'],
      ['I buy the small cake.', 'Ich kaufe den kleinen Kuchen.', 'אני קונה את העוגה הקטנה.'],
      ['Now the shop is closed.', 'Jetzt ist das Geschäft geschlossen.', 'עכשיו החנות סגורה.']],
      q: ['Which cake do I buy?', 'Welchen Kuchen kaufe ich?', 'איזו עוגה אני קונה?'], a: ['The small cake.', 'The big cake.', 'Two cakes.'], k: 'small' },
    { id: 'b10', lvl: 0, step: 10, t: ['Sorry!', 'Entschuldigung!', 'סליחה!'], s: [
      ['Hello! Sorry, where is the station?', 'Hallo! Entschuldigung, wo ist der Bahnhof?', 'שלום! סליחה, איפה התחנה?'],
      ['There, and then left.', 'Dort, und dann links.', 'שם, ואז שמאלה.'],
      ['Is it far? No, it is near.', 'Ist es weit? Nein, es ist nah.', 'זה רחוק? לא, זה קרוב.'],
      ['Thank you! And where do I buy a ticket?', 'Danke! Und wo kaufe ich eine Fahrkarte?', 'תודה! ואיפה קונים כרטיס?'],
      ['Here, at the station. Goodbye!', 'Hier, am Bahnhof. Auf Wiedersehen!', 'פה, בתחנה. להתראות!']],
      q: ['Where do I buy a ticket?', 'Wo kaufe ich eine Fahrkarte?', 'איפה קונים כרטיס?'], a: ['At the station.', 'At the hotel.', 'At the shop.'], k: 'station' }
  ];
  // the forms of every English story that the index would give another word (you: man, go: fahren)
  const ENG_M = { en: { you: 'du', thank: 'danke', go: 'gehen', right: 'rechts' }, eh: { thank: 'תודה', near: 'קרוב', right: 'ימין' } };
  function eng(c, col, cur) {   // cur: [the money in the text, in the meaning]
    const f = function (x) { return String(x).replace(/\{cur\}/g, cur[1]); };
    const t = function (x) { return String(x).replace(/\{cur\}/g, cur[0]); };
    return ENG.map(function (x) {
      return { id: x.id, lvl: x.lvl, step: x.step, t: [t(x.t[0]), f(x.t[col])], m: Object.assign({}, ENG_M[c], (x.m || {})[c]),
        s: x.s.map(function (s) { return [t(s[0]), f(s[col])]; }), q: [t(x.q[0]), f(x.q[col])], a: x.a.map(t), k: x.k };
    });
  }
  S.en = eng('en', 1, ['euros', 'Euro']);
  S.eh = eng('eh', 2, ['shekels', 'שקל']);

  // The meaning of each story's right answer (shown under the question's meaning once it is answered)
  const AE = {
    de: { b1: 'The woman.', b2: 'The hotel.', b3: 'Coffee.', b4: 'Two euros.', b5: 'Tea.', b6: 'It is near.', b7: 'In Berlin.',
      b8: 'Tomorrow at ten.', b9: 'The cake for two euros.', b10: 'At the station.', 'a1-jonas': 'There is no traffic there.',
      'a1-buero': 'At nine o\'clock.', 'a1-wohnung': 'The park is near.', 'a1-arzt': 'A fever.', 'a1-markt': 'Her friend Mia.',
      'a1-geburtstag': 'Thirty years old.', 'a2-zug': 'She was very tired.', 'a2-job': 'There is often a lot of traffic.',
      'a2-meer': 'They visited a museum.', 'a2-umzug': 'A lamp broke.' },
    es: { b1: 'The woman.', b2: 'The hotel.', b3: 'A coffee.', b4: 'Two euros.', b5: 'Tea.', b6: 'It is near.', b7: 'In Berlin.',
      b8: 'Tomorrow at ten.', b9: 'The small cake.', b10: 'At the station.' },
    he: { b1: 'The woman.', b2: 'The hotel.', b3: 'Coffee.', b4: 'Ten shekels.', b5: 'Tea.', b6: 'No, it is near.', b7: 'In Berlin.',
      b8: 'Tomorrow at ten.', b9: 'The small cake.', b10: 'At the station.' },
    el: { b1: 'The woman.', b2: 'The hotel.', b3: 'Coffee.', b4: 'Two euros.', b5: 'Tea.', b6: 'No, it is near.', b7: 'In Berlin.',
      b8: 'Tomorrow at ten.', b9: 'The small cake.', b10: 'At the station.' },
    ru: { b1: 'The man.', b2: 'Small.', b3: 'Coffee.', b4: 'Ten roubles.', b5: 'Tea.', b6: 'No, it is near.', b7: 'In Berlin.',
      b8: 'Tomorrow at ten.', b9: 'The small cake.', b10: 'At the station.' },
    pl: { b1: 'The man.', b2: 'Small.', b3: 'Coffee.', b4: 'Two zloty.', b5: 'Tea.', b6: 'No, it is near.', b7: 'In Berlin.',
      b8: 'Tomorrow at ten.', b9: 'The small cake.', b10: 'At the station.' },
    en: { b1: 'Die Frau.', b2: 'Das Hotel.', b3: 'Einen Kaffee.', b4: 'Zehn Euro.', b5: 'Tee.', b6: 'Nein, es ist nah.', b7: 'In Berlin.',
      b8: 'Morgen um zehn.', b9: 'Den kleinen Kuchen.', b10: 'Am Bahnhof.' },
    eh: { b1: 'האישה.', b2: 'המלון.', b3: 'קפה.', b4: 'עשרה שקלים.', b5: 'תה.', b6: 'לא, הוא קרוב.', b7: 'בברלין.',
      b8: 'מחר בעשר.', b9: 'את העוגה הקטנה.', b10: 'בתחנה.' }
  };
  Object.keys(AE).forEach(function (c) { (S[c] || []).forEach(function (st) { if (AE[c][st.id]) st.ae = AE[c][st.id]; }); });
  root.KW_STORIES = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(typeof self !== 'undefined' ? self : this);
