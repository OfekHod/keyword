// KeyWord, Hebrew course: the grammar gap sentences (the S slot's "gram" rounds, as grammar.js is for German) and how
// an answer to one is graded. course.js puts GRAMMAR_HE where app.js looks for its grammar items (window.GRAMMAR).
//
// An item: [Hebrew sentence (everyday spelling), base, kind, [missing words, in order], English, [word ids of he-words.js],
//           transliteration of the missing words, [[another accepted answer, its transliteration] …]]
// Kinds: present     the verb in the present, agreeing with its subject (base: the infinitive)
//        adjective   the adjective agreeing with its noun, with ה on a definite noun's adjective (base: m. sg.)
//        object      את and the noun with ה (base: the noun without ה)
//        possessive  של with its ending (base: "של + אני" …)
//        preposition a preposition with its ending: לי, איתו, אותה … (base: "ל + אני" …)
// With אני or אנחנו the speaker's gender is not known: the other gender's form is accepted too.
// Written by machine from the reviewed sentence bank and a few new sentences, reviewed independently (keyword-sentences/he-grammar).
// A sentence reported in the game can be removed here. node test.js checks every item.
(function (root, factory) {
  const api = factory(typeof module !== 'undefined' && module.exports ? require('./hebrew.js') : root.Hebrew);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.KW_HE_GRAMMAR = api; root.GRAMMAR_HE = api.ITEMS; }
})(typeof self !== 'undefined' ? self : this, function (H) {
  'use strict';
  const ITEMS = [
// ITEMS-BEGIN
    ["אני אוכל ביצה אחת בבוקר.","לאכול","present",["אוכל"],"I eat one egg in the morning.",["אני","לאכול","ביצה","אחת","בוקר"],"ochel",[["אוכלת","ochelet"]]],
    ["המשפחה אוכלת בשש בערב.","לאכול","present",["אוכלת"],"The family eats at six in the evening.",["משפחה","לאכול","שש","ערב"],"ochelet"],
    ["הערב אנחנו אוכלים במסעדה.","לאכול","present",["אוכלים"],"This evening we're eating at a restaurant.",["ערב","אנחנו","לאכול","מסעדה"],"ochlim",[["אוכלות","ochlot"]]],
    ["הילדים שותים מיץ קר.","לשתות","present",["שותים"],"The children are drinking cold juice.",["ילד","לשתות","מיץ","קר"],"shotim"],
    ["בלילה התינוק לא ישן.","לישון","present",["ישן"],"At night the baby doesn't sleep.",["לילה","תינוק","לא","לישון"],"yashen"],
    ["הם גרים בבית חדש.","לגור","present",["גרים"],"They live in a new house.",["הם","לגור","בית","חדש"],"garim"],
    ["אני גר בעיר גדולה.","לגור","present",["גר"],"I live in a big city.",["אני","לגור","עיר","גדול"],"gar",[["גרה","gara"]]],
    ["הילדים הולכים לישון בתשע.","ללכת","present",["הולכים"],"The children go to sleep at nine.",["ילד","ללכת","לישון","תשע"],"holchim"],
    ["האוטובוס בא בשלוש.","לבוא","present",["בא"],"The bus comes at three.",["אוטובוס","לבוא","שלוש"],"ba"],
    ["הם באים בשבע בערב.","לבוא","present",["באים"],"They're coming at seven in the evening.",["הם","לבוא","שבע","ערב"],"ba'im"],
    ["המשפחה באה מחר.","לבוא","present",["באה"],"The family is coming tomorrow.",["משפחה","לבוא","מחר"],"ba'a"],
    ["הם רוצים לגור בעיר.","לרצות","present",["רוצים"],"They want to live in the city.",["הם","לרצות","לגור","עיר"],"rotzim"],
    ["הילדה אוהבת סוסים.","לאהוב","present",["אוהבת"],"The girl loves horses.",["ילדה","לאהוב","סוס"],"ohevet"],
    ["הילדים אוהבים לחם לבן.","לאהוב","present",["אוהבים"],"The children like white bread.",["ילד","לאהוב","לחם","לבן"],"ohavim"],
    ["מחר אנחנו קונים מכונית חדשה.","לקנות","present",["קונים"],"Tomorrow we're buying a new car.",["מחר","אנחנו","לקנות","מכונית","חדש"],"konim",[["קונות","konot"]]],
    ["אמא יודעת הכול.","לדעת","present",["יודעת"],"Mom knows everything.",["אמא","לדעת","הכול"],"yoda'at"],
    ["החברות מדברות כל הלילה.","לדבר","present",["מדברות"],"The friends (f.) talk all night.",["חברה","לדבר","כל","לילה"],"medabrot"],
    ["התינוק עוד לא מדבר.","לדבר","present",["מדבר"],"The baby doesn't talk yet.",["תינוק","עוד","לא","לדבר"],"medaber"],
    ["האחות מדברת עם הרופא.","לדבר","present",["מדברת"],"The nurse is talking with the doctor.",["אחות","לדבר","עם","רופא"],"medaberet"],
    ["היא גרה עם חברה.","לגור","present",["גרה"],"She lives with a friend.",["היא","לגור","עם","חברה"],"gara"],
    ["אנחנו ישנים באוהל.","לישון","present",["ישנים"],"We're sleeping in a tent.",["אנחנו","לישון","אוהל"],"yeshenim",[["ישנות","yeshenot"]]],
    ["הילדה מתלבשת לבד.","להתלבש","present",["מתלבשת"],"The girl gets dressed by herself.",["ילדה","להתלבש","לבד"],"mitlabeshet"],
    ["הילדה לובשת חצאית כחולה.","ללבוש","present",["לובשת"],"The girl is wearing a blue skirt.",["ילדה","ללבוש","חצאית","כחול"],"loveshet"],
    ["השבוע אני עובד מהבית.","לעבוד","present",["עובד"],"This week I'm working from home.",["שבוע","אני","לעבוד","בית"],"oved",[["עובדת","ovedet"]]],
    ["אמא עובדת בחנות.","לעבוד","present",["עובדת"],"Mom works in a store.",["אמא","לעבוד","חנות"],"ovedet"],
    ["החתול השחור יושב על החלון.","לשבת","present",["יושב"],"The black cat is sitting on the windowsill.",["חתול","שחור","לשבת","על","חלון"],"yoshev"],
    ["הילדים יושבים ליד האש.","לשבת","present",["יושבים"],"The children are sitting by the fire.",["ילד","לשבת","ליד","אש"],"yoshvim"],
    ["השוטר עומד ליד המכונית.","לעמוד","present",["עומד"],"The police officer is standing next to the car.",["שוטר","לעמוד","ליד","מכונית"],"omed"],
    ["הילדים עומדים בתור.","לעמוד","present",["עומדים"],"The kids are standing in line.",["ילד","לעמוד","תור"],"omdim"],
    ["החנות סוגרת בעשר.","לסגור","present",["סוגרת"],"The shop closes at ten.",["חנות","לסגור","עשר"],"sogeret"],
    ["אמא מדליקה נרות בערב.","להדליק","present",["מדליקה"],"Mom lights candles in the evening.",["אמא","להדליק","נר","ערב"],"madlika"],
    ["הילד משתמש במחשב של אמא.","להשתמש","present",["משתמש"],"The boy is using Mom's computer.",["ילד","להשתמש","מחשב","של","אמא"],"mishtamesh"],
    ["הילדים חוזרים מבית הספר באוטובוס.","לחזור","present",["חוזרים"],"The children come home from school by bus.",["ילד","לחזור","בית ספר","אוטובוס"],"chozrim"],
    ["אמא יוצאת עם חברה.","לצאת","present",["יוצאת"],"Mom is going out with a friend.",["אמא","לצאת","עם","חברה"],"yotzet"],
    ["הילדים עולים לאוטובוס.","לעלות","present",["עולים"],"The kids are getting on the bus.",["ילד","לעלות","אוטובוס"],"olim"],
    ["הסוס רץ מהר.","לרוץ","present",["רץ"],"The horse runs fast.",["סוס","לרוץ","מהר"],"ratz"],
    ["אבא נוסע במכונית הישנה.","לנסוע","present",["נוסע"],"Dad drives the old car.",["אבא","לנסוע","מכונית","ישן"],"nose'a"],
    ["הילדים שוחים בבריכה.","לשחות","present",["שוחים"],"The kids are swimming in the pool.",["ילד","לשחות","בריכה"],"sochim"],
    ["המכונית לא זזה.","לזוז","present",["זזה"],"The car isn't moving.",["מכונית","לא","לזוז"],"zaza"],
    ["אנחנו לוקחים מונית למלון.","לקחת","present",["לוקחים"],"We're taking a taxi to the hotel.",["אנחנו","לקחת","מונית","מלון~malon"],"lokchim",[["לוקחות","lokchot"]]],
    ["הילדה קוראת ספר.","לקרוא","present",["קוראת"],"The girl is reading a book.",["ילדה","לקרוא","ספר~sefer"],"koret"],
    ["אמא כותבת לי כל יום.","לכתוב","present",["כותבת"],"Mom writes to me every day.",["אמא","לכתוב","כל","יום"],"kotevet"],
    ["הציפור שרה בבוקר.","לשיר","present",["שרה"],"The bird sings in the morning.",["ציפור","לשיר","בוקר"],"shara"],
    ["הילדים שרים שיר.","לשיר","present",["שרים"],"The kids are singing a song.",["ילד","לשיר","שיר"],"sharim"],
    ["אני פוגשת חברה בבית קפה.","לפגוש","present",["פוגשת"],"I'm meeting a friend at a cafe.",["אני","לפגוש","חברה","בית קפה"],"pogeshet",[["פוגש","pogesh"]]],
    ["הילד מבקש עוד עוגה.","לבקש","present",["מבקש"],"The boy is asking for more cake.",["ילד","לבקש","עוד","עוגה"],"mevakesh"],
    ["הילד מפחד מהכלב.","לפחד","present",["מפחד"],"The boy is afraid of the dog.",["ילד","לפחד","כלב"],"mefached"],
    ["הילדה בוחרת שמלה.","לבחור","present",["בוחרת"],"The girl is choosing a dress.",["ילדה","לבחור","שמלה"],"bocheret"],
    ["אמא נותנת כסף לילד.","לתת","present",["נותנת"],"Mom is giving the boy money.",["אמא","לתת","כסף","ילד"],"notenet"],
    ["חמש ילדות משחקות בחדר.","לשחק","present",["משחקות"],"Five girls are playing in the room.",["חמש","ילדה","לשחק","חדר"],"mesachakot"],
    ["הילדים משחקים בחדר.","לשחק","present",["משחקים"],"The children are playing in the room.",["ילד","לשחק","חדר"],"mesachakim"],
    ["הילדה מציירת פרח.","לצייר","present",["מציירת"],"The girl is drawing a flower.",["ילדה","לצייר","פרח"],"metzayeret"],
    ["מחר מתחילה שנה חדשה.","להתחיל","present",["מתחילה"],"A new year starts tomorrow.",["מחר","להתחיל","שנה","חדש"],"matchila"],
    ["אנחנו מחכים לאוטובוס.","לחכות","present",["מחכים"],"We're waiting for the bus.",["אנחנו","לחכות","אוטובוס"],"mechakim",[["מחכות","mechakot"]]],
    ["האחות שלי לומדת באוניברסיטה.","ללמוד","present",["לומדת"],"My sister studies at the university.",["אחות","שלי","ללמוד","אוניברסיטה"],"lomedet"],
    ["הילדים עושים שיעורי בית.","לעשות","present",["עושים"],"The children are doing homework.",["ילד","לעשות","שיעורי בית"],"osim"],
    ["אמא מספרת לילדים סיפור.","לספר","present",["מספרת"],"Mom is telling the kids a story.",["אמא","לספר","ילד","סיפור"],"mesaperet"],
    ["אמא שמה פתק בתיק.","לשים","present",["שמה"],"Mom puts a note in the bag.",["אמא","לשים","פתק","תיק"],"sama"],
    ["הילד מצייר עיגול גדול.","לצייר","present",["מצייר"],"The boy is drawing a big circle.",["ילד","לצייר","עיגול","גדול"],"metzayer"],
    ["הילד מסתכל מהחלון.","להסתכל","present",["מסתכל"],"The boy is looking out of the window.",["ילד","להסתכל","חלון"],"mistakel"],
    ["אני עוזר לאמא במטבח.","לעזור","present",["עוזר"],"I'm helping Mom in the kitchen.",["אני","לעזור","אמא","מטבח"],"ozer",[["עוזרת","ozeret"]]],
    ["בית הספר מתחיל בשמונה.","להתחיל","present",["מתחיל"],"School starts at eight.",["בית ספר","להתחיל","שמונה"],"matchil"],
    ["הילדים גדלים מהר.","לגדול","present",["גדלים"],"Children grow up fast.",["ילד","לגדול","מהר"],"gdelim"],
    ["היא עובדת בבית חולים.","לעבוד","present",["עובדת"],"She works in a hospital.",["היא","לעבוד","בית חולים"],"ovedet"],
    ["את גרה בתל אביב?","לגור","present",["גרה"],"Do you live in Tel Aviv?",["את","לגור","תל אביב"],"gara"],
    ["אתה מדבר עברית?","לדבר","present",["מדבר"],"Do you speak Hebrew?",["אתה","לדבר","עברית"],"medaber"],
    ["את מדברת אנגלית?","לדבר","present",["מדברת"],"Do you speak English?",["את","לדבר","אנגלית"],"medaberet"],
    ["אתן הולכות לים?","ללכת","present",["הולכות"],"Are you (f. pl.) going to the sea?",["אתן","ללכת","ים"],"holchot"],
    ["הילדות אוכלות גלידה.","לאכול","present",["אוכלות"],"The girls are eating ice cream.",["ילדה","לאכול","גלידה"],"ochlot"],
    ["אתם גרים פה?","לגור","present",["גרים"],"Do you (pl.) live here?",["אתם","לגור","פה"],"garim"],
    ["החברות שלי באות מחר.","לבוא","present",["באות"],"My friends (f.) are coming tomorrow.",["חברה","שלי","לבוא","מחר"],"ba'ot"],
    ["הן שותות מים קרים.","לשתות","present",["שותות"],"They (f.) are drinking cold water.",["הן","לשתות","מים","קר"],"shotot"],
    ["היא כותבת מכתב לסבתא.","לכתוב","present",["כותבת"],"She's writing a letter to Grandma.",["היא","לכתוב","מכתב","סבתא"],"kotevet"],
    ["אתה יודע איפה התחנה?","לדעת","present",["יודע"],"Do you know where the station is?",["אתה","לדעת","איפה","תחנה"],"yode'a"],
    ["הן לומדות בבית ספר חדש.","ללמוד","present",["לומדות"],"They (f.) go to a new school.",["הן","ללמוד","בית ספר","חדש"],"lomdot"],
    ["אמא ואבא עובדים היום.","לעבוד","present",["עובדים"],"Mom and Dad are working today.",["אמא","אבא","לעבוד","היום"],"ovdim"],
    ["הילדות רוקדות במסיבה.","לרקוד","present",["רוקדות"],"The girls are dancing at the party.",["ילדה","לרקוד","מסיבה"],"rokdot"],
    ["את אוהבת שוקולד?","לאהוב","present",["אוהבת"],"Do you like chocolate?",["את","לאהוב","שוקולד"],"ohevet"],
    ["יש לי משפחה גדולה.","גדול","adjective",["גדולה"],"I have a big family.",["יש","משפחה","גדול"],"gdola"],
    ["יש לי ארבע חברות טובות.","טוב","adjective",["טובות"],"I have four good friends.",["יש","ארבע","חברה","טוב"],"tovot"],
    ["הכיסא האדום חדש.","אדום","adjective",["האדום"],"The red chair is new.",["כיסא","אדום","חדש"],"ha'adom"],
    ["איפה החנות החדשה?","חדש","adjective",["החדשה"],"Where's the new store?",["איפה","חנות","חדש"],"hachadasha"],
    ["המכונית האדומה חדשה.","אדום","adjective",["האדומה"],"The red car is new.",["מכונית","אדום","חדש"],"ha'aduma"],
    ["יש לי מכונית צהובה.","צהוב","adjective",["צהובה"],"I have a yellow car.",["יש","מכונית","צהוב"],"tzehuba"],
    ["אני אוהב גבינה לבנה.","לבן","adjective",["לבנה"],"I like white cheese.",["אני","לאהוב","גבינה","לבן"],"levana"],
    ["היא חברה טובה שלי.","טוב","adjective",["טובה"],"She's a good friend of mine.",["היא","חברה","טוב","שלי"],"tova"],
    ["האחות הגדולה שלי רופאה.","גדול","adjective",["הגדולה"],"My older sister is a doctor.",["אחות","גדול","שלי","רופא"],"hagdola"],
    ["איפה התיק החדש שלי?","חדש","adjective",["החדש"],"Where's my new bag?",["איפה","תיק","חדש","שלי"],"hechadash"],
    ["השמש חמה מאוד.","חם","adjective",["חמה"],"The sun is very hot.",["שמש","חם","מאוד"],"chama"],
    ["העיר הישנה יפה מאוד.","ישן","adjective",["הישנה"],"The old town is very beautiful.",["עיר","ישן","יפה","מאוד"],"hayeshana"],
    ["הבננות עוד ירוקות.","ירוק","adjective",["ירוקות"],"The bananas are still green.",["בננה","עוד","ירוק"],"yerukot"],
    ["הילד הקטן כבר ישן.","קטן","adjective",["הקטן"],"The little boy is already asleep.",["ילד","קטן","כבר","לישון"],"hakatan"],
    ["אנחנו גרים בבית עם הדלת הכחולה.","כחול","adjective",["הכחולה"],"We live in the house with the blue door.",["אנחנו","לגור","בית","עם","דלת","כחול"],"hakchula"],
    ["יש ציפור קטנה על החלון.","קטן","adjective",["קטנה"],"There's a little bird on the windowsill.",["יש","ציפור","קטן","על","חלון"],"ktana"],
    ["התיק השחור על הכיסא.","שחור","adjective",["השחור"],"The black bag is on the chair.",["תיק","שחור","על","כיסא"],"hashachor"],
    ["בערב יש רוח קרה.","קר","adjective",["קרה"],"In the evening there's a cold wind.",["ערב","יש","רוח","קר"],"kara"],
    ["הדוב הגדול ישן כל החורף.","גדול","adjective",["הגדול"],"The big bear sleeps all winter.",["דוב","גדול","לישון","כל","חורף"],"hagadol"],
    ["הילדים אוהבים את המשחק החדש.","חדש","adjective",["החדש"],"The children love the new game.",["ילד","לאהוב","משחק","חדש"],"hechadash"],
    ["יש לו עיניים כחולות.","כחול","adjective",["כחולות"],"He has blue eyes.",["יש","עין","כחול"],"kchulot"],
    ["לכלב הזה יש אוזניים גדולות.","גדול","adjective",["גדולות"],"This dog has big ears.",["כלב","זה","יש","אוזן","גדול"],"gdolot"],
    ["איפה החולצה הירוקה שלי?","ירוק","adjective",["הירוקה"],"Where's my green shirt?",["איפה","חולצה","ירוק","שלי"],"hayeruka"],
    ["יש לה שמלה אדומה.","אדום","adjective",["אדומה"],"She has a red dress.",["יש","שמלה","אדום"],"aduma"],
    ["אני צריך נעליים חדשות.","חדש","adjective",["חדשות"],"I need new shoes.",["אני","צריך","נעליים","חדש"],"chadashot"],
    ["בשבת החנויות סגורות.","סגור","adjective",["סגורות"],"On Saturday the shops are closed.",["שבת","חנות","סגור"],"sgurot"],
    ["החנות סגורה עד ארבע.","סגור","adjective",["סגורה"],"The store is closed until four.",["חנות","סגור","עד","ארבע"],"sgura"],
    ["הדלת של הבית פתוחה.","פתוח","adjective",["פתוחה"],"The front door is open.",["דלת","של","בית","פתוח"],"ptucha"],
    ["המיטה רכה מאוד.","רך","adjective",["רכה"],"The bed is very soft.",["מיטה","רך","מאוד"],"raka"],
    ["יש רוח חזקה היום.","חזק","adjective",["חזקה"],"There's a strong wind today.",["יש","רוח","חזק","היום"],"chazaka"],
    ["המכונית הזאת יקרה מאוד.","יקר","adjective",["יקרה"],"This car is very expensive.",["מכונית","זאת","יקר","מאוד"],"yekara"],
    ["העוגה הזאת טעימה מאוד.","טעים","adjective",["טעימה"],"This cake is very tasty.",["עוגה","זאת","טעים","מאוד"],"te'ima"],
    ["המיטה במלון נוחה מאוד.","נוח","adjective",["נוחה"],"The bed at the hotel is very comfortable.",["מיטה","מלון~malon","נוח","מאוד"],"nocha"],
    ["היא אישה נעימה מאוד.","נעים","adjective",["נעימה"],"She's a very pleasant woman.",["היא","אישה","נעים","מאוד"],"ne'ima"],
    ["היא תלמידה טובה מאוד.","טוב","adjective",["טובה"],"She is a very good pupil.",["היא","תלמידה","טוב","מאוד"],"tova"],
    ["הבית הישן בנוי מאבן.","ישן","adjective",["הישן"],"The old house is built of stone.",["בית","ישן","לבנות","אבן"],"hayashan"],
    ["אני צריך מחברת חדשה.","חדש","adjective",["חדשה"],"I need a new notebook.",["אני","צריך","מחברת","חדש"],"chadasha"],
    ["מה הצבע של המכונית החדשה?","חדש","adjective",["החדשה"],"What colour is the new car?",["מה","צבע","של","מכונית","חדש"],"hachadasha"],
    ["לילדה הקטנה יש שיער בלונדיני.","קטן","adjective",["הקטנה"],"The little girl has blond hair.",["ילדה","קטן","יש","שיער","בלונדיני"],"haktana"],
    ["התאנים טובות השנה.","טוב","adjective",["טובות"],"The figs are good this year.",["תאנה","טוב","השנה"],"tovot"],
    ["הילדים הקטנים כבר ישנים.","קטן","adjective",["הקטנים"],"The little children are already asleep.",["ילד","קטן","כבר","לישון"],"haktanim"],
    ["יש לי ספרים חדשים.","חדש","adjective",["חדשים"],"I have new books.",["יש","ספר~sefer","חדש"],"chadashim"],
    ["התפוחים האדומים טעימים מאוד.","אדום","adjective",["האדומים"],"The red apples are very tasty.",["תפוח","אדום","טעים","מאוד"],"ha'adumim"],
    ["הבתים בעיר הזאת גדולים.","גדול","adjective",["גדולים"],"The houses in this city are big.",["בית","עיר","זאת","גדול"],"gdolim"],
    ["החברים שלי נחמדים.","נחמד","adjective",["נחמדים"],"My friends are nice.",["חבר","שלי","נחמד"],"nechmadim"],
    ["הילדות שמחות היום.","שמח","adjective",["שמחות"],"The girls are happy today.",["ילדה","שמח","היום"],"smechot"],
    ["העיר שלי קטנה ושקטה.","קטן","adjective",["קטנה"],"My town is small and quiet.",["עיר","שלי","קטן","שקט"],"ktana"],
    ["אני רוצה את התיק הכחול.","תיק","object",["את","התיק"],"I want the blue bag.",["אני","לרצות","תיק","כחול"],"et hatik"],
    ["התינוק לא רוצה את התפוח.","תפוח","object",["את","התפוח"],"The baby doesn't want the apple.",["תינוק","לא","לרצות","תפוח"],"et hatapuach"],
    ["אני לא רואה את המפתח.","מפתח","object",["את","המפתח"],"I can't see the key.",["אני","לא","לראות","מפתח"],"et hamafte'ach"],
    ["אתה רואה את הציפור?","ציפור","object",["את","הציפור"],"Do you see the bird?",["אתה","לראות","ציפור"],"et hatzipor"],
    ["אני אוהב את המדינה הזאת.","מדינה","object",["את","המדינה"],"I love this country.",["אני","לאהוב","מדינה","זאת"],"et hamedina"],
    ["אני לא אוהב את הסוף של הספר.","סוף","object",["את","הסוף"],"I don't like the end of the book.",["אני","לא","לאהוב","סוף","של","ספר~sefer"],"et hasof"],
    ["אני רואה את הים.","ים","object",["את","הים"],"I can see the sea.",["אני","לראות","ים"],"et hayam"],
    ["אני אוהב את האוכל בישראל.","אוכל","object",["את","האוכל"],"I love the food in Israel.",["אני","לאהוב","אוכל","ישראל"],"et ha'ochel"],
    ["אפשר את החשבון, בבקשה?","חשבון","object",["את","החשבון"],"Can we have the bill, please?",["אפשר","חשבון","בבקשה"],"et hacheshbon"],
    ["אני רוצה לראות את התמונות.","תמונות","object",["את","התמונות"],"I want to see the pictures.",["אני","לרצות","לראות","תמונה"],"et hatmunot"],
    ["אתה יודע את הדרך לשוק?","דרך","object",["את","הדרך"],"Do you know the way to the market?",["אתה","לדעת","דרך","שוק"],"et haderech"],
    ["צריך להוריד את הנעליים בבית.","נעליים","object",["את","הנעליים"],"You have to take off your shoes in the house.",["צריך","להוריד","נעליים","בית"],"et hana'alayim"],
    ["אני צריך לסדר את החדר.","חדר","object",["את","החדר"],"I need to tidy the room.",["אני","צריך","לסדר","חדר"],"et hacheder"],
    ["אפשר לפתוח את החלון?","חלון","object",["את","החלון"],"Can I open the window?",["אפשר","לפתוח","חלון"],"et hachalon"],
    ["אני נועל את הדלת בלילה.","דלת","object",["את","הדלת"],"I lock the door at night.",["אני","לנעול","דלת","לילה"],"et hadelet"],
    ["אפשר להדליק את האור?","אור","object",["את","האור"],"Can I turn on the light?",["אפשר","להדליק","אור"],"et ha'or"],
    ["הכלב תופס את הכדור.","כדור","object",["את","הכדור"],"The dog is catching the ball.",["כלב","לתפוס","כדור"],"et hakadur"],
    ["אני לא זוכר את הכתובת.","כתובת","object",["את","הכתובת"],"I don't remember the address.",["אני","לא","לזכור","כתובת"],"et haktovet"],
    ["הרופא בודק את התינוק.","תינוק","object",["את","התינוק"],"The doctor is examining the baby.",["רופא","לבדוק","תינוק"],"et hatinok"],
    ["הילד שבר את הכוס.","כוס","object",["את","הכוס"],"The boy broke the glass.",["ילד","לשבור","כוס"],"et hakos"],
    ["אני לא יודע את התשובה.","תשובה","object",["את","התשובה"],"I don't know the answer.",["אני","לא","לדעת","תשובה"],"et hatshuva"],
    ["אני לא מבין את המילה הזאת.","מילה","object",["את","המילה"],"I don't understand this word.",["אני","לא","להבין","מילה","זאת"],"et hamila"],
    ["אמא רואה את החדשות בערב.","חדשות","object",["את","החדשות"],"Mom watches the news in the evening.",["אמא","לראות","חדשות","ערב"],"et hachadashot"],
    ["הוא תמיד אומר את האמת.","אמת","object",["את","האמת"],"He always tells the truth.",["הוא","תמיד","לומר","אמת"],"et ha'emet"],
    ["כדאי לך לראות את הסרט הזה.","סרט","object",["את","הסרט"],"You should see this movie.",["כדאי","לראות","סרט","זה"],"et haseret"],
    ["החברה שלי באה מחר.","של + אני","possessive",["שלי"],"My girlfriend is coming tomorrow.",["חברה","שלי","לבוא","מחר"],"sheli"],
    ["אמא שלי רופאה.","של + אני","possessive",["שלי"],"My mom is a doctor.",["אמא","שלי","רופא"],"sheli"],
    ["החדר שלי קטן.","של + אני","possessive",["שלי"],"My room is small.",["חדר","שלי","קטן"],"sheli"],
    ["ההורים שלי גרים ליד הים.","של + אני","possessive",["שלי"],"My parents live near the sea.",["הורים","שלי","לגור","ליד","ים"],"sheli"],
    ["הכלב שלי חכם מאוד.","של + אני","possessive",["שלי"],"My dog is very smart.",["כלב","שלי","חכם","מאוד"],"sheli"],
    ["הבוס שלי נחמד מאוד.","של + אני","possessive",["שלי"],"My boss is very nice.",["בוס","שלי","נחמד","מאוד"],"sheli"],
    ["הכלב שלו גדול מאוד.","של + הוא","possessive",["שלו"],"His dog is very big.",["כלב","שלו","גדול","מאוד"],"shelo"],
    ["איפה התיק שלך?","של + את","possessive",["שלך"],"Where is your bag?",["איפה","תיק","שלך~shelach"],"shelach"],
    ["הבית שלנו ליד הים.","של + אנחנו","possessive",["שלנו"],"Our house is near the sea.",["בית","שלנו","ליד","ים"],"shelanu"],
    ["אמא שלה מורה.","של + היא","possessive",["שלה"],"Her mom is a teacher.",["אמא","שלה","מורה"],"shela"],
    ["החדר שלהם גדול.","של + הם","possessive",["שלהם"],"Their room is big.",["חדר","שלהם","גדול"],"shelahem"],
    ["זה הטלפון שלך?","של + אתה","possessive",["שלך"],"Is this your phone?",["זה","טלפון","שלך"],"shelcha"],
    ["המורה שלכם נחמד?","של + אתם","possessive",["שלכם"],"Is your (pl.) teacher nice?",["מורה","נחמד"],"shelachem"],
    ["האחות שלו גרה בירושלים.","של + הוא","possessive",["שלו"],"His sister lives in Jerusalem.",["אחות","שלו","לגור","ירושלים"],"shelo"],
    ["המכונית שלנו חדשה.","של + אנחנו","possessive",["שלנו"],"Our car is new.",["מכונית","שלנו","חדש"],"shelanu"],
    ["הילדים שלה בבית הספר.","של + היא","possessive",["שלה"],"Her children are at school.",["ילד","שלה","בית ספר"],"shela"],
    ["אבא שלך עובד בבנק?","של + אתה","possessive",["שלך"],"Does your dad work at a bank?",["אבא","שלך","לעבוד","בנק"],"shelcha"],
    ["החברים שלהם באים מחר.","של + הם","possessive",["שלהם"],"Their friends are coming tomorrow.",["חבר","שלהם","לבוא","מחר"],"shelahem"],
    ["המשפחה שלה גדולה.","של + היא","possessive",["שלה"],"Her family is big.",["משפחה","שלה","גדול"],"shela"],
    ["הבית שלך יפה מאוד!","של + את","possessive",["שלך"],"Your house is very nice!",["בית","שלך~shelach","יפה","מאוד"],"shelach"],
    ["יש לי אחות אחת.","ל + אני","preposition",["לי"],"I have one sister.",["יש","אחות","אחת"],"li"],
    ["יש לה כלב שחור.","ל + היא","preposition",["לה"],"She has a black dog.",["יש","כלב","שחור"],"la"],
    ["יש לו סוס לבן.","ל + הוא","preposition",["לו"],"He has a white horse.",["יש","סוס","לבן"],"lo"],
    ["יש לנו כלב גדול.","ל + אנחנו","preposition",["לנו"],"We have a big dog.",["יש","כלב","גדול"],"lanu"],
    ["יש לך בית יפה!","ל + אתה","preposition",["לך"],"You have a beautiful home!",["יש","בית","יפה"],"lecha"],
    ["יש להם מטבח גדול ומודרני.","ל + הם","preposition",["להם"],"They have a big, modern kitchen.",["יש","מטבח","גדול","מודרני"],"lahem"],
    ["יש לכם חולצה במידה קטנה?","ל + אתם","preposition",["לכם"],"Do you have a shirt in a small size?",["יש","חולצה","מידה","קטן"],"lachem"],
    ["אמא, קר לי!","ל + אני","preposition",["לי"],"Mom, I'm cold!",["אמא","קר"],"li"],
    ["כואב לי הראש.","ל + אני","preposition",["לי"],"My head hurts.",["כואב","ראש"],"li"],
    ["הוא מביא לה פרחים.","ל + היא","preposition",["לה"],"He's bringing her flowers.",["הוא","להביא","פרח"],"la"],
    ["אמא מחכה לנו בבית.","ל + אנחנו","preposition",["לנו"],"Mom is waiting for us at home.",["אמא","לחכות","בית"],"lanu"],
    ["אתה בא איתי לשוק?","עם + אני","preposition",["איתי"],"Are you coming to the market with me?",["אתה","לבוא","שוק"],"iti",[["אתי","iti"]]],
    ["אתה רוצה לבוא איתנו?","עם + אנחנו","preposition",["איתנו"],"Do you want to come with us?",["אתה","לרצות","לבוא"],"itanu",[["אתנו","itanu"]]],
    ["לא ראיתי אותו היום.","את + הוא","preposition",["אותו"],"I haven't seen him today.",["לא","לראות","היום"],"oto"],
    ["אני שמח לראות אותך.","את + אתה","preposition",["אותך"],"I'm happy to see you.",["אני","שמח","לראות"],"otcha"],
    ["אחי בא לבקר אותנו כל חודש.","את + אנחנו","preposition",["אותנו"],"My brother comes to visit us every month.",["אח","לבוא","לבקר","כל","חודש"],"otanu"],
    ["אחי צעיר ממני.","מ + אני","preposition",["ממני"],"My brother is younger than me.",["אח","צעיר"],"mimeni"],
    ["בסוכות כל המשפחה באה אלינו.","אל + אנחנו","preposition",["אלינו"],"On Sukkot the whole family comes to us.",["סוכות","כל","משפחה","לבוא"],"elenu"],
    ["אני שולח לך את התמונות.","ל + אתה","preposition",["לך"],"I'm sending you the photos.",["אני","לשלוח","תמונה"],"lecha"],
    ["תן לי לחם, בבקשה.","ל + אני","preposition",["לי"],"Give me bread, please.",["לתת","לחם","בבקשה"],"li"],
    ["אני אוהב אותה.","את + היא","preposition",["אותה"],"I love her.",["אני","לאהוב"],"ota"],
    ["אתה זוכר אותי?","את + אני","preposition",["אותי"],"Do you remember me?",["אתה","לזכור"],"oti"],
    ["אני מדבר איתו כל יום.","עם + הוא","preposition",["איתו"],"I talk to him every day.",["אני","לדבר","כל","יום"],"ito",[["אתו","ito"]]],
    ["אני הולך איתה לסרט.","עם + היא","preposition",["איתה"],"I'm going to a movie with her.",["אני","ללכת","סרט"],"ita"],
    ["אפשר לדבר איתך?","עם + אתה","preposition",["איתך"],"Can I talk to you?",["אפשר","לדבר"],"itcha",[["אתך","itcha"]]],
    ["אני כותב להם מכתב.","ל + הם","preposition",["להם"],"I'm writing them a letter.",["אני","לכתוב","מכתב"],"lahem"],
    ["אני אומר לו תודה.","ל + הוא","preposition",["לו"],"I say thank you to him.",["אני","לומר","תודה"],"lo"],
    ["המורה עוזר לנו.","ל + אנחנו","preposition",["לנו"],"The teacher helps us.",["מורה","לעזור"],"lanu"],
    ["אני מחכה לך בתחנה.","ל + אתה","preposition",["לך"],"I'm waiting for you at the station.",["אני","לחכות","תחנה"],"lecha"],
    ["אנחנו מבקרים אותם בשבת.","את + הם","preposition",["אותם"],"We visit them on Saturday.",["אנחנו","לבקר","שבת"],"otam"],
    ["הכלב רץ אליו.","אל + הוא","preposition",["אליו"],"The dog runs to him.",["כלב","לרוץ"],"elav"],
    ["אני חושב עליה כל היום.","על + היא","preposition",["עליה"],"I think about her all day.",["אני","לחשוב","כל","יום"],"aleha"],
    ["היא אוהבת לשחק איתם.","עם + הם","preposition",["איתם"],"She likes to play with them.",["היא","לאהוב","לשחק"],"itam"],
    ["אנחנו עוזרים לה במטבח.","ל + היא","preposition",["לה"],"We help her in the kitchen.",["אנחנו","לעזור","מטבח"],"la"],
    ["אני רוצה לשאול אותו שאלה.","את + הוא","preposition",["אותו"],"I want to ask him a question.",["אני","לרצות","לשאול","שאלה"],"oto"]
// ITEMS-END
  ];

  // What the card asks for, after the base: "(לאכול) · present tense"
  const ASK = {
    present: 'present tense', adjective: 'adjective, matching its noun', object: 'object: את + the',
    possessive: 'whose: של + ending', preposition: 'preposition + ending'
  };

  // Words as they are compared: no nikud, no punctuation, final letters as regular ones (hebrew.js fold)
  function words(s) { return H.fold(String(s).replace(/[,.?!]/g, ' ')).split(' ').filter(Boolean); }
  function answers(it) { return [{ he: it.gaps.join(' '), tr: it.tr || '' }].concat((it.alt || []).map(function (a) { return { he: a[0], tr: a[1] || '' }; })); }
  // The sentence with the missing words of one answer in their place
  function withAnswer(it, a) { const want = it.gaps.join(' '); return a.he === want ? it.de : it.de.replace(want, a.he); }

  // Right when the answer is exactly the missing words (or another accepted answer), or the whole sentence with them in it.
  // In Latin letters (hebrew.js acceptTransliteration): the missing words as they sound. Spoken: the missing words in their
  // order, within something no longer than the sentence.
  function grade(it, text, spoken) {
    const typed = String(text || '').trim();
    if (!typed) return false;
    const all = answers(it);
    if (H.acceptTransliteration && H.isLatin(typed)) {
      const k = H.trKey(typed);
      return !!k && all.some(function (a) { return a.tr && H.trKey(a.tr) === k; });
    }
    const got = words(typed).join(' ');
    if (!got) return false;
    return all.some(function (a) {
      const want = words(a.he), full = words(withAnswer(it, a));
      if (got === want.join(' ') || got === full.join(' ')) return true;
      if (!spoken) return false;
      const g = got.split(' ');
      let k = 0;
      return want.every(function (w) { const j = g.indexOf(w, k); if (j < 0) return false; k = j + 1; return true; }) && g.length <= full.length + 1;
    });
  }

  // The rule behind a card, for the board under it (app.js hintHtml)
  function rows(r, two) { return '<div class="hint-grid' + (two ? ' two' : '') + '">' + r.map(function (x) { return '<span class="k">' + x[0] + '</span><span>' + x[1] + '</span>'; }).join('') + '</div>'; }
  function hint(it) {
    // Kept short: the board opens above the answer box and must fit a 320 x 568 phone (tests/phonecheck/driver_hegram.js)
    if (it.kind === 'present') return '<h4>Present · four forms</h4>' + rows([
      ['he · I, you (m.)', 'כותב · קונה'], ['she · I, you (f.)', 'כותב<b>ת</b> · קונ<b>ה</b>'],
      ['they, we, you: m. · f.', 'כותב<b>ים</b> · כותב<b>ות</b>']
    ], true);
    if (it.kind === 'adjective') return '<h4>Adjectives · like their noun</h4>' + rows([
      ['m. · f.', 'גדול · גדול<b>ה</b>'], ['pl. m. · f.', 'גדול<b>ים</b> · גדול<b>ות</b>']
    ], true) + '<p><span>הבית הגדול</span> the big house · <span>הבית גדול</span> the house is big</p>';
    if (it.kind === 'object') return '<h4>את · before a definite object</h4>' + rows([
      ['the', 'אני רואה <b>את ה</b>כלב'], ['a', 'אני רואה כלב']
    ], true);
    if (it.kind === 'possessive') return '<h4>של · whose</h4>' + rows([
      ['my · our', 'של<b>י</b> · של<b>נו</b>'], ['your · (pl.)', 'של<b>ך</b> · של<b>כם</b>'],
      ['his · her · their', 'של<b>ו</b> · של<b>ה</b> · של<b>הם</b>']
    ], true) + '<p><span>הבית שלי</span> my house</p>';
    return '<h4>Prepositions · with an ending</h4>' + rows([
      ['ל to', 'ל<b>י</b> · ל<b>ך</b> · ל<b>ו</b> · ל<b>ה</b> · ל<b>נו</b>'],
      ['עם with', 'איתי · איתו · איתה'], ['את (object)', 'אותי · אותו · אותה'],
      ['מ · אל · על', 'ממני · אלינו · עליה']
    ], true);
  }

  // An item as app.js sees it (gramItem): { de, base, kind, gaps, en, ids, tr, alt }
  function item(g) { return { de: g[0], base: g[1], kind: g[2], gaps: g[3], en: g[4], ids: g[5], tr: g[6] || '', alt: g[7] || [] }; }

  return { ITEMS: ITEMS, ASK: ASK, KINDS: Object.keys(ASK), item: item, grade: grade, hint: hint, words: words };
});
