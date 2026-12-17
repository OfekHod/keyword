// KeyWord stories: short stories written for the game, one list per course (story.js reads them, app.js shows them).
// A story: { id, lvl (0 beginner, 1 A1, 2 A2), step (a beginner story: the step it comes after, 1..10), t: [title, its
//   meaning], s: [[sentence, its meaning], ...], q: [question, its meaning], a: [the right answer, wrong ones ...], ae: the right answer's meaning (AE, at the end),
//   k: the word of the right answer typed by a strong player, m: { form: word id } for a form the game cannot find by
//   itself ('' for a name) }.
// A beginner story uses the words of its step and the steps before it, and others where a natural sentence needs them; a tap on
// one teaches it. Every word is a word of the course, or named in m (node story-check.js checks).
// The courses "English for German speakers" (en) and "for Hebrew speakers" (eh) read the same English stories with
// their own meanings.
(function (root) {
  const S = {};

  S.de = [
    // ---- beginner: one story per step, one series: Tom, Lina and their little dog, who tells it. Each step's words
    // carry the story; other words come where a natural sentence needs them (a tap teaches them).
    { id: 'b1', lvl: 0, step: 1, t: ['Wer bin ich?', 'Who am I?'], m: { tom: '', lina: '', berlin: '' }, s: [
      ['Das sind Tom und Lina.', 'This is Tom and Lina.'],
      ['Tom ist groß, und Lina ist auch groß.', 'Tom is tall, and Lina is tall too.'],
      ['Sie wohnen zusammen in Berlin.', 'They live together in Berlin.'],
      ['Und wer bin ich? Ich bin klein. Sehr klein.', 'And who am I? I am small. Very small.'],
      ['Ich habe vier Beine und eine schwarze Nase.', 'I have four legs and a black nose.'],
      ['Richtig: Ich bin der Hund!', 'That\'s right: I am the dog!']],
      q: ['Wer erzählt die Geschichte?', 'Who is telling the story?'], a: ['Der Hund.', 'Tom.', 'Lina.'], k: 'Hund' },
    { id: 'b2', lvl: 0, step: 2, t: ['Die Fahrkarte', 'The ticket'], m: { tom: '', lina: '', hamburg: '', weiß: 'wissen' }, s: [
      ['Heute fahren wir mit dem Zug nach Hamburg.', 'Today we are going to Hamburg by train.'],
      ['Am Bahnhof kauft Tom Kaffee und Brot, und Lina holt Wasser.', 'At the station Tom buys coffee and bread, and Lina gets water.'],
      ['Dann sucht Tom die Fahrkarte. Sie ist nicht in der Tasche!', 'Then Tom looks for the ticket. It is not in the bag!'],
      ['Ist sie im Hotel? Auf der Straße? In der Toilette? Nein.', 'Is it in the hotel? On the street? In the toilet? No.'],
      ['Ich sage nichts. Ich bin nur ein kleiner Hund.', 'I say nothing. I am only a little dog.'],
      ['Aber eins weiß ich: Fahrkarten schmecken sehr gut.', 'But I know one thing: tickets taste very good.']],
      q: ['Wo ist die Fahrkarte?', 'Where is the ticket?'], a: ['Der Hund hat sie gegessen.', 'Im Hotel.', 'Auf der Straße.'], k: 'Hund' },
    { id: 'b3', lvl: 0, step: 3, t: ['In der Tasche', 'In the bag'], m: { tom: '', lina: '', meine: 'mein' }, s: [
      ['Tom kauft eine neue Fahrkarte. Er ist nicht glücklich.', 'Tom buys a new ticket. He is not happy.'],
      ['Lina hat eine Idee: „Der Hund ist klein. Er kann in meine Tasche gehen!“', 'Lina has an idea: "The dog is small. He can go in my bag!"'],
      ['Also sitze ich im Zug in einer Tasche. Es ist dunkel und warm.', 'So I sit on the train in a bag. It is dark and warm.'],
      ['Niemand sieht mich. Super!', 'Nobody sees me. Great!'],
      ['Aber nach einer Stunde möchte ich nur noch eins: eine Toilette.', 'But after an hour I want only one thing: a toilet.'],
      ['Sofort!', 'Right now!']],
      q: ['Was möchte der Hund nach einer Stunde?', 'What does the dog want after an hour?'], a: ['Eine Toilette.', 'Brot.', 'Eine Fahrkarte.'], k: 'Toilette' },
    { id: 'b4', lvl: 0, step: 4, t: ['Ein teurer Hund', 'An expensive dog'], m: { tom: '', hamburg: '', teurer: 'teuer', meine: 'mein' }, s: [
      ['In Hamburg hat Tom noch zwanzig Euro.', 'In Hamburg Tom has twenty euros left.'],
      ['Zwei Kaffee kosten fünf Euro, und ein Brot kostet drei Euro.', 'Two coffees cost five euros, and a bread costs three euros.'],
      ['Dann kommt ein Mann: „Der Hund braucht auch eine Fahrkarte. Zehn Euro, bitte.“', 'Then a man comes: "The dog needs a ticket too. Ten euros, please."'],
      ['„Zehn Euro? Für so einen kleinen Hund?“, fragt Tom.', '"Ten euros? For such a small dog?" Tom asks.'],
      ['Jetzt hat Tom nur noch zwei Euro.', 'Now Tom has only two euros left.'],
      ['Und ich habe meine eigene Fahrkarte. Ich bin also ein teurer Hund!', 'And I have my own ticket. So I am an expensive dog!']],
      q: ['Wie viel Geld hat Tom am Ende?', 'How much money does Tom have at the end?'], a: ['Zwei Euro.', 'Zehn Euro.', 'Zwanzig Euro.'], k: 'zwei' },
    { id: 'b5', lvl: 0, step: 5, t: ['Wer hat den Kuchen gegessen?', 'Who ate the cake?'], m: { tom: '', lina: '' }, s: [
      ['Im Café bestellt Lina einen Tee mit Milch und ein Stück Kuchen.', 'At the café Lina orders a tea with milk and a piece of cake.'],
      ['Tom nimmt ein Bier. „Für mich keinen Kuchen, danke.“', 'Tom has a beer. "No cake for me, thanks."'],
      ['Dann geht Lina kurz zur Toilette.', 'Then Lina goes to the toilet for a moment.'],
      ['Dann ist sie wieder da, und der Teller ist leer.', 'Then she is back, and the plate is empty.'],
      ['Tom zeigt auf mich: „Das war der Hund!“', 'Tom points at me: "It was the dog!"'],
      ['Aber ich mag keinen Kuchen. Und Tom hat Kuchen im Bart.', 'But I do not like cake. And Tom has cake in his beard.']],
      q: ['Wer hat den Kuchen gegessen?', 'Who ate the cake?'], a: ['Tom.', 'Der Hund.', 'Lina.'], k: 'Tom' },
    { id: 'b6', lvl: 0, step: 6, t: ['Links, rechts, links', 'Left, right, left'], m: { tom: '', lina: '', meine: 'mein' }, s: [
      ['Wo ist unser Hotel? Tom sieht auf das Handy.', 'Where is our hotel? Tom looks at the phone.'],
      ['„Links, dann rechts, dann geradeaus. Es ist ganz nah!“', '"Left, then right, then straight ahead. It is very near!"'],
      ['Wir gehen links, rechts, links, rechts … eine ganze Stunde.', 'We go left, right, left, right … for a whole hour.'],
      ['Lina ist müde, und ich bin auch müde. Meine Beine sind kurz!', 'Lina is tired, and I am tired too. My legs are short!'],
      ['Endlich sehen wir das Hotel. Es ist direkt neben dem Bahnhof.', 'At last we see the hotel. It is right next to the station.'],
      ['Am Anfang waren wir nur zwei Minuten von dort.', 'At the start we were only two minutes from there.']],
      q: ['Wo ist das Hotel?', 'Where is the hotel?'], a: ['Neben dem Bahnhof.', 'Sehr weit.', 'Geradeaus.'], k: 'Bahnhof' },
    { id: 'b7', lvl: 0, step: 7, t: ['Sprechen Sie Hund?', 'Do you speak dog?'], m: { tom: '', lina: '', berlin: '', wuff: '', bisschen: 'ein bisschen', deutsch: '', englisch: '', meine: 'mein' }, s: [
      ['Im Hotel fragt eine Frau nach unseren Namen.', 'In the hotel a woman asks for our names.'],
      ['Tom sagt: „Ich bin Tom, und das ist Lina. Wir kommen aus Berlin.“', 'Tom says: "I am Tom, and this is Lina. We come from Berlin."'],
      ['Die Frau spricht nur ein bisschen Deutsch, und Tom spricht nur ein bisschen Englisch.', 'The woman speaks only a little German, and Tom speaks only a little English.'],
      ['Es ist schwierig. Dann sieht die Frau mich.', 'It is difficult. Then the woman sees me.'],
      ['Sie sagt leise: „Wuff?“ Und ich antworte: „Wuff!“', 'She says quietly: "Woof?" And I answer: "Woof!"'],
      ['Endlich spricht hier jemand meine Sprache!', 'At last someone here speaks my language!']],
      q: ['Welche Sprache sprechen die Frau und der Hund?', 'What language do the woman and the dog speak?'], a: ['Hund.', 'Englisch.', 'Deutsch.'], k: 'Hund' },
    { id: 'b8', lvl: 0, step: 8, t: ['Immer zwei Uhr', 'Always two o\'clock'], m: { tom: '', lina: '', wuff: '', morgen: 'morgen' }, s: [
      ['Am Abend sagt Tom: „Unser Zug fährt morgen um zehn Uhr. Wir dürfen nicht spät kommen!“', 'In the evening Tom says: "Our train leaves tomorrow at ten o\'clock. We must not be late!"'],
      ['In der Nacht schlafen alle. Nur ich nicht.', 'In the night everyone sleeps. Only I do not.'],
      ['Ich sehe auf die Uhr: Es ist zwei Uhr. Später sehe ich wieder: immer noch zwei Uhr.', 'I look at the clock: it is two o\'clock. Later I look again: still two o\'clock.'],
      ['Komisch … Ich mache: „Wuff! Wuff!“', 'Strange … I go: "Woof! Woof!"'],
      ['Tom ist sofort wach: „Warum? Es ist erst zwei Uhr!“', 'Tom is awake at once: "Why? It is only two o\'clock!"'],
      ['Aber draußen scheint die Sonne. Die Uhr ist kaputt, und es ist schon halb zehn!', 'But outside the sun is shining. The clock is broken, and it is already half past nine!']],
      q: ['Warum macht der Hund „Wuff“?', 'Why does the dog go "Woof"?'], a: ['Die Uhr ist kaputt.', 'Er hat Hunger.', 'Es ist Nacht.'], k: 'kaputt' },
    { id: 'b9', lvl: 0, step: 9, t: ['Billig!', 'Cheap!'], m: { tom: '', lina: '' }, s: [
      ['Tom braucht eine neue Uhr. Zum Glück ist das Geschäft neben dem Hotel offen.', 'Tom needs a new clock. Luckily the shop next to the hotel is open.'],
      ['„Was kostet diese Uhr?“ – „Zwanzig Euro.“ – „Das ist teuer!“', '"What does this clock cost?" – "Twenty euros." – "That is expensive!"'],
      ['„Und diese hier?“ – „Nur zwei Euro.“ – „Super, die kaufe ich!“', '"And this one here?" – "Only two euros." – "Great, I will buy it!"'],
      ['Tom ist sehr froh über die billige Uhr.', 'Tom is very pleased with the cheap clock.'],
      ['Auf dem Weg zum Bahnhof sieht Lina auf die Uhr. Es ist zwei Uhr.', 'On the way to the station Lina looks at the clock. It is two o\'clock.'],
      ['Fünf Minuten später ist es immer noch zwei Uhr.', 'Five minutes later it is still two o\'clock.']],
      q: ['Was ist das Problem mit der neuen Uhr?', 'What is the problem with the new clock?'], a: ['Sie ist auch kaputt.', 'Sie ist teuer.', 'Sie ist groß.'], k: 'kaputt' },
    { id: 'b10', lvl: 0, step: 10, t: ['Tschüss!', 'Bye!'], m: { tom: '', lina: '', wiedersehen: 'auf Wiedersehen', meine: 'mein', fährt: 'abfahren', ab: 'abfahren' }, s: [
      ['Wir sind gerade noch pünktlich am Zug. Hallo, Zug!', 'We get to the train just in time. Hello, train!'],
      ['Ein Mann sagt: „Die Fahrkarten, bitte.“ Tom zeigt zwei Fahrkarten.', 'A man says: "Tickets, please." Tom shows two tickets.'],
      ['„Und der Hund?“ Nein! Meine Fahrkarte habe ich heute Morgen gegessen.', '"And the dog?" No! I ate my ticket this morning.'],
      ['„Entschuldigung! Wir kaufen schnell noch eine!“, ruft Lina, und die beiden laufen schnell zurück.', '"Sorry! We will quickly buy another one!" Lina calls, and the two of them run back quickly.'],
      ['Dann gehen die Türen zu. Der Zug fährt ab, mit mir, aber ohne Tom und Lina.', 'Then the doors close. The train leaves, with me, but without Tom and Lina.'],
      ['Ich sehe aus dem Fenster: Tschüss! Auf Wiedersehen! Das wird eine tolle Reise.', 'I look out of the window: Bye! Goodbye! This is going to be a great trip.']],
      q: ['Wer sitzt am Ende im Zug?', 'Who is on the train at the end?'], a: ['Nur der Hund.', 'Tom und Lina.', 'Alle drei.'], k: 'Hund' },

    // ---- A1
    { id: 'a1-jonas', lvl: 1, t: ['Die Frau im Bus', 'The woman on the bus'], m: { jonas: '', münchen: '' }, s: [
      ['Jonas fährt einen Bus in München.', 'Jonas drives a bus in Munich.'],
      ['Jeden Morgen um sieben steigt eine alte Frau ein.', 'Every morning at seven an old woman gets on.'],
      ['Sie fährt bis zur letzten Haltestelle und dann wieder zurück. Sie steigt nie aus.', 'She rides to the last stop and then back again. She never gets off.'],
      ['Eines Tages ist Jonas krank, und ein Kollege fährt den Bus.', 'One day Jonas is ill, and a colleague drives the bus.'],
      ['Am nächsten Morgen sagt die Frau: „Gestern war es sehr langweilig. Niemand hat gesungen!“', 'The next morning the woman says: "Yesterday it was very boring. Nobody sang!"'],
      ['Jonas singt jeden Morgen im Bus. Für die Frau ist er ein Radio!', 'Jonas sings on the bus every morning. For the woman he is a radio!']],
      q: ['Warum fährt die Frau jeden Morgen mit dem Bus?', 'Why does the woman ride the bus every morning?'],
      a: ['Jonas singt.', 'Sie arbeitet in der Stadt.', 'Sie hat kein Auto.'], k: 'singt' },
    { id: 'a1-buero', lvl: 1, t: ['Wer trinkt meinen Kaffee?', 'Who is drinking my coffee?'], m: { lisa: '', steht: 'stehen' }, s: [
      ['Lisa arbeitet in einem Büro.', 'Lisa works in an office.'],
      ['Jeden Morgen macht sie einen Kaffee und stellt ihn in die Küche.', 'Every morning she makes a coffee and puts it in the kitchen.'],
      ['Um neun Uhr ist die Tasse leer. Jeden Tag!', 'At nine o\'clock the cup is empty. Every day!'],
      ['Lisa schreibt einen Zettel: „Bitte nicht trinken! Das ist mein Kaffee.“', 'Lisa writes a note: "Please do not drink! This is my coffee."'],
      ['Am nächsten Morgen ist die Tasse wieder leer. Auf dem Zettel steht:', 'The next morning the cup is empty again. On the note it says:'],
      ['„Danke, Lisa! Der Kaffee ist sehr gut. Dein Chef.“', '"Thanks, Lisa! The coffee is very good. Your boss."']],
      q: ['Wer trinkt Lisas Kaffee?', 'Who drinks Lisa\'s coffee?'], a: ['Ihr Chef.', 'Ihre Kollegin.', 'Niemand.'], k: 'Chef' },
    { id: 'a1-wohnung', lvl: 1, t: ['Hallo, Nachbarin!', 'Hello, neighbour!'], m: { felix: '', sara: '', bumm: '', nachbarin: 'Nachbar', ersten: 'erste' }, s: [
      ['Felix und Sara haben endlich eine neue Wohnung: hell, ruhig und nicht teuer.', 'Felix and Sara finally have a new flat: bright, quiet and not expensive.'],
      ['Am ersten Abend sehen sie fern. Plötzlich hören sie von nebenan: Bumm! Bumm! Bumm!', 'On the first evening they watch TV. Suddenly they hear from next door: Bang! Bang! Bang!'],
      ['„Wie nett!“, sagt Sara. „Die Nachbarin sagt Hallo.“ Und sie macht mit der Hand auch: Bumm, bumm, bumm.', '"How nice!" says Sara. "The neighbour is saying hello." And she goes bang, bang, bang with her hand too.'],
      ['Jetzt ist es jeden Abend so: Bumm, bumm, bumm von nebenan, und Sara macht Bumm, bumm, bumm zurück.', 'Now it is like that every evening: bang, bang, bang from next door, and Sara bangs back.'],
      ['Am Samstag sehen sie die Nachbarin im Supermarkt. Sara lacht: „Danke für das Hallo jeden Abend!“', 'On Saturday they see the neighbour in the supermarket. Sara laughs: "Thanks for the hello every evening!"'],
      ['Die Frau lacht nicht: „Hallo? Der Fernseher ist so laut! Und dann auch noch Bumm, bumm, bumm zurück!“', 'The woman does not laugh: "Hello? The TV is so loud! And then bang, bang, bang back on top of that!"']],
      q: ['Warum macht die Nachbarin „Bumm, bumm, bumm“?', 'Why does the neighbour go "bang, bang, bang"?'],
      a: ['Der Fernseher ist sehr laut.', 'Sie sagt Hallo.', 'Sie möchte Kaffee.'], k: 'laut' },
    { id: 'a1-arzt', lvl: 1, t: ['Ein müder Arzt', 'A tired doctor'], m: { max: '', bergstraße: '', aus: 'aussehen', an: 'ansehen', sie: 'Sie', ihnen: 'Sie', ersten: 'erste' }, s: [
      ['Max ist seit einer Woche sehr müde, und der Kopf tut ihm weh.', 'Max has been very tired for a week, and his head hurts.'],
      ['Also geht er zum Arzt. Der Arzt sieht auch sehr müde aus.', 'So he goes to the doctor. The doctor looks very tired too.'],
      ['„Wie lange schlafen Sie in der Nacht?“ – „Nur vier Stunden. Ich spiele jede Nacht bis zwei Uhr Gitarre.“', '"How long do you sleep at night?" – "Only four hours. I play the guitar every night until two o\'clock."'],
      ['Der Arzt sieht ihn lange an. „Und wo wohnen Sie?“', 'The doctor looks at him for a long time. "And where do you live?"'],
      ['„In der Bergstraße, im ersten Stock.“ – „Interessant. Ich wohne direkt über Ihnen.“', '"On Bergstraße, on the first floor." – "Interesting. I live right above you."'],
      ['„Mein Rezept: keine Gitarre nach zehn Uhr. Dann schlafen wir beide wieder gut.“', '"My prescription: no guitar after ten o\'clock. Then we will both sleep well again."']],
      q: ['Warum ist der Arzt so müde?', 'Why is the doctor so tired?'],
      a: ['Max spielt in der Nacht Gitarre.', 'Er arbeitet zu viel.', 'Er ist krank.'], k: 'Gitarre' },
    { id: 'a1-markt', lvl: 1, t: ['Nur ein Apfel', 'Just one apple'], m: { karl: '', mia: '', berg: '', 'äpfel': 'Apfel', steht: 'stehen' }, s: [
      ['Jeden Samstag geht Opa Karl auf den Markt.', 'Every Saturday Grandpa Karl goes to the market.'],
      ['Er kauft immer nur einen Apfel bei Frau Berg. Aber er bleibt eine ganze Stunde.', 'He always buys just one apple from Mrs Berg. But he stays a whole hour.'],
      ['Die kleine Mia fragt: „Opa, warum kaufst du nicht zehn Äpfel?“', 'Little Mia asks: "Grandpa, why don\'t you buy ten apples?"'],
      ['Opa lacht: „Dann muss ich erst in zehn Tagen wieder auf den Markt. Und so lange sehe ich Frau Berg nicht!“', 'Grandpa laughs: "Then I would not have to go back to the market for ten days. And all that time I would not see Mrs Berg!"'],
      ['Am nächsten Samstag hat Frau Berg ein neues Schild.', 'The next Saturday Mrs Berg has a new sign.'],
      ['Dort steht: „Äpfel: nur einer pro Person. Für Karl: ein Apfel und ein Kaffee, heute um vier?“', 'It says: "Apples: only one per person. For Karl: one apple and one coffee, today at four?"']],
      q: ['Warum kauft Opa Karl nur einen Apfel?', 'Why does Grandpa Karl buy only one apple?'],
      a: ['Er möchte Frau Berg jede Woche sehen.', 'Er hat wenig Geld.', 'Er mag keine Äpfel.'], k: 'sehen' },
    { id: 'a1-geburtstag', lvl: 1, t: ['Die falsche Tür', 'The wrong door'], m: { paul: '', pauls: '', weber: '', ruft: 'anrufen', an: 'anrufen', macht: 'aufmachen', auf: 'aufmachen' }, s: [
      ['Heute wird Paul dreißig. Aber niemand ruft an, und niemand schreibt.', 'Today Paul turns thirty. But nobody calls, and nobody writes.'],
      ['Am Abend sitzt er allein in der Küche und isst ein Brot.', 'In the evening he sits alone in the kitchen and eats a piece of bread.'],
      ['Plötzlich hört er Musik in der Wohnung nebenan. Viele Leute singen und lachen.', 'Suddenly he hears music in the flat next door. Lots of people are singing and laughing.'],
      ['Paul geht nach nebenan. Die alte Frau Weber macht die Tür auf, mit einem Stück Kuchen in der Hand.', 'Paul goes next door. Old Mrs Weber opens the door, with a piece of cake in her hand.'],
      ['Hinter der Frau stehen alle Freunde von Paul, mit Blumen und Geschenken. Sie sehen Paul und werden rot.', 'Behind the woman stand all of Paul\'s friends, with flowers and presents. They see Paul and go red.'],
      ['Frau Weber lacht: „Komm rein, Paul! Ich habe erst im Mai Geburtstag, aber die Party ist super!“', 'Mrs Weber laughs: "Come in, Paul! My birthday is not until May, but the party is great!"']],
      q: ['Wo feiern Pauls Freunde?', 'Where are Paul\'s friends celebrating?'],
      a: ['Bei der Nachbarin.', 'In Pauls Küche.', 'Im Café.'], k: 'Nachbarin' },

    // ---- A2
    { id: 'a2-zug', lvl: 2, t: ['Der Mann im Café', 'The man in the café'], m: { lena: '', lenas: '', hamburg: '', kam: 'kommen', 'saß': 'sitzen', fuhr: 'abfahren', ab: 'abfahren' }, s: [
      ['Letzten Montag hatte Lena ein wichtiges Gespräch für einen neuen Job in Hamburg.', 'Last Monday Lena had an important interview for a new job in Hamburg.'],
      ['Natürlich hat sie an diesem Morgen bis neun geschlafen.', 'Of course that morning she slept until nine.'],
      ['Sie kam zum Bahnhof, und der Zug fuhr gerade ab.', 'She got to the station, and the train was just leaving.'],
      ['Der nächste Zug kam erst eine Stunde später, also ist sie ins Café gegangen.', 'The next train only came an hour later, so she went to the café.'],
      ['Dort saß ein Mann, der den Zug auch verpasst hatte, und sie haben lange geredet.', 'A man was sitting there who had also missed the train, and they talked for a long time.'],
      ['„Mein neuer Chef ist wahrscheinlich furchtbar langweilig“, sagte Lena. Der Mann hat laut gelacht.', '"My new boss is probably terribly boring," Lena said. The man laughed out loud.'],
      ['Um zwei Uhr war sie endlich in der Firma. Hinter dem Tisch saß der Mann aus dem Café.', 'At two o\'clock she was finally at the company. Behind the desk sat the man from the café.']],
      q: ['Wer war der Mann im Café?', 'Who was the man in the café?'],
      a: ['Lenas neuer Chef.', 'Ein alter Freund.', 'Der Fahrer vom Zug.'], k: 'Chef' },
    { id: 'a2-job', lvl: 2, t: ['Der erste Tag', 'The first day'], m: { ben: '', köln: '', bens: '', kam: 'kommen', chefin: 'Chef', sie: 'Sie', erster: 'erste', morgen: 'morgen' }, s: [
      ['Am Montag war Bens erster Tag in einer neuen Firma in Köln.', 'On Monday it was Ben\'s first day at a new company in Cologne.'],
      ['Er war sehr nervös, aber alle waren super nett.', 'He was very nervous, but everyone was really nice.'],
      ['Die Kollegen haben ihm Kaffee gebracht, den Computer erklärt und sogar einen Kuchen gekauft.', 'The colleagues brought him coffee, explained the computer and even bought a cake.'],
      ['Ben hat den ganzen Tag fleißig gearbeitet und ist erst um sieben nach Hause gegangen.', 'Ben worked hard all day and did not go home until seven.'],
      ['Am Abend kam die Chefin zu ihm: „Sie arbeiten wirklich gut. Aber wer sind Sie eigentlich?“', 'In the evening the boss came to him: "You really work well. But who are you, actually?"'],
      ['Ben war im falschen Stock. Die richtige Firma war einen Stock weiter unten, und dort hatten alle den ganzen Tag auf ihn gewartet.', 'Ben was on the wrong floor. The right company was one floor further down, and everyone there had waited for him all day.'],
      ['Die Chefin hat gelacht: „Kommen Sie morgen wieder. Wir bezahlen mehr.“', 'The boss laughed: "Come back tomorrow. We pay more."']],
      q: ['Warum fragt die Chefin „Wer sind Sie?“', 'Why does the boss ask "Who are you?"'],
      a: ['Ben war in der falschen Firma.', 'Ben war zu spät.', 'Ben hat nicht gearbeitet.'], k: 'falschen' },
    { id: 'a2-meer', lvl: 2, t: ['Wo ist das Meer?', 'Where is the sea?'], m: { nordsee: '', stand: 'stehen', meine: 'mein', ersten: 'erste' }, s: [
      ['Im Sommer sind wir zum ersten Mal an die Nordsee gefahren.', 'In summer we went to the North Sea for the first time.'],
      ['Im Internet stand: „Schöne Wohnung für die Ferien, direkt am Meer“.', 'On the internet it said: "Lovely holiday flat, right by the sea".'],
      ['Aber dort war kein Wasser, nur Strand, so weit wir sehen konnten.', 'But there was no water there, only beach, as far as we could see.'],
      ['Meine kleine Schwester fragte: „Wer hat das Meer getrunken?“', 'My little sister asked: "Who drank the sea?"'],
      ['Mein Vater war wütend und wollte sofort das Geld zurück.', 'My father was furious and wanted the money back at once.'],
      ['Dann hat er das Auto unten am Strand geparkt, denn dort war niemand.', 'Then he parked the car down on the beach, because nobody was there.'],
      ['Am nächsten Morgen war das Meer wieder da. Und unser Auto stand im Wasser.', 'The next morning the sea was back. And our car was standing in the water.']],
      q: ['Wo war das Auto am nächsten Morgen?', 'Where was the car the next morning?'],
      a: ['Im Meer.', 'Vor dem Haus.', 'Auf der Straße.'], k: 'Meer' },
    { id: 'a2-umzug', lvl: 2, t: ['Unter dem Dach', 'Up under the roof'], m: { julia: '', julias: '', 'stühle': 'Stuhl', lagen: 'liegen', kam: 'kommen', sagten: 'sagen', nachbarin: 'Nachbar', sie: 'Sie' }, s: [
      ['Letzten Samstag ist Julia umgezogen, in eine Wohnung ganz oben unter dem Dach.', 'Last Saturday Julia moved, into a flat right at the top, under the roof.'],
      ['„Leider gibt es keinen Aufzug“, hatte der Vermieter gesagt.', '"Unfortunately there is no lift," the landlord had said.'],
      ['Also haben Julias Freunde sechs Stunden lang Taschen, Stühle und ein großes, altes Sofa nach oben gebracht.', 'So Julia\'s friends took bags, chairs and a big old sofa upstairs for six hours.'],
      ['Am Abend lagen alle auf dem Sofa und konnten nicht mehr aufstehen.', 'In the evening everyone lay on the sofa and could not get up any more.'],
      ['Da kam die Nachbarin mit einem Kuchen: „Willkommen! Aber warum haben Sie nicht den Aufzug genommen?“', 'Then the neighbour came by with a cake: "Welcome! But why did you not take the lift?"'],
      ['„Welchen Aufzug?“ – „Den hinter dem Haus. Der ist neu, seit Montag.“', '"What lift?" – "The one behind the house. It is new, since Monday."'],
      ['Die Freunde sagten lange nichts. Die Pizza hat am Abend natürlich Julia bezahlt.', 'For a long time her friends said nothing. Of course Julia paid for the pizza that evening.']],
      q: ['Was haben Julia und die Freunde nicht gewusst?', 'What did Julia and the friends not know?'],
      a: ['Es gibt einen Aufzug.', 'Die Nachbarin hat einen Kuchen.', 'Die Wohnung ist teuer.'], k: 'Aufzug' }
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
    // ---- beginner: one story per step, one series: Ron, Noa and their little dog, who tells it. Each step's words
    // carry the story; other words come where a natural sentence needs them (a tap teaches them).
    { id: 'b1', lvl: 0, step: 1, t: ['מי אני?', 'Who am I?'], m: { 'רון': '', 'נועה': '', 'ונועה': '', 'בתל': '', 'אביב': '', 'גבוהה': 'גבוה', 'רגליים': 'רגל' }, s: [
      ['זה רון, וזאת נועה.', 'This is Ron, and this is Noa.'],
      ['רון גבוה, ונועה גם גבוהה.', 'Ron is tall, and Noa is tall too.'],
      ['הם גרים ביחד בתל אביב.', 'They live together in Tel Aviv.'],
      ['ומי אני? אני נמוך. מאוד נמוך.', 'And who am I? I am short. Very short.'],
      ['יש לי ארבע רגליים ואף שחור.', 'I have four legs and a black nose.'],
      ['נכון: אני הכלב!', 'That\'s right: I am the dog!']],
      q: ['מי מספר את הסיפור?', 'Who is telling the story?'], a: ['הכלב.', 'רון.', 'נועה.'], k: 'כלב' },
    { id: 'b2', lvl: 0, step: 2, t: ['הכרטיס', 'The ticket'], m: { 'רון': '', 'ונועה': '', 'לחיפה': '', 'לכרטיסים': 'כרטיס', 'במלון': 'מלון~malon', 'קונה': 'לקנות' }, s: [
      ['היום אנחנו נוסעים ברכבת לחיפה.', 'Today we are going to Haifa by train.'],
      ['בתחנה רון קונה קפה ולחם, ונועה מביאה מים.', 'At the station Ron buys coffee and bread, and Noa brings water.'],
      ['ואז רון מחפש את הכרטיס. הוא לא בתיק!', 'Then Ron looks for the ticket. It is not in the bag!'],
      ['אולי במלון? ברחוב? בשירותים? לא.', 'Maybe in the hotel? On the street? In the toilet? No.'],
      ['אני לא אומר כלום. אני רק כלב קטן.', 'I say nothing. I am only a little dog.'],
      ['אבל דבר אחד אני יודע: לכרטיסים יש טעם טוב מאוד.', 'But I know one thing: tickets taste very good.']],
      q: ['איפה הכרטיס?', 'Where is the ticket?'], a: ['הכלב אכל אותו.', 'במלון.', 'ברחוב.'], k: 'כלב' },
    { id: 'b3', lvl: 0, step: 3, t: ['בתיק', 'In the bag'], m: { 'רון': '', 'לנועה': '', 'חדש': 'חדש', 'קונה': 'לקנות', 'וחם': 'חם', 'אף': 'אף אחד', 'אחד': 'אף אחד' }, s: [
      ['רון קונה כרטיס חדש. הוא לא שמח.', 'Ron buys a new ticket. He is not happy.'],
      ['לנועה יש רעיון: "הכלב קטן. הוא יכול להיכנס לתיק שלי!"', 'Noa has an idea: "The dog is small. He can get into my bag!"'],
      ['אז אני יושב ברכבת בתוך תיק. חושך וחם.', 'So I sit on the train inside a bag. It is dark and warm.'],
      ['אף אחד לא רואה אותי. מצוין!', 'Nobody sees me. Excellent!'],
      ['אבל אחרי שעה אני רוצה רק דבר אחד: שירותים.', 'But after an hour I want only one thing: a toilet.'],
      ['ועכשיו!', 'And right now!']],
      q: ['מה הכלב רוצה אחרי שעה?', 'What does the dog want after an hour?'], a: ['שירותים.', 'לחם.', 'כרטיס.'], k: 'שירותים' },
    { id: 'b4', lvl: 0, step: 4, t: ['כלב יקר', 'An expensive dog'], m: { 'רון': '', 'לרון': '', 'בחיפה': '', 'נשארו': 'להישאר', 'שקלים': 'שקל' }, s: [
      ['בחיפה נשארו לרון עשרים שקל.', 'In Haifa Ron has twenty shekels left.'],
      ['שני קפה עולים עשר שקל, ולחם עולה שלוש שקל.', 'Two coffees cost ten shekels, and bread costs three shekels.'],
      ['ואז בא איש: "גם הכלב צריך כרטיס. חמש שקל, בבקשה."', 'Then a man comes: "The dog needs a ticket too. Five shekels, please."'],
      ['"חמש שקל? בשביל כלב כל כך קטן?" שואל רון.', '"Five shekels? For such a small dog?" Ron asks.'],
      ['עכשיו נשארו לרון רק שני שקלים.', 'Now Ron has only two shekels left.'],
      ['ואני? יש לי כרטיס משלי. אז אני כלב יקר!', 'And me? I have my own ticket. So I am an expensive dog!']],
      q: ['כמה כסף נשאר לרון בסוף?', 'How much money does Ron have left at the end?'], a: ['שני שקלים.', 'חמש שקל.', 'עשרים שקל.'], k: 'שני' },
    { id: 'b5', lvl: 0, step: 5, t: ['מי אכל את העוגה?', 'Who ate the cake?'], m: { 'רון': '', 'נועה': '', 'ולרון': '', 'ריקה': 'ריק', 'הצלחת': 'צלחת', 'מראה': 'להראות' }, s: [
      ['בבית הקפה נועה מזמינה תה עם חלב ועוגה.', 'At the café Noa orders tea with milk and cake.'],
      ['רון לוקח מיץ. "בלי עוגה בשבילי, תודה."', 'Ron has juice. "No cake for me, thanks."'],
      ['ואז נועה הולכת רגע לשירותים.', 'Then Noa goes to the toilet for a moment.'],
      ['כשהיא חוזרת, הצלחת ריקה.', 'When she comes back, the plate is empty.'],
      ['רון מראה עליי: "זה הכלב!"', 'Ron points at me: "It was the dog!"'],
      ['אבל אני לא אוהב עוגה. ולרון יש עוגה על הזקן.', 'But I do not like cake. And Ron has cake on his beard.']],
      q: ['מי אכל את העוגה?', 'Who ate the cake?'], a: ['רון.', 'הכלב.', 'נועה.'], k: 'רון' },
    { id: 'b6', lvl: 0, step: 6, t: ['שמאלה, ימינה, שמאלה', 'Left, right, left'], m: { 'רון': '', 'נועה': '', 'עייפה': 'עייף', 'רגליים': 'רגל', 'קצרות': 'קצר', 'היינו': 'להיות', 'דקות': 'דקה', 'המלון': 'מלון~malon', 'אחר': 'אחר כך', 'כך': 'אחר כך', 'סוף': 'סוף סוף' }, s: [
      ['איפה המלון שלנו? רון מסתכל בטלפון.', 'Where is our hotel? Ron looks at the phone.'],
      ['"שמאלה, אחר כך ימינה, ואז ישר. זה קרוב מאוד!"', '"Left, then right, and then straight ahead. It is very near!"'],
      ['אנחנו הולכים שמאלה, ימינה, שמאלה, ימינה... שעה שלמה.', 'We go left, right, left, right... a whole hour.'],
      ['נועה עייפה, וגם אני עייף. יש לי רגליים קצרות!', 'Noa is tired, and I am tired too. I have short legs!'],
      ['סוף סוף אנחנו רואים את המלון. הוא בדיוק ליד התחנה.', 'At last we see the hotel. It is right next to the station.'],
      ['בהתחלה היינו רק שתי דקות משם.', 'At the start we were only two minutes from there.']],
      q: ['איפה המלון?', 'Where is the hotel?'], a: ['ליד התחנה.', 'רחוק מאוד.', 'ישר.'], k: 'תחנה' },
    { id: 'b7', lvl: 0, step: 7, t: ['את מדברת כלבית?', 'Do you speak dog?'], m: { 'רון': '', 'נועה': '', 'מתל': '', 'אביב': '', 'הב': '', 'כלבית': '', 'ורון': '', 'במלון': 'מלון~malon', 'מדבר': 'לדבר', 'עונה': 'לענות', 'סוף': 'סוף סוף' }, s: [
      ['במלון אישה שואלת איך קוראים לנו.', 'In the hotel a woman asks what our names are.'],
      ['רון אומר: "אני רון, וזאת נועה. אנחנו באים מתל אביב."', 'Ron says: "I am Ron, and this is Noa. We come from Tel Aviv."'],
      ['האישה מדברת רק קצת עברית, ורון מדבר רק קצת אנגלית.', 'The woman speaks only a little Hebrew, and Ron speaks only a little English.'],
      ['קשה. ואז האישה רואה אותי.', 'It is hard. Then the woman sees me.'],
      ['היא אומרת בשקט: "הב?" ואני עונה: "הב!"', 'She says quietly: "Woof?" And I answer: "Woof!"'],
      ['סוף סוף מישהו פה מדבר בשפה שלי!', 'At last someone here speaks my language!']],
      q: ['באיזו שפה האישה והכלב מדברים?', 'What language do the woman and the dog speak?'], a: ['בשפה של כלבים.', 'באנגלית.', 'בעברית.'], k: 'כלב' },
    { id: 'b8', lvl: 0, step: 8, t: ['תמיד שתיים', 'Always two'], m: { 'רון': '', 'הב': '', 'קרה': 'לקרות', 'אחר': 'אחר כך', 'כך': 'אחר כך' }, s: [
      ['בערב רון אומר: "הרכבת שלנו יוצאת מחר בעשר בבוקר. אסור לנו לאחר!"', 'In the evening Ron says: "Our train leaves tomorrow at ten in the morning. We must not be late!"'],
      ['בלילה כולם ישנים. רק אני לא.', 'At night everyone is asleep. Only I am not.'],
      ['אני מסתכל בשעון: השעה שתיים. אחר כך אני מסתכל שוב: עדיין שתיים.', 'I look at the clock: it is two. Later I look again: still two.'],
      ['מוזר... אני עושה: "הב! הב!"', 'Strange... I go: "Woof! Woof!"'],
      ['רון מתעורר: "מה קרה? השעה רק שתיים!"', 'Ron wakes up: "What happened? It is only two!"'],
      ['אבל בחוץ יש שמש. השעון שבור, וכבר תשע וחצי!', 'But outside the sun is shining. The clock is broken, and it is already half past nine!']],
      q: ['למה הכלב עושה "הב"?', 'Why does the dog go "woof"?'], a: ['השעון שבור.', 'הוא רעב.', 'זה לילה.'], k: 'שבור' },
    { id: 'b9', lvl: 0, step: 9, t: ['לא יקר!', 'Not expensive!'], m: { 'רון': '', 'נועה': '', 'פתוחה': 'פתוח', 'שקלים': 'שקל', 'דקות': 'דקה', 'המלון': 'מלון~malon', 'חדש': 'חדש', 'החדש': 'חדש', 'מהשעון': 'שעון', 'קונה': 'לקנות', 'אחר': 'אחר כך', 'כך': 'אחר כך' }, s: [
      ['רון צריך שעון חדש. יש לנו מזל: החנות ליד המלון פתוחה.', 'Ron needs a new clock. We are lucky: the shop next to the hotel is open.'],
      ['"כמה עולה השעון הזה?" – "עשרים שקל." – "זה יקר!"', '"How much is this clock?" – "Twenty shekels." – "That is expensive!"'],
      ['"והקטן הזה?" – "רק שני שקלים." – "מצוין, אני קונה!"', '"And this small one?" – "Only two shekels." – "Excellent, I will buy it!"'],
      ['רון מאוד מרוצה מהשעון החדש.', 'Ron is very pleased with the new clock.'],
      ['בדרך לתחנה נועה מסתכלת בשעון. השעה שתיים.', 'On the way to the station Noa looks at the clock. It is two.'],
      ['חמש דקות אחר כך השעה עדיין שתיים.', 'Five minutes later it is still two.']],
      q: ['מה הבעיה עם השעון החדש?', 'What is the problem with the new clock?'], a: ['גם הוא שבור.', 'הוא יקר.', 'הוא גדול.'], k: 'שבור' },
    { id: 'b10', lvl: 0, step: 10, t: ['להתראות!', 'Goodbye!'], m: { 'רון': '', 'נועה': '', 'ונועה': '', 'כרטיסים': 'כרטיס', 'הדלתות': 'דלת', 'נסגרות': 'לסגור', 'יהיה': 'להיות', 'מראה': 'להראות' }, s: [
      ['אנחנו מגיעים לרכבת בדיוק בזמן. שלום, רכבת!', 'We get to the train just in time. Hello, train!'],
      ['איש אומר: "כרטיסים, בבקשה." רון מראה שני כרטיסים.', 'A man says: "Tickets, please." Ron shows two tickets.'],
      ['"והכלב?" לא! את הכרטיס שלי אכלתי הבוקר.', '"And the dog?" No! I ate my ticket this morning.'],
      ['"סליחה! אנחנו קונים עוד אחד מהר!" קוראת נועה, והם רצים בחזרה.', '"Sorry! We will quickly buy another one!" Noa calls, and they run back.'],
      ['ואז הדלתות נסגרות. הרכבת יוצאת, איתי, אבל בלי רון ונועה.', 'Then the doors close. The train leaves, with me, but without Ron and Noa.'],
      ['אני מסתכל מהחלון: שלום! להתראות! זה יהיה טיול נהדר.', 'I look out of the window: Bye! See you! This is going to be a great trip.']],
      q: ['מי ברכבת בסוף?', 'Who is on the train at the end?'], a: ['רק הכלב.', 'רון ונועה.', 'שלושתם.'], k: 'כלב' },

    // ---- A1
    { id: 'a1-nahag', lvl: 1, t: ['האישה באוטובוס', 'The woman on the bus'], m: { 'יוסי': '', 'חיפה': '', 'בחיפה': '', 'זקנה': 'זקן~zaken', 'האחרונה': 'אחרון', 'היה': 'להיות', 'אף': 'אף פעם', 'פעם': 'אף פעם', 'משעמם': 'משועמם' }, s: [
      ['יוסי נהג אוטובוס בחיפה.', 'Yossi is a bus driver in Haifa.'],
      ['כל בוקר בשבע עולה לאוטובוס אישה זקנה.', 'Every morning at seven an old woman gets on the bus.'],
      ['היא נוסעת עד התחנה האחרונה, ואז חוזרת. היא אף פעם לא יורדת.', 'She rides to the last stop, and then comes back. She never gets off.'],
      ['יום אחד יוסי חולה, וחבר שלו נוהג באוטובוס.', 'One day Yossi is ill, and a friend of his drives the bus.'],
      ['יום אחרי, האישה אומרת: "אתמול היה לי משעמם מאוד."', 'The next day the woman says: "Yesterday I was very bored."'],
      ['"אתה שר כל בוקר באוטובוס. זה הרדיו שלי!"', '"You sing on the bus every morning. That is my radio!"']],
      q: ['למה האישה נוסעת כל בוקר באוטובוס?', 'Why does the woman ride the bus every morning?'],
      a: ['כי יוסי שר.', 'כי היא עובדת בעיר.', 'כי אין לה מכונית.'], k: 'שר' },
    { id: 'a1-kafe', lvl: 1, t: ['מי שותה לי את הקפה?', 'Who is drinking my coffee?'], m: { 'מיכל': '', 'ריקה': 'ריק', 'כתב': 'לכתוב' }, s: [
      ['מיכל עובדת במשרד.', 'Michal works in an office.'],
      ['כל בוקר היא מכינה כוס קפה ושמה את הכוס במטבח.', 'Every morning she makes a cup of coffee and puts the cup in the kitchen.'],
      ['בתשע הכוס ריקה. כל יום!', 'At nine the cup is empty. Every day!'],
      ['מיכל כותבת פתק: "בבקשה לא לשתות! זה הקפה שלי."', 'Michal writes a note: "Please do not drink! This is my coffee."'],
      ['יום אחרי, הכוס שוב ריקה. ועל הפתק מישהו כתב:', 'The next day the cup is empty again. And on the note someone has written:'],
      ['"תודה, מיכל! הקפה טוב מאוד. המנהל שלך."', '"Thanks, Michal! The coffee is very good. Your manager."']],
      q: ['מי שותה את הקפה של מיכל?', 'Who drinks Michal\'s coffee?'], a: ['המנהל שלה.', 'חברה מהעבודה.', 'אף אחד.'], k: 'מנהל' },
    { id: 'a1-dira', lvl: 1, t: ['הדירה החדשה', 'The new flat'], m: { 'אורי': '', 'דנה': '', 'ודנה': '', 'מיצי': '', 'בירושלים': '', 'חדשה': 'חדש', 'ושקטה': 'שקט', 'גדולה': 'גדול', 'וחתולה': 'חתול', 'חתולה': 'חתול', 'אצלנו': 'אצל', 'ישנים': 'לישון', 'הדירה': 'דירה', 'ושכר': 'שכר דירה', 'שכר': 'שכר דירה', 'לחדר': 'חדר שנה', 'השינה': 'חדר שנה', 'שנים': 'שנה' }, s: [
      ['אורי ודנה עוברים לדירה חדשה בירושלים.', 'Uri and Dana are moving into a new flat in Jerusalem.'],
      ['הדירה יפה ושקטה, יש מרפסת גדולה, ושכר הדירה לא יקר.', 'The flat is nice and quiet, there is a big balcony, and the rent is not expensive.'],
      ['בערב הראשון מישהו מצלצל בדלת.', 'On the first evening someone rings at the door.'],
      ['דנה פותחת, וחתולה גדולה נכנסת, הולכת לחדר השינה ועולה על המיטה.', 'Dana opens, and a big cat walks in, goes to the bedroom and gets onto the bed.'],
      ['אורי רץ לשכן: "יש אצלנו חתולה!"', 'Uri runs to the neighbour: "There is a cat in our place!"'],
      ['"זאת מיצי. היא גרה בדירה הזאת כבר עשר שנים. היא באה עם הדירה."', '"That is Mitzi. She has lived in that flat for ten years. She comes with the flat."'],
      ['עכשיו אורי ודנה ישנים על הספה. מיצי לא משלמת שכר דירה, אבל המיטה שלה.', 'Now Uri and Dana sleep on the sofa. Mitzi does not pay rent, but the bed is hers.']],
      q: ['מי ישנה עכשיו במיטה?', 'Who sleeps in the bed now?'], a: ['החתולה מיצי.', 'אורי ודנה.', 'השכן.'], k: 'חתולה' },
    { id: 'a1-rofe', lvl: 1, t: ['הכול כואב', 'Everything hurts'], m: { 'אבי': '', 'שבורה': 'שבור', 'ברגל': 'רגל', 'תראה': 'להראות' }, s: [
      ['אבי הולך לרופא. הוא לא מרגיש טוב.', 'Avi goes to the doctor. He does not feel well.'],
      ['"דוקטור, הכול כואב לי!"', '"Doctor, everything hurts!"'],
      ['"אני נוגע בראש – כואב. אני נוגע בבטן – כואב."', '"I touch my head: it hurts. I touch my stomach: it hurts."'],
      ['"אני נוגע ברגל – גם כואב! מה יש לי?"', '"I touch my leg: that hurts too! What do I have?"'],
      ['הרופא חושב רגע ואומר: "תראה לי את היד שלך, בבקשה."', 'The doctor thinks for a moment and says: "Show me your hand, please."'],
      ['"הראש בסדר, הבטן בסדר, והרגל בסדר. האצבע שלך שבורה."', '"Your head is fine, your stomach is fine, and your leg is fine. Your finger is broken."']],
      q: ['מה באמת כואב לאבי?', 'What really hurts Avi?'], a: ['האצבע שלו.', 'הראש שלו.', 'הבטן שלו.'], k: 'אצבע' },
    { id: 'a1-shuk', lvl: 1, t: ['יום שישי בשוק', 'Friday at the market'], m: { 'רינה': '', 'עגבניות': 'עגבנייה', 'אצלי': 'אצל', 'שישי': 'יום שישי', 'קונה': 'לקנות' }, s: [
      ['יום שישי בבוקר, והשוק מלא אנשים.', 'It is Friday morning, and the market is full of people.'],
      ['רינה רוצה עגבניות. "כמה עולה קילו?" היא שואלת.', 'Rina wants tomatoes. "How much is a kilo?" she asks.'],
      ['"עשר שקל," אומר המוכר.', '"Ten shekels," says the seller.'],
      ['"עשר? זה יקר! שם, אצל המוכר השני, זה רק שש שקל."', '"Ten? That is expensive! Over there, at the other seller\'s, it is only six shekels."'],
      ['"אז למה את לא קונה שם?"', '"So why don\'t you buy there?"'],
      ['"כי היום אין לו עגבניות."', '"Because today he has no tomatoes."'],
      ['המוכר צוחק: "גברת, כשאין לי עגבניות, אצלי זה ארבע שקל!"', 'The seller laughs: "Lady, when I have no tomatoes, at my place it is four shekels!"']],
      q: ['למה רינה לא קונה אצל המוכר השני?', 'Why doesn\'t Rina buy from the other seller?'], a: ['אין לו עגבניות.', 'הוא יקר מדי.', 'הוא לא נחמד.'], k: 'עגבניות' },
    { id: 'a1-yomuledet', lvl: 1, t: ['הפתעה!', 'Surprise!'], m: { 'גל': '', 'ההולדת': 'יום הולדת', 'הודעות': 'הודעה', 'טלפונים': 'טלפון', 'עשרה': 'עשר', 'חברים': 'חבר', 'גדולה': 'גדול', 'ועליה': 'על', 'כתוב': 'לכתוב', 'ישנים': 'לישון', 'ישנה': 'לישון', 'אף': 'אף אחד', 'אחד': 'אף אחד', 'מאמין': 'להאמין' }, s: [
      ['היום יום ההולדת של גל. הוא בן שלושים.', 'Today is Gal\'s birthday. He is thirty.'],
      ['אבל אף אחד לא זוכר. אין הודעות, אין טלפונים, אפילו אמא שלו לא מתקשרת.', 'But nobody remembers. No messages, no calls, not even his mother phones.'],
      ['בערב גל חוזר הביתה עצוב ועייף. הבית חשוך ושקט.', 'In the evening Gal comes home sad and tired. The house is dark and quiet.'],
      ['הוא לא מדליק את האור והולך לישון.', 'He does not turn on the light and goes to bed.'],
      ['בבוקר הוא נכנס לסלון ולא מאמין.', 'In the morning he walks into the living room and cannot believe it.'],
      ['עשרה חברים ישנים על הספה ועל הרצפה, ואמא שלו ישנה על כיסא.', 'Ten friends are asleep on the sofa and on the floor, and his mother is asleep on a chair.'],
      ['על השולחן יש עוגה גדולה, ועליה כתוב: "הפתעה!"', 'On the table there is a big cake, and on it is written: "Surprise!"']],
      q: ['למה אף אחד לא אמר "הפתעה" בערב?', 'Why did nobody say "Surprise" in the evening?'], a: ['גל לא הדליק את האור.', 'כולם שכחו.', 'החברים באו בבוקר.'], k: 'אור' },

    // ---- A2
    { id: 'a2-rakevet', lvl: 2, t: ['ברגע האחרון', 'At the last moment'], m: { 'עומר': '', 'לעומר': '', 'נהריה': '', 'בחיפה': '', 'בתל': '', 'תל': '', 'אביב': '', 'הייתה': 'להיות', 'חשובה': 'חשוב', 'והדלתות': 'דלת', 'התחילו': 'להתחיל', 'להיסגר': 'לסגור', 'צחקו': 'לצחוק', 'אכל': 'לאכול', 'נוסעים': 'נוסע' }, s: [
      ['בשבוע שעבר הייתה לעומר פגישה חשובה בתל אביב, בתשע בבוקר.', 'Last week Omer had an important meeting in Tel Aviv, at nine in the morning.'],
      ['הטלפון לא צלצל, והוא קם מאוחר.', 'The phone did not ring, and he got up late.'],
      ['הוא לא שתה קפה, לא אכל כלום, ורץ לתחנה.', 'He did not drink coffee, did not eat anything, and ran to the station.'],
      ['כשהוא הגיע, הרכבת כבר עמדה ליד הרציף, והדלתות התחילו להיסגר.', 'When he arrived, the train was already standing at the platform, and the doors began to close.'],
      ['עומר קפץ לרכבת ברגע האחרון, וכמה נוסעים צחקו.', 'Omer jumped onto the train at the last moment, and some passengers laughed.'],
      ['הוא ישב, נשם עמוק ושלח הודעה לבוס: "אני בדרך!"', 'He sat down, took a deep breath and sent a message to the boss: "I am on my way!"'],
      ['ואז הוא שמע ברמקול: "התחנה הבאה: נהריה."', 'Then he heard over the speaker: "Next stop: Nahariya."'],
      ['עומר גר בחיפה. תל אביב בכיוון השני.', 'Omer lives in Haifa. Tel Aviv is in the other direction.']],
      q: ['מה הבעיה של עומר בסוף?', 'What is Omer\'s problem at the end?'], a: ['הוא נוסע בכיוון הלא נכון.', 'הוא לא הגיע לרכבת.', 'אין לו כרטיס.'], k: 'כיוון' },
    { id: 'a2-avoda', lvl: 2, t: ['היום הראשון', 'The first day'], m: { 'יעל': '', 'ליעל': '', 'יעל,': '', 'ברמת': '', 'גן': '', 'ויעל': '', 'חדשה': 'חדש', 'גדולה': 'גדול', 'והייתה': 'להיות', 'הייתה': 'להיות', 'קצרים': 'קצר', 'דיברו': 'לדבר', 'עצמו': 'עצמי', 'ברוכה': 'ברוך הבא', 'הבאה': 'ברוך הבא', 'בחברה': 'חברה~chevra', 'לחוצה': 'לחוץ', 'ישנה': 'ישן', 'החדש': 'חדש', 'מדבר': 'לדבר', 'העובדים': 'עובד' }, s: [
      ['ביום ראשון יעל התחילה עבודה חדשה בחברה גדולה ברמת גן.', 'On Sunday Yael started a new job at a big company in Ramat Gan.'],
      ['היא הגיעה מוקדם, והייתה קצת לחוצה.', 'She arrived early, and was a bit stressed.'],
      ['במטבח היא פגשה בחור נחמד בחולצה ישנה ובמכנסיים קצרים. הוא הכין לה קפה.', 'In the kitchen she met a nice guy in an old shirt and shorts. He made her coffee.'],
      ['הם דיברו חצי שעה, ויעל סיפרה לו הכול: על המשכורת, על הדירה, ועל המנהל החדש שלה.', 'They talked for half an hour, and Yael told him everything: about the salary, about her flat, and about her new manager.'],
      ['"עוד לא פגשתי אותו, אבל אומרים שהוא מדבר רק על עצמו," היא אמרה.', '"I have not met him yet, but they say he only talks about himself," she said.'],
      ['הבחור צחק ולא אמר כלום.', 'The guy laughed and said nothing.'],
      ['בעשר הייתה ישיבה של כל העובדים, והבחור מהמטבח קם ואמר: "בוקר טוב לכולם."', 'At ten there was a meeting of all the staff, and the guy from the kitchen stood up and said: "Good morning, everyone."'],
      ['"ברוכה הבאה, יעל. אני המנהל שלך, והיום אני מבטיח לדבר פחות."', '"Welcome, Yael. I am your manager, and today I promise to talk less."']],
      q: ['מי הבחור מהמטבח?', 'Who is the guy from the kitchen?'], a: ['המנהל של יעל.', 'עובד חדש.', 'חבר של יעל.'], k: 'מנהל' },
    { id: 'a2-yam', lvl: 2, t: ['חופשה באילת', 'A holiday in Eilat'], m: { 'לאילת': '', 'שעות': 'שעה', 'היה': 'להיות', 'נשארו': 'להישאר', 'הסתכלו': 'להסתכל', 'עליו': 'על', 'וצחקו': 'לצחוק', 'ספר': 'ספר~sefer', 'הספר': 'ספר~sefer', 'ישן': 'לישון', 'לבנות': 'לבן', 'השבוע': 'שבוע', 'השם': 'שם~shem', 'שם': 'לשים' }, s: [
      ['בקיץ נסענו לאילת לשבוע.', 'In the summer we went to Eilat for a week.'],
      ['ביום הראשון אבא אמר: "אני לא צריך כובע. השמש לא עושה לי כלום."', 'On the first day Dad said: "I do not need a hat. The sun does nothing to me."'],
      ['הוא שכב על החוף, שם ספר על הפנים ונרדם.', 'He lay down on the beach, put a book on his face and fell asleep.'],
      ['הוא ישן שלוש שעות.', 'He slept for three hours.'],
      ['כשהוא התעורר, כל הגוף שלו היה אדום כמו עגבנייה.', 'When he woke up, his whole body was as red as a tomato.'],
      ['רק במקום של הספר הפנים נשארו לבנות.', 'Only where the book had been did his face stay white.'],
      ['כל השבוע אנשים על החוף הסתכלו עליו וצחקו.', 'All week people on the beach looked at him and laughed.'],
      ['בסוף החופשה קראתי את השם של הספר: "כל מה שצריך לדעת על השמש."', 'At the end of the holiday I read the title of the book: "Everything you need to know about the sun."']],
      q: ['למה הפנים של אבא נשארו לבנות?', 'Why did Dad\'s face stay white?'], a: ['היה עליהן ספר.', 'הוא שם כובע.', 'הוא ישב בצל.'], k: 'ספר' },
    { id: 'a2-dira', lvl: 2, t: ['המעלית', 'The lift'], m: { 'חדשה': 'חדש', 'השישית': 'שישי', 'אחי': 'אח', 'מיטות': 'מיטה', 'כיסאות': 'כיסא', 'כבדה': 'כבד', 'שעות': 'שעה', 'לקחתם': 'לקחת', 'שלט': 'שלט~shelet', 'השלט': 'שלט~shelet' }, s: [
      ['בחודש שעבר עברנו לדירה חדשה בקומה השישית.', 'Last month we moved to a new flat on the sixth floor.'],
      ['כשהגענו, ראינו על המעלית שלט: "המעלית לא עובדת."', 'When we arrived, we saw a sign on the lift: "The lift is out of order."'],
      ['אז אבא שלי, אחי ואני סחבנו הכול במדרגות: מיטות, שולחן, כיסאות וספה כבדה.', 'So my dad, my brother and I carried everything up the stairs: beds, a table, chairs and a heavy sofa.'],
      ['עבדנו עשר שעות, ובערב כבר לא הרגשתי את הגב.', 'We worked for ten hours, and in the evening I could no longer feel my back.'],
      ['ואז יצא השכן מהדירה ממול ושאל: "למה לא לקחתם את המעלית?"', 'Then the neighbour from the flat opposite came out and asked: "Why didn\'t you take the lift?"'],
      ['"אתה לא רואה את השלט?" שאלתי.', '"Don\'t you see the sign?" I asked.'],
      ['השכן צחק: "השלט הזה פה כבר שנתיים. המעלית עובדת מצוין."', 'The neighbour laughed: "That sign has been here for two years. The lift works fine."']],
      q: ['למה הם סחבו הכול במדרגות?', 'Why did they carry everything up the stairs?'], a: ['בגלל שלט ישן.', 'כי אין מעלית.', 'כי המעלית קטנה.'], k: 'שלט' }
  ];

  S.el = [
    // ---- beginner: one story per step, one series: Giorgos, Eleni and their little dog, who tells it. Each step's words
    // carry the story; other words come where a natural sentence needs them (a tap teaches them).
    { id: 'b1', lvl: 0, step: 1, t: ['Ποιος είμαι εγώ;', 'Who am I?'], m: { 'γιώργος': '', 'ελένη': '', 'κι': 'και', 'πόδια': 'πόδι', 'σωστά': 'σωστός' }, s: [
      ['Αυτός είναι ο Γιώργος, και αυτή είναι η Ελένη.', 'This is Giorgos, and this is Eleni.'],
      ['Ο Γιώργος είναι ψηλός άντρας, και η Ελένη είναι ψηλή γυναίκα.', 'Giorgos is a tall man, and Eleni is a tall woman.'],
      ['Μένουν μαζί στην Αθήνα.', 'They live together in Athens.'],
      ['Κι εσύ ρωτάς: «Και ποιος είσαι εσύ;»', 'And you ask: "And who are you?"'],
      ['Εγώ είμαι κοντός. Πολύ κοντός. Έχω τέσσερα πόδια και μια μαύρη μύτη.', 'I am short. Very short. I have four legs and a black nose.'],
      ['Σωστά: εγώ είμαι ο σκύλος!', 'That\'s right: I am the dog!']],
      q: ['Ποιος λέει την ιστορία;', 'Who is telling the story?'], a: ['Ο σκύλος.', 'Ο Γιώργος.', 'Η Ελένη.'], k: 'σκύλος' },
    { id: 'b2', lvl: 0, step: 2, t: ['Το εισιτήριο', 'The ticket'], m: { 'γιώργος': '', 'ελένη': '', 'σταθμό': 'σταθμός', 'δρόμο': 'δρόμος', 'εισιτήρια': 'εισιτήριο', 'νόστιμα': 'νόστιμος', 'καφέ': 'καφές' }, s: [
      ['Σήμερα πάμε με το τρένο στη Θεσσαλονίκη.', 'Today we are going to Thessaloniki by train.'],
      ['Στον σταθμό ο Γιώργος αγοράζει καφέ και ψωμί, και η Ελένη παίρνει νερό.', 'At the station Giorgos buys coffee and bread, and Eleni gets water.'],
      ['Μετά ο Γιώργος ψάχνει το εισιτήριο. Δεν είναι στην τσάντα!', 'Then Giorgos looks for the ticket. It is not in the bag!'],
      ['Ίσως στο ξενοδοχείο; Στον δρόμο; Στην τουαλέτα; Όχι.', 'Maybe at the hotel? On the street? In the toilet? No.'],
      ['Εγώ δεν λέω τίποτα. Είμαι μόνο ένας μικρός σκύλος.', 'I say nothing. I am only a little dog.'],
      ['Αλλά κάτι ξέρω: τα εισιτήρια είναι πολύ νόστιμα.', 'But I know something: tickets are very tasty.']],
      q: ['Πού είναι το εισιτήριο;', 'Where is the ticket?'], a: ['Το έφαγε ο σκύλος.', 'Στο ξενοδοχείο.', 'Στον δρόμο.'], k: 'σκύλος' },
    { id: 'b3', lvl: 0, step: 3, t: ['Στην τσάντα', 'In the bag'], m: { 'γιώργος': '', 'ελένη': '', 'κι': 'και', 'ζεστά': 'ζεστός', 'με': 'εμένα' }, s: [
      ['Ο Γιώργος αγοράζει καινούργιο εισιτήριο. Δεν είναι χαρούμενος.', 'Giorgos buys a new ticket. He is not happy.'],
      ['Η Ελένη έχει μια ιδέα: «Ο σκύλος είναι μικρός. Μπαίνει στην τσάντα μου!»', 'Eleni has an idea: "The dog is small. He fits in my bag!"'],
      ['Έτσι, εμείς πάμε στη Θεσσαλονίκη, κι εγώ πάω μέσα σε μια τσάντα.', 'So we go to Thessaloniki, and I go inside a bag.'],
      ['Μέσα είναι ζεστά. Κανείς δεν με βλέπει. Τέλεια!', 'Inside it is warm. Nobody sees me. Perfect!'],
      ['Αλλά μετά από μία ώρα έχω ένα πρόβλημα: θέλω τουαλέτα.', 'But after an hour I have a problem: I need a toilet.'],
      ['Τώρα, αμέσως!', 'Right now!']],
      q: ['Τι θέλει ο σκύλος μετά από μία ώρα;', 'What does the dog want after an hour?'], a: ['Τουαλέτα.', 'Ψωμί.', 'Εισιτήριο.'], k: 'Τουαλέτα' },
    { id: 'b4', lvl: 0, step: 4, t: ['Ένας ακριβός σκύλος', 'An expensive dog'], m: { 'γιώργος': '', 'καφέδες': 'καφές', 'σκύλο': 'σκύλος', 'κι': 'και', 'δικό': 'δικός μου' }, s: [
      ['Στη Θεσσαλονίκη ο Γιώργος έχει ακόμα είκοσι ευρώ.', 'In Thessaloniki Giorgos still has twenty euros.'],
      ['Δύο καφέδες κοστίζουν πέντε ευρώ, και ένα ψωμί τρία ευρώ.', 'Two coffees cost five euros, and a loaf of bread three euros.'],
      ['Μετά έρχεται ένας άντρας: «Και ο σκύλος χρειάζεται εισιτήριο. Δέκα ευρώ, παρακαλώ.»', 'Then a man comes: "The dog needs a ticket too. Ten euros, please."'],
      ['«Δέκα ευρώ; Για έναν τόσο μικρό σκύλο;» ρωτάει ο Γιώργος.', '"Ten euros? For such a small dog?" Giorgos asks.'],
      ['Τώρα ο Γιώργος έχει μόνο δύο ευρώ.', 'Now Giorgos has only two euros.'],
      ['Κι εγώ έχω το δικό μου εισιτήριο. Είμαι ένας ακριβός σκύλος!', 'And I have my own ticket. I am an expensive dog!']],
      q: ['Πόσα λεφτά έχει ο Γιώργος στο τέλος;', 'How much money does Giorgos have at the end?'], a: ['Δύο ευρώ.', 'Δέκα ευρώ.', 'Είκοσι ευρώ.'], k: 'Δύο' },
    { id: 'b5', lvl: 0, step: 5, t: ['Ποιος έφαγε το κέικ;', 'Who ate the cake?'], m: { 'γιώργος': '', 'ελένη': '', 'χυμό': 'χυμός', 'μένα': 'εμένα', 'λογαριασμό': 'λογαριασμός', 'του': 'του' }, s: [
      ['Στην καφετέρια η Ελένη ζητάει τσάι με γάλα και ένα κομμάτι κέικ.', 'At the café Eleni asks for tea with milk and a piece of cake.'],
      ['Ο Γιώργος παίρνει ένα ποτήρι χυμό. «Για μένα όχι κέικ, ευχαριστώ.»', 'Giorgos has a glass of juice. "No cake for me, thanks."'],
      ['Μετά η Ελένη πάει για λίγο στην τουαλέτα.', 'Then Eleni goes to the toilet for a moment.'],
      ['Όταν γυρίζει, το πιάτο είναι άδειο.', 'When she comes back, the plate is empty.'],
      ['Ο Γιώργος δείχνει εμένα: «Ο σκύλος έφαγε το κέικ! Τον λογαριασμό, παρακαλώ!»', 'Giorgos points at me: "The dog ate the cake! The bill, please!"'],
      ['Αλλά εμένα δεν μου αρέσει το κέικ. Και ο Γιώργος έχει κέικ στα γένια του.', 'But I do not like cake. And Giorgos has cake in his beard.']],
      q: ['Ποιος έφαγε το κέικ;', 'Who ate the cake?'], a: ['Ο Γιώργος.', 'Ο σκύλος.', 'Η Ελένη.'], k: 'Γιώργος' },
    { id: 'b6', lvl: 0, step: 6, t: ['Αριστερά, δεξιά, αριστερά', 'Left, right, left'], m: { 'γιώργος': '', 'ελένη': '', 'κι': 'και', 'πόδια': 'πόδι', 'σταθμό': 'σταθμός', 'λεπτά': 'λεπτό', 'μακριά': 'μακριά', 'πού': 'πού' }, s: [
      ['Πού είναι το ξενοδοχείο μας; Ο Γιώργος κοιτάζει το κινητό.', 'Where is our hotel? Giorgos looks at his phone.'],
      ['«Αριστερά, μετά δεξιά, μετά ευθεία. Είναι πολύ κοντά!»', '"Left, then right, then straight ahead. It is very near!"'],
      ['Πάμε αριστερά, δεξιά, αριστερά, δεξιά... μία ώρα!', 'We go left, right, left, right... for an hour!'],
      ['«Εδώ; Όχι. Εκεί; Όχι!» Η Ελένη είναι κουρασμένη, κι εγώ επίσης. Τα πόδια μου είναι κοντά!', '"Here? No. There? No!" Eleni is tired, and so am I. My legs are short!'],
      ['Τελικά βλέπουμε το ξενοδοχείο. Είναι ακριβώς δίπλα στον σταθμό.', 'In the end we see the hotel. It is right next to the station.'],
      ['Δεν ήταν καθόλου μακριά: στην αρχή ήμασταν μόνο δύο λεπτά από εκεί.', 'It was not far at all: at the start we were only two minutes from there.']],
      q: ['Πού είναι το ξενοδοχείο;', 'Where is the hotel?'], a: ['Δίπλα στον σταθμό.', 'Πολύ μακριά.', 'Ευθεία.'], k: 'σταθμό' },
    { id: 'b7', lvl: 0, step: 7, t: ['Μιλάτε σκυλίσια;', 'Do you speak dog?'], m: { 'γιώργος': '', 'ελένη': '', 'γαβ': '', 'κι': 'και', 'με': 'εμένα' }, s: [
      ['Στο ξενοδοχείο μια γυναίκα ρωτάει το όνομά μας.', 'At the hotel a woman asks our names.'],
      ['Ο Γιώργος λέει: «Εγώ είμαι ο Γιώργος, και αυτή είναι η Ελένη. Ερχόμαστε από την Αθήνα.»', 'Giorgos says: "I am Giorgos, and this is Eleni. We come from Athens."'],
      ['Η γυναίκα είναι από άλλη χώρα. Μιλάει λίγο ελληνικά, και ο Γιώργος μιλάει λίγο αγγλικά.', 'The woman is from another country. She speaks a little Greek, and Giorgos speaks a little English.'],
      ['Είναι δύσκολο. Μετά η γυναίκα με βλέπει.', 'It is hard. Then the woman sees me.'],
      ['Λέει σιγά: «Γαβ;» Κι εγώ απαντάω: «Γαβ!»', 'She says quietly: "Woof?" And I answer: "Woof!"'],
      ['Τελικά, εδώ κάποιος μιλάει τη γλώσσα μου!', 'So someone here does speak my language!']],
      q: ['Ποια γλώσσα μιλάνε η γυναίκα και ο σκύλος;', 'What language do the woman and the dog speak?'], a: ['Τη γλώσσα του σκύλου.', 'Αγγλικά.', 'Ελληνικά.'], k: 'σκύλου' },
    { id: 'b8', lvl: 0, step: 8, t: ['Πάντα δύο', 'Always two'], m: { 'γιώργος': '', 'γαβ': '', 'ήλιο': 'ήλιος', 'μισή': 'και μισή' }, s: [
      ['Το βράδυ ο Γιώργος λέει: «Το τρένο μας φεύγει αύριο το πρωί στις δέκα. Μην αργήσουμε!»', 'In the evening Giorgos says: "Our train leaves tomorrow morning at ten. Let\'s not be late!"'],
      ['Τη νύχτα όλοι κοιμούνται. Μόνο εγώ όχι.', 'At night everyone sleeps. Only I do not.'],
      ['Κοιτάζω το ρολόι: η ώρα είναι δύο. Αργότερα κοιτάζω πάλι: ακόμα δύο.', 'I look at the clock: it is two. Later I look again: still two.'],
      ['Περίεργο... Κάνω: «Γαβ! Γαβ!»', 'Strange... I go: "Woof! Woof!"'],
      ['Ο Γιώργος ξυπνάει αμέσως: «Τι; Η ώρα είναι μόνο δύο!»', 'Giorgos wakes up at once: "What? It is only two!"'],
      ['Αλλά έξω έχει ήλιο. Το ρολόι είναι χαλασμένο, και η ώρα είναι ήδη εννιά και μισή!', 'But outside the sun is shining. The clock is broken, and it is already half past nine!']],
      q: ['Γιατί κάνει «γαβ» ο σκύλος;', 'Why does the dog go "woof"?'], a: ['Το ρολόι είναι χαλασμένο.', 'Πεινάει.', 'Είναι νύχτα.'], k: 'χαλασμένο' },
    { id: 'b9', lvl: 0, step: 9, t: ['Φτηνό!', 'Cheap!'], m: { 'γιώργος': '', 'ελένη': '', 'κι': 'και', 'δρόμο': 'δρόμος', 'σταθμό': 'σταθμός', 'λεπτά': 'λεπτό' }, s: [
      ['Ο Γιώργος χρειάζεται καινούργιο ρολόι. Ευτυχώς, το μαγαζί δίπλα στο ξενοδοχείο είναι ανοιχτό.', 'Giorgos needs a new clock. Luckily the shop next to the hotel is open.'],
      ['«Πόσο κοστίζει αυτό το μεγάλο ρολόι;» – «Είκοσι ευρώ.» – «Είναι ακριβό!»', '"How much is this big clock?" – "Twenty euros." – "That is expensive!"'],
      ['«Κι εκείνο το μικρό;» – «Μόνο δύο ευρώ.» – «Τέλεια, αγοράζω αυτό!»', '"And that small one?" – "Only two euros." – "Perfect, I\'ll buy this one!"'],
      ['Ο Γιώργος είναι πολύ χαρούμενος με το καινούργιο ρολόι.', 'Giorgos is very happy with the new clock.'],
      ['Στον δρόμο για τον σταθμό η Ελένη κοιτάζει το ρολόι. Η ώρα είναι δύο.', 'On the way to the station Eleni looks at the clock. It is two.'],
      ['Πέντε λεπτά αργότερα η ώρα είναι ακόμα δύο. Και το μαγαζί είναι πια κλειστό.', 'Five minutes later it is still two. And the shop is already closed.']],
      q: ['Ποιο είναι το πρόβλημα με το καινούργιο ρολόι;', 'What is the problem with the new clock?'], a: ['Είναι κι αυτό χαλασμένο.', 'Είναι ακριβό.', 'Είναι μεγάλο.'], k: 'χαλασμένο' },
    { id: 'b10', lvl: 0, step: 10, t: ['Αντίο!', 'Goodbye!'], m: { 'γιώργος': '', 'γιώργο': '', 'ελένη': '', 'εισιτήρια': 'εισιτήριο', 'πόρτες': 'πόρτα', 'δικό': 'δικός μου' }, s: [
      ['Φτάνουμε στο τρένο την τελευταία στιγμή. Καλημέρα, τρένο!', 'We reach the train at the last moment. Good morning, train!'],
      ['Ένας άντρας λέει: «Τα εισιτήρια, παρακαλώ.» Ο Γιώργος δείχνει δύο εισιτήρια.', 'A man says: "Tickets, please." Giorgos shows two tickets.'],
      ['«Και ο σκύλος;» Πρόβλημα: έφαγα το εισιτήριό μου σήμερα το πρωί.', '"And the dog?" Problem: I ate my ticket this morning.'],
      ['«Συγγνώμη! Ναι, ναι, αγοράζουμε άλλο ένα!» φωνάζει η Ελένη, και τρέχουν πίσω.', '"Sorry! Yes, yes, we will buy another one!" Eleni calls, and they run back.'],
      ['Μετά οι πόρτες κλείνουν. Το τρένο φεύγει, μαζί μου, αλλά χωρίς τον Γιώργο και την Ελένη.', 'Then the doors close. The train leaves, with me, but without Giorgos and Eleni.'],
      ['Κοιτάζω από το παράθυρο: Γεια σου, Γιώργο! Αντίο, Ελένη! Εντάξει. Τώρα το ταξίδι είναι μόνο δικό μου!', 'I look out of the window: Bye, Giorgos! Goodbye, Eleni! All right. Now the trip is all mine!']],
      q: ['Ποιος είναι στο τρένο στο τέλος;', 'Who is on the train at the end?'], a: ['Μόνο ο σκύλος.', 'Ο Γιώργος και η Ελένη.', 'Και οι τρεις.'], k: 'σκύλος' },

    // ---- A1
    { id: 'a1-bus', lvl: 1, t: ['Η κυρία στο λεωφορείο', 'The lady on the bus'], m: { 'στέλιος': '', 'πάτρα': '', 'του': 'του', 'της': 'της' }, s: [
      ['Ο Στέλιος οδηγεί λεωφορείο στην Πάτρα.', 'Stelios drives a bus in Patras.'],
      ['Κάθε πρωί στις επτά μπαίνει στο λεωφορείο μια ηλικιωμένη κυρία.', 'Every morning at seven an elderly lady gets on the bus.'],
      ['Πάει μέχρι την τελευταία στάση και μετά γυρίζει πίσω. Δεν κατεβαίνει ποτέ.', 'She rides to the last stop and then comes back. She never gets off.'],
      ['Μια μέρα ο Στέλιος είναι άρρωστος, και ένας συνάδελφος οδηγεί το λεωφορείο.', 'One day Stelios is ill, and a colleague drives the bus.'],
      ['Την άλλη μέρα η κυρία του λέει: «Χθες βαρέθηκα πολύ. Κανείς δεν τραγούδησε!»', 'The next day the lady tells him: "Yesterday I was very bored. Nobody sang!"'],
      ['Ο Στέλιος τραγουδάει κάθε πρωί στο λεωφορείο. Για την κυρία είναι το ραδιόφωνό της!', 'Stelios sings on the bus every morning. For the lady he is her radio!']],
      q: ['Γιατί η κυρία παίρνει κάθε πρωί το λεωφορείο;', 'Why does the lady take the bus every morning?'],
      a: ['Ο Στέλιος τραγουδάει.', 'Δουλεύει στην πόλη.', 'Δεν έχει αυτοκίνητο.'], k: 'τραγουδάει' },
    { id: 'a1-kaffee', lvl: 1, t: ['Ποιος πίνει τον φραπέ μου;', 'Who is drinking my frappé?'], m: { 'κατερίνα': '', 'φραπέ': 'φραπές' }, s: [
      ['Η Κατερίνα δουλεύει σε ένα γραφείο στην Αθήνα.', 'Katerina works in an office in Athens.'],
      ['Κάθε πρωί φτιάχνει έναν φραπέ για αργότερα και αφήνει το ποτήρι στο ψυγείο.', 'Every morning she makes a frappé for later and leaves the glass in the fridge.'],
      ['Στις δέκα το ποτήρι είναι άδειο. Κάθε μέρα!', 'At ten the glass is empty. Every day!'],
      ['Η Κατερίνα γράφει σε ένα χαρτί: «Παρακαλώ, μην πίνετε τον φραπέ μου!»', 'Katerina writes on a piece of paper: "Please do not drink my frappé!"'],
      ['Την άλλη μέρα το ποτήρι είναι πάλι άδειο. Στο χαρτί κάποιος έχει γράψει:', 'The next day the glass is empty again. On the paper someone has written:'],
      ['«Ευχαριστώ, Κατερίνα! Πολύ ωραίος φραπές. Αύριο με λίγη ζάχαρη, παρακαλώ. Ο διευθυντής σου.»', '"Thanks, Katerina! A very good frappé. Tomorrow with a little sugar, please. Your boss."']],
      q: ['Ποιος πίνει τον φραπέ της Κατερίνας;', 'Who drinks Katerina\'s frappé?'], a: ['Ο διευθυντής της.', 'Μια συνάδελφος.', 'Κανείς.'], k: 'διευθυντής' },
    { id: 'a1-wohnung', lvl: 1, t: ['Σπίτι με θάλασσα', 'A flat with the sea'], m: { 'νίκος': '', 'κτιρίου': 'κτίριο', 'απέναντι': 'απέναντι από', 'τοίχο': 'τοίχος' }, s: [
      ['Ο Νίκος ψάχνει καινούργιο σπίτι στη Θεσσαλονίκη.', 'Nikos is looking for a new flat in Thessaloniki.'],
      ['Στο ίντερνετ βλέπει: «Μικρό διαμέρισμα, από το παράθυρο βλέπεις θάλασσα! Μόνο εκατό ευρώ.»', 'On the internet he sees: "Small flat, from the window you see the sea! Only a hundred euros."'],
      ['Ο Νίκος πάει αμέσως. Το διαμέρισμα είναι πολύ μικρό, αλλά από το παράθυρο βλέπει μια μπλε θάλασσα.', 'Nikos goes at once. The flat is very small, but from the window he sees a blue sea.'],
      ['«Αυτό είναι το σπίτι μου!» λέει χαρούμενος.', '"This is my home!" he says happily.'],
      ['Το βράδυ ανοίγει το παράθυρο και κοιτάζει έξω.', 'In the evening he opens the window and looks out.'],
      ['Η θάλασσα είναι μια μεγάλη φωτογραφία στον τοίχο του κτιρίου απέναντι.', 'The sea is a big photo on the wall of the building opposite.']],
      q: ['Τι είναι η «θάλασσα» στο παράθυρο;', 'What is the "sea" in the window?'], a: ['Μια φωτογραφία στον τοίχο.', 'Μια πισίνα.', 'Η αληθινή θάλασσα.'], k: 'φωτογραφία' },
    { id: 'a1-arzt', lvl: 1, t: ['Όλα πονάνε', 'Everything hurts'], m: { 'παύλος': '', 'παύλο': '', 'γιατρό': 'γιατρός', 'γιατρέ': 'γιατρός', 'κι': 'και', 'κύριε': 'κύριος', 'του': 'του' }, s: [
      ['Ο κύριος Παύλος πάει στον γιατρό.', 'Mr Pavlos goes to the doctor.'],
      ['«Γιατρέ, είμαι πολύ άρρωστος. Όλα πονάνε!»', '"Doctor, I am very ill. Everything hurts!"'],
      ['«Όταν αγγίζω το κεφάλι μου, πονάει. Όταν αγγίζω το πόδι μου, πονάει.»', '"When I touch my head, it hurts. When I touch my leg, it hurts."'],
      ['«Όταν αγγίζω την κοιλιά μου, πονάει επίσης!»', '"When I touch my belly, it hurts too!"'],
      ['Ο γιατρός κοιτάζει το χέρι του για ένα λεπτό και χαμογελάει.', 'The doctor looks at his hand for a minute and smiles.'],
      ['«Κύριε Παύλο, εσείς δεν είστε άρρωστος. Έχετε σπάσει το δάχτυλό σας.»', '"Mr Pavlos, you are not ill. You have broken your finger."']],
      q: ['Τι έχει ο κύριος Παύλος;', 'What is wrong with Mr Pavlos?'], a: ['Σπασμένο δάχτυλο.', 'Πονάει το κεφάλι του.', 'Πονάει η κοιλιά του.'], k: 'δάχτυλο' },
    { id: 'a1-markt', lvl: 1, t: ['Το Σάββατο στη λαϊκή', 'Saturday at the market'], m: { 'κώστας': '', 'σταύρο': '', 'παιδιά': 'παιδί', 'ντομάτες': 'ντομάτα', 'αγγούρια': 'αγγούρι', 'σακούλες': 'σακούλα', 'κύριο': 'κύριος', 'του': 'του', 'τρώνε': 'τρώω' }, s: [
      ['Το Σάββατο ο Κώστας πάει στη λαϊκή με τα δύο παιδιά του.', 'On Saturday Kostas goes to the street market with his two children.'],
      ['Η γυναίκα του λέει: «Θέλουμε ντομάτες, αγγούρια, φέτα και ένα καρπούζι.»', 'His wife says: "We need tomatoes, cucumbers, feta and a watermelon."'],
      ['Ο Κώστας αγοράζει και τα τέσσερα. Το καρπούζι είναι πολύ βαρύ!', 'Kostas buys everything. The watermelon is very heavy!'],
      ['Γυρίζει σπίτι κουρασμένος αλλά περήφανος: «Όλα είναι εδώ!»', 'He comes home tired but proud: "Everything is here!"'],
      ['Η γυναίκα του κοιτάζει μέσα στις σακούλες: «Μπράβο. Και τα παιδιά;»', 'His wife looks at the bags: "Well done. And the children?"'],
      ['Τα παιδιά είναι ακόμα στη λαϊκή και τρώνε καρπούζι με τον κύριο Σταύρο.', 'The children are still at the market, eating watermelon with Mr Stavros.']],
      q: ['Τι ξέχασε ο Κώστας στη λαϊκή;', 'What did Kostas forget at the market?'], a: ['Τα παιδιά του.', 'Το καρπούζι.', 'Τη φέτα.'], k: 'παιδιά' },
    { id: 'a1-geburtstag', lvl: 1, t: ['Έκπληξη!', 'Surprise!'], m: { 'δήμητρα': '', 'φίλοι': 'φίλος', 'ιούλιο': 'Ιούλιος', 'της': 'της', 'χρόνια': 'χρόνια πολλά', 'πολλά': 'χρόνια πολλά' }, s: [
      ['Είναι Παρασκευή βράδυ. Η Δήμητρα γυρίζει σπίτι από τη δουλειά.', 'It is Friday evening. Dimitra comes home from work.'],
      ['Στο σπίτι δεν έχει φως. Ανοίγει το φως και...', 'There is no light in the flat. She turns on the light and...'],
      ['«Έκπληξη! Χρόνια πολλά, Δήμητρα!» Όλοι οι φίλοι της είναι εκεί, με μια μεγάλη τούρτα.', '"Surprise! Happy birthday, Dimitra!" All her friends are there, with a big cake.'],
      ['Η Δήμητρα γελάει, τρώει τούρτα και χορεύει μέχρι το πρωί.', 'Dimitra laughs, eats cake and dances until morning.'],
      ['Στο τέλος λέει: «Φίλοι μου, σας ευχαριστώ πολύ. Ήταν υπέροχο!»', 'At the end she says: "My friends, thank you so much. It was wonderful!"'],
      ['«Αλλά τα γενέθλιά μου είναι τον Ιούλιο.»', '"But my birthday is in July."']],
      q: ['Πότε έχει γενέθλια η Δήμητρα;', 'When is Dimitra\'s birthday?'], a: ['Τον Ιούλιο.', 'Την Παρασκευή.', 'Αύριο.'], k: 'Ιούλιο' },

    // ---- A2
    { id: 'a2-zug', lvl: 2, t: ['Την τελευταία στιγμή', 'At the last moment'], m: { 'άρης': '', 'λάρισα': '', 'έφευγε': 'φεύγω', 'τέταρτο': 'και τέταρτο', 'μισή': 'και μισή', 'σταθμό': 'σταθμός', 'ανοιχτές': 'ανοιχτός', 'πόρτες': 'πόρτα', 'έκλεισαν': 'κλείνω', 'του': 'του' }, s: [
      ['Τη Δευτέρα ο Άρης είχε συνέντευξη για δουλειά στην Αθήνα, στις δώδεκα.', 'On Monday Aris had a job interview in Athens, at twelve.'],
      ['Το τρένο από τη Λάρισα έφευγε στις οχτώ και μισή, αλλά ο Άρης ξύπνησε στις οχτώ και τέταρτο.', 'The train from Larissa left at half past eight, but Aris woke up at a quarter past eight.'],
      ['Ντύθηκε γρήγορα, πήρε ταξί και έτρεξε στον σταθμό.', 'He got dressed quickly, took a taxi and ran into the station.'],
      ['Ένα τρένο ήταν ακόμα εκεί, με ανοιχτές πόρτες.', 'A train was still there, with its doors open.'],
      ['Ο Άρης μπήκε μέσα, και οι πόρτες έκλεισαν πίσω του.', 'Aris got in, and the doors closed behind him.'],
      ['«Τέλεια! Είμαι μέσα!» είπε στην κυρία δίπλα του.', '"Perfect! I\'m on!" he said to the lady next to him.'],
      ['Η κυρία χαμογέλασε: «Μπράβο σας. Αλλά αυτό το τρένο πάει στη Θεσσαλονίκη.»', 'The lady smiled: "Well done. But this train goes to Thessaloniki."']],
      q: ['Πού πήγαινε το τρένο του Άρη;', 'Where was Aris\'s train going?'], a: ['Στη Θεσσαλονίκη.', 'Στην Αθήνα.', 'Στη Λάρισα.'], k: 'Θεσσαλονίκη' },
    { id: 'a2-job', lvl: 2, t: ['Η πρώτη μέρα', 'The first day'], m: { 'σοφία': '', 'διευθυντή': 'διευθυντής', 'γραφείου': 'γραφείο', 'λεπτά': 'λεπτό', 'καλώς': 'καλώς ήρθες', 'ήρθατε': 'καλώς ήρθες' }, s: [
      ['Τη Δευτέρα η Σοφία ξεκίνησε καινούργια δουλειά σε μια μεγάλη εταιρεία.', 'On Monday Sofia started a new job at a big company.'],
      ['Ήταν πολύ αγχωμένη και έφυγε από το σπίτι πολύ νωρίς.', 'She was very nervous and left home very early.'],
      ['Έξω από την εταιρεία βρήκε μια θέση για το αυτοκίνητο, αλλά ένας άντρας με ένα παλιό αυτοκίνητο μπήκε πρώτος.', 'Outside the company she found a parking space, but a man in an old car got in first.'],
      ['Η Σοφία άνοιξε το παράθυρο και φώναξε: «Ντροπή σας!»', 'Sofia opened the window and shouted: "Shame on you!"'],
      ['Μετά από είκοσι λεπτά βρήκε άλλη θέση και έτρεξε στη συνάντηση με τον διευθυντή.', 'Twenty minutes later she found another space and ran to the meeting with the director.'],
      ['Άνοιξε την πόρτα του γραφείου. Ο διευθυντής ήταν ο άντρας με το παλιό αυτοκίνητο.', 'She opened the office door. The director was the man with the old car.'],
      ['Χαμογέλασε: «Καλώς ήρθατε! Αύριο η θέση είναι για σας.»', 'He smiled: "Welcome! Tomorrow the space is for you."']],
      q: ['Ποιος ήταν ο άντρας με το παλιό αυτοκίνητο;', 'Who was the man with the old car?'], a: ['Ο διευθυντής.', 'Ένας συνάδελφος.', 'Ένας οδηγός ταξί.'], k: 'διευθυντής' },
    { id: 'a2-meer', lvl: 2, t: ['Διακοπές στη θάλασσα', 'Holiday by the sea'], m: { 'νάξο': '', 'αύγουστο': 'Αύγουστος', 'κολυμπούσαμε': 'κολυμπάω', 'ξεκουραζόμασταν': 'ξεκουράζομαι', 'διάβαζε': 'διαβάζω', 'ήλιο': 'ήλιος', 'ώρες': 'ώρα', 'λεγόταν': 'λέγομαι', 'προβλήματα': 'πρόβλημα', 'του': 'του', 'κόκκινος': 'κόκκινος' }, s: [
      ['Τον Αύγουστο πήγαμε μια εβδομάδα στη Νάξο.', 'In August we went to Naxos for a week.'],
      ['Το ξενοδοχείο ήταν μικρό, αλλά ήταν ακριβώς δίπλα στη θάλασσα.', 'The hotel was small, but it was right next to the sea.'],
      ['Κάθε πρωί κολυμπούσαμε, και το απόγευμα ξεκουραζόμασταν στην παραλία.', 'Every morning we swam, and in the afternoon we rested on the beach.'],
      ['Την τρίτη μέρα ο μπαμπάς διάβαζε στον ήλιο και κοιμήθηκε με το βιβλίο πάνω στην κοιλιά του.', 'On the third day dad was reading in the sun and fell asleep with the book on his belly.'],
      ['Ξύπνησε μετά από τρεις ώρες, κόκκινος σαν ντομάτα.', 'He woke up three hours later, as red as a tomato.'],
      ['Μόνο στην κοιλιά του είχε ένα άσπρο τετράγωνο, εκεί που ήταν το βιβλίο.', 'Only on his belly did he have a white square, where the book had been.'],
      ['Και το βιβλίο; Λεγόταν «Διακοπές χωρίς προβλήματα».', 'And the book? It was called "Holidays without problems".']],
      q: ['Γιατί είχε ο μπαμπάς ένα άσπρο τετράγωνο στην κοιλιά;', 'Why did dad have a white square on his belly?'], a: ['Κοιμήθηκε με ένα βιβλίο πάνω του.', 'Φόρεσε μπλουζάκι.', 'Δεν πήγε στην παραλία.'], k: 'βιβλίο' },
    { id: 'a2-umzug', lvl: 2, t: ['Η μετακόμιση', 'The move'], m: { 'άννα': '', 'άννας': '', 'μάιο': '', 'όροφο': 'όροφος', 'φίλοι': 'φίλος', 'ήρθαν': 'έρχομαι', 'κουβάλησαν': 'κουβαλάω', 'κουτιά': 'κουτί', 'δούλεψαν': 'δουλεύω', 'κουρασμένοι': 'κουρασμένος', 'έτρωγαν': 'τρώω', 'βαλίτσες': 'βαλίτσα', 'καναπές': 'καναπές', 'καναπέ': 'καναπές', 'ποιοι': 'ποιος' }, s: [
      ['Τον Μάιο η Άννα μετακόμισε σε ένα διαμέρισμα στον πέμπτο όροφο.', 'In May Anna moved into a flat on the fifth floor.'],
      ['Τέσσερις φίλοι ήρθαν για βοήθεια.', 'Four friends came to help.'],
      ['Κουβάλησαν από τη σκάλα τον καναπέ, το ψυγείο, το κρεβάτι και τριάντα κουτιά.', 'They carried the sofa, the fridge, the bed and thirty boxes up the stairs.'],
      ['Δούλεψαν όλη μέρα, και το βράδυ ήταν πολύ κουρασμένοι.', 'They worked all day, and in the evening they were very tired.'],
      ['Ενώ έτρωγαν πίτσα στο πάτωμα, η πόρτα άνοιξε, και μπήκε ένας κύριος με δύο βαλίτσες.', 'While they were eating pizza on the floor, the door opened, and a man came in with two suitcases.'],
      ['«Συγγνώμη, ποιοι είστε εσείς; Και τι κάνει ο καναπές σας στο σπίτι μου;»', '"Excuse me, who are you? And what is your sofa doing in my home?"'],
      ['Το διαμέρισμα της Άννας ήταν στον πέμπτο όροφο, αλλά στο κτίριο δίπλα.', 'Anna\'s flat was on the fifth floor, but in the building next door.']],
      q: ['Πού ήταν το διαμέρισμα της Άννας;', 'Where was Anna\'s flat?'], a: ['Στο κτίριο δίπλα.', 'Στον τέταρτο όροφο.', 'Στο ίδιο κτίριο.'], k: 'δίπλα' }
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
