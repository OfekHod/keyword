# The Twins: id, who, the words on the screen, the same words as the voice needs them (pointed where it would read them wrong),
# English, pause after, then each word's meaning
VO={'N':('-10%','+0Hz',1.0),'A':('-7%','+10Hz',1.0),'M':('-7%','+16Hz',1.0),'D':('+10%','-24Hz',.86),'S':('-6%','-10Hz',.95),'G':('+20%','-42Hz',.77),'T':('-10%','+34Hz',1.0)}
L=[
('n1','N','יום שישי בערב. דניאל בא להכיר את המשפחה של נועה.','יום שישי בָּעֶרֶב. דניאל בָּא לְהַכִּיר את המשפחה של נועה.','Friday evening. Daniel is here to meet Noa’s family.',.5,['day','Friday','in the evening','Daniel','comes','to meet, to get to know','(the one that …)','the family','of','Noa']),
('d1','D','אני קצת לחוץ.','אני קצת לָחוּץ.','I’m a little stressed.',.35,['I (am)','a little','stressed']),
('a1','A','אל תדאג, יהיה כיף!','אל תִּדְאַג, יהיה כֵּיף!','Don’t worry, it’ll be fun!',1.25,['don’t','worry','it will be','fun']),
('a2','A','זאת סבתא שלי. היא מאוד חכמה.','זאת סָבְתָא שלי. היא מאוד חֲכָמָה.','This is my grandma. She is very wise.',.4,['this (is)','grandma','my','she (is)','very','wise']),
('s1','S','ברוך הבא, חמוד!','ברוך הבא, חָמוּד!','Welcome, sweetie!',.5,['blessed','(is) the one who comes','sweetie']),
('a3','A','וזה סבא, עם השפם הגדול.','וזה סַבָּא, עם הַשָּׂפָם הגדול.','And this is Grandpa, with the big moustache.',.55,['and this (is)','Grandpa','with','the moustache','(the) big']),
('a4','A','הוא רציני. הוא אף פעם לא מחייך.','הוא רְצִינִי. הוא אף פַּעַם לא מְחַיֵּךְ.','He is serious. He never smiles.',1.55,['he (is)','serious','he','not even','one time','(does) not','smile']),
('a5','A','והדודה שלי אוהבת לשיר!','והדודה שלי אוהבת לשיר!','And my aunt loves to sing!',.35,['and the aunt','my','loves','to sing']),
('t1','T','לה, לה, לה!','לָה!','La, la, la!',.95,['la','la','la']),
('n2','N','אחרי הארוחה, דניאל נכנס למטבח.','אחרי הארוחה, דניאל נִכְנָס לַמִּטְבָּח.','After the meal, Daniel goes into the kitchen.',.55,['after','the meal','Daniel','goes in','to the kitchen']),
('d2','D','נועה! סבא שלך ממש מפחיד.','נועה! סַבָּא שֶׁלָּךְ מַמָּשׁ מַפְחִיד.','Noa! Your grandpa is really scary.',.4,['Noa','Grandpa','your','really','scary']),
('d3','D','והדודה שלך שרה כמו חתול!','והדודה שֶׁלָּךְ שָׁרָה כְּמוֹ חָתוּל!','And your aunt sings like a cat!',1.0,['and the aunt','your','sings','like','a cat']),
('m1','M','נעים מאוד. אני לא נועה.','נעים מאוד. אני לא נועה.','Nice to meet you. I’m not Noa.',.75,['nice','very','I (am)','not','Noa']),
('m2','M','אני מאיה. אנחנו תאומות.','אני מַאיָה. אנחנו תְּאוֹמוֹת.','I’m Maya. We’re twins.',.85,['I (am)','Maya','we (are)','twins']),
('a6','A','דניאל?','דניאל?','Daniel?',4.75,['Daniel']),
('n3','N','כולם שמעו הכול.','כולם שָׁמְעוּ הַכֹּל.','Everybody heard everything.',1.25,['everybody','heard','everything']),
('d4','D','סליחה… אתן כל כך דומות!','סליחה… אַתֶּן כל כך דּוֹמוֹת!','Sorry… you look so alike!',1.15,['sorry','you two (are)','so','(so) much','alike']),
('n4','N','ופתאום… סבא מחייך!','ופתאום… סַבָּא מְחַיֵּךְ!','And suddenly… Grandpa smiles!',1.5,['and suddenly','Grandpa','smiles']),
('g1','G','גם לי זה קרה.','גַּם לִי זֶה קָרָה.','It happened to me too.',.6,['also','to me','it','happened']),
('g2','G','לפני שישים שנה נישקתי את התאומה של סבתא!','לפני שישים שנה נִישַּׁקְתִּי את הַתְּאוֹמָה של סָבְתָא!','Sixty years ago I kissed Grandma’s twin!',1.0,['before, … ago','sixty','years','I kissed','(the one that …)','the twin','of','Grandma']),
('s2','S','מה?!','מָה?!','What?!',.95,['what']),
('g3','G','אוי… שכחתי לספר.','אוֹי… שָׁכַחְתִּי לְסַפֵּר.','Oops… I forgot to tell you.',2.0,['oops','I forgot','to tell']),
('m3','M','ברוך הבא למשפחה!','ברוך הבא לַמִּשְׁפָּחָה!','Welcome to the family!',.5,['blessed','(is) the one who comes','to the family']),
('d5','D','תודה, נועה!','תודה, נועה!','Thank you, Noa!',.75,['thank you','Noa']),
('m4','M','אני מאיה!','אני מַאיָה!','I’m Maya!',2.2,['I (am)','Maya'])]
WORDS=[('savta','סבתא','סָבְתָא','grandma'),('saba','סבא','סַבָּא','grandpa'),('doda','דודה','דודה','aunt'),('safam','שפם','שָׂפָם','moustache'),('chacham','חכם','חָכָם','wise'),('retzini','רציני','רְצִינִי','serious'),('teomot','תאומות','תְּאוֹמוֹת','twins'),('lechayech','לחייך','לְחַיֵּךְ','to smile'),('lishkoach','לשכוח','לִשְׁכּוֹחַ','to forget')]
# line, word number, picture
PICS=[('n1', 1, 'shishi'),('n1', 7, 'mishpacha'),('d1', 2, 'lachutz'),('a1', 0, 'daag'),('a1', 3, 'kef'),('a2', 1, 'savta'),('a2', 5, 'chacham'),('s1', 0, 'baruch'),('s1', 2, 'chamud'),('a3', 1, 'saba'),('a3', 3, 'safam'),('a4', 1, 'retzini'),('a4', 6, 'lechayechno'),('a5', 0, 'doda'),('a5', 3, 'lashir'),('n2', 1, 'arucha'),('n2', 4, 'mitbach'),('d2', 4, 'mafchid'),('d3', 4, 'chatul'),('m1', 0, 'naim'),('m2', 3, 'teomot'),('n3', 1, 'shamu'),('d4', 0, 'slicha'),('d4', 4, 'dome'),('n4', 0, 'pitom'),('n4', 2, 'lechayech'),('g1', 0, 'gamli'),('g2', 1, 'shishim'),('g2', 3, 'nishakti'),('s2', 0, 'ma'),('g3', 1, 'lishkoach'),('g3', 2, 'hablar'),('m3', 0, 'baruch'),('m3', 2, 'mishpacha'),('d5', 0, 'toda')]

# the new words that get their own moment (beat.py): line, its first and last word
HOLD=[('d1',2,2),('a1',3,3),('a2',5,5),('a4',1,1),('n2',4,4),('d2',4,4),('m2',3,3),('d4',4,4),('n4',0,0),('g3',2,2)]
