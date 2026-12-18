// KeyWord: the game's own texts in German, for a player who speaks German (window.KW_UI_LANG = 'de',
// set by the course "English for German speakers"). Every other course keeps the English texts.
// window.KW_T(english, vars): the text in the player's language, English when no translation is listed.
// {n}, {k} … in a text are filled from vars. In the German texts {L} is the language being learned and
// {N} the player's own (Deutsch); {La} / {Na} the same as the start of an adjective ("englisch" + e).
// For a test, ?ui=de in the address shows the German texts in any course.
// The Hebrew texts (ui-he.js, KW_UI_LANG = 'he', the course "English for Hebrew speakers") go through the same KW_T:
// root.KW_UI_HE holds them, root.KW_UI_HE_PAT its texts with a name or number, root.KW_UI_HE_NAMES its {L} and {N}.
(function (root) {
  'use strict';
  const DE = root.KW_UI_DE = root.KW_UI_DE || {};
  const FORCE = typeof location !== 'undefined' && (/[?&]ui=(de|he)(&|$)/.exec(location.search) || [])[1] || '';
  // ---- the texts, by where they are seen. Du-form, short enough for a phone 320 px wide.
  Object.assign(DE, {
    // stories (story.js, the [story] part of app.js)
    'a name': 'ein Name', 'Story': 'Geschichte', 'Story · {a}/{b}': 'Geschichte · {a}/{b}', 'A short story with your words. Tap any word to see what it means here.': 'Eine kurze Geschichte mit deinen Wörtern. Tipp ein Wort an, dann siehst du, was es hier heißt.', 'Meaning': 'Bedeutung', 'Hide meaning': 'Bedeutung ausblenden', 'Tap a word for its meaning · Space plays it again': 'Tipp ein Wort für seine Bedeutung an · Leertaste spielt es nochmal', 'Story · question': 'Geschichte · Frage', 'Story · missing word': 'Geschichte · fehlendes Wort', 'Story · meaning': 'Geschichte · Bedeutung', 'Type the missing word of the answer': 'Schreib das fehlende Wort der Antwort', 'Pick the answer': 'Wähl die Antwort', 'Type the missing word': 'Schreib das fehlende Wort', 'What does {w} mean here? Type it': 'Was heißt {w} hier? Schreib es', 'What does {w} mean here?': 'Was heißt {w} hier?', 'Close enough': 'Fast richtig', 'Here it is': 'Hier ist es', 'Not quite': 'Nicht ganz', 'Story · done': 'Geschichte · fertig', '↑ a step up': '↑ eine Stufe höher', 'no change': 'unverändert', '↓ comes again soon': '↓ kommt bald wieder', '+ to your cards': '+ zu deinen Karten', 'Story read · {a} of {b} right': 'Geschichte gelesen · {a} von {b} richtig',
    // languages
    'German': 'Deutsch', 'English': 'Englisch', 'Hebrew': 'Hebräisch', 'Spanish': 'Spanisch', 'Greek': 'Griechisch', 'Russian': 'Russisch', 'Polish': 'Polnisch',
    // the page (index.html)
    'Voice mode': 'Sprachmodus', 'Map': 'Karte', 'Menu': 'Menü', 'Words of this mode that are mastered': 'Gemeisterte Wörter dieses Modus',
    'Press': 'Drück', 'for a hint': 'für einen Tipp', '⌨ Type instead': '⌨ Lieber tippen', 'click, or type': 'klicken oder tippen',
    'Your answer': 'Deine Antwort', 'Switch to voice mode': 'Zum Sprachmodus', '✕ Hide': '✕ Ausblenden', 'Momentum': 'Schwung',
    'check': 'prüfen', 'hear it again': 'nochmal hören', 'hint': 'Tipp', 'previous card': 'vorige Karte', 'answer ·': 'antworten ·',
    'settings': 'Einstellungen', 'class words': 'Kurswörter', 'details': 'Details', 'I know this word': 'Kenne ich schon', 'mode: A1': 'Modus: A1',
    'voice: off': 'Stimme: aus', 'voice: on': 'Stimme: an', 'map': 'Karte', 'start over': 'neu anfangen',
    'Settings': 'Einstellungen', 'Changes apply from the next question and are saved on this computer.': 'Änderungen gelten ab der nächsten Frage und werden auf diesem Gerät gespeichert.',
    'Voice': 'Stimme', 'German voice': 'Stimme', 'Test': 'Testen',
    'Words are played from recordings, so they start at once. This voice is only used for a word without a recording, such as one you pasted yourself.': 'Wörter kommen aus Aufnahmen und starten sofort. Diese Stimme liest nur Wörter ohne Aufnahme, zum Beispiel selbst eingefügte.',
    'Mute the voice': 'Stimme stumm schalten', 'Play a sound on right and wrong answers': 'Ton bei richtigen und falschen Antworten',
    'Show vowel points (nikud) on the Hebrew words': 'Vokalzeichen (Nikud) bei hebräischen Wörtern zeigen',
    'Voice mode: every card is spoken, and you answer by speaking': 'Sprachmodus: Jede Karte wird vorgelesen, du antwortest laut',
    'Reported sentences': 'Gemeldete Sätze', 'Copy the list': 'Liste kopieren', 'Algorithm': 'Algorithmus', 'Restore defaults': 'Standardwerte',
    'Reset progress': 'Fortschritt löschen', 'Done': 'Fertig', 'Words': 'Wörter',
    'Paste words from class, one per line, as': 'Füge Wörter aus dem Kurs ein, eins pro Zeile, als',
    'German - English': '{L} - {N}',
    '. Free text works too. You get a list to approve before anything is added. Class words come up more often, and earlier.': '. Freier Text geht auch. Du bekommst erst eine Liste zum Bestätigen. Kurswörter kommen öfter und früher.',
    'Find words': 'Wörter finden', 'Add the ticked words': 'Markierte hinzufügen', 'Cancel': 'Abbrechen',
    'mastered': 'gemeistert', 'not yet': 'noch nicht', 'weak': 'schwach',
    // stats over the card
    ' · on this PC, starts at once': ' · auf diesem Gerät, sofort', ' · online, short delay': ' · online, kurze Pause',
    'close friend': 'enger Freund', 'close friends': 'enge Freunde', 'friend': 'Freund', 'friends': 'Freunde', 'met': 'kennengelernt', 'Every word you have met: the words in play, the ones from the Lazy Lagoon and the ones you looked up': 'Jedes Wort, das du kennengelernt hast: die Wörter im Spiel, die aus der Faulen Lagune und die nachgeschlagenen', 'lost touch': 'aus den Augen',
    'Words you know in both directions. Open the list': 'Wörter, die du in beide Richtungen kannst. Liste öffnen',
    'Words whose meaning you know at {p} or more, close friends and lost-touch words included: the size of your vocabulary': 'Wörter, deren Bedeutung du zu {p} oder mehr kennst, enge Freunde und verblasste mitgezählt: dein Wortschatz',
    'Close friends once, faded with time since.': 'Waren enge Freunde, sind mit der Zeit verblasst.',
    'of vocabulary': 'des Wortschatzes', 'of A1 vocabulary': 'von A1', 'of A2 vocabulary': 'von A2', 'of class vocabulary': 'der Kurswörter',
    'Friends and close friends out of all words of this mode': 'Freunde und enge Freunde unter allen Wörtern dieses Modus',
    'Playing vocabulary of {n} word': 'Dein Wortschatz im Spiel: {n} Wort', 'Playing vocabulary of {n} words': 'Dein Wortschatz im Spiel: {n} Wörter',
    ' · {n} more join with the next wave': ' · {n} weitere kommen mit der nächsten Welle',
    ' · every class word is in play': ' · alle Kurswörter sind im Spiel', ' · every A2 word is in play': ' · alle A2-Wörter sind im Spiel', ' · every word of the list is in play': ' · alle Wörter der Liste sind im Spiel',
    'leave the round': 'Runde verlassen', 'close': 'schließen',
    '{a} of {b} cards not familiar enough yet': '{a} von {b} Karten noch nicht vertraut genug', 'Every card is familiar enough now': 'Alle Karten sind jetzt vertraut genug',
    ' · Esc leaves, progress is kept': ' · Esc beendet, der Fortschritt bleibt',
    'Right first answers among your last {n} regular cards. New words need {p} (the mark).': 'Richtige erste Antworten unter deinen letzten {n} Karten. Neue Wörter brauchen {p} (die Marke).',
    'Breaking the ice: {n} of 10 answers': 'Das Eis bricht: {n} von 10 Antworten',
    'Life of the party: ready to meet new strangers': 'Super Stimmung: bereit für neue Wörter',
    'Awkward silence: more time with the ones you know least, no new strangers for now': 'Peinliche Stille: erst die schwächsten Wörter üben, vorerst nichts Neues',
    'Good company: a little more and new strangers join': 'Gute Gesellschaft: noch ein bisschen, dann kommen neue Wörter',
    'New words': 'Neue Wörter', 'all in play': 'alle im Spiel', '{a} of {b}': '{a} von {b}',
    'Average confidence of your newest words, against what new words need.': 'Durchschnitt deiner neuesten Wörter, verglichen mit dem, was neue Wörter brauchen.',
    'New words wait · {n} word is not a close friend yet, the limit is {m}': 'Neue Wörter warten · {n} Wort ist noch kein enger Freund, die Grenze ist {m}',
    'New words wait · {n} words are not close friends yet, the limit is {m}': 'Neue Wörter warten · {n} Wörter sind noch keine engen Freunde, die Grenze ist {m}',
    'Momentum holds new words back · they come anyway after {n} more right answer': 'Zu wenig Schwung für neue Wörter · sie kommen nach {n} weiteren richtigen Antwort',
    'Momentum holds new words back · they come anyway after {n} more right answers': 'Zu wenig Schwung für neue Wörter · sie kommen nach {n} weiteren richtigen Antworten',
    'New words come when your newest words average {a} · now {b}': 'Neue Wörter kommen, wenn deine neuesten im Schnitt {a} haben · jetzt {b}',
    'New words wait for more momentum': 'Neue Wörter warten auf mehr Schwung',
    'mode: {m}': 'Modus: {m}', 'class': 'Kurs', 'Switch between A1, A2 and class words': 'Zwischen A1, A2 und Kurswörtern wechseln',
    'Switch between A1 and A2 words': 'Zwischen A1- und A2-Wörtern wechseln',   // [levels]
    // the name of a card (how well it is known)
    'Stranger': 'Fremder', 'Familiar face': 'Bekanntes Gesicht', 'Friend': 'Freund', 'Close friend': 'Enger Freund', 'Old friend': 'Alter Freund',
    'Drifting apart': 'Entfremdet', 'Lost touch': 'Aus den Augen', 'Catching up': 'Wiedersehen',
    'You have only just met': 'Ihr habt euch gerade erst kennengelernt', 'You have seen it around': 'Du hast es schon mal gesehen', 'Nearly there': 'Fast geschafft',
    'You know it in both directions': 'Du kannst es in beide Richtungen', 'A close friend for a long time: it hardly fades any more': 'Schon lange ein enger Freund: es verblasst kaum noch',
    'Low, and missed several times in a row: it is asked more often': 'Schwach und mehrmals verpasst: es kommt öfter dran',
    'A close friend once, faded since': 'War mal ein enger Freund, inzwischen verblasst',
    'A close friend once, on its way back: it gains faster than a new word': 'War mal ein enger Freund und kommt zurück: es lernt sich schneller als ein neues Wort',
    // the cards
    'el or la?': 'el oder la?', 'ο, η or το?': 'ο, η oder το?', 'der, die or das?': 'der, die oder das?',
    'Tap its article': 'Tippe den Artikel an', 'Tap its article, or press 1 or 2': 'Tippe den Artikel an oder drück 1 oder 2', 'Tap its article, or press 1, 2 or 3': 'Tippe den Artikel an oder drück 1, 2 oder 3',
    '{n} new words added.': '{n} neue Wörter dazu.', 'No words to practice': 'Keine Wörter zum Üben',
    'New function word': 'Neues kleines Wort', 'New word · ': 'Neues Wort · ', 'General': 'Allgemein', '✓ New friend': '✓ Neuer Freund',
    'Type your guess': 'Rate mal', 'Now type it in GERMAN · or Enter to skip': 'Jetzt auf {LU} tippen · oder Enter zum Überspringen',
    'Now type it in GERMAN': 'Jetzt auf {LU} tippen',
    'Listening · German → English': 'Hören · {L} → {N}', 'English → German': '{N} → {L}', 'Function word · German → English': 'Kleines Wort · {L} → {N}', 'German → English': '{L} → {N}',
    'Group · ': 'Gruppe · ', 'Play it again': 'Nochmal abspielen',
    'Listen and type the English meaning · Space plays it again': 'Hör zu und tippe die Bedeutung auf {N} · Leertaste spielt es nochmal',
    'Seeing it a few times is what makes it stay.': 'Wer es ein paar Mal sieht, behält es.',
    'German, with {a}': '{L}, mit {a}', 'In German': 'Auf {L}', 'In English': 'Auf {N}', 'no answer': 'keine Antwort',
    'Yes, that is the German word (check its spelling above). Now type its English meaning': 'Ja, das ist das {La}e Wort (prüf oben die Schreibung). Jetzt tippe die Bedeutung auf {N}',
    'Yes, that is the German word. Now type its English meaning': 'Ja, das ist das {La}e Wort. Jetzt tippe die Bedeutung auf {N}',
    '“{w}” fits the meaning too, but another word is wanted here. Try again.': '„{w}“ passt auch, aber hier ist ein anderes Wort gesucht. Versuch es nochmal.',
    'You said': 'Du hast gesagt', 'You typed': 'Du hast getippt',
    'Typed as it sounds, in Latin letters. In Hebrew letters: ': 'In lateinischen Buchstaben getippt, wie es klingt. In hebräischen Buchstaben: ',
    '“{a}” is a different word: {b}.': '„{a}“ ist ein anderes Wort: {b}.', 'The article is {a}.': 'Der Artikel ist {a}.', 'The article is missing: {a}.': 'Der Artikel fehlt: {a}.',
    'Check the capital letters: nouns start with a capital, other words do not.': 'Achte auf große Buchstaben: Nomen schreibt man groß, andere Wörter nicht.',
    'Written the same:': 'Gleich geschrieben:',
    'Good morning': 'Guten Morgen',
    'Good afternoon': 'Guten Tag',
    'Good evening': 'Guten Abend',
    'Welcome back, {name}!': 'Willkommen zurück, {name}!',
    'Welcome back!': 'Willkommen zurück!',
    'Let\'s warm up with a few of your words.': 'Wärmen wir uns mit ein paar deiner Wörter auf.',
    'Good to see you again.': 'Schön, dass du wieder da bist.',
    'Warm up': 'Aufwärmen',
    'Warm-up': 'Aufwärmen',
    'Your friends missed you. Let\'s carry on with Circle {n}.': 'Deine Freunde haben dich vermisst. Weiter geht’s mit Kreis {n}.',
    '{n} days in a row': '{n} Tage in Folge',
    'Circle {n} ✓ {m} friends': 'Kreis {n} ✓ {m} Freunde',
    'Now let\'s make': 'Jetzt finden wir',
    '{n} friends': '{n} Freunde',
    'Open the story': 'Geschichte öffnen',
    'Put its meaning in order': 'Bring die Bedeutung in die richtige Reihenfolge',
    'Stories': 'Geschichten',
    '{n} page': '{n} Seite',
    '{n} pages': '{n} Seiten',
    '{n} question': '{n} Frage',
    '{n} questions': '{n} Fragen',
    'Circle {n}': 'Kreis {n}',
    'Words come and go. Friends stay.': 'Wörter kommen und gehen. Freunde bleiben.',
    'You\'ve met {m} words. Now make {n} of them friends.': 'Du hast {m} Wörter kennengelernt. Jetzt mach {n} davon zu Freunden.',
    'Make {n} friends: words you know without help.': 'Finde {n} Freunde: Wörter, die du ohne Hilfe kannst.',
    'Let\'s go': 'Los geht’s',
    'Circle {n} · done': 'Kreis {n} · geschafft',
    'You made {n} friend': 'Du hast {n} Freund gefunden',
    'You made {n} friends': 'Du hast {n} Freunde gefunden',
    '{n} cards': '{n} Karten',
    'Meet new friends': 'Neue Freunde kennenlernen',
    'Get to know them better': 'Sie besser kennenlernen',
    'Take a break': 'Eine Pause machen',
    'Time for a break': 'Zeit für eine Pause',
    'Your friends will wait for you here.': 'Deine Freunde warten hier auf dich.',
    'Circle {n} · make {g} friends': 'Kreis {n} · finde {g} Freunde',
    'Closest to friendship': 'Fast schon Freunde',
    'reading': 'lesen',
    'writing': 'schreiben',
    'And you met {n} word': 'Und du hast {n} Wort kennengelernt',
    'And you met {n} words': 'Und du hast {n} Wörter kennengelernt',
    'You made a new friend': 'Du hast einen neuen Freund',
    'Circle {n} complete': 'Kreis {n} geschafft',
    'New friend': 'Neuer Freund',
    'You know what it means, and you wrote it yourself. It stays with you.': 'Du weißt, was es heißt, und hast es selbst geschrieben. Es bleibt bei dir.',
    '✓ You knew it': '✓ Gewusst',
    '{a} of {b} friends': '{a} von {b} Freunden',
    'All {n}! The circle is done.': 'Alle {n}! Der Kreis ist geschafft.',
    '{n} more to close the circle': 'Noch {n} bis der Kreis voll ist',
    'See the circle': 'Zum Kreis',
    'Keep playing': 'Weiterspielen',
    // blending in (app.js: the offer, the strip over a round's cards, "You blended in!")
    'Mutual friends': 'Gemeinsame Freunde', '{w} has a circle of its own': '{w} hat einen eigenen Kreis', 'Its friends hang out at {g}.': 'Seine Freunde treffen sich bei {g}.', 'You\'ve already met one of them.': 'Einen davon kennst du schon.', 'You\'ve already met {n} of them.': '{n} davon kennst du schon.', 'already met (in your words)': 'schon kennengelernt (in deinen Wörtern)', 'new faces': 'neue Gesichter', 'MET': 'bekannt', 'Want to blend in?': 'Willst du mittendrin sein?', 'Blend in · {n} words': 'Mitmachen · {n} Wörter', 'Maybe later': 'Vielleicht später', 'Let\'s blend in': 'Auf geht\'s, mittendrin!', 'Blending in': 'Mittendrin', 'Warming up': 'Aufwärmen', '{a} of {b} feel at home': '{a} von {b} fühlen sich zu Hause', '{g} circle': 'Kreis: {g}', 'You blended in!': 'Du bist mittendrin!', 'They\'re part of your circles now.': 'Sie gehören jetzt zu deinen Kreisen.', '{t} lit up on your map': '{t} leuchtet auf deiner Karte', 'Carry on': 'Weiter geht\'s', 'Open the map': 'Karte öffnen',
    'Circle {n}: {a} of {b} friends made': 'Kreis {n}: {a} von {b} Freunden gefunden',
    'Introductions': 'Kennenlernen',
    'Meet {n} words': 'Lerne {n} Wörter kennen',
    'Let\'s meet them': 'Lass uns anfangen',
    'Only the letters of this word are lit now': 'Jetzt leuchten nur die Buchstaben dieses Wortes', 'Guiding you letter by letter': 'Ich führe dich Buchstabe für Buchstabe',
    'Type it once more in GERMAN · or Enter to go on': 'Tipp es nochmal auf {LU} · oder Enter für weiter', 'Type it once more in GERMAN': 'Tipp es nochmal auf {LU}',
    'Now type it in GERMAN · or Enter to go on': 'Jetzt auf {LU} tippen · oder Enter für weiter',
    'Type the green word to practice, or press Enter': 'Grünes Wort abtippen oder Enter', 'Type the green word': 'Grünes Wort abtippen', 'Type the meaning': 'Tippe die Bedeutung', 'Type the green word to practice, or press Continue': 'Grünes Wort abtippen oder Weiter',
    'Type the meaning to practice, or press Enter': 'Tippe die Bedeutung zum Üben oder drück Enter', 'Type the meaning to practice, or press Continue': 'Tippe die Bedeutung zum Üben oder drück Weiter',
    'Not the meaning yet. It is written above in gold. Or press {k} again to skip.': 'Noch nicht die Bedeutung. Sie steht oben in Gold. Oder drück nochmal {k} zum Überspringen.',
    'Not identical yet. Compare it with the word above: article, capitals and umlauts, or press {k} again to skip.': 'Noch nicht gleich. Vergleich es mit dem Wort oben: Artikel, Großschreibung und Umlaute, oder drück nochmal {k} zum Überspringen.',
    'Not identical yet. Compare it with the sentence above, or press {k} again to skip.': 'Noch nicht gleich. Vergleich es mit dem Satz oben oder drück nochmal {k} zum Überspringen.',
    'Not identical yet. Compare it with the German word above, or press {k} again to go on.': 'Noch nicht gleich. Vergleich es mit dem {La}en Wort oben oder drück nochmal {k} für weiter.',
    'Not identical yet. Compare it with the word above: article, capitals and umlauts.': 'Noch nicht gleich. Vergleich es mit dem Wort oben: Artikel, Großschreibung und Umlaute.',
    'Not identical yet. Compare it with the sentence above.': 'Noch nicht gleich. Vergleich es mit dem Satz oben.',
    'Not identical yet. Compare it with the German word above.': 'Noch nicht gleich. Vergleich es mit dem {La}en Wort oben.',
    'Not identical yet. Compare it with the green word: article, capitals and umlauts.': 'Noch nicht gleich. Vergleich es mit dem grünen Wort: Artikel, Großschreibung und Umlaute.',
    'Not the meaning yet. Compare it with the green one, or press {k} again to skip.': 'Noch nicht die Bedeutung. Vergleich sie mit der grünen oder drück nochmal {k} zum Überspringen.',
    'Not identical yet. Compare it with the green word: article, capitals and umlauts, or press {k} again to skip.': 'Noch nicht gleich. Vergleich es mit dem grünen Wort: Artikel, Großschreibung und Umlaute, oder drück nochmal {k} zum Überspringen.',
    ' · practice': ' · Übung', ' · write it {a} of 3': ' · schreib es {a} von 3', 'From memory, in German': 'Aus dem Kopf, auf {L}', 'From memory, in English': 'Aus dem Kopf, auf {N}',
    // buttons
    'next': 'weiter', 'continue': 'weiter', 'skip': 'überspringen', 'write it again': 'nochmal schreiben', 'practice the other way': 'andersrum üben',
    'start the round': 'Runde starten', 'back to your card': 'zurück zu deiner Karte', 'try the card again': 'Karte nochmal versuchen',
    'Continue': 'Weiter', 'Skip': 'Überspringen', 'Guess': 'Raten', 'Need a hint?': 'Ein Tipp?', 'One more letter?': 'Noch ein Buchstabe?', "I don't know": 'Weiß ich nicht', 'Check': 'Prüfen', 'space': 'Leertaste', 'Enter': 'Enter',
    // groups, tenses, matching
    'Verb tenses': 'Zeitformen', 'Word group': 'Wortgruppe', '{s} · {p} known': '{s} · {p} gekonnt', '{n} words': '{n} Wörter', ' · {n} sentences': ' · {n} Sätze',
    'Present': 'Gegenwart', 'Past': 'Vergangenheit', 'Future': 'Zukunft', 'present': 'Gegenwart', 'past': 'Vergangenheit', 'future': 'Zukunft',
    'Present perfect': 'Present Perfect', 'present perfect': 'Present Perfect', 'perfect': 'Present Perfect', 'Present simple': 'Simple Present', 'Past simple': 'Simple Past',   // [en-tenses] the English tenses, as German schools name them
    'Practice present': 'Gegenwart üben', 'Practice past': 'Vergangenheit üben', 'Practice future': 'Zukunft üben', 'Practice this group': 'Diese Gruppe üben',
    'who says it?': 'wer sagt es?', 'which tense?': 'welche Zeit?', 'Part {a} of 3 · {t} · {n} forms': 'Teil {a} von 3 · {t} · {n} Formen',
    'All in place!': 'Alles am Platz!', 'Done, with one slip.': 'Geschafft, mit einem Fehler.', '{n} slips · again soon.': '{n} Fehler · bald nochmal.', '{n} slips · back next time.': '{n} Fehler · nächstes Mal wieder.',
    'All matched ✓': 'Alle Paare ✓', 'Drag each word onto its meaning': 'Zieh jedes Wort auf seine Bedeutung', ' · match': ' · Paare',
    'I': 'ich', 'you': 'du', 'he': 'er', 'she': 'sie', 'we': 'wir', 'you all': 'ihr', 'they': 'sie', 'he / she': 'er / sie', 'he / she / it': 'er / sie / es',
    'they (m.)': 'sie (m.)', 'they (f.)': 'sie (w.)', 'you (m.)': 'du (m.)', 'you (f.)': 'du (w.)',
    '{s} · {p} done': '{s} · {p} geschafft', 'Start the round': 'Runde starten', 'Close': 'Schließen',
    'Enter starts · ↑ folds it back': 'Enter startet · ↑ klappt zu', 'Enter starts · ↑ folds it back · the words join your vocabulary': 'Enter startet · ↑ klappt zu · die Wörter kommen in deinen Wortschatz',
    'Press ': 'Drück ', ' to practice these tenses': ', um diese Zeiten zu üben', ' to practice the group': ', um die Gruppe zu üben',
    '{t} of {v} done ✓': '{t} von {v} geschafft ✓', 'Group finished: {t}.': 'Gruppe geschafft: {t}.', 'Group round left · its progress is kept.': 'Gruppenrunde verlassen · der Fortschritt bleibt.',
    ' · done in {t}': ' · geschafft in {t}', ' · they stay in your game': ' · sie bleiben in deinem Spiel', '{t} done!': '{t} geschafft!', 'Explore the map': 'Karte erkunden', 'Practice again': 'Nochmal üben', 'Each card once more': 'Jede Karte noch einmal',
    // pictures, beginner sentences
    'Picture · which word is it?': 'Bild · welches Wort ist es?', 'Picture · tap what you see': 'Bild · tippe an, was du siehst', 'Listen · tap the words you hear': 'Hör zu · tippe an, was du hörst',
    '✓ Right': '✓ Richtig', '✗ Not quite · it is': '✗ Nicht ganz · richtig ist', '✓ Done · {n} slips': '✓ Geschafft · {n} Fehler', '✓ Done · {n} slip': '✓ Geschafft · {n} Fehler',
    'build the sentence': 'Satz bauen', 'answer what you hear': 'antworte auf das Gehörte', 'heard again': 'nochmal gehört', 'listen': 'hören',
    'Tap the letters in order': 'Tippe die Buchstaben der Reihe nach an', 'Tap the word parts in order': 'Tippe die Wortteile der Reihe nach an', 'Tap the words in order': 'Tippe die Wörter der Reihe nach an', 'Someone says this to you. Answer: {a}': 'Jemand sagt das zu dir. Antworte: {a}',
    'Type what you hear, in English': 'Tippe auf {N}, was du hörst', 'What does it mean?': 'Was bedeutet das?',
    // start: steps, name, level
    'The game opens up now · the next step comes in a while': 'Jetzt geht das Spiel richtig los · der nächste Schritt kommt bald',
    'Starter steps done · new words come by themselves from here': 'Erste Schritte geschafft · neue Wörter kommen jetzt von selbst',
    'Next step': 'Nächster Schritt', 'Start': 'Los geht’s', ' · again': ' · nochmal',
    'What is your name?': 'Wie heißt du?', 'You will say "My name is …" with your own name.': 'Du sagst „My name is …“ mit deinem eigenen Namen.',
    ' Write it in {l} letters.': ' Schreib ihn in {l} Buchstaben.', ' It stays on this device.': ' Er bleibt auf diesem Gerät.', 'Use my name': 'Meinen Namen nehmen',
    'How much {l} do you know?': 'Wie gut kannst du {L}?', 'A new start · your words are kept.': 'Ein Neustart · deine Wörter bleiben.',
    'The game starts at your level and adjusts as you play.': 'Das Spiel passt sich deinem Niveau an.',
    'As found from your play so far': 'So, wie du bisher gespielt hast', 'Beginner': 'Anfänger', 'New to it: short first steps, one by one': 'Ganz neu: kurze erste Schritte',
    'A1': 'A1', 'A2': 'A2', 'I know the basics: a warm-up of five everyday words': 'Grundlagen kann ich: fünf Alltagswörter zum Start',
    'I can manage simple talks: a warm-up of five words': 'Einfache Gespräche gehen: fünf Wörter zum Start',
    // previous card, adding words, adventures
    'Previous card · {a} of {b} back · ': 'Vorige Karte · {a} von {b} zurück · ', ' older · ': ' älter · ', ' back to your card': ' zurück zu deiner Karte', ' newer': ' neuer',
    'Back to your card': 'Zurück zu deiner Karte', 'Newer': 'Neuer', 'In your words': 'In deinen Wörtern', 'Add to my words · A': 'Zu meinen Wörtern · A',
    'Added': 'Dazu', '{w} added to your words': '{w} ist jetzt in deinen Wörtern',
    '“{w}” is ignored from now on · take it back in the word list (F2), tab Ignored.': '„{w}“ wird ab jetzt übersprungen · zurückholen in der Wortliste (F2), Tab Ignoriert.',
    'Adventure · ': 'Abenteuer · ', ' · practice ': ' · Übung ', 'Add to my words': 'Zu meinen Wörtern', 'Add to my words · F9': 'Zu meinen Wörtern · F9', 'Add to my words anyway': 'Trotzdem zu meinen Wörtern',
    'Once more from memory: type the English meaning': 'Nochmal aus dem Kopf: tippe die Bedeutung auf {N}',
    'A word from outside your list. Guess the English meaning: right, and it joins your words': 'Ein Wort von außerhalb deiner Liste. Rate die Bedeutung auf {N}: richtig, und es kommt zu deinen Wörtern',
    'Adventure over · {a} of {b} word joined.': 'Abenteuer vorbei · {a} von {b} Wort dazu.', 'Adventure over · {a} of {b} words joined.': 'Abenteuer vorbei · {a} von {b} Wörtern dazu.',
    'Added to your words in play · starts at {p}': 'Jetzt in deinen Wörtern · startet bei {p}', 'Added to your words in play.': 'Jetzt in deinen Wörtern.',
    'Not added. It comes once more for practice.': 'Nicht dazu. Es kommt nochmal zum Üben.', 'Not added to your words. It may come back another time.': 'Nicht dazu. Vielleicht kommt es ein anderes Mal wieder.',
    ' You knew {n} of them: another adventure follows.': ' Du kanntest {n} davon: gleich kommt noch ein Abenteuer.',
    // voice
    'Tap': 'Tippe', 'Press Space': 'Leertaste', '{k} to start': '{k} zum Starten', '● Listening…': '● Ich höre zu…', '{k} for the next card': '{k} für die nächste Karte',
    '{k} to answer': '{k} zum Antworten', '{k}, then speak': '{k}, dann sprich', 'Heard: “{t}”': 'Gehört: „{t}“',
    'The microphone is blocked. Allow it for this page, then try again.': 'Das Mikrofon ist blockiert. Erlaube es für diese Seite und versuch es nochmal.',
    'Speech recognition is switched off on this device. On an iPhone, turn on Siri or Dictation in Settings, then try again.': 'Spracherkennung ist auf diesem Gerät aus. Auf dem iPhone: Siri oder Diktieren in den Einstellungen einschalten und nochmal versuchen.',
    'No microphone was found.': 'Kein Mikrofon gefunden.', 'Speech recognition needs an internet connection. Try again.': 'Spracherkennung braucht Internet. Versuch es nochmal.',
    'This browser cannot recognise this language.': 'Dieser Browser erkennt diese Sprache nicht.',
    'From memory: say the English meaning': 'Aus dem Kopf: sag die Bedeutung auf {N}', 'From memory: say the German word': 'Aus dem Kopf: sag das {La}e Wort',
    'From memory: say the German word with its article': 'Aus dem Kopf: sag das {La}e Wort mit Artikel', 'Say the German word': 'Sag das {La}e Wort',
    'Say the German word with its article (der, die, das)': 'Sag das {La}e Wort mit Artikel (der, die, das)', 'Say the English meaning': 'Sag die Bedeutung auf {N}',
    'Once more from memory: say the English meaning': 'Nochmal aus dem Kopf: sag die Bedeutung auf {N}', 'Adventure word. Say the English meaning': 'Abenteuerwort. Sag die Bedeutung auf {N}',
    'Say it once more.': 'Sag es nochmal.', 'Repeat after me: say the German word': 'Sprich mir nach: sag das {La}e Wort',
    'New word. Say what you think it means in English, or stay silent to hear it': 'Neues Wort. Sag auf {N}, was es heißt, oder schweig, um es zu hören',
    'Hear every card and answer by speaking': 'Jede Karte hören und laut antworten', 'This browser has no speech recognition': 'Dieser Browser hat keine Spracherkennung',
    'Needs a microphone and an internet connection. On a computer it works in Chrome and Edge.': 'Braucht ein Mikrofon und Internet. Am Computer geht es in Chrome und Edge.',
    'This browser has no speech recognition, so voice mode is not available here. Chrome, Edge and Safari have it.': 'Dieser Browser hat keine Spracherkennung, also gibt es hier keinen Sprachmodus. Chrome, Edge und Safari haben sie.',
    'No German voice was found in this browser, so words are not spoken. Adding German under Windows Settings → Time & language → Speech installs one.': 'In diesem Browser gibt es keine Stimme für {L}, also werden Wörter nicht vorgelesen. Unter Windows-Einstellungen → Zeit und Sprache → Sprache kannst du eine installieren.',
    // menu, word list, reset
    'Language: {l} · switch': 'Sprache: {l} · wechseln', 'Start over': 'Neu anfangen', 'Tap again to erase all progress': 'Nochmal tippen löscht allen Fortschritt',
    'Swipe up for a hint': 'Nach oben wischen für einen Tipp', 'Close friends': 'Enge Freunde', 'Class words': 'Kurswörter', 'In play': 'Im Spiel', 'Ignored': 'Ignoriert',
    'No close friends yet. A word becomes one when both directions reach {p}.': 'Noch keine engen Freunde. Ein Wort wird einer, wenn beide Richtungen {p} erreichen.',
    'No one is drifting apart right now.': 'Gerade entfremdet sich niemand.', 'No class words yet. Paste some above.': 'Noch keine Kurswörter. Füge oben welche ein.',
    'No ignored words. F8 on a card marks its word as known already: it is not asked again.': 'Keine ignorierten Wörter. F8 auf einer Karte markiert ihr Wort als bekannt: es kommt nicht mehr dran.',
    'No words in play yet.': 'Noch keine Wörter im Spiel.', 'Ignored: not asked': 'Ignoriert: kommt nicht dran', 'On the way': 'Auf dem Weg',
    'to English ': 'nach {N} ', ' · to German ': ' · nach {L} ', ' · function word': ' · kleines Wort', 'not introduced yet': 'noch nicht vorgestellt',
    'Ask this word again': 'Dieses Wort wieder abfragen', 'Remove this word': 'Wort entfernen', 'Stop prioritising this word': 'Wort nicht mehr bevorzugen',
    'Click again to erase all progress': 'Nochmal klicken löscht allen Fortschritt', 'click again to erase all progress': 'nochmal klicken löscht allen Fortschritt', 'Copied': 'Kopiert',
    // map
    'Map of your {l}': 'Deine Karte: {l}', '{l} map': 'Karte: {l}', 'Close the map': 'Karte schließen', 'Zoom in': 'Vergrößern', 'Zoom out': 'Verkleinern', 'Back home': 'Zurück nach Hause',
    'opens with {n} verbs · {h} so far': 'öffnet mit {n} Verben · bisher {h}', '{p} known · {g} of {n} gold': '{p} gekonnt · {g} von {n} in Gold', '{w} words · {g} of {n} gold': '{w} Wörter · {g} von {n} in Gold', '{p} known': '{p} gekonnt', 'Close the card': 'Karte schließen',
    '{n} group': '{n} Gruppe', '{n} groups': '{n} Gruppen', 'Group {n} done': 'Gruppe {n} geschafft', '{n} done': '{n} geschafft', 'next: group {n}': 'als Nächstes: Gruppe {n}', 'next: group {n} (+{p}%)': 'als Nächstes: Gruppe {n} (+{p}%)',
    'every group done ✓': 'alle Gruppen geschafft ✓', 'Practice {t} · group {n}': '{t} üben · Gruppe {n}', 'All done here ✓': 'Hier ist alles geschafft ✓',
    'Grammar': 'Grammatik', '{a} of {b} verbs done': '{a} von {b} Verben geschafft', 'closed for now': 'noch geschlossen',
    'The {t} of your verbs in play: done in gold': '{t} deiner Verben im Spiel: geschafft in Gold',
    'The bridge to Grammar opens with {n} verbs in play. You have {h}. Meet more verbs (Doing & describing) and the tenses open up.': 'Die Brücke zur Grammatik öffnet mit {n} Verben im Spiel. Du hast {h}. Lerne mehr Verben kennen (Tun & beschreiben), dann öffnen sich die Zeiten.',
    'Practice {t} · {w}': '{t} üben · {w}', 'Opens with {n} verbs': 'Öffnet mit {n} Verben', 'First steps': 'Erste Schritte',
    'Done ✓ · you can play it again': 'Geschafft ✓ · du kannst es nochmal spielen', 'Playing now': 'Läuft gerade', 'A warm-up round: ten words at your level': 'Eine Aufwärmrunde: zehn Wörter auf deinem Niveau',
    'Your next step': 'Dein nächster Schritt', 'Not played yet · you can play it now': 'Noch nicht gespielt · du kannst es jetzt spielen',
    'Play the warm-up again': 'Aufwärmen nochmal spielen', 'Play step {n} again': 'Schritt {n} nochmal spielen', 'Start the warm-up': 'Aufwärmen starten', 'Start step {n}': 'Schritt {n} starten',
    'Drawing the map…': 'Die Karte wird gezeichnet…', 'The map could not be loaded.': 'Die Karte konnte nicht geladen werden.',
    // rounds
    '{n} minute': '{n} Minute', '{n} minutes': '{n} Minuten', 'Play on': 'Weiterspielen', '{n} new friends!': '{n} neue Freunde!', 'Round {n} done in {t}.': 'Runde {n} geschafft in {t}.',
    'Meet {n} more': '{n} weitere kennenlernen', 'Done for today': 'Für heute fertig', 'See you tomorrow': 'Bis morgen',
    'Your {n} new friends will be waiting. The next round is ready whenever you are.': 'Deine {n} neuen Freunde warten auf dich. Die nächste Runde ist bereit, wann immer du willst.',
    'Round {n} · done': 'Runde {n} · geschafft', 'Round {n} done!': 'Runde {n} geschafft!', 'Coming up': 'Als Nächstes', 'Well done': 'Gut gemacht',   // the note cards
    'Make {n} friends': 'Finde {n} Freunde', 'Make {n} new friends': 'Finde {n} neue Freunde',
    // first tips (intro.js)
    'Meet your first {l} word': 'Dein erstes {La}es Wort', 'You will meet words one by one. ': 'Du lernst die Wörter eins nach dem anderen kennen. ',
    'Already know each other? Type what it means in English. Never met? Press {k} for an introduction.': 'Kennt ihr euch schon? Tippe die Bedeutung auf {N}. Noch nie gesehen? Drück {k}, dann stellt es sich vor.',
    'Every word starts as a stranger': 'Jedes Wort ist erst mal fremd', 'The more you meet, the closer you get: Stranger, Familiar face, Friend, Close friend.': 'Je öfter ihr euch trefft, desto näher kommt ihr euch: Fremder, Bekanntes Gesicht, Freund, Enger Freund.',
    'This game learns you': 'Dieses Spiel lernt dich kennen',
    'It remembers what you forget. The words you struggle with come back often; the ones you\'ve got, rarely. Every minute goes where you need it.': 'Es merkt sich, was du vergisst. Schwierige Wörter kommen oft wieder, sichere selten. Jede Minute geht dahin, wo du sie brauchst.',
    'Ready to make friends?': 'Bereit, Freunde zu finden?', 'Your first mission: make 20 new friends. No awkward small talk, just type. They are friendlier than they look!': 'Deine erste Mission: Finde 20 neue Freunde. Kein peinlicher Small Talk, einfach tippen. Sie sind netter, als sie aussehen!',
    // the start of a new game: the four pages, the level check and its result (intro.js)
    'Every word\nstarts as a stranger.': 'Jedes Wort\nist erst mal fremd.',
    '{l} is full of them. Let\'s change that.': '{L} ist voll davon. Ändern wir das.',
    'NEW FRIEND': 'NEUER FREUND',
    'Know it. Write it.\nFriends.': 'Verstehen. Schreiben.\nFreunde.',
    'Get its meaning, write it once yourself, and it\'s yours.': 'Versteh, was es heißt, schreib es einmal selbst, und es gehört dir.',
    'Close your\nfirst circle.': 'Schließ deinen\nersten Kreis.',
    'Three friends. Then five. Then a whole country on your map.': 'Drei Freunde. Dann fünf. Dann ein ganzes Land auf deiner Karte.',
    'Stories. Games.\nNo pressure.': 'Geschichten. Spiele.\nKein Druck.',
    'The game learns you: what you forget comes back, what you know rests.': 'Das Spiel lernt dich kennen: Was du vergisst, kommt wieder, was du kannst, ruht.',
    'Find my level': 'Mein Niveau finden',
    'YOUR LEVEL': 'DEIN NIVEAU',
    'Which do you know?': 'Welche kennst du?',
    'Nice. A harder one.': 'Gut. Jetzt ein schwereres.',
    'Swipe right if you know it, left if not. The game starts at your level.': 'Wisch nach rechts, wenn du es kennst, nach links, wenn nicht. Das Spiel beginnt auf deinem Niveau.',
    'KNOW': 'KENN ICH',
    'NEW': 'NEU',
    '{n} of 5': '{n} von 5',
    'a few more': 'noch ein paar',
    'Swipe left': 'Links wischen',
    'Swipe right': 'Rechts wischen',
    'New to me': 'Neu für mich',
    'I know it': 'Kenn ich',
    'A fresh start.': 'Ein frischer Start.',
    'You know the basics.': 'Du kennst die Grundlagen.',
    'You know a lot.': 'Du kannst schon viel.',
    'Impressive.': 'Beeindruckend.',
    'Your first circle starts with:': 'Dein erster Kreis beginnt mit:',
    'The game keeps adjusting as you play.': 'Das Spiel passt sich beim Spielen weiter an.',
    'Meet your first word': 'Lerne dein erstes Wort kennen',
    'Warm-up · Your first words': 'Aufwärmen · Deine ersten Wörter',
    'The words that were new to you in the level check.': 'Die Wörter, die im Niveau-Test neu für dich waren.',
    'Tip {a} of {b}': 'Tipp {a} von {b}', 'Got it': 'Verstanden', 'Skip tips': 'Tipps überspringen', 'Start playing': 'Los geht’s', 'Next': 'Weiter',
    // course chooser
    'Choose a language': 'Sprache wählen', 'Which language do you want to learn?': 'Welche Sprache willst du lernen?', 'you are here': 'du bist hier',
    'Each language keeps its own progress. You can switch later from the menu.': 'Jede Sprache hat ihren eigenen Fortschritt. Du kannst später im Menü wechseln.',
    'Each language keeps its own progress: nothing is lost by switching.': 'Jede Sprache hat ihren eigenen Fortschritt: beim Wechseln geht nichts verloren.',
    'Stay with {l}': 'Bei {l} bleiben', 'language: {l}': 'Sprache: {l}', 'Learn another language. Each one keeps its own progress': 'Eine andere Sprache lernen. Jede hat ihren eigenen Fortschritt',
    'Hear the {l} word again': 'Das Wort nochmal hören',
    // Arcade Isles games
    'score': 'Punkte', 'moves': 'Züge', 'Moves': 'Züge', 'WORD CRUSH': 'WORT-CRUSH', 'Word Crush': 'Wort-Crush', 'Combo x2!': 'Kombo x2!', 'Combo x3!!': 'Kombo x3!!', 'WOW x4!!!': 'WOW x4!!!',
    'Meet a few more words first, then come back to the lagoon.': 'Lerne erst noch ein paar Wörter kennen und komm dann zurück zur Lagune.',
    // the arcade's host (app.js) and its islets on the map
    'Flip two cards: find each word and its picture.': 'Deck zwei Karten auf: Finde jedes Wort und sein Bild.',
    'Swap pictures to line up three of a word. Pop!': 'Tausch Bilder, bis drei gleiche in einer Reihe sind. Plopp!',
    'One word at a time: swipe it to its picture.': 'Ein Wort nach dem anderen: Wisch es zu seinem Bild.',
    'Good try!': 'Guter Versuch!', 'Nice!': 'Schön!', 'Score {n}': '{n} Punkte', 'New best!': 'Neuer Rekord!',
    'Play again': 'Nochmal spielen', 'Back to the map': 'Zurück zur Karte', 'This game could not start.': 'Dieses Spiel konnte nicht starten.',
    // sentence ordering cards (the English course has them too)
    'Sentences · {a}/{b} · {k}': 'Sätze · {a}/{b} · {k}', 'Sentences done · {a} of {b} right.': 'Sätze geschafft · {a} von {b} richtig.',
    // [en-qa] question and answer cards (the English courses have them too)
    'Questions · {a}/{b}': 'Fragen · {a}/{b}', 'Answer: {a}': 'Antwort: {a}', 'Questions done · {a} of {b} right.': 'Fragen geschafft · {a} von {b} richtig.',
    ' · {n} slips': ' · {n} Fehler', ' · {n} slip': ' · {n} Fehler', '✓ Done': '✓ Geschafft', '✓ Also possible{s}': '✓ Geht auch{s}',
    'It comes again in this round.': 'Er kommt in dieser Runde nochmal.', 'order': 'ordnen', 'Sentence · {p}%': 'Satz · {p}%',
    'Put the words in the order you hear them': 'Ordne die Wörter so, wie du sie hörst', 'Put the German words in order': 'Ordne die {La}en Wörter',
    'Arcade Isles': 'Spiele-Inseln', 'Close the game': 'Spiel schließen', 'Arcade Isles · a mini-game': 'Spiele-Inseln · ein Minispiel', '{n} of 3 stars': '{n} von 3 Sternen',
    'Coming soon': 'Kommt bald', 'Not played yet': 'Noch nicht gespielt', 'soon': 'bald', 'Play ▶': 'Spielen ▶',
    'Your best · played {n} time': 'Dein Bestes · {n}-mal gespielt', 'Your best · played {n} times': 'Dein Bestes · {n}-mal gespielt',
    'Lazy Lagoon': 'Faule Lagune', 'Memory Cove': 'Memory-Bucht', 'Perfect!': 'Perfekt!', 'Great!': 'Super!', 'Done!': 'Geschafft!',
    // Key Lineup (games/lineup.js; the suspect card's other texts are below)
    'Key Lineup': 'Schlüsseljagd', 'Case {a} of {b}': 'Fall {a} von {b}',
    'Five cases in a row: listen to the witness and catch who took the key.': 'Fünf Fälle hintereinander: Hör der Zeugin zu und schnapp dir, wer den Schlüssel genommen hat.',
    // Market Pier (games/shop.js)
    'Market Pier': 'Marktsteg', 'Delivery · a game': 'Lieferung · ein Spiel', 'Open the stall': 'Stand öffnen', 'Customers ask for your words: tap each thing as many times as they want, then hand it over.': 'Kunden fragen nach deinen Wörtern: Tipp jedes Ding so oft an, wie sie es wollen, und gib es ihnen.',
    'Give': 'Geben', 'Listen!': 'Hör zu!', 'tap to read': 'tippen zum Lesen', 'Tap the pictures to put them here': 'Tipp die Bilder an, um sie hierher zu legen',
    'Clear the counter': 'Theke leeren', 'Hear it again': 'Nochmal hören', 'Take one back': 'Eins zurücknehmen', 'Combo ×{n}!': 'Combo ×{n}!', 'Closing time!': 'Feierabend!',
    'Learn a few more words with pictures first, then come back to the market!': 'Lerne erst noch ein paar Wörter mit Bildern, dann komm zurück zum Markt!',
    'Market Pier · your own little shop': 'Marktsteg · dein eigener kleiner Laden', 'Hear the order.': 'Hör die Bestellung.', 'Hand it over.': 'Gib sie raus.',
    'Customers ask for your words out loud. Understanding them is the whole trick.': 'Kunden fragen laut nach deinen Wörtern. Sie zu verstehen ist der ganze Trick.',
    'A customer asks for something, it is tapped and handed over': 'Ein Kunde fragt nach etwas, es wird angetippt und übergeben',
    'Listen to the order': 'Hör die Bestellung', 'A number and a thing, in {L}: "{ex}"': 'Eine Zahl und ein Ding, auf {L}: „{ex}“', 'Tap the picture that many times': 'Tipp das Bild so oft an', 'Then press Give': 'Dann drück auf Geben',
    'Make them happy': 'Mach sie glücklich', 'Right: they smile and pay. Wrong: they ask again': 'Richtig: Sie lächeln und zahlen. Falsch: Sie fragen nochmal', 'Open the stall · {n} customers': 'Stand öffnen · {n} Kunden', 'Thanks!': 'Danke!',
    // the bonus card and the lagoon's round of the lazy list
    'Bonus round!': 'Bonusrunde!', 'A quick breather': 'Kurz durchatmen', '30 seconds of quick swipes · new words': '30 Sekunden schnell wischen · neue Wörter', 'Go!': 'Los!',
    'New words': 'Neue Wörter', '{n} new words today!': '{n} neue Wörter heute!', 'How do you feel?': 'Wie fühlst du dich?', 'Strengthen my words': 'Meine Wörter festigen', 'Explore new words': 'Neue Wörter entdecken',
    // the daily lagoon offer, the first time the game opens each day
    '1-minute lagoon to start?': '1 Minute Lagune zum Start?', 'Lazy Lagoon · quick swipes · new words': 'Faule Lagune · schnell wischen · neue Wörter', 'Yes': 'Ja', 'Not now': 'Jetzt nicht',
    'New friends: {n}': 'Neue Freunde: {n}', 'Look closely!': 'Genau hinsehen!', 'Rising: {n}': 'Im Kommen: {n}', 'Word check': 'Wortcheck', 'Four pictures!': 'Vier Bilder!', 'Type the {t} form for {p}': 'Schreib die Form ({t}) für {p}', ' · from memory': ' · aus dem Kopf', '{n} forms · get each one right once and the {t} of {v} is done.': '{n} Formen · jede einmal richtig, dann ist {t} von {v} fertig.', 'Last swipe!': 'Letzter Wisch!', 'In your words now!': 'Jetzt in deinen Wörtern!', 'or drag': 'oder ziehen', 'Space': 'Leertaste',
    'Swipe': 'Wischen', 'Swipe each word to its picture': 'Wisch jedes Wort zu seinem Bild', '{n} in a row': '{n} in Folge', '{n} of {m} right': '{n} von {m} richtig', 'Best run: {n} in a row': 'Beste Serie: {n} in Folge', 'New words: {n}': 'Neue Wörter: {n}', 'On their way up: {n}': 'Auf dem Weg nach oben: {n}', 'Meet a few more words first, then come back.': 'Lerne erst noch ein paar Wörter kennen und komm dann zurück.',
    // the beginner's steps (starter.js)
    'Step 1 · People': 'Schritt 1 · Leute', 'Step 2 · Travel words': 'Schritt 2 · Reisewörter', 'Step 3 · First sentences': 'Schritt 3 · Erste Sätze',
    'Step 4 · Numbers & prices': 'Schritt 4 · Zahlen & Preise', 'Step 5 · At the café': 'Schritt 5 · Im Café', 'Step 6 · Finding your way': 'Schritt 6 · Den Weg finden',
    'Step 7 · About me': 'Schritt 7 · Über mich', 'Step 8 · Time & days': 'Schritt 8 · Zeit & Tage', 'Step 9 · Shopping': 'Schritt 9 · Einkaufen',
    'Step 10 · First conversation': 'Schritt 10 · Erstes Gespräch', 'Warm-up · Everyday life': 'Aufwärmen · Alltag', 'Warm-up · Out and about': 'Aufwärmen · Unterwegs',
    'The words for people, and how to say yes, no and hello.': 'Die Wörter für Leute, und wie man ja, nein und hallo sagt.',
    'Eight words every traveler needs on day one.': 'Acht Wörter, die jeder Reisende am ersten Tag braucht.',
    'Four verbs, then your first sentences: build them from tiles.': 'Vier Verben, dann deine ersten Sätze: bau sie aus Kärtchen.',
    'Count to twenty and ask what things cost.': 'Zähl bis zwanzig und frag, was etwas kostet.', 'Count to twenty, and ask what something costs.': 'Zähl bis zwanzig und frag, was etwas kostet.',
    'Count to twenty, then ask what things cost.': 'Zähl bis zwanzig und frag dann, was etwas kostet.',
    'Order drinks and cake, then ask for the bill.': 'Bestell Getränke und Kuchen, dann frag nach der Rechnung.', 'Order a drink, a cake, and ask for the bill.': 'Bestell ein Getränk und Kuchen und frag nach der Rechnung.',
    'Ask the way and understand left, right and straight on.': 'Frag nach dem Weg und versteh links, rechts und geradeaus.', 'Ask where things are, and follow the answer.': 'Frag, wo etwas ist, und folge der Antwort.',
    'Say your name, where you come from and what you speak.': 'Sag deinen Namen, woher du kommst und was du sprichst.', 'Say who you are, where you are from, what you speak.': 'Sag, wer du bist, woher du kommst und was du sprichst.',
    'Say your name, where you are from and what you speak.': 'Sag deinen Namen, woher du kommst und was du sprichst.',
    'Talk about today, tomorrow, mornings, evenings and the time.': 'Sprich über heute, morgen, morgens, abends und die Uhrzeit.', 'Talk about today, tomorrow and what time it is.': 'Sprich über heute, morgen und die Uhrzeit.',
    'Talk about today, tomorrow, mornings and evenings.': 'Sprich über heute, morgen, morgens und abends.',
    'Buy things, ask prices and find the shop open.': 'Kauf ein, frag nach Preisen und finde den offenen Laden.', 'Buy things, ask prices, and find what is open.': 'Kauf ein, frag nach Preisen und finde, was offen ist.',
    'Find a shop, see what is open, and buy things.': 'Finde einen Laden, schau, was offen ist, und kauf ein.',
    'Put it all together: a short chat in a café.': 'Alles zusammen: ein kurzes Gespräch im Café.', 'Greet, order, thank and say goodbye: a whole café visit.': 'Grüßen, bestellen, danken, verabschieden: ein ganzer Cafébesuch.',
    'Greetings and polite words for a whole café conversation.': 'Grüße und höfliche Wörter für ein ganzes Gespräch im Café.',
    'Five words of your day: home, friends, family, today and food.': 'Fünf Wörter aus deinem Tag: Zuhause, Freunde, Familie, heute und Essen.',
    'Five words for neighbors, the weather, paying and the time.': 'Fünf Wörter für Nachbarn, Wetter, Bezahlen und die Zeit.',
    // the beginner's step 1 and the warm-ups (the first "Who took the key?" case follows them), and the suspect card (suspect.js)
    'The words for people: I, you, he, she, a man, a woman, tall and short.': 'Die Wörter für Menschen: ich, du, er, sie, ein Mann, eine Frau, groß und klein.',
    'We and four verbs, then your first sentences: build them from tiles.': 'Wir und vier Verben, dann deine ersten Sätze: bau sie aus Kärtchen.',
    'Hello, yes and no, then a short chat in a café.': 'Hallo, ja und nein, dann ein kurzes Gespräch im Café.', 'Hello, yes and no, then a whole café visit.': 'Hallo, ja und nein, dann ein ganzer Besuch im Café.',
    'Hello, yes and no, then a whole café conversation.': 'Hallo, ja und nein, dann ein ganzes Gespräch im Café.',
    'Warm-up · How they look': 'Aufwärmen · Wie sie aussehen', 'Warm-up · Beard and hat': 'Aufwärmen · Bart und Hut',
    'Five words to describe people: glasses, hair, black, jacket and young.': 'Fünf Wörter, um Menschen zu beschreiben: Brille, Haare, schwarz, Jacke und jung.',
    'Five words for looks and clothes: beard, hat, scarf, curly and tie.': 'Fünf Wörter für Aussehen und Kleidung: Bart, Hut, Schal, lockig und Krawatte.',
    'I know the basics: a warm-up of five words for how people look': 'Grundlagen kann ich: fünf Wörter zum Aussehen zum Start',
    // the Swipe card (app.js showBonusCard) and a case's cover (app.js suspectStart)
    'Swipe · a light break': 'Wischen · eine kleine Pause', 'No pressure.': 'Kein Druck.', 'Just swipe.': 'Einfach wischen.', '{n} swipes · about a minute': '{n}-mal wischen · etwa eine Minute',
    'Your hand moves the word, your eyes find the picture, and the two get linked in your memory.': 'Deine Hand bewegt das Wort, deine Augen finden das Bild, und beides verknüpft sich in deinem Gedächtnis.',
    'Swipe the word to its picture': 'Wisch das Wort zu seinem Bild', 'Up or down. Nothing to type, no clock': 'Nach oben oder unten. Nichts zu tippen, keine Uhr',
    'Wrong is fine': 'Falsch ist okay', 'You see the right one, and it sticks a little more': 'Du siehst das richtige, und es bleibt ein bisschen besser hängen',
    'New words come along': 'Neue Wörter kommen dazu', 'The ones you swipe right join your game': 'Die du richtig wischst, kommen in dein Spiel',
    'Start swiping · 10 swipes': 'Los wischen · 10-mal',
    // the matching board's intro (app.js matchIntro) and a verb's unlock card (app.js tenseUpCard)
    'Match': 'Zuordnen', 'Drag the word.': 'Zieh das Wort.', 'Drop it on its meaning.': 'Lass es auf seiner Bedeutung los.',
    'Hold a word': 'Halt ein Wort fest', 'Or tap it, then tap a box': 'Oder tipp es an, dann ein Feld', 'Drop it on its meaning': 'Lass es auf seiner Bedeutung los',
    'A wrong box shakes, the right one nods': 'Ein falsches Feld schüttelt sich, das richtige nickt', 'All matched: on you go': 'Alles zugeordnet: weiter geht’s', 'No score, no clock': 'Keine Punkte, keine Uhr',
    'A friend shares more': 'Ein Freund zeigt mehr', '{v} opened up': '{v} hat sich geöffnet', 'You know it well now. Here are its other times.': 'Du kennst es jetzt gut. Hier sind seine anderen Zeiten.',
    'Tap one to hear it.': 'Tipp eine an, um sie zu hören.', 'Open its forms': 'Seine Formen öffnen', 'Later': 'Später',
    'Case · Listening': 'Fall · Hören', 'Case file': 'Akte', 'The missing key': 'Der verschwundene Schlüssel', '{n} people · {m} clues': '{n} Personen · {m} Hinweise', 'Case {n}': 'Fall {n}',
    'Listen to the witness': 'Hör der Zeugin zu', 'A few short sentences in {l} describe the person': 'Ein paar kurze Sätze auf {L} beschreiben die Person',
    'Look at the lineup': 'Schau dir die Gegenüberstellung an', 'Hair, glasses, a hat… and what they hold': 'Haare, Brille, ein Hut … und was sie in der Hand halten',
    'Tap who did it': 'Tippe an, wer es war', "A wrong pick tells you why it wasn't them": 'Ein falscher Tipp sagt dir, warum es die Person nicht war', 'Open the case': 'Fall öffnen',
    'Who took the key?': 'Wer hat den Schlüssel genommen?', 'Lineup': 'Gegenüberstellung', 'Number {n}': 'Nummer {n}',
    'Listen to the witness · clue {a} of {b}': 'Hör der Zeugin zu · Hinweis {a} von {b}', 'Who did it? Tap them.': 'Wer war es? Tippe die Person an.',
    'Tap a line to hear it again.': 'Tippe auf eine Zeile, um sie noch einmal zu hören.', 'Tap a line for its English.': 'Tippe auf eine Zeile für die Übersetzung.', 'INNOCENT': 'UNSCHULDIG', 'Try another one.': 'Versuch eine andere Person.',
    'Someone took the key! Listen to the witness.': 'Jemand hat den Schlüssel genommen! Hör der Zeugin zu.', 'Case solved · Continue when you are ready.': 'Fall gelöst · Weiter, wenn du so weit bist.',
    // the map: continents, and the topics (countries) with their short names
    'Basics': 'Grundlagen', 'People': 'Leute', 'Food & home': 'Essen & Zuhause', 'Out & about': 'Unterwegs', 'Life & society': 'Leben & Gesellschaft', 'Doing & describing': 'Tun & beschreiben',
    'Big numbers': 'Große Zahlen', 'Months': 'Monate', 'Numbers 11–20': 'Zahlen 11–20', 'When & how often': 'Wann & wie oft', 'Numbers 0–10': 'Zahlen 0–10', 'Colours': 'Farben',
    'More little words': 'Mehr kleine Wörter', 'Function words · pronouns': 'Kleine Wörter · Pronomen', 'Set phrases': 'Feste Wendungen', 'Function words · with the': 'Kleine Wörter · mit Artikel',
    'Little words': 'Kleine Wörter', 'Who & how much': 'Wer & wie viel', 'Question words': 'Fragewörter', 'Linking words': 'Bindewörter', 'Question & linking words': 'Frage- & Bindewörter',
    'Greetings & phrases': 'Grüße & Wendungen', 'Days & calendar': 'Tage & Kalender', 'Clothes': 'Kleidung', 'Health': 'Gesundheit', 'Body': 'Körper', 'Describing people': 'Menschen beschreiben',
    'Personal details': 'Persönliches', 'Feelings & reactions': 'Gefühle & Reaktionen', 'Body & health': 'Körper & Gesundheit', 'Feelings & qualities': 'Gefühle & Eigenschaften',
    'People & family': 'Leute & Familie', 'Relatives & people': 'Verwandte & Leute', 'Clothes & accessories': 'Kleidung & Zubehör', 'Furniture & things': 'Möbel & Dinge',
    'Home & belongings': 'Zuhause & Besitz', 'Fruit & vegetables': 'Obst & Gemüse', 'In a building': 'Im Gebäude', 'Food & kitchen': 'Essen & Küche', 'Food': 'Essen',
    'Eating out': 'Essen gehen', 'Kitchen & handiwork': 'Küche & Handwerk', 'Home': 'Zuhause', 'Food & drink': 'Essen & Trinken', 'Around the house': 'Rund ums Haus',
    'Hotel & sightseeing': 'Hotel & Sehenswertes', 'In the city': 'In der Stadt', 'Directions': 'Richtungen', 'Weather words': 'Wetterwörter', 'Nature & animals': 'Natur & Tiere',
    'Traffic & travel': 'Verkehr & Reisen', 'Travel & places': 'Reisen & Orte', 'Shopping & money': 'Einkaufen & Geld', 'Stations & airports': 'Bahnhof & Flughafen', 'Weather': 'Wetter',
    'School & work': 'Schule & Arbeit', 'Plans & appointments': 'Pläne & Termine', 'More ideas & things': 'Mehr Ideen & Dinge', 'School & learning': 'Schule & Lernen',
    'Media & technology': 'Medien & Technik', 'Free time': 'Freizeit', 'Ideas & opinions': 'Ideen & Meinungen', 'Sport': 'Sport', 'Ideas & things': 'Ideen & Dinge',
    'Phone & office': 'Telefon & Büro', 'Free time & events': 'Freizeit & Events', 'Work & study': 'Arbeit & Studium', 'Media & messages': 'Medien & Nachrichten',
    'Forms & offices': 'Formulare & Ämter', 'Thinking & talking': 'Denken & Reden', 'Want, may & should': 'Wollen, dürfen & sollen', 'Talking & thinking': 'Reden & Denken',
    'Being & changing': 'Sein & Werden', 'Describing things': 'Dinge beschreiben', 'More verbs': 'Mehr Verben', 'More describing words': 'Mehr Eigenschaftswörter',
    'Daily routine': 'Tagesablauf', 'Hobbies & sport verbs': 'Hobby- & Sportverben', 'Everyday actions': 'Alltagshandlungen', 'Doing things': 'Dinge tun',
    'Prepositions': 'Präpositionen', 'Conjunctions': 'Konjunktionen', 'Time': 'Zeit', 'Numbers': 'Zahlen', 'Quantities': 'Mengen', 'Phrases': 'Wendungen', 'Pronouns': 'Pronomen',
    'Family': 'Familie', 'Feelings': 'Gefühle', 'Drinks': 'Getränke', 'Furniture': 'Möbel', 'Eating': 'Essen', 'Animals': 'Tiere', 'Travel': 'Reisen', 'Countries': 'Länder',
    'Transport': 'Verkehr', 'City': 'Stadt', 'Shopping': 'Einkaufen', 'Nature': 'Natur', 'School': 'Schule', 'Hobbies': 'Hobbys', 'Work': 'Arbeit', 'Technology': 'Technik',
    'Society': 'Gesellschaft', 'Adjectives': 'Adjektive', 'Verbs': 'Verben', 'Adverbs': 'Adverbien', 'Character': 'Charakter', 'Things at home': 'Dinge zu Hause',
    'Kitchen & table': 'Küche & Tisch', 'Weather & nature': 'Wetter & Natur', 'City & places': 'Stadt & Orte', 'Transport & travel': 'Verkehr & Reisen', 'Technology & media': 'Technik & Medien',
    'Jewish life & holidays': 'Jüdisches Leben & Feste', 'Culture': 'Kultur', 'Movement verbs': 'Bewegungsverben', 'Action verbs': 'Tätigkeitsverben', 'Communication verbs': 'Verben zum Reden',
    'Everyday verbs': 'Alltagsverben', 'Thinking & feeling verbs': 'Verben für Denken & Fühlen', 'Modal & state verbs': 'Modal- & Zustandsverben',
    'Jewish life': 'Jüdisches Leben', 'Fruit & veg': 'Obst & Gemüse', 'Tech & media': 'Technik', 'Kitchen': 'Küche', 'Thinking verbs': 'Denkverben', 'Modal verbs': 'Modalverben',
    'Talking verbs': 'Redeverben', 'Moving verbs': 'Bewegung', 'Questions': 'Fragen', 'Questions & links': 'Fragen & Binden', 'Pronoun bits': 'Pronomen', 'With the': 'Mit Artikel',
    // word groups (groups.js)
    'Days of the week': 'Wochentage', 'Months · January to June': 'Monate · Januar bis Juni', 'Months · July to December': 'Monate · Juli bis Dezember', 'Seasons': 'Jahreszeiten',
    'Times of day': 'Tageszeiten', 'Units of time': 'Zeiteinheiten', 'Numbers 1–10': 'Zahlen 1–10', 'Tens and big numbers': 'Zehner und große Zahlen', 'More question words': 'Mehr Fragewörter',
    'Pronouns · I, you, he …': 'Pronomen · ich, du, er …', 'Pronouns · me, you, him …': 'Pronomen · mich, dich, ihn …', 'My, your, our': 'Mein, dein, unser', 'More linking words': 'Mehr Bindewörter',
    'Place words · in, on, under …': 'Ortswörter · in, auf, unter …', 'Small words · with, for, from …': 'Kleine Wörter · mit, für, von …', 'Short forms · am, im, zum …': 'Kurzformen · am, im, zum …',
    'How often': 'Wie oft', 'When': 'Wann', 'How much': 'Wie viel', 'Everyone and no one': 'Alle und keiner', 'Fruit': 'Obst', 'Vegetables': 'Gemüse', 'At the table': 'Am Tisch',
    'Meals': 'Mahlzeiten', 'Grandparents and relatives': 'Großeltern und Verwandte', 'Head and face': 'Kopf und Gesicht', 'Things you wear and carry': 'Was man trägt und dabeihat',
    'Things in the home': 'Dinge im Haus', 'Home and rooms': 'Wohnung und Zimmer', 'Jobs': 'Berufe', 'Places in town': 'Orte in der Stadt', 'More places in town': 'Mehr Orte in der Stadt',
    'North, south, east, west': 'Nord, Süd, Ost, West'
  });
  // [en-hear] the sentence cards read, listen and write (the English course's sentences)
  Object.assign(DE, {
    'read': 'lesen', 'write': 'schreiben', 'speak': 'sprechen',
    'Type this sentence in German': 'Schreib diesen Satz auf {L}', 'Type this sentence in English': 'Schreib diesen Satz auf {N}',
    'Listen and type the sentence in English · Space plays it again': 'Hör zu und schreib den Satz auf {N} · Leertaste spielt ihn nochmal',
    'Practice only · the words in it are refreshed, so they fade more slowly': 'Nur Übung · seine Wörter werden aufgefrischt und verblassen langsamer',
    'Only this sentence goes down · its words do not change': 'Nur dieser Satz rutscht zurück · seine Wörter bleiben, wie sie sind',
    'Report this sentence': 'Diesen Satz melden', 'Reported · it will not be shown again here': 'Gemeldet · er wird hier nicht mehr gezeigt'
  });
  // texts made of a fixed part and a name or number
  const PAT = [
    [/^Tenses of (.+)$/, function (m) { return 'Zeiten von ' + m[1]; }],
    [/^(.+) · group (\d+)$/, function (m) { return T(m[1]) + ' · Gruppe ' + m[2]; }],
    [/^ · match (\d)\/2$/, function (m) { return ' · Paare ' + m[1] + '/2'; }],
    [/^Keep my level · (.+)$/, function (m) { return 'Mein Niveau behalten · ' + m[1]; }],
    [/^MEGA x(\d+)!!!$/, function (m) { return 'MEGA x' + m[1] + '!!!'; }]
  ];

  const LANG = { de: 'Deutsch', en: 'Englisch', es: 'Spanisch', he: 'Hebräisch', el: 'Griechisch', ru: 'Russisch', pl: 'Polnisch' };
  function lang() { return FORCE || root.KW_UI_LANG || 'en'; }
  function fill(s, v) {
    if (!v || s.indexOf('{') < 0) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(v, k) ? v[k] : m; });
  }
  // the names of the two languages, in German (or in Hebrew: ui-he.js)
  function names(l) {
    const co = root.KW_COURSE || {};
    if (l === 'he') return (root.KW_UI_HE_NAMES || function () { return {}; })(co);
    const n = LANG[co.id || 'de'] || co.name || 'Deutsch';
    return { L: n, La: n.toLowerCase(), LU: n.toUpperCase(), N: 'Deutsch', Na: 'deutsch' };
  }
  function table(l) { return l === 'de' ? { t: DE, p: PAT } : l === 'he' && root.KW_UI_HE ? { t: root.KW_UI_HE, p: root.KW_UI_HE_PAT || [] } : null; }
  const miss = root.KW_T_MISS = {};   // for tests: texts asked for that have no translation yet
  const made = {};   // per language, the texts as shown: a text that is translated already stays as it is
  function T(s, v) {
    if (s == null) return s;
    s = String(s);
    const l = lang(), tb = table(l);
    if (!tb) return fill(s, v);
    const d = tb.t[s];
    if (d != null) return fill(fill(d, v), names(l));
    for (let i = 0; i < tb.p.length; i++) { const m = tb.p[i][0].exec(s); if (m) return fill(tb.p[i][1](m), v); }
    if (!made[l]) { const n = names(l), mk = made[l] = {}; Object.keys(tb.t).forEach(function (k) { mk[fill(tb.t[k], n)] = true; }); }
    if (!made[l][s] && /[A-Za-z]/.test(s)) miss[s] = (miss[s] || 0) + 1;
    return fill(s, v);
  }
  T.on = function () { return lang() !== 'en'; };
  T.lang = lang;
  // Static texts of the page: an element with data-t has its own text pieces translated (its child elements
  // such as <kbd> stay); data-ta="aria-label,title,placeholder" lists attributes to translate.
  function apply(top) {
    top = top || document;
    top.querySelectorAll('[data-t]').forEach(function (e) {
      e.childNodes.forEach(function (n) {
        if (n.nodeType !== 3) return;
        if (n._en == null) { if (!n.nodeValue.trim()) return; n._en = n.nodeValue; }
        const m = n._en.match(/^(\s*)([\s\S]*?)(\s*)$/);
        n.nodeValue = m[1] + T(m[2]) + m[3];
      });
    });
    top.querySelectorAll('[data-ta]').forEach(function (e) {
      e.getAttribute('data-ta').split(',').forEach(function (a) {
        const k = 'data-en-' + a;
        if (!e.hasAttribute(k)) { if (!e.hasAttribute(a)) return; e.setAttribute(k, e.getAttribute(a)); }
        e.setAttribute(a, T(e.getAttribute(k)));
      });
    });
    if (top === document && lang() === 'de') document.documentElement.lang = 'de';
    if (top === document && lang() === 'he' && root.KW_UI_HE_PAGE) root.KW_UI_HE_PAGE();   // Hebrew: the page right to left (ui-he.js)
  }
  T.apply = apply;
  T.setLang = function (l) { root.KW_UI_LANG = l; if (typeof document !== 'undefined') apply(document); };
  root.KW_T = T;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(document); });
    else apply(document);
  }
  if (typeof module !== 'undefined') module.exports = T;
})(typeof self !== 'undefined' ? self : this);
