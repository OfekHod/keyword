// Question and answer cards, Hebrew course: a Hebrew question, and a short Hebrew answer to build or write.
// The same cards and the same choosing as the German ones (qa.js); course.js puts this list in their place (KW_QA.use).
// Each pair: [level 1-5, question, its English, the question's words (ids of he-words.js), answer, its English, the answer's words].
// The answer's [bracketed] words are its key words: the gaps of its template (a word with its prefix is one gap: [בבנק]).
// Pronouns, prepositions, יש, של and the like are not listed unless they are a gap. Everyday spelling, no nikud; the
// speaker of an answer has the gender the question speaks to (את גרה -> אני גרה). Written and reviewed in
// keyword-sentences/he-qa/; the recordings are audio-sent/he-<sentKey>.mp3 (questions and answers).
(function (root) {
  const LIST = [
    // ---- level 1: a short question, an answer of a few words
    [1, 'איך קוראים לך?', 'What is your name?', ['איך', 'לקרוא'], '[קוראים] לי דני.', 'My name is Dani.', ['לקרוא']],
    [1, 'מאיפה אתה?', 'Where are you from?', ['איפה'], 'אני [מישראל].', 'I am from Israel.', ['ישראל']],
    [1, 'איפה את גרה?', 'Where do you live?', ['איפה', 'לגור'], 'אני [גרה] [בירושלים].', 'I live in Jerusalem.', ['לגור', 'ירושלים']],
    [1, 'מה שלומך?', 'How are you?', ['מה שלומך'], '[טוב], [תודה].', 'Fine, thanks.', ['טוב', 'תודה']],
    [1, 'איפה התחנה?', 'Where is the station?', ['איפה', 'תחנה'], '[התחנה] [שם].', 'The station is over there.', ['תחנה', 'שם']],
    [1, 'בן כמה אתה?', 'How old are you?', ['בן כמה'], 'אני בן [עשרים].', 'I am twenty years old.', ['עשרים']],
    [1, 'מה אתה שותה?', 'What are you drinking?', ['מה', 'לשתות'], 'אני [שותה] [קפה].', 'I am drinking coffee.', ['לשתות', 'קפה']],
    [1, 'מה את אוהבת לאכול?', 'What do you like to eat?', ['מה', 'לאהוב', 'לאכול'], 'אני [אוהבת] [דגים].', 'I like fish.', ['לאהוב', 'דג']],
    [1, 'אתה רעב?', 'Are you hungry?', ['רעב'], '[כן], אני [רעב].', 'Yes, I am hungry.', ['כן', 'רעב']],
    [1, 'מה השעה?', 'What time is it?', ['מה השעה'], 'השעה [שלוש].', 'It is three o\'clock.', ['שעה', 'שלוש']],
    [1, 'את עייפה?', 'Are you tired?', ['עייף'], '[לא], אני לא [עייפה].', 'No, I am not tired.', ['לא', 'עייף']],
    [1, 'מי זה?', 'Who is that?', ['מי', 'זה'], 'זה [אח] שלי.', 'That is my brother.', ['אח']],
    [1, 'מה זה?', 'What is that?', ['מה', 'זה'], 'זה [תפוח].', 'That is an apple.', ['תפוח']],
    [1, 'איפה השירותים?', 'Where is the toilet?', ['איפה', 'שירותים'], '[השירותים] [שם], [משמאל].', 'The toilet is over there, on the left.', ['שירותים', 'שם', 'שמאל']],
    [1, 'איך מזג האוויר?', 'What is the weather like?', ['איך', 'מזג אוויר'], 'מזג האוויר [יפה].', 'The weather is nice.', ['מזג אוויר', 'יפה']],
    [1, 'יש לך מכונית?', 'Do you have a car?', ['מכונית'], '[לא], יש לי [אופניים].', 'No, I have a bicycle.', ['לא', 'אופניים']],
    // ---- level 2: a longer answer, more words of the day
    [2, 'מה אתה עושה היום?', 'What are you doing today?', ['מה', 'לעשות', 'היום'], '[היום] אני [משחק] [כדורגל].', 'Today I am playing football.', ['היום', 'לשחק', 'כדורגל']],
    [2, 'מתי מתחיל השיעור?', 'When does the lesson start?', ['מתי', 'להתחיל', 'שיעור'], 'השיעור [מתחיל] [בתשע].', 'The lesson starts at nine.', ['שיעור', 'להתחיל', 'תשע']],
    [2, 'כמה עולה הלחם?', 'How much is the bread?', ['כמה', 'לעלות', 'לחם'], '[הלחם] [עולה] [עשרה] [שקלים].', 'The bread costs ten shekels.', ['לחם', 'לעלות', 'עשר', 'שקל']],
    [2, 'לאן אתה נוסע?', 'Where are you going?', ['לאן', 'לנסוע'], 'אני [נוסע] [לעיר].', 'I am going into town.', ['לנסוע', 'עיר']],
    [2, 'איפה אמא שלך עובדת?', 'Where does your mother work?', ['איפה', 'אמא', 'לעבוד'], 'היא [עובדת] [בבנק].', 'She works at a bank.', ['לעבוד', 'בנק']],
    [2, 'יש לך אחים?', 'Do you have brothers or sisters?', ['אח'], '[כן], יש לי [שתי] [אחיות].', 'Yes, I have two sisters.', ['כן', 'שתי', 'אחות']],
    [2, 'מה התחביב שלך?', 'What is your hobby?', ['מה', 'תחביב'], '[התחביב] שלי הוא [מוזיקה].', 'My hobby is music.', ['תחביב', 'מוזיקה']],
    [2, 'איך אתה מגיע לעבודה?', 'How do you get to work?', ['איך', 'להגיע', 'עבודה'], 'אני [נוסע] [באוטובוס].', 'I go by bus.', ['לנסוע', 'אוטובוס']],
    [2, 'את רוצה תה?', 'Would you like some tea?', ['לרצות', 'תה'], '[לא], [תודה], אני [מעדיפה] [קפה].', 'No, thanks, I prefer coffee.', ['לא', 'תודה', 'להעדיף', 'קפה']],
    [2, 'מתי יום ההולדת שלך?', 'When is your birthday?', ['מתי', 'יום הולדת'], 'יום ההולדת שלי [ביולי].', 'My birthday is in July.', ['יום הולדת', 'יולי']],
    [2, 'כמה עולה המעיל?', 'How much is the coat?', ['כמה', 'לעלות', 'מעיל'], 'המעיל [עולה] [מאתיים] [שקלים].', 'The coat costs two hundred shekels.', ['מעיל', 'לעלות', 'מאתיים', 'שקל']],
    [2, 'איפה אפשר לקנות לחם?', 'Where can I buy bread?', ['איפה', 'אפשר', 'לקנות', 'לחם'], '[בסופרמרקט] [ליד] [הבית].', 'At the supermarket near my house.', ['סופרמרקט', 'ליד', 'בית']],
    [2, 'באיזה צבע המכונית שלך?', 'What colour is your car?', ['איזה', 'צבע', 'מכונית'], '[המכונית] שלי [אדומה].', 'My car is red.', ['מכונית', 'אדום']],
    [2, 'מה אתה שותה בבוקר?', 'What do you drink in the morning?', ['מה', 'לשתות', 'בוקר'], 'אני [שותה] [תה] [עם] [חלב].', 'I drink tea with milk.', ['לשתות', 'תה', 'עם', 'חלב']],
    [2, 'איך הדירה שלך?', 'What is your flat like?', ['איך', 'דירה'], '[הדירה] שלי [קטנה], [אבל] [יפה].', 'My flat is small but nice.', ['דירה', 'קטן', 'אבל', 'יפה']],
    [2, 'מה אתה עושה בחיים?', 'What do you do for a living?', ['מה', 'לעשות', 'חיים'], 'אני [מורה].', 'I am a teacher.', ['מורה']],
    // ---- level 3: want, can, must with a verb; times
    [3, 'מתי אתה קם בבוקר?', 'When do you get up in the morning?', ['מתי', 'לקום', 'בוקר'], 'אני [קם] [בשבע].', 'I get up at seven.', ['לקום', 'שבע']],
    [3, 'את יודעת לשחות?', 'Can you swim?', ['לדעת', 'לשחות'], '[כן], אני [שוחה] [טוב] [מאוד].', 'Yes, I swim very well.', ['כן', 'לשחות', 'טוב', 'מאוד']],
    [3, 'מה אתה רוצה לעשות בסוף השבוע?', 'What would you like to do at the weekend?', ['מה', 'לרצות', 'לעשות', 'סוף שבוע'], 'אני [רוצה] [לטייל] [בטבע].', 'I want to go hiking in nature.', ['לרצות', 'לטייל', 'טבע']],
    [3, 'איפה ניפגש?', 'Where shall we meet?', ['איפה', 'להיפגש'], '[ניפגש] [ליד] [הקולנוע].', 'Let\'s meet by the cinema.', ['להיפגש', 'ליד', 'קולנוע']],
    [3, 'למה את לומדת עברית?', 'Why are you learning Hebrew?', ['למה', 'ללמוד', 'עברית'], 'אני [לומדת] עברית [בשביל] [העבודה].', 'I am learning Hebrew for my job.', ['ללמוד', 'עברית', 'בשביל', 'עבודה']],
    [3, 'אתה צריך לעבוד היום?', 'Do you have to work today?', ['צריך', 'לעבוד', 'היום'], '[לא], [היום] אני [בחופש].', 'No, today I have the day off.', ['לא', 'היום', 'חופש']],
    [3, 'מתי יוצאת הרכבת?', 'When does the train leave?', ['מתי', 'לצאת', 'רכבת'], '[הרכבת] [יוצאת] [בעשר].', 'The train leaves at ten.', ['רכבת', 'לצאת', 'עשר']],
    [3, 'מה יש לך בתיק?', 'What do you have in your bag?', ['מה', 'תיק'], 'יש לי [ספר] [וטלפון] [בתיק].', 'I have a book and a phone in my bag.', ['ספר~sefer', 'טלפון', 'תיק']],
    [3, 'מותר לעשן פה?', 'Is smoking allowed here?', ['מותר', 'לעשן', 'פה'], '[לא], [פה] [אסור] [לעשן].', 'No, smoking is not allowed here.', ['לא', 'פה', 'אסור', 'לעשן']],
    [3, 'כמה זמן הסרט?', 'How long is the film?', ['כמה', 'זמן', 'סרט'], '[הסרט] [שעתיים] [בערך].', 'The film is about two hours.', ['סרט', 'שעתיים', 'בערך']],
    [3, 'איפה המפתח שלי?', 'Where is my key?', ['איפה', 'מפתח'], '[המפתח] שלך [על] [השולחן].', 'Your key is on the table.', ['מפתח', 'על', 'שולחן']],
    [3, 'אתה בא איתי לסרט?', 'Are you coming to the movie with me?', ['לבוא', 'סרט'], '[בטח], אני [בא].', 'Sure, I am coming.', ['בטח', 'לבוא']],
    [3, 'מתי מגיע האוטובוס?', 'When does the bus come?', ['מתי', 'להגיע', 'אוטובוס'], 'האוטובוס [מגיע] [בעוד] [חמש] [דקות].', 'The bus comes in five minutes.', ['אוטובוס', 'להגיע', 'בעוד', 'חמש', 'דקה']],
    // ---- level 4: the past, because, when
    [4, 'מה עשית אתמול?', 'What did you do yesterday?', ['מה', 'לעשות', 'אתמול'], '[אתמול] [ביקרתי] את [סבתא] שלי.', 'Yesterday I visited my grandma.', ['אתמול', 'לבקר', 'סבתא']],
    [4, 'למה הגעת כל כך מאוחר?', 'Why did you come so late?', ['למה', 'להגיע', 'כל כך', 'מאוחר'], '[האוטובוס] [הגיע] [מאוחר].', 'The bus came late.', ['אוטובוס', 'להגיע', 'מאוחר']],
    [4, 'איפה היית בחופשה?', 'Where were you on vacation?', ['איפה', 'להיות', 'חופשה'], 'הייתי [שבוע] [ליד] [הים].', 'I was by the sea for a week.', ['להיות', 'שבוע', 'ליד', 'ים']],
    [4, 'כבר אכלת?', 'Have you eaten already?', ['כבר', 'לאכול'], '[כן], [כבר] [אכלתי].', 'Yes, I have already eaten.', ['כן', 'כבר', 'לאכול']],
    [4, 'למה את עייפה?', 'Why are you tired?', ['למה', 'עייף'], 'כי [לא] [ישנתי] [טוב].', 'Because I did not sleep well.', ['לא', 'לישון', 'טוב']],
    [4, 'מה אתה עושה כשיורד גשם?', 'What do you do when it rains?', ['מה', 'לעשות', 'לרדת', 'גשם'], 'כשיורד [גשם], אני [קורא] [ספר].', 'When it rains, I read a book.', ['לרדת', 'גשם', 'לקרוא', 'ספר~sefer']],
    [4, 'מתי חזרת הביתה?', 'When did you come home?', ['מתי', 'לחזור', 'הביתה'], '[חזרתי] [הביתה] [בעשר] [בלילה].', 'I came home at ten at night.', ['לחזור', 'הביתה', 'עשר', 'לילה']],
    [4, 'אתה יודע איפה הדואר?', 'Do you know where the post office is?', ['לדעת', 'איפה', 'דואר'], '[הדואר] [ליד] [הבנק].', 'The post office is next to the bank.', ['דואר', 'ליד', 'בנק']],
    [4, 'אתה חושב שמחר ירד גשם?', 'Do you think it will rain tomorrow?', ['לחשוב', 'מחר', 'לרדת', 'גשם'], 'אני [חושב] [שמחר] [יהיה] [חם].', 'I think it will be hot tomorrow.', ['לחשוב', 'מחר', 'להיות', 'חם']],
    [4, 'מה קנית לאמא שלך?', 'What did you buy your mother?', ['מה', 'לקנות', 'אמא'], '[קניתי] לה [פרחים].', 'I bought her flowers.', ['לקנות', 'פרח']],
    [4, 'כמה זמן אתה גר פה?', 'How long have you been living here?', ['כמה', 'זמן', 'לגור', 'פה'], 'אני [גר] [פה] [כבר] [שלוש] [שנים].', 'I have been living here for three years.', ['לגור', 'פה', 'כבר', 'שלוש', 'שנה']],
    [4, 'למה אתה הולך לרופא?', 'Why are you going to the doctor?', ['למה', 'ללכת', 'רופא'], 'כי יש לי [חום] [וכואב] לי [הראש].', 'Because I have a fever and my head hurts.', ['חום', 'כואב', 'ראש']],
    [4, 'מה אתה עושה אחרי העבודה?', 'What do you do after work?', ['מה', 'לעשות', 'אחרי', 'עבודה'], '[אחרי] [העבודה] אני [הולך] [לבריכה].', 'After work I go to the pool.', ['אחרי', 'עבודה', 'ללכת', 'בריכה']],
    [4, 'מה קנית בסופרמרקט?', 'What did you buy at the supermarket?', ['מה', 'לקנות', 'סופרמרקט'], '[קניתי] [לחם], [גבינה] [ופירות].', 'I bought bread, cheese and fruit.', ['לקנות', 'לחם', 'גבינה', 'פרי']],
    // ---- level 5: longer answers, two clauses, the past
    [5, 'מה עשית אחרי שקמת?', 'What did you do after you got up?', ['מה', 'לעשות', 'אחרי', 'לקום'], 'אחרי [שקמתי], [התקלחתי] [ואכלתי] [ארוחת] [בוקר].', 'After I got up, I had a shower and ate breakfast.', ['אחרי', 'לקום', 'להתקלח', 'לאכול', 'ארוחת בוקר']],
    [5, 'למה לא התקשרת אליי?', 'Why didn\'t you call me?', ['למה', 'להתקשר'], 'לא [היה] לי [זמן], כי [עבדתי] [הרבה].', 'I had no time, because I worked a lot.', ['להיות', 'זמן', 'לעבוד', 'הרבה']],
    [5, 'איך היה הטיול?', 'How was the trip?', ['איך', 'להיות', 'טיול'], '[הטיול] היה [נהדר], [אבל] [מזג] [האוויר] היה [רע].', 'The trip was great, but the weather was bad.', ['טיול', 'להיות', 'נהדר', 'אבל', 'מזג אוויר', 'רע']],
    [5, 'מה עשית אתמול בערב?', 'What did you do yesterday evening?', ['מה', 'לעשות', 'אתמול', 'ערב'], '[אכלתי] [ארוחת] [ערב] [במסעדה] [עם] [חברים].', 'I had dinner at a restaurant with friends.', ['לאכול', 'ארוחת ערב', 'מסעדה', 'עם', 'חבר']],
    [5, 'אתה יוצא לרוץ גם כשיורד גשם?', 'Do you go running even when it rains?', ['לצאת', 'לרוץ', 'גם', 'לרדת', 'גשם'], '[כן], אני [אוהב] [לרוץ] [בגשם].', 'Yes, I like running in the rain.', ['כן', 'לאהוב', 'לרוץ', 'גשם']],
    [5, 'איפה הכרת את בעלך?', 'Where did you meet your husband?', ['איפה', 'להכיר', 'בעל'], '[הכרתי] אותו לפני [עשר] [שנים] [בטיול].', 'I met him ten years ago on a trip.', ['להכיר', 'לפני', 'עשר', 'שנה', 'טיול']],
    [5, 'מה אמר הרופא?', 'What did the doctor say?', ['מה', 'לומר', 'רופא'], 'הוא [אמר] שאני [צריך] [להישאר] [במיטה] [שלושה] [ימים].', 'He said that I have to stay in bed for three days.', ['לומר', 'צריך', 'להישאר', 'מיטה', 'שלושה', 'יום']],
    [5, 'למה לא לקחתם את הדירה?', 'Why didn\'t you take the flat?', ['למה', 'לקחת', 'דירה'], 'הדירה הייתה [יקרה], [והמטבח] היה [קטן] [מאוד].', 'The flat was expensive, and the kitchen was very small.', ['דירה', 'להיות', 'יקר', 'מטבח', 'קטן', 'מאוד']],
    [5, 'מה עשיתם בסוף השבוע, כשהיה כל כך חם?', 'What did you do at the weekend, when it was so hot?', ['מה', 'לעשות', 'סוף שבוע', 'להיות', 'כל כך', 'חם'], '[נסענו] [לים] [ושחינו] [כל] [היום].', 'We went to the sea and swam all day.', ['לנסוע', 'ים', 'לשחות', 'כל', 'יום']],
    [5, 'ידעת שלדני יש עבודה חדשה?', 'Did you know that Dani has a new job?', ['לדעת', 'עבודה', 'חדש'], '[כן], הוא [סיפר] לי [אתמול] [בטלפון].', 'Yes, he told me yesterday on the phone.', ['כן', 'לספר', 'אתמול', 'טלפון']],
    [5, 'למה עזבת את העבודה?', 'Why did you leave your job?', ['למה', 'לעזוב', 'עבודה'], 'כי [מצאתי] [עבודה] [יותר] [טובה].', 'Because I found a better job.', ['למצוא', 'עבודה', 'יותר', 'טוב']]
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = LIST;
  else root.QA_HE = LIST;
})(typeof self !== 'undefined' ? self : this);
