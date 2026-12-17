// KeyWord: the game's own texts in Hebrew, for a player who speaks Hebrew (window.KW_UI_LANG = 'he',
// set by the course "English for Hebrew speakers"). The same texts as ui-de.js, which looks them up (KW_T).
// In the Hebrew texts {L} is the language being learned (אנגלית) and {N} the player's own (עברית).
// The player is spoken to in the plural (לחצו, הקלידו), as Israeli apps do: it fits everyone.
// With the Hebrew texts the page reads right to left (KW_UI_HE_PAGE); words of the language learned stay left to right.
// For a test, ?ui=he in the address shows the Hebrew texts in any course.
(function (root) {
  'use strict';
  const HE = root.KW_UI_HE = root.KW_UI_HE || {};
  Object.assign(HE, {
    // stories (story.js, the [story] part of app.js)
    'a name': 'שם (של מישהו)', 'Story': 'סיפור', 'Story · {a}/{b}': 'סיפור · {a}/{b}', 'A short story with your words. Tap any word to see what it means here.': 'סיפור קצר עם המילים שלכם. הקישו על מילה כדי לראות מה היא אומרת כאן.', 'Meaning': 'פירוש', 'Hide meaning': 'להסתיר את הפירוש', 'Tap a word for its meaning · Space plays it again': 'הקישו על מילה לפירוש שלה · רווח משמיע שוב', 'Story · question': 'סיפור · שאלה', 'Story · missing word': 'סיפור · מילה חסרה', 'Story · meaning': 'סיפור · פירוש', 'Type the missing word of the answer': 'הקלידו את המילה החסרה בתשובה', 'Pick the answer': 'בחרו את התשובה', 'Type the missing word': 'הקלידו את המילה החסרה', 'What does {w} mean here? Type it': 'מה {w} אומרת כאן? הקלידו', 'What does {w} mean here?': 'מה {w} אומרת כאן?', 'Close enough': 'כמעט', 'Here it is': 'הנה זה', 'Not quite': 'לא בדיוק', 'Story · done': 'סיפור · סיום', '↑ a step up': '↑ שלב למעלה', 'no change': 'בלי שינוי', '↓ comes again soon': '↓ יחזור בקרוב', '+ to your cards': '+ לכרטיסים שלכם', 'Story read · {a} of {b} right': 'קראתם סיפור · {a} מתוך {b} נכון',
    // languages
    'German': 'גרמנית', 'English': 'אנגלית', 'Hebrew': 'עברית', 'Spanish': 'ספרדית', 'Greek': 'יוונית', 'Russian': 'רוסית', 'Polish': 'פולנית',
    // the page (index.html)
    'Voice mode': 'מצב קולי', 'Map': 'מפה', 'Menu': 'תפריט', 'Words of this mode that are mastered': 'מילים שכבר שולטים בהן',
    'Press': 'לחצו', 'for a hint': 'לרמז', '⌨ Type instead': '⌨ להקליד במקום', 'click, or type': 'ללחוץ או להקליד',
    'Your answer': 'התשובה שלכם', 'Switch to voice mode': 'למצב קולי', '✕ Hide': '✕ הסתרה', 'Momentum': 'תנופה',
    'check': 'בדיקה', 'hear it again': 'לשמוע שוב', 'hint': 'רמז', 'previous card': 'הכרטיס הקודם', 'answer ·': 'תשובה ·',
    'settings': 'הגדרות', 'class words': 'מילים מהשיעור', 'details': 'פרטים', 'I know this word': 'אני מכיר את המילה', 'mode: A1': 'מצב: A1',
    'voice: off': 'קול: כבוי', 'voice: on': 'קול: פועל', 'map': 'מפה', 'start over': 'להתחיל מחדש',
    'Settings': 'הגדרות', 'Changes apply from the next question and are saved on this computer.': 'השינויים חלים מהשאלה הבאה ונשמרים במכשיר הזה.',
    'Voice': 'קול', 'German voice': 'קול', 'Test': 'בדיקה',
    'Words are played from recordings, so they start at once. This voice is only used for a word without a recording, such as one you pasted yourself.': 'המילים מושמעות מהקלטות, אז הן מתחילות מיד. הקול הזה משמש רק למילה בלי הקלטה, למשל מילה שהדבקתם בעצמכם.',
    'Mute the voice': 'להשתיק את הקול', 'Play a sound on right and wrong answers': 'צליל בתשובה נכונה ושגויה',
    'Show vowel points (nikud) on the Hebrew words': 'להציג ניקוד במילים בעברית',
    'Voice mode: every card is spoken, and you answer by speaking': 'מצב קולי: כל כרטיס מוקרא, ועונים בקול',
    'Reported sentences': 'משפטים שדווחו', 'Copy the list': 'להעתיק את הרשימה', 'Algorithm': 'אלגוריתם', 'Restore defaults': 'ברירת מחדל',
    'Reset progress': 'איפוס ההתקדמות', 'Done': 'סיום', 'Words': 'מילים',
    'Paste words from class, one per line, as': 'הדביקו מילים מהשיעור, אחת בכל שורה, בצורה',
    'German - English': '{L} - {N}',
    '. Free text works too. You get a list to approve before anything is added. Class words come up more often, and earlier.': '. אפשר גם טקסט חופשי. לפני שמשהו נוסף תקבלו רשימה לאישור. מילים מהשיעור יופיעו יותר ומוקדם יותר.',
    'Find words': 'חיפוש מילים', 'Add the ticked words': 'להוסיף את המסומנות', 'Cancel': 'ביטול',
    'mastered': 'שולטים', 'not yet': 'עוד לא', 'weak': 'חלש',
    // stats over the card
    ' · on this PC, starts at once': ' · במכשיר הזה, מיידי', ' · online, short delay': ' · ברשת, השהיה קצרה',
    'close friend': 'חבר קרוב', 'close friends': 'חברים קרובים', 'friend': 'חבר', 'friends': 'חברים', 'met': 'הכרתי', 'Every word you have met: the words in play, the ones from the Lazy Lagoon and the ones you looked up': 'כל מילה שהכרת: המילים במשחק, אלה מהלגונה העצלה ואלה שחיפשת', 'lost touch': 'התרחקו',
    'Words you know in both directions. Open the list': 'מילים שאתם יודעים בשני הכיוונים. לפתיחת הרשימה',
    'Words whose meaning you know at {p} or more, close friends and lost-touch words included: the size of your vocabulary': 'מילים שאתם יודעים את הפירוש שלהן ב־{p} ומעלה, כולל חברים קרובים ומילים שהתרחקו: גודל אוצר המילים שלכם',
    'Close friends once, faded with time since.': 'היו חברים קרובים, ודהו עם הזמן.',
    'of vocabulary': 'מאוצר המילים', 'of A1 vocabulary': 'מ־A1', 'of A2 vocabulary': 'מ־A2', 'of class vocabulary': 'ממילות השיעור',
    'Friends and close friends out of all words of this mode': 'חברים וחברים קרובים מתוך כל המילים',
    'Playing vocabulary of {n} word': 'אוצר מילים במשחק: מילה {n}', 'Playing vocabulary of {n} words': 'אוצר מילים במשחק: {n} מילים',
    ' · {n} more join with the next wave': ' · עוד {n} יצטרפו בגל הבא',
    ' · every class word is in play': ' · כל מילות השיעור במשחק', ' · every A2 word is in play': ' · כל מילות A2 במשחק', ' · every word of the list is in play': ' · כל מילות הרשימה במשחק',
    'leave the round': 'לצאת מהסבב', 'close': 'סגירה',
    '{a} of {b} cards not familiar enough yet': '{a} מתוך {b} כרטיסים עוד לא מוכרים מספיק', 'Every card is familiar enough now': 'כל הכרטיסים מוכרים מספיק עכשיו',
    ' · Esc leaves, progress is kept': ' · Esc ליציאה, ההתקדמות נשמרת',
    'Right first answers among your last {n} regular cards. New words need {p} (the mark).': 'תשובות ראשונות נכונות מתוך {n} הכרטיסים האחרונים. מילים חדשות צריכות {p} (הסימן).',
    'Breaking the ice: {n} of 10 answers': 'שוברים את הקרח: {n} מתוך 10 תשובות',
    'Life of the party: ready to meet new strangers': 'החיים של המסיבה: מוכנים להכיר זרים חדשים',
    'Awkward silence: more time with the ones you know least, no new strangers for now': 'שקט מביך: עוד זמן עם המילים הכי חלשות, בינתיים בלי זרים חדשים',
    'Good company: a little more and new strangers join': 'חברה טובה: עוד קצת וזרים חדשים מצטרפים',
    'New words': 'מילים חדשות', 'all in play': 'כולן במשחק', '{a} of {b}': '{a} מתוך {b}',
    'Average confidence of your newest words, against what new words need.': 'הממוצע של המילים הכי חדשות שלכם, לעומת מה שמילים חדשות צריכות.',
    'New words wait · {n} word is not a close friend yet, the limit is {m}': 'מילים חדשות מחכות · מילה {n} עוד לא חבר קרוב, הגבול הוא {m}',
    'New words wait · {n} words are not close friends yet, the limit is {m}': 'מילים חדשות מחכות · {n} מילים עוד לא חברים קרובים, הגבול הוא {m}',
    'Momentum holds new words back · they come anyway after {n} more right answer': 'אין מספיק תנופה למילים חדשות · הן יגיעו אחרי עוד תשובה נכונה {n}',
    'Momentum holds new words back · they come anyway after {n} more right answers': 'אין מספיק תנופה למילים חדשות · הן יגיעו אחרי עוד {n} תשובות נכונות',
    'New words come when your newest words average {a} · now {b}': 'מילים חדשות יגיעו כשהממוצע של החדשות יהיה {a} · עכשיו {b}',
    'New words wait for more momentum': 'מילים חדשות מחכות לעוד תנופה',
    'mode: {m}': 'מצב: {m}', 'class': 'שיעור', 'Switch between A1, A2 and class words': 'מעבר בין A1, A2 ומילים מהשיעור',
    'Switch between A1 and A2 words': 'מעבר בין מילים של A1 ושל A2',   // [levels]
    // the name of a card (how well it is known)
    'Stranger': 'זר', 'Familiar face': 'פנים מוכרות', 'Friend': 'חבר', 'Close friend': 'חבר קרוב', 'Old friend': 'חבר ותיק',
    'Drifting apart': 'מתרחקים', 'Lost touch': 'התרחקו', 'Catching up': 'נפגשים מחדש',
    'You have only just met': 'רק הכרתם', 'You have seen it around': 'כבר ראיתם אותה פה ושם', 'Nearly there': 'כמעט שם',
    'You know it in both directions': 'אתם יודעים אותה בשני הכיוונים', 'A close friend for a long time: it hardly fades any more': 'חבר קרוב כבר הרבה זמן: כמעט לא דוהה יותר',
    'Low, and missed several times in a row: it is asked more often': 'חלשה, ופספסתם אותה כמה פעמים ברצף: היא תופיע יותר',
    'A close friend once, faded since': 'הייתה חבר קרוב, ומאז דהתה',
    'A close friend once, on its way back: it gains faster than a new word': 'הייתה חבר קרוב ובדרך חזרה: מתחזקת מהר יותר ממילה חדשה',
    // the cards
    'el or la?': 'el או la?', 'ο, η or το?': 'ο, η או το?', 'der, die or das?': 'der, die או das?',
    'Tap its article': 'בחרו את התווית', 'Tap its article, or press 1 or 2': 'בחרו את התווית, או לחצו 1 או 2', 'Tap its article, or press 1, 2 or 3': 'בחרו את התווית, או לחצו 1, 2 או 3',
    '{n} new words added.': 'נוספו {n} מילים חדשות.', 'No words to practice': 'אין מילים לתרגול',
    'New function word': 'מילת קישור חדשה', 'New word · ': 'מילה חדשה · ', 'General': 'כללי', '✓ New friend': '✓ חבר חדש',
    'Type your guess': 'הקלידו ניחוש', 'Now type it in GERMAN · or Enter to skip': 'עכשיו הקלידו ב{L} · או Enter לדלג',
    'Now type it in GERMAN': 'עכשיו הקלידו ב{L}',
    'Listening · German → English': 'האזנה · {L} ← {N}', 'English → German': '{N} ← {L}', 'Function word · German → English': 'מילת קישור · {L} ← {N}', 'German → English': '{L} ← {N}',
    'Group · ': 'קבוצה · ', 'Play it again': 'להשמיע שוב',
    'Listen and type the English meaning · Space plays it again': 'הקשיבו והקלידו את הפירוש ב{N} · רווח משמיע שוב',
    'Seeing it a few times is what makes it stay.': 'כמה פעמים שרואים מילה, ככה היא נשארת.',
    'German, with {a}': '{L}, עם {a}', 'In German': 'ב{L}', 'In English': 'ב{N}', 'no answer': 'אין תשובה',
    'Yes, that is the German word (check its spelling above). Now type its English meaning': 'כן, זו המילה ב{L} (בדקו את האיות למעלה). עכשיו הקלידו את הפירוש ב{N}',
    'Yes, that is the German word. Now type its English meaning': 'כן, זו המילה ב{L}. עכשיו הקלידו את הפירוש ב{N}',
    '“{w}” fits the meaning too, but another word is wanted here. Try again.': '„{w}” מתאים גם, אבל כאן מחפשים מילה אחרת. נסו שוב.',
    'You said': 'אמרתם', 'You typed': 'הקלדתם',
    'Typed as it sounds, in Latin letters. In Hebrew letters: ': 'הוקלד לפי הצליל, באותיות לטיניות. באותיות עבריות: ',
    '“{a}” is a different word: {b}.': '„{a}” היא מילה אחרת: {b}.', 'The article is {a}.': 'התווית היא {a}.', 'The article is missing: {a}.': 'חסרה התווית: {a}.',
    'Check the capital letters: nouns start with a capital, other words do not.': 'שימו לב לאותיות גדולות: שם עצם מתחיל באות גדולה, מילים אחרות לא.',
    'Written the same:': 'נכתב אותו דבר:',
    'Circle {n} ✓ {m} friends': 'מעגל {n} ✓ {m} חברים',
    'Now let\'s make': 'עכשיו נמצא',
    '{n} friends': '{n} חברים',
    'Open the story': 'לפתוח את הסיפור',
    'Stories': 'סיפורים',
    '{n} page': 'עמוד {n}',
    '{n} pages': '{n} עמודים',
    '{n} question': 'שאלה {n}',
    '{n} questions': '{n} שאלות',
    'Circle {n}': 'מעגל {n}',
    'Words come and go. Friends stay.': 'מילים באות והולכות. חברים נשארים.',
    'You\'ve met {m} words. Now make {n} of them friends.': 'הכרתם {m} מילים. עכשיו הפכו {n} מהן לחברות.',
    'Make {n} friends: words you know without help.': 'מצאו {n} חברים: מילים שאתם יודעים בלי עזרה.',
    'Let\'s go': 'יוצאים לדרך',
    'Circle {n} · done': 'מעגל {n} · הושלם',
    'You made {n} friend': 'מצאתם חבר {n}',
    'You made {n} friends': 'מצאתם {n} חברים',
    '{n} cards': '{n} כרטיסים',
    'Meet new friends': 'להכיר חברים חדשים',
    'Get to know them better': 'להכיר אותם טוב יותר',
    'Take a break': 'לקחת הפסקה',
    'Time for a break': 'זמן להפסקה',
    'Your friends will wait for you here.': 'החברים שלכם יחכו לכם כאן.',
    'Circle {n} · make {g} friends': 'מעגל {n} · מצאו {g} חברים',
    'Closest to friendship': 'הכי קרובים לחברות',
    'reading': 'קריאה',
    'writing': 'כתיבה',
    'And you met {n} word': 'והכרתם מילה {n}',
    'And you met {n} words': 'והכרתם {n} מילים',
    'You made a new friend': 'מצאתם חבר חדש',
    'Circle {n} complete': 'מעגל {n} הושלם',
    'New friend': 'חבר חדש',
    'You know what it means now, without help. It stays with you.': 'עכשיו אתם יודעים מה זה אומר, בלי עזרה. זה נשאר איתכם.',
    '{a} of {b} friends': '{a} מתוך {b} חברים',
    'All {n}! The circle is done.': 'כל ה-{n}! המעגל הושלם.',
    '{n} more to close the circle': 'עוד {n} לסגירת המעגל',
    'See the circle': 'למעגל',
    'Keep playing': 'להמשיך לשחק',
    'Circle {n}: {a} of {b} friends made': 'מעגל {n}: {a} מתוך {b} חברים',
    'Introductions': 'היכרות',
    'Meet {n} words': 'הכירו {n} מילים',
    'Let\'s meet them': 'בואו נכיר',
    'Only the letters of this word are lit now': 'עכשיו דולקות רק האותיות של המילה', 'Guiding you letter by letter': 'אני מוביל אתכם אות אחרי אות',
    'Type it once more in GERMAN · or Enter to go on': 'הקלידו שוב ב{L} · או Enter להמשך', 'Type it once more in GERMAN': 'הקלידו שוב ב{L}',
    'Now type it in GERMAN · or Enter to go on': 'עכשיו הקלידו ב{L} · או Enter להמשך',
    'Type the green word to practice, or press Enter': 'הקלידו את המילה הירוקה או Enter', 'Type the green word to practice, or press Continue': 'הקלידו את המילה הירוקה או המשך', 'Type the green word': 'הקלידו את המילה הירוקה', 'Type the meaning': 'הקלידו את הפירוש',
    'Type the meaning to practice, or press Enter': 'הקלידו את הפירוש לתרגול, או Enter', 'Type the meaning to practice, or press Continue': 'הקלידו את הפירוש לתרגול, או המשך',
    'Not the meaning yet. It is written above in gold. Or press {k} again to skip.': 'זה עוד לא הפירוש. הוא כתוב למעלה בזהב. או לחצו שוב {k} כדי לדלג.',
    'Not identical yet. Compare it with the word above: article, capitals and umlauts, or press {k} again to skip.': 'עוד לא זהה. השוו למילה למעלה, או לחצו שוב {k} כדי לדלג.',
    'Not identical yet. Compare it with the sentence above, or press {k} again to skip.': 'עוד לא זהה. השוו למשפט למעלה, או לחצו שוב {k} כדי לדלג.',
    'Not identical yet. Compare it with the German word above, or press {k} again to go on.': 'עוד לא זהה. השוו למילה ב{L} למעלה, או לחצו שוב {k} להמשך.',
    'Not the meaning yet. Compare it with the green one, or press {k} again to skip.': 'זה עוד לא הפירוש. השוו לירוק, או לחצו שוב {k} כדי לדלג.',
    'Not identical yet. Compare it with the green word: article, capitals and umlauts, or press {k} again to skip.': 'עוד לא זהה. השוו למילה הירוקה, או לחצו שוב {k} כדי לדלג.',
    ' · practice': ' · תרגול', ' · write it {a} of 3': ' · כתבו אותה {a} מתוך 3', 'From memory, in German': 'מהזיכרון, ב{L}', 'From memory, in English': 'מהזיכרון, ב{N}',
    // buttons
    'next': 'הבא', 'continue': 'המשך', 'skip': 'דילוג', 'write it again': 'לכתוב שוב', 'practice the other way': 'לתרגל הפוך',
    'start the round': 'להתחיל סבב', 'back to your card': 'חזרה לכרטיס', 'try the card again': 'לנסות שוב את הכרטיס',
    'Continue': 'המשך', 'Skip': 'דילוג', 'Guess': 'ניחוש', '💡 Hint': '💡 רמז', "I don't know": 'לא יודע', 'Check': 'בדיקה', 'space': 'רווח', 'Enter': 'Enter',
    // groups, tenses, matching
    'Verb tenses': 'זמני פעלים', 'Word group': 'קבוצת מילים', '{s} · {p} known': '{s} · {p} ידוע', '{n} words': '{n} מילים', ' · {n} sentences': ' · {n} משפטים',
    'Present': 'הווה', 'Past': 'עבר', 'Future': 'עתיד', 'present': 'הווה', 'past': 'עבר', 'future': 'עתיד',
    'Present perfect': 'הווה מושלם', 'present perfect': 'הווה מושלם', 'perfect': 'הווה מושלם', 'Present simple': 'הווה פשוט', 'Past simple': 'עבר פשוט',   // [en-tenses] the English tenses
    'Practice present': 'תרגול הווה', 'Practice past': 'תרגול עבר', 'Practice future': 'תרגול עתיד', 'Practice this group': 'לתרגל את הקבוצה',
    'who says it?': 'מי אומר?', 'which tense?': 'איזה זמן?', 'Part {a} of 3 · {t} · {n} forms': 'חלק {a} מתוך 3 · {t} · {n} צורות',
    'All in place!': 'הכול במקום!', 'Done, with one slip.': 'סיימתם, עם טעות אחת.', '{n} slips · again soon.': '{n} טעויות · שוב בקרוב.', '{n} slips · back next time.': '{n} טעויות · נחזור בפעם הבאה.',
    'All matched ✓': 'הכול מותאם ✓', 'Drag each word onto its meaning': 'גררו כל מילה אל הפירוש שלה', ' · match': ' · התאמה',
    'I': 'אני', 'you': 'אתה', 'he': 'הוא', 'she': 'היא', 'we': 'אנחנו', 'you all': 'אתם', 'they': 'הם', 'he / she': 'הוא / היא', 'he / she / it': 'הוא / היא / זה',
    'they (m.)': 'הם', 'they (f.)': 'הן', 'you (m.)': 'אתה', 'you (f.)': 'את',
    '{s} · {p} done': '{s} · {p} הושלם', 'Start the round': 'להתחיל סבב', 'Close': 'סגירה',
    'Enter starts · ↑ folds it back': 'Enter מתחיל · ↑ מקפל', 'Enter starts · ↑ folds it back · the words join your vocabulary': 'Enter מתחיל · ↑ מקפל · המילים מצטרפות לאוצר המילים',
    'Press ': 'לחצו ', ' to practice these tenses': ' כדי לתרגל את הזמנים', ' to practice the group': ' כדי לתרגל את הקבוצה',
    '{t} of {v} done ✓': '{t} של {v} הושלם ✓', 'Group finished: {t}.': 'הקבוצה הושלמה: {t}.', 'Group round left · its progress is kept.': 'יצאתם מסבב הקבוצה · ההתקדמות נשמרת.',
    ' · done in {t}': ' · הושלם ב־{t}', ' · they stay in your game': ' · הן נשארות במשחק', '{t} done!': '{t} הושלם!', 'Explore the map': 'לסייר במפה', 'Practice again': 'לתרגל שוב', 'Each card once more': 'כל כרטיס עוד פעם אחת',
    // pictures, beginner sentences
    'Picture · which word is it?': 'תמונה · איזו מילה זו?', 'Picture · tap what you see': 'תמונה · בחרו מה שאתם רואים', 'Listen · tap the words you hear': 'הקשבה · בחרו את המילים שאתם שומעים',
    '✓ Right': '✓ נכון', '✗ Not quite · it is': '✗ לא בדיוק · זה', '✓ Done · {n} slips': '✓ סיימתם · {n} טעויות', '✓ Done · {n} slip': '✓ סיימתם · טעות {n}',
    'build the sentence': 'בנו את המשפט', 'answer what you hear': 'ענו על מה ששמעתם', 'heard again': 'שוב', 'listen': 'האזנה',
    'Tap the letters in order': 'בחרו את האותיות לפי הסדר', 'Tap the word parts in order': 'בחרו את חלקי המילה לפי הסדר', 'Tap the words in order': 'בחרו את המילים לפי הסדר', 'Someone says this to you. Answer: {a}': 'מישהו אומר לכם את זה. ענו: {a}',
    'Type what you hear, in English': 'הקלידו ב{N} את מה ששמעתם', 'What does it mean?': 'מה זה אומר?',
    // start: steps, name, level
    'The game opens up now · the next step comes in a while': 'עכשיו המשחק נפתח · השלב הבא יגיע עוד מעט',
    'Starter steps done · new words come by themselves from here': 'שלבי ההתחלה הושלמו · מעכשיו מילים חדשות מגיעות לבד',
    'Next step': 'השלב הבא', 'Start': 'מתחילים', ' · again': ' · שוב',
    'What is your name?': 'איך קוראים לכם?', 'You will say "My name is …" with your own name.': 'תגידו "My name is …" עם השם שלכם.',
    ' Write it in {l} letters.': ' כתבו אותו באותיות של {l}.', ' It stays on this device.': ' הוא נשאר במכשיר הזה.', 'Use my name': 'להשתמש בשם שלי',
    'How much {l} do you know?': 'כמה {L} אתם יודעים?', 'A new start · your words are kept.': 'התחלה חדשה · המילים שלכם נשמרות.',
    'The game starts at your level and adjusts as you play.': 'המשחק מתחיל ברמה שלכם ומתאים את עצמו תוך כדי.',
    'As found from your play so far': 'לפי מה שראינו במשחק עד עכשיו', 'Beginner': 'מתחילים', 'New to it: short first steps, one by one': 'חדשים לגמרי: צעדים ראשונים קצרים, אחד אחד',
    'A1': 'A1', 'A2': 'A2', 'I know the basics: a warm-up of five everyday words': 'אני מכיר את הבסיס: חימום של חמש מילים יומיומיות',
    'I can manage simple talks: a warm-up of five words': 'אני מסתדר בשיחות פשוטות: חימום של חמש מילים',
    // previous card, adding words, adventures
    'Previous card · {a} of {b} back · ': 'כרטיס קודם · {a} מתוך {b} אחורה · ', ' older · ': ' ישן יותר · ', ' back to your card': ' חזרה לכרטיס', ' newer': ' חדש יותר',
    'Back to your card': 'חזרה לכרטיס', 'Newer': 'חדש יותר', 'In your words': 'במילים שלכם', 'Add to my words · A': 'להוסיף למילים שלי · A',
    'Added': 'נוספה', '{w} added to your words': '{w} נוספה למילים שלכם',
    '“{w}” is ignored from now on · take it back in the word list (F2), tab Ignored.': '„{w}” לא תופיע מעכשיו · אפשר להחזיר אותה ברשימת המילים (F2), בלשונית "מדולגות".',
    'Adventure · ': 'הרפתקה · ', ' · practice ': ' · תרגול ', 'Add to my words': 'להוסיף למילים שלי', 'Add to my words · F9': 'להוסיף למילים שלי · F9', 'Add to my words anyway': 'להוסיף בכל זאת',
    'Once more from memory: type the English meaning': 'עוד פעם מהזיכרון: הקלידו את הפירוש ב{N}',
    'A word from outside your list. Guess the English meaning: right, and it joins your words': 'מילה מחוץ לרשימה. נחשו את הפירוש ב{N}: צדקתם, והיא מצטרפת למילים שלכם',
    'Adventure over · {a} of {b} word joined.': 'ההרפתקה נגמרה · {a} מתוך {b} מילה הצטרפה.', 'Adventure over · {a} of {b} words joined.': 'ההרפתקה נגמרה · {a} מתוך {b} מילים הצטרפו.',
    'Added to your words in play · starts at {p}': 'נוספה למילים שבמשחק · מתחילה ב־{p}', 'Added to your words in play.': 'נוספה למילים שבמשחק.',
    'Not added. It comes once more for practice.': 'לא נוספה. היא תופיע שוב לתרגול.', 'Not added to your words. It may come back another time.': 'לא נוספה. אולי היא תחזור בפעם אחרת.',
    ' You knew {n} of them: another adventure follows.': ' ידעתם {n} מהן: מגיעה עוד הרפתקה.',
    // voice
    'Tap': 'הקישו', 'Press Space': 'לחצו רווח', '{k} to start': '{k} כדי להתחיל', '● Listening…': '● מקשיב…', '{k} for the next card': '{k} לכרטיס הבא',
    '{k} to answer': '{k} כדי לענות', '{k}, then speak': '{k}, ואז דברו', 'Heard: “{t}”': 'שמעתי: „{t}”',
    'The microphone is blocked. Allow it for this page, then try again.': 'המיקרופון חסום. אפשרו אותו לדף הזה ונסו שוב.',
    'Speech recognition is switched off on this device. On an iPhone, turn on Siri or Dictation in Settings, then try again.': 'זיהוי הדיבור כבוי במכשיר הזה. באייפון, הפעילו את Siri או הכתבה בהגדרות ונסו שוב.',
    'No microphone was found.': 'לא נמצא מיקרופון.', 'Speech recognition needs an internet connection. Try again.': 'זיהוי דיבור צריך אינטרנט. נסו שוב.',
    'This browser cannot recognise this language.': 'הדפדפן הזה לא מזהה את השפה הזו.',
    'From memory: say the English meaning': 'מהזיכרון: אמרו את הפירוש ב{N}', 'From memory: say the German word': 'מהזיכרון: אמרו את המילה ב{L}',
    'From memory: say the German word with its article': 'מהזיכרון: אמרו את המילה ב{L}', 'Say the German word': 'אמרו את המילה ב{L}',
    'Say the German word with its article (der, die, das)': 'אמרו את המילה ב{L}', 'Say the English meaning': 'אמרו את הפירוש ב{N}',
    'Once more from memory: say the English meaning': 'עוד פעם מהזיכרון: אמרו את הפירוש ב{N}', 'Adventure word. Say the English meaning': 'מילת הרפתקה. אמרו את הפירוש ב{N}',
    'Say it once more.': 'אמרו את זה שוב.', 'Repeat after me: say the German word': 'חזרו אחריי: אמרו את המילה ב{L}',
    'New word. Say what you think it means in English, or stay silent to hear it': 'מילה חדשה. אמרו ב{N} מה היא אומרת לדעתכם, או שתקו כדי לשמוע',
    'Hear every card and answer by speaking': 'לשמוע כל כרטיס ולענות בקול', 'This browser has no speech recognition': 'לדפדפן הזה אין זיהוי דיבור',
    'Needs a microphone and an internet connection. On a computer it works in Chrome and Edge.': 'צריך מיקרופון ואינטרנט. במחשב זה עובד ב־Chrome וב־Edge.',
    'This browser has no speech recognition, so voice mode is not available here. Chrome, Edge and Safari have it.': 'לדפדפן הזה אין זיהוי דיבור, ולכן אין כאן מצב קולי. יש את זה ב־Chrome, ב־Edge וב־Safari.',
    'No German voice was found in this browser, so words are not spoken. Adding German under Windows Settings → Time & language → Speech installs one.': 'לא נמצא בדפדפן קול ב{L}, ולכן המילים לא מוקראות. אפשר להתקין קול בהגדרות של Windows ← זמן ושפה ← דיבור.',
    // menu, word list, reset
    'Language: {l} · switch': 'שפה: {l} · החלפה', 'Start over': 'להתחיל מחדש', 'Tap again to erase all progress': 'הקישו שוב כדי למחוק את כל ההתקדמות',
    'Swipe up for a hint': 'החליקו למעלה לרמז', 'Close friends': 'חברים קרובים', 'Class words': 'מילים מהשיעור', 'In play': 'במשחק', 'Ignored': 'מדולגות',
    'No close friends yet. A word becomes one when both directions reach {p}.': 'עוד אין חברים קרובים. מילה הופכת לחבר קרוב כששני הכיוונים מגיעים ל־{p}.',
    'No one is drifting apart right now.': 'כרגע אף מילה לא מתרחקת.', 'No class words yet. Paste some above.': 'עוד אין מילים מהשיעור. הדביקו כמה למעלה.',
    'No ignored words. F8 on a card marks its word as known already: it is not asked again.': 'אין מילים מדולגות. F8 על כרטיס מסמן שהמילה כבר ידועה: היא לא תישאל שוב.',
    'No words in play yet.': 'עוד אין מילים במשחק.', 'Ignored: not asked': 'מדולגת: לא נשאלת', 'On the way': 'בדרך',
    'to English ': 'ל{N} ', ' · to German ': ' · ל{L} ', ' · function word': ' · מילת קישור', 'not introduced yet': 'עוד לא הוצגה',
    'Ask this word again': 'לשאול שוב את המילה', 'Remove this word': 'להסיר את המילה', 'Stop prioritising this word': 'להפסיק להעדיף את המילה',
    'Click again to erase all progress': 'לחצו שוב כדי למחוק את כל ההתקדמות', 'click again to erase all progress': 'לחצו שוב כדי למחוק את כל ההתקדמות', 'Copied': 'הועתק',
    // map
    'Map of your {l}': 'המפה שלכם: {l}', '{l} map': 'מפה: {l}', 'Close the map': 'לסגור את המפה', 'Zoom in': 'הגדלה', 'Zoom out': 'הקטנה', 'Back home': 'חזרה הביתה',
    'opens with {n} verbs · {h} so far': 'נפתח עם {n} פעלים · עד עכשיו {h}', '{p} known · {g} of {n} gold': '{p} ידוע · {g} מתוך {n} בזהב', '{w} words · {g} of {n} gold': '{w} מילים · {g} מתוך {n} בזהב', '{p} known': '{p} ידוע', 'Close the card': 'לסגור את הכרטיס',
    '{n} group': 'קבוצה {n}', '{n} groups': '{n} קבוצות', 'Group {n} done': 'קבוצה {n} הושלמה', '{n} done': '{n} הושלמו', 'next: group {n}': 'הבא: קבוצה {n}', 'next: group {n} (+{p}%)': 'הבא: קבוצה {n} (‎+{p}%)',
    'every group done ✓': 'כל הקבוצות הושלמו ✓', 'Practice {t} · group {n}': 'תרגול {t} · קבוצה {n}', 'All done here ✓': 'הכול הושלם כאן ✓',
    'Grammar': 'דקדוק', '{a} of {b} verbs done': '{a} מתוך {b} פעלים הושלמו', 'closed for now': 'סגור בינתיים',
    'The {t} of your verbs in play: done in gold': '{t} של הפעלים שבמשחק: הושלם בזהב',
    'The bridge to Grammar opens with {n} verbs in play. You have {h}. Meet more verbs (Doing & describing) and the tenses open up.': 'הגשר לדקדוק נפתח עם {n} פעלים במשחק. יש לכם {h}. הכירו עוד פעלים (עושים ומתארים) והזמנים ייפתחו.',
    'Practice {t} · {w}': 'תרגול {t} · {w}', 'Opens with {n} verbs': 'נפתח עם {n} פעלים', 'First steps': 'צעדים ראשונים',
    'Done ✓ · you can play it again': 'הושלם ✓ · אפשר לשחק שוב', 'Playing now': 'משחקים עכשיו', 'A warm-up round: ten words at your level': 'סבב חימום: עשר מילים ברמה שלכם',
    'Your next step': 'השלב הבא שלכם', 'Not played yet · you can play it now': 'עוד לא שיחקתם · אפשר לשחק עכשיו',
    'Play the warm-up again': 'לשחק שוב את החימום', 'Play step {n} again': 'לשחק שוב את שלב {n}', 'Start the warm-up': 'להתחיל את החימום', 'Start step {n}': 'להתחיל את שלב {n}',
    'Drawing the map…': 'מציירים את המפה…', 'The map could not be loaded.': 'לא הצלחנו לטעון את המפה.',
    // rounds
    '{n} minute': 'דקה {n}', '{n} minutes': '{n} דקות', 'Play on': 'להמשיך לשחק', '{n} new friends!': '{n} חברים חדשים!', 'Round {n} done in {t}.': 'סבב {n} הושלם ב־{t}.',
    'Meet {n} more': 'להכיר עוד {n}', 'Done for today': 'סיימתי להיום', 'See you tomorrow': 'נתראה מחר',
    'Your {n} new friends will be waiting. The next round is ready whenever you are.': '{n} החברים החדשים שלכם יחכו לכם. הסבב הבא מוכן מתי שתרצו.',
    'Round {n} · done': 'סבב {n} · הושלם', 'Round {n} done!': 'סבב {n} הושלם!', 'Coming up': 'הבא בתור', 'Well done': 'כל הכבוד',   // the note cards
    'Make {n} friends': 'להכיר {n} חברים', 'Make {n} new friends': 'להכיר {n} חברים חדשים',
    // first tips (intro.js)
    'Meet your first {l} word': 'המילה הראשונה שלכם ב{L}', 'You will meet words one by one. ': 'תכירו את המילים אחת אחת. ',
    'Already know each other? Type what it means in English. Never met? Press {k} for an introduction.': 'כבר מכירים? הקלידו מה זה אומר ב{N}. עוד לא נפגשתם? לחצו {k} להיכרות.',
    'Every word starts as a stranger': 'כל מילה מתחילה כזרה', 'The more you meet, the closer you get: Stranger, Familiar face, Friend, Close friend.': 'ככל שנפגשים יותר, מתקרבים יותר: זר, פנים מוכרות, חבר, חבר קרוב.',
    'This game learns you': 'המשחק הזה לומד אתכם',
    'It remembers what you forget. The words you struggle with come back often; the ones you\'ve got, rarely. Every minute goes where you need it.': 'הוא זוכר מה ששוכחים. מילים קשות חוזרות הרבה, ומילים שכבר יודעים חוזרות לעתים רחוקות. כל דקה הולכת למקום שצריך.',
    'Ready to make friends?': 'מוכנים להכיר חברים?', 'Your first mission: make 20 new friends. No awkward small talk, just type. They are friendlier than they look!': 'המשימה הראשונה: להכיר 20 חברים חדשים. בלי סמול טוק מביך, רק להקליד. הם נחמדים יותר ממה שהם נראים!',
    'Tip {a} of {b}': 'טיפ {a} מתוך {b}', 'Got it': 'הבנתי', 'Skip tips': 'לדלג על הטיפים', 'Start playing': 'מתחילים לשחק', 'Next': 'הבא',
    // course chooser
    'Choose a language': 'בחירת שפה', 'Which language do you want to learn?': 'איזו שפה תרצו ללמוד?', 'you are here': 'אתם כאן',
    'Each language keeps its own progress. You can switch later from the menu.': 'לכל שפה התקדמות משלה. אפשר להחליף אחר כך מהתפריט.',
    'Each language keeps its own progress: nothing is lost by switching.': 'לכל שפה התקדמות משלה: שום דבר לא הולך לאיבוד כשמחליפים.',
    'Stay with {l}': 'להישאר עם {l}', 'language: {l}': 'שפה: {l}', 'Learn another language. Each one keeps its own progress': 'ללמוד שפה אחרת. לכל אחת התקדמות משלה',
    'Hear the {l} word again': 'לשמוע שוב את המילה',
    // Arcade Isles games
    'score': 'ניקוד', 'moves': 'מהלכים', 'Moves': 'מהלכים', 'WORD CRUSH': 'מילים בפיצוץ', 'Word Crush': 'מילים בפיצוץ', 'Combo x2!': 'קומבו x2!', 'Combo x3!!': 'קומבו x3!!', 'WOW x4!!!': 'וואו x4!!!',
    'Meet a few more words first, then come back to the lagoon.': 'הכירו קודם עוד כמה מילים, ואז תחזרו ללגונה.',
    // the arcade's host (app.js) and its islets on the map
    'Flip two cards: find each word and its picture.': 'הפכו שני קלפים: מצאו כל מילה והתמונה שלה.',
    'Swap pictures to line up three of a word. Pop!': 'החליפו תמונות כדי ליישר שלוש של אותה מילה. פוף!',
    'One word at a time: swipe it to its picture.': 'מילה אחת בכל פעם: החליקו אותה אל התמונה שלה.',
    'Good try!': 'ניסיון יפה!', 'Nice!': 'יפה!', 'Score {n}': 'ניקוד {n}', 'New best!': 'שיא חדש!',
    'Play again': 'לשחק שוב', 'Back to the map': 'חזרה למפה', 'This game could not start.': 'המשחק הזה לא הצליח להתחיל.',
    // sentence ordering cards (the English course has them too)
    'Sentences · {a}/{b} · {k}': 'משפטים · {a}/{b} · {k}', 'Sentences done · {a} of {b} right.': 'המשפטים הושלמו · {a} מתוך {b} נכונים.',
    // [en-qa] question and answer cards (the English courses have them too)
    'Questions · {a}/{b}': 'שאלות · {a}/{b}', 'Answer: {a}': 'תשובה: {a}', 'Questions done · {a} of {b} right.': 'השאלות הושלמו · {a} מתוך {b} נכונות.',
    ' · {n} slips': ' · {n} טעויות', ' · {n} slip': ' · טעות {n}', '✓ Done': '✓ הושלם', '✓ Also possible{s}': '✓ אפשר גם{s}',
    'It comes again in this round.': 'הוא יחזור בסבב הזה.', 'order': 'סידור', 'Sentence · {p}%': 'משפט · {p}%',
    'Put the words in the order you hear them': 'סדרו את המילים לפי מה ששמעתם', 'Put the German words in order': 'סדרו את המילים ב{L}',
    'Arcade Isles': 'איי המשחקים', 'Close the game': 'לסגור את המשחק', 'Arcade Isles · a mini-game': 'איי המשחקים · משחקון', '{n} of 3 stars': '{n} מתוך 3 כוכבים',
    'Coming soon': 'בקרוב', 'Not played yet': 'עוד לא שיחקתם', 'soon': 'בקרוב', 'Play ▶': '◀ לשחק',
    'Your best · played {n} time': 'השיא שלכם · שיחקתם פעם {n}', 'Your best · played {n} times': 'השיא שלכם · שיחקתם {n} פעמים',
    'Lazy Lagoon': 'הלגונה העצלה', 'Memory Cove': 'מפרץ הזיכרון', 'Perfect!': 'מושלם!', 'Great!': 'מעולה!', 'Done!': 'סיימתם!',
    // Key Lineup (games/lineup.js; the suspect card's other texts are below)
    'Key Lineup': 'מסדר המפתח', 'Case {a} of {b}': 'תיק {a} מתוך {b}',
    'Five cases in a row: listen to the witness and catch who took the key.': 'חמישה תיקים ברצף: הקשיבו לעדה ותפסו מי לקח את המפתח.',
    // Market Pier (games/shop.js)
    'Market Pier': 'רציף השוק', 'Customers ask for your words: tap each thing as many times as they want, then hand it over.': 'לקוחות מבקשים את המילים שלכם: הקישו על כל דבר כמה פעמים שהם רוצים, ותנו להם.',
    'Give': 'לתת', 'Listen!': 'הקשיבו!', 'tap to read': 'הקישו כדי לקרוא', 'Tap the pictures to put them here': 'הקישו על התמונות כדי לשים אותן כאן',
    'Clear the counter': 'לפנות את הדלפק', 'Hear it again': 'לשמוע שוב', 'Take one back': 'להחזיר אחד', 'Combo ×{n}!': 'קומבו ×{n}!', 'Closing time!': 'סוגרים!',
    'Learn a few more words with pictures first, then come back to the market!': 'למדו עוד כמה מילים עם תמונות, ואז חזרו לשוק!',
    // the bonus card and the lagoon's round of the lazy list
    'or drag': 'או לגרור', 'Space': 'רווח', 'Bonus round!': 'סבב בונוס!', 'A quick breather': 'רגע לנשום', '30 seconds of quick swipes · new words': '30 שניות של החלקות מהירות · מילים חדשות', 'Go!': 'קדימה!',
    'New words': 'מילים חדשות', '{n} new words today!': '{n} מילים חדשות היום!', 'How do you feel?': 'איך את/ה מרגיש/ה?', 'Strengthen my words': 'לחזק את המילים שלי', 'Explore new words': 'לגלות מילים חדשות',
    // the daily lagoon offer, the first time the game opens each day
    '1-minute lagoon to start?': 'דקה בלגונה בהתחלה?', 'Lazy Lagoon · quick swipes · new words': 'הלגונה העצלה · החלקות מהירות · מילים חדשות', 'Yes': 'כן', 'Not now': 'לא עכשיו',
    'New friends: {n}': 'חברים חדשים: {n}', 'Look closely!': 'הסתכלו טוב!', 'Rising: {n}': 'בדרך למעלה: {n}', 'Word check': 'בדיקת מילה', 'Four pictures!': 'ארבע תמונות!', 'Type the {t} form for {p}': 'הקלידו את צורת ה{t} עבור {p}', ' · from memory': ' · מהזיכרון', '{n} forms · get each one right once and the {t} of {v} is done.': '{n} צורות · כל אחת נכון פעם אחת, ו{t} של {v} הושלם.', 'Last swipe!': 'החלקה אחרונה!', 'In your words now!': 'עכשיו במילים שלכם!',
    'Swipe': 'החלקה', 'Swipe each word to its picture': 'החליקו כל מילה אל התמונה שלה', '{n} in a row': '{n} ברצף', '{n} of {m} right': '{n} מתוך {m} נכון', 'Best run: {n} in a row': 'הרצף הכי ארוך: {n}', 'New words: {n}': 'מילים חדשות: {n}', 'On their way up: {n}': 'בדרך למעלה: {n}', 'Meet a few more words first, then come back.': 'הכירו קודם עוד כמה מילים, ואז תחזרו.',
    // the beginner's steps (starter.js)
    'Step 1 · People': 'שלב 1 · אנשים', 'Step 2 · Travel words': 'שלב 2 · מילים לטיול', 'Step 3 · First sentences': 'שלב 3 · משפטים ראשונים',
    'Step 4 · Numbers & prices': 'שלב 4 · מספרים ומחירים', 'Step 5 · At the café': 'שלב 5 · בבית הקפה', 'Step 6 · Finding your way': 'שלב 6 · למצוא את הדרך',
    'Step 7 · About me': 'שלב 7 · עליי', 'Step 8 · Time & days': 'שלב 8 · זמן וימים', 'Step 9 · Shopping': 'שלב 9 · קניות',
    'Step 10 · First conversation': 'שלב 10 · שיחה ראשונה', 'Warm-up · Everyday life': 'חימום · חיי היום־יום', 'Warm-up · Out and about': 'חימום · בחוץ',
    'The words for people, and how to say yes, no and hello.': 'מילים לאנשים, ואיך אומרים כן, לא ושלום.',
    'Eight words every traveler needs on day one.': 'שמונה מילים שכל מטייל צריך ביום הראשון.',
    'Four verbs, then your first sentences: build them from tiles.': 'ארבעה פעלים, ואז המשפטים הראשונים שלכם: בונים אותם מאריחים.',
    'Count to twenty and ask what things cost.': 'לספור עד עשרים ולשאול כמה דברים עולים.', 'Count to twenty, and ask what something costs.': 'לספור עד עשרים ולשאול כמה משהו עולה.',
    'Count to twenty, then ask what things cost.': 'לספור עד עשרים, ואז לשאול כמה דברים עולים.',
    'Order drinks and cake, then ask for the bill.': 'להזמין שתייה ועוגה, ואז לבקש חשבון.', 'Order a drink, a cake, and ask for the bill.': 'להזמין משהו לשתות, עוגה, ולבקש חשבון.',
    'Ask the way and understand left, right and straight on.': 'לשאול על הדרך ולהבין שמאלה, ימינה וישר.', 'Ask where things are, and follow the answer.': 'לשאול איפה דברים נמצאים, ולהבין את התשובה.',
    'Say your name, where you come from and what you speak.': 'להגיד איך קוראים לכם, מאיפה אתם ואיזו שפה אתם מדברים.', 'Say who you are, where you are from, what you speak.': 'להגיד מי אתם, מאיפה אתם ומה אתם מדברים.',
    'Say your name, where you are from and what you speak.': 'להגיד איך קוראים לכם, מאיפה אתם ומה אתם מדברים.',
    'Talk about today, tomorrow, mornings, evenings and the time.': 'לדבר על היום, מחר, בוקר, ערב והשעה.', 'Talk about today, tomorrow and what time it is.': 'לדבר על היום, מחר ומה השעה.',
    'Talk about today, tomorrow, mornings and evenings.': 'לדבר על היום, מחר, בוקר וערב.',
    'Buy things, ask prices and find the shop open.': 'לקנות, לשאול על מחירים ולמצוא חנות פתוחה.', 'Buy things, ask prices, and find what is open.': 'לקנות, לשאול על מחירים ולמצוא מה פתוח.',
    'Find a shop, see what is open, and buy things.': 'למצוא חנות, לראות מה פתוח, ולקנות.',
    'Put it all together: a short chat in a café.': 'הכול ביחד: שיחה קצרה בבית קפה.', 'Greet, order, thank and say goodbye: a whole café visit.': 'לברך, להזמין, להודות ולהיפרד: ביקור שלם בבית קפה.',
    'Greetings and polite words for a whole café conversation.': 'ברכות ומילות נימוס לשיחה שלמה בבית קפה.',
    'Five words of your day: home, friends, family, today and food.': 'חמש מילים מהיום שלכם: בית, חברים, משפחה, היום ואוכל.',
    'Five words for neighbors, the weather, paying and the time.': 'חמש מילים על שכנים, מזג האוויר, תשלום והשעה.',
    // the beginner's step 1 and the warm-ups (the first "Who took the key?" case follows them), and the suspect card (suspect.js)
    'The words for people: I, you, he, she, a man, a woman, tall and short.': 'מילים לאנשים: אני, אתה, הוא, היא, גבר, אישה, גבוה ונמוך.',
    'We and four verbs, then your first sentences: build them from tiles.': '"אנחנו" וארבעה פעלים, ואז המשפטים הראשונים שלכם: בונים אותם מאריחים.',
    'Hello, yes and no, then a short chat in a café.': 'שלום, כן ולא, ואז שיחה קצרה בבית קפה.', 'Hello, yes and no, then a whole café visit.': 'שלום, כן ולא, ואז ביקור שלם בבית קפה.',
    'Hello, yes and no, then a whole café conversation.': 'שלום, כן ולא, ואז שיחה שלמה בבית קפה.',
    'Warm-up · How they look': 'חימום · איך הם נראים', 'Warm-up · Beard and hat': 'חימום · זקן וכובע',
    'Five words to describe people: glasses, hair, black, jacket and young.': 'חמש מילים לתיאור אנשים: משקפיים, שיער, שחור, מעיל וצעיר.',
    'Five words for looks and clothes: beard, hat, scarf, curly and tie.': 'חמש מילים למראה ולבגדים: זקן, כובע, צעיף, מתולתל ועניבה.',
    'I know the basics: a warm-up of five words for how people look': 'אני מכיר את הבסיס: חימום של חמש מילים למראה של אנשים',
    'Who took the key?': 'מי לקח את המפתח?', 'Lineup': 'מסדר זיהוי', 'Number {n}': 'מספר {n}',
    'Listen to the witness · clue {a} of {b}': 'הקשיבו לעדה · רמז {a} מתוך {b}', 'Who did it? Tap them.': 'מי עשה את זה? הקישו עליו.',
    'Tap a line to hear it again.': 'הקישו על שורה כדי לשמוע אותה שוב.', 'Tap a line for its English.': 'הקישו על שורה לתרגום.', 'INNOCENT': 'חף מפשע', 'Try another one.': 'נסו מישהו אחר.',
    'Someone took the key! Listen to the witness.': 'מישהו לקח את המפתח! הקשיבו לעדה.', 'Case solved · Continue when you are ready.': 'התיק נפתר · ממשיכים כשאתם מוכנים.',
    // the map: continents, and the topics (countries) with their short names
    'Basics': 'יסודות', 'People': 'אנשים', 'Food & home': 'אוכל ובית', 'Out & about': 'בחוץ', 'Life & society': 'חיים וחברה', 'Doing & describing': 'עושים ומתארים',
    'Big numbers': 'מספרים גדולים', 'Months': 'חודשים', 'Numbers 11–20': 'מספרים 11–20', 'When & how often': 'מתי וכמה פעמים', 'Numbers 0–10': 'מספרים 0–10', 'Colours': 'צבעים',
    'More little words': 'עוד מילים קטנות', 'Function words · pronouns': 'מילים קטנות · כינויים', 'Set phrases': 'ביטויים קבועים', 'Function words · with the': 'מילים קטנות · עם ה־',
    'Little words': 'מילים קטנות', 'Who & how much': 'מי וכמה', 'Question words': 'מילות שאלה', 'Linking words': 'מילות קישור', 'Question & linking words': 'מילות שאלה וקישור',
    'Greetings & phrases': 'ברכות וביטויים', 'Days & calendar': 'ימים ולוח שנה', 'Clothes': 'בגדים', 'Health': 'בריאות', 'Body': 'גוף', 'Describing people': 'לתאר אנשים',
    'Personal details': 'פרטים אישיים', 'Feelings & reactions': 'רגשות ותגובות', 'Body & health': 'גוף ובריאות', 'Feelings & qualities': 'רגשות ותכונות',
    'People & family': 'אנשים ומשפחה', 'Relatives & people': 'קרובים ואנשים', 'Clothes & accessories': 'בגדים ואביזרים', 'Furniture & things': 'רהיטים וחפצים',
    'Home & belongings': 'בית וחפצים', 'Fruit & vegetables': 'פירות וירקות', 'In a building': 'בבניין', 'Food & kitchen': 'אוכל ומטבח', 'Food': 'אוכל',
    'Eating out': 'אוכלים בחוץ', 'Kitchen & handiwork': 'מטבח ועבודות יד', 'Home': 'בית', 'Food & drink': 'אוכל ושתייה', 'Around the house': 'מסביב לבית',
    'Hotel & sightseeing': 'מלון ואטרקציות', 'In the city': 'בעיר', 'Directions': 'כיוונים', 'Weather words': 'מילים של מזג אוויר', 'Nature & animals': 'טבע ובעלי חיים',
    'Traffic & travel': 'תנועה ונסיעות', 'Travel & places': 'טיולים ומקומות', 'Shopping & money': 'קניות וכסף', 'Stations & airports': 'תחנות ושדות תעופה', 'Weather': 'מזג אוויר',
    'School & work': 'בית ספר ועבודה', 'Plans & appointments': 'תוכניות ופגישות', 'More ideas & things': 'עוד רעיונות ודברים', 'School & learning': 'בית ספר ולימודים',
    'Media & technology': 'מדיה וטכנולוגיה', 'Free time': 'פנאי', 'Ideas & opinions': 'רעיונות ודעות', 'Sport': 'ספורט', 'Ideas & things': 'רעיונות ודברים',
    'Phone & office': 'טלפון ומשרד', 'Free time & events': 'פנאי ואירועים', 'Work & study': 'עבודה ולימודים', 'Media & messages': 'מדיה והודעות',
    'Forms & offices': 'טפסים ומשרדים', 'Thinking & talking': 'חושבים ומדברים', 'Want, may & should': 'רוצה, מותר וצריך', 'Talking & thinking': 'מדברים וחושבים',
    'Being & changing': 'להיות ולהשתנות', 'Describing things': 'לתאר דברים', 'More verbs': 'עוד פעלים', 'More describing words': 'עוד מילים מתארות',
    'Daily routine': 'שגרה יומית', 'Hobbies & sport verbs': 'פעלים של תחביבים וספורט', 'Everyday actions': 'פעולות יומיומיות', 'Doing things': 'לעשות דברים',
    'Prepositions': 'מילות יחס', 'Conjunctions': 'מילות חיבור', 'Time': 'זמן', 'Numbers': 'מספרים', 'Quantities': 'כמויות', 'Phrases': 'ביטויים', 'Pronouns': 'כינויי גוף',
    'Family': 'משפחה', 'Feelings': 'רגשות', 'Drinks': 'משקאות', 'Furniture': 'רהיטים', 'Eating': 'אכילה', 'Animals': 'בעלי חיים', 'Travel': 'טיולים', 'Countries': 'ארצות',
    'Transport': 'תחבורה', 'City': 'עיר', 'Shopping': 'קניות', 'Nature': 'טבע', 'School': 'בית ספר', 'Hobbies': 'תחביבים', 'Work': 'עבודה', 'Technology': 'טכנולוגיה',
    'Society': 'חברה', 'Adjectives': 'שמות תואר', 'Verbs': 'פעלים', 'Adverbs': 'תארי פועל', 'Character': 'אופי', 'Things at home': 'דברים בבית',
    'Kitchen & table': 'מטבח ושולחן', 'Weather & nature': 'מזג אוויר וטבע', 'City & places': 'עיר ומקומות', 'Transport & travel': 'תחבורה ונסיעות', 'Technology & media': 'טכנולוגיה ומדיה',
    'Jewish life & holidays': 'חיים יהודיים וחגים', 'Culture': 'תרבות', 'Movement verbs': 'פעלי תנועה', 'Action verbs': 'פעלי פעולה', 'Communication verbs': 'פעלי תקשורת',
    'Everyday verbs': 'פעלים יומיומיים', 'Thinking & feeling verbs': 'פעלי חשיבה ורגש', 'Modal & state verbs': 'פעלי עזר ומצב',
    'Jewish life': 'חיים יהודיים', 'Fruit & veg': 'פירות וירקות', 'Tech & media': 'טכנולוגיה', 'Kitchen': 'מטבח', 'Thinking verbs': 'פעלי חשיבה', 'Modal verbs': 'פעלי עזר',
    'Talking verbs': 'פעלי דיבור', 'Moving verbs': 'תנועה', 'Questions': 'שאלות', 'Questions & links': 'שאלות וקישור', 'Pronoun bits': 'כינויים', 'With the': 'עם ה־',
    // word groups (groups.js)
    'Days of the week': 'ימי השבוע', 'Months · January to June': 'חודשים · ינואר עד יוני', 'Months · July to December': 'חודשים · יולי עד דצמבר', 'Seasons': 'עונות השנה',
    'Times of day': 'חלקי היום', 'Units of time': 'יחידות זמן', 'Numbers 1–10': 'מספרים 1–10', 'Tens and big numbers': 'עשרות ומספרים גדולים', 'More question words': 'עוד מילות שאלה',
    'Pronouns · I, you, he …': 'כינויים · אני, אתה, הוא …', 'Pronouns · me, you, him …': 'כינויים · אותי, אותך, אותו …', 'My, your, our': 'שלי, שלך, שלנו', 'More linking words': 'עוד מילות קישור',
    'Place words · in, on, under …': 'מילות מקום · ב, על, מתחת …', 'Small words · with, for, from …': 'מילים קטנות · עם, בשביל, מ …', 'Short forms · am, im, zum …': 'צורות קצרות · am, im, zum …',
    'How often': 'כמה פעמים', 'When': 'מתי', 'How much': 'כמה', 'Everyone and no one': 'כולם ואף אחד', 'Fruit': 'פירות', 'Vegetables': 'ירקות', 'At the table': 'ליד השולחן',
    'Meals': 'ארוחות', 'Grandparents and relatives': 'סבים וקרובים', 'Head and face': 'ראש ופנים', 'Things you wear and carry': 'דברים שלובשים ונושאים',
    'Things in the home': 'דברים בבית', 'Home and rooms': 'בית וחדרים', 'Jobs': 'מקצועות', 'Places in town': 'מקומות בעיר', 'More places in town': 'עוד מקומות בעיר',
    'North, south, east, west': 'צפון, דרום, מזרח, מערב',
    // the sticker book (stickers.js)
    'Sticker book': 'אלבום מדבקות', '{a} / {b} stickers': '{a} / {b} מדבקות', 'New sticker!': 'מדבקה חדשה!', 'New sticker {i} of {n}': 'מדבקה חדשה {i} מתוך {n}',
    'Skip ›': '‹ דילוג', 'Page full!': 'הדף מלא!', 'Open the sticker book': 'לפתוח את אלבום המדבקות', 'Close the book': 'לסגור את האלבום',
    'Previous page': 'הדף הקודם', 'Next page': 'הדף הבא', 'Collect a sticker: know a word well, or pass its word check in the lagoon.': 'אספו מדבקה: הכירו מילה היטב, או עברו את בדיקת המילה שלה בלגונה.'
  });

  // [en-hear] the sentence cards read, listen and write (the English course's sentences)
  Object.assign(HE, {
    'read': 'קריאה', 'write': 'כתיבה', 'speak': 'דיבור',
    'Type this sentence in German': 'הקלידו את המשפט ב{L}', 'Type this sentence in English': 'הקלידו את המשפט ב{N}',
    'Listen and type the sentence in English · Space plays it again': 'הקשיבו והקלידו את המשפט ב{N} · רווח משמיע שוב',
    'Practice only · the words in it are refreshed, so they fade more slowly': 'תרגול בלבד · המילים שבו מתרעננות, כך שהן דוהות לאט יותר',
    'Only this sentence goes down · its words do not change': 'רק המשפט הזה יורד · המילים שבו לא משתנות',
    'Report this sentence': 'לדווח על המשפט', 'Reported · it will not be shown again here': 'דווח · הוא לא יוצג כאן שוב'
  });
  // texts made of a fixed part and a name or number
  const T = function (s) { return root.KW_T ? root.KW_T(s) : s; };
  root.KW_UI_HE_PAT = [
    [/^Tenses of (.+)$/, function (m) { return 'הזמנים של ' + m[1]; }],
    [/^(.+) · group (\d+)$/, function (m) { return T(m[1]) + ' · קבוצה ' + m[2]; }],
    [/^ · match (\d)\/2$/, function (m) { return ' · התאמה ' + m[1] + '/2'; }],
    [/^Keep my level · (.+)$/, function (m) { return 'להישאר ברמה שלי · ' + m[1]; }],
    [/^MEGA x(\d+)!!!$/, function (m) { return 'מגה x' + m[1] + '!!!'; }]
  ];
  // the names of the two languages, in Hebrew: {L} the one learned, {N} the player's own
  const LANG = { de: 'גרמנית', en: 'אנגלית', eh: 'אנגלית', es: 'ספרדית', he: 'עברית', el: 'יוונית', ru: 'רוסית', pl: 'פולנית' };
  root.KW_UI_HE_NAMES = function (co) {
    const l = LANG[co.id || 'de'] || co.name || 'אנגלית';
    return { L: l, La: l, LU: l, N: 'עברית', Na: 'עברית' };
  };

  // ---- right to left: the page reads from the right; words of the language learned (English) stay left to right
  root.KW_UI_HE_PAGE = function () {
    const d = document.documentElement;
    d.lang = 'he';
    d.dir = 'rtl';
    if (document.body) document.body.classList.add('ui-rtl');
    if (document.getElementById('kw-rtl')) return;
    const css = document.createElement('style');
    css.id = 'kw-rtl';
    css.textContent = RTL;
    document.head.appendChild(css);
  };
  // What must stay left to right in a right-to-left page, and what is mirrored by hand.
  const RTL = [
    // the phone keyboard and the typing box: as on any keyboard (the Hebrew box is right to left by its own dir)
    '.gkb, .gkb .r { direction: ltr; }',
    // a word of the language learned, alone on a line: left to right, the punctuation where it belongs
    'html[dir="rtl"] .prompt, html[dir="rtl"] #typedRow, html[dir="rtl"] #correctRow { unicode-bidi: plaintext; text-align: right; }',
    'html[dir="rtl"] input.answer:not([dir="rtl"]) { direction: ltr; text-align: left; }',
    'html[dir="rtl"] .type-marks:not([dir="rtl"]) { direction: ltr; }',
    // the end screen of a round: the English word on the right, its Hebrew meaning across from it
    'html[dir="rtl"] .round-end ul { text-align: right; }',
    'html[dir="rtl"] .round-end li span { text-align: left; }',
    // an English word or sentence inside Hebrew text keeps its own order (its punctuation stays at its end)
    'html[dir="rtl"] .round-end li b, html[dir="rtl"] .gcard b, html[dir="rtl"] .wordlist .row > span:first-child { unicode-bidi: isolate; }',
    // ordering cards and the beginner's sentences: the English sentence is built left to right
    'html[dir="rtl"] .ss-line, html[dir="rtl"] .ord-tiles, html[dir="rtl"] .ss-tiles { direction: ltr; }',
    'html[dir="rtl"] .ord-said-box, html[dir="rtl"] .ord-said-box *, html[dir="rtl"] .ss-en, html[dir="rtl"] .ord-tip { unicode-bidi: plaintext; }',
    // matching: a long English word dropped into a bin must not widen its column and move the others
    'html[dir="rtl"] .vs-bins.match { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
    'html[dir="rtl"] .vs-bins.match.three { grid-template-columns: repeat(3, minmax(0, 1fr)); }',
    'html[dir="rtl"] .vs-bins.match .vs-in .vs-tile { max-width: 100%; overflow-wrap: anywhere; }',
    // the Hebrew font for the interface
    'html[dir="rtl"] body { font-family: system-ui, -apple-system, "Segoe UI", "Arial Hebrew", "Noto Sans Hebrew", Arial, sans-serif; }'
  ].join('\n');
})(typeof self !== 'undefined' ? self : this);
