// KeyWord, Hebrew course: the vocabulary (about A2), for an English speaker.
// One line per word:  Hebrew with nikud | transliteration | English meanings (";" between them, the main one first) | difficulty 1-3 | everyday spelling
// The everyday spelling (ktiv male, as Hebrew is typed without nikud) is given only where it differs from the pointed word with
// its nikud taken off (שֻׁלְחָן -> שולחן). Both spellings are accepted as an answer.
// Each word becomes { id, he, de, deAlt, hp, tr, en, topic, diff }: de is shown and typed, hp is de with nikud (see hebrew.js).
// Check the list with: node he-check.js
(function (root) {
  const list = [], ids = {};
  function strip(s) { return s.replace(/\u05BE/g, ' ').replace(/[\u0591-\u05BD\u05BF-\u05C7]/g, '').replace(/\s+/g, ' ').trim(); }
  function t(topic, text) {
    text.trim().split('\n').forEach(function (line) {
      const p = line.split('|').map(function (s) { return s.trim(); });
      const plain = strip(p[0]), de = p[4] || plain;
      const w = { id: de, de: de, he: p[0], tr: p[1], art: '', en: p[2].split(';').map(function (s) { return s.trim(); }), lvl: 'A2',
        deAlt: de === plain ? [] : [plain], topic: topic, diff: +p[3] };
      if (ids[w.id]) w.id = de + '~' + p[1];   // two words written alike without nikud (אִם, אֵם)
      ids[w.id] = true;
      list.push(w);
    });
  }

  t('Numbers', `
אֶפֶס | efes | zero | 1
אַחַת | achat | one | 1
שְׁתַּיִם | shtaim | two | 1 | שתיים
שָׁלוֹשׁ | shalosh | three | 1
אַרְבַּע | arba | four | 1
חָמֵשׁ | chamesh | five | 1
שֵׁשׁ | shesh | six | 1
שֶׁבַע | sheva | seven | 1
שְׁמוֹנֶה | shmone | eight | 1
תֵּשַׁע | tesha | nine | 1
עֶשֶׂר | eser | ten | 1
אַחַת עֶשְׂרֵה | achat esre | eleven | 2
שְׁתֵּים עֶשְׂרֵה | shteim esre | twelve | 2
שְׁלוֹשׁ עֶשְׂרֵה | shlosh esre | thirteen | 2
אַרְבַּע עֶשְׂרֵה | arba esre | fourteen | 2
חֲמֵשׁ עֶשְׂרֵה | chamesh esre | fifteen | 2
שֵׁשׁ עֶשְׂרֵה | shesh esre | sixteen | 2
שְׁבַע עֶשְׂרֵה | shva esre | seventeen | 3
שְׁמוֹנֶה עֶשְׂרֵה | shmone esre | eighteen | 3
תְּשַׁע עֶשְׂרֵה | tsha esre | nineteen | 3
עֶשְׂרִים | esrim | twenty | 2
שְׁלוֹשִׁים | shloshim | thirty | 2
אַרְבָּעִים | arba'im | forty | 2
חֲמִשִּׁים | chamishim | fifty | 2 | חמישים
שִׁשִּׁים | shishim | sixty | 2 | שישים
שִׁבְעִים | shiv'im | seventy | 2
שְׁמוֹנִים | shmonim | eighty | 2
תִּשְׁעִים | tish'im | ninety | 2
מֵאָה | me'a | hundred; century | 1
מָאתַיִם | mataim | two hundred | 2 | מאתיים
אֶלֶף | elef | thousand | 1
מִילְיוֹן | milyon | million | 1
חֵצִי | chetzi | half | 1
רֶבַע | reva | quarter | 2
זוּג | zug | pair; couple | 1
מִסְפָּר | mispar | number | 2
רִאשׁוֹן | rishon | first | 1
שֵׁנִי | sheni | second | 1
שְׁלִישִׁי | shlishi | third | 2
רְבִיעִי | revi'i | fourth | 2
חֲמִישִׁי | chamishi | fifth | 2
אָחוּז | achuz | percent | 2
פַּעַם | pa'am | time (occasion); once | 1
פַּעֲמַיִם | pa'amaim | twice | 2 | פעמיים
שְׁנֵיהֶם | shneihem | both | 3
`);

  t('Question words', `
מָה | ma | what | 1
מִי | mi | who | 1
אֵיפֹה | eifo | where | 1
לְאָן | le'an | where to | 2
מֵאֵיפֹה | me'eifo | where from | 2
מָתַי | matai | when | 1
לָמָּה | lama | why | 1
מַדּוּעַ | madua | why (formal) | 3
אֵיךְ | eich | how | 1
כַּמָּה | kama | how much; how many | 1
אֵיזֶה | eize | which (m.) | 2
אֵיזוֹ | eizo | which (f.) | 2
שֶׁל מִי | shel mi | whose | 2
הַאִם | ha'im | is it; does (question word) | 3
בִּשְׁבִיל מָה | bishvil ma | what for | 3
`);

  t('Pronouns', `
אֲנִי | ani | I | 1
אַתָּה | ata | you (m. sg.) | 1
אַתְּ | at | you (f. sg.) | 1
הוּא | hu | he | 1
הִיא | hi | she | 1
אֲנַחְנוּ | anachnu | we | 2
אַתֶּם | atem | you (m. pl.) | 2
אַתֶּן | aten | you (f. pl.) | 2
הֵם | hem | they (m.) | 1
הֵן | hen | they (f.) | 1
זֶה | ze | this (m.); it | 1
זֹאת | zot | this (f.) | 1
אֵלֶּה | ele | these | 2
שֶׁלִּי | sheli | my; mine | 1
שֶׁלְּךָ | shelcha | your; yours (m. sg.) | 2
שֶׁלָּךְ | shelach | your; yours (f. sg.) | 2
שֶׁלּוֹ | shelo | his | 2
שֶׁלָּהּ | shela | her; hers | 2
שֶׁלָּנוּ | shelanu | our; ours | 2
שֶׁלָּהֶם | shelahem | their; theirs | 3
עַצְמִי | atzmi | myself | 3
כֻּלָּם | kulam | everyone | 2 | כולם
מִישֶׁהוּ | mishehu | someone | 2
מַשֶּׁהוּ | mashehu | something | 2
שׁוּם דָּבָר | shum davar | nothing | 2
אַף אֶחָד | af echad | nobody; no one | 2
הַכֹּל | hakol | everything | 1 | הכול
`);

  t('Little words', `
כֵּן | ken | yes | 1
לֹא | lo | no; not | 1
גַּם | gam | also; too | 1
רַק | rak | only | 1
מְאֹד | me'od | very | 1 | מאוד
יוֹתֵר | yoter | more | 1
פָּחוֹת | pachot | less | 2
הֲכִי | hachi | most | 2
קְצָת | ktzat | a little | 2
הַרְבֵּה | harbe | a lot; many | 1
כָּל | kol | all; every | 1
אַחֵר | acher | other; another; different | 1
עוֹד | od | another; more (additional); still | 1
אוּלַי | ulai | maybe | 1
כַּמּוּבָן | kamuvan | of course | 3
בֶּאֱמֶת | be'emet | really | 2
כְּבָר | kvar | already | 2
עֲדַיִן | adain | still; yet | 2 | עדיין
שׁוּב | shuv | again | 1
תָּמִיד | tamid | always | 1
אַף פַּעַם | af pa'am | never | 2
לִפְעָמִים | lif'amim | sometimes | 3
לְעִתִּים קְרוֹבוֹת | le'itim krovot | often | 3 | לעיתים קרובות
בְּדֶרֶךְ כְּלָל | bederech klal | usually | 3
פֹּה | po | here | 1
כָּאן | kan | here | 1
שָׁם | sham | there | 1
עַכְשָׁו | achshav | now | 2 | עכשיו
אָז | az | then; so | 1
בְּקָרוֹב | bekarov | soon | 2
אַחַר כָּךְ | achar kach | later; afterwards | 2
לִפְנֵי | lifnei | before; ago | 2
אַחֲרֵי | acharei | after | 2
עִם | im | with | 1
בְּלִי | bli | without | 1
שֶׁל | shel | of | 1
בִּשְׁבִיל | bishvil | for | 2
עַל | al | on; about | 1
מִתַּחַת | mitachat | under; below | 3
מֵעַל | me'al | above | 2
לְיַד | leyad | next to; near | 2
בֵּין | bein | between | 2
מֵאֲחוֹרֵי | me'achorei | behind | 3
מוּל | mul | opposite; in front of | 2
בְּתוֹךְ | betoch | inside | 2
בַּחוּץ | bachutz | outside | 2
עַד | ad | until | 1
מִן | min | from (formal) | 1
אֶל | el | to (formal) | 1
אֵצֶל | etzel | at (someone's place); by | 3
כִּי | ki | because | 1
אֲבָל | aval | but | 1
אוֹ | o | or | 1
אִם | im | if | 1
לָכֵן | lachen | so; therefore | 2
כְּמוֹ | kmo | like; as | 1
יֵשׁ | yesh | there is; there are | 1
אֵין | ein | there is not | 1
צָרִיךְ | tzarich | must; need | 2
יָכוֹל | yachol | can; able | 2
מֻתָּר | mutar | allowed | 2 | מותר
אָסוּר | asur | forbidden | 2
אֶפְשָׁר | efshar | possible | 2
בְּיַחַד | beyachad | together | 1
כִּמְעַט | kim'at | almost | 2
בְּדִיּוּק | bediyuk | exactly | 2
בִּמְיֻחָד | bimyuchad | especially | 3 | במיוחד
פִּתְאוֹם | pit'om | suddenly | 2
מַהֵר | maher | quickly; fast | 1
לְאַט | le'at | slowly | 1
הֵיטֵב | heitev | well (formal); thoroughly | 3
מַסְפִּיק | maspik | enough | 2
`);

  t('Time', `
יוֹם | yom | day | 1
שָׁבוּעַ | shavua | week | 1
חֹדֶשׁ | chodesh | month | 1 | חודש
שָׁנָה | shana | year | 1
שָׁעָה | sha'a | hour | 1
דַּקָּה | daka | minute | 1
שְׁנִיָּה | shniya | second (time) | 2 | שנייה
רֶגַע | rega | moment | 1
זְמַן | zman | time | 1
הַיּוֹם | hayom | today | 1
מָחָר | machar | tomorrow | 1
אֶתְמוֹל | etmol | yesterday | 2
מָחֳרָתַיִם | mochorataim | the day after tomorrow | 3 | מחרתיים
שִׁלְשׁוֹם | shilshom | the day before yesterday | 3
בֹּקֶר | boker | morning | 1 | בוקר
צָהֳרַיִם | tzohoraim | noon | 2 | צהריים
אַחַר הַצָּהֳרַיִם | achar hatzohoraim | afternoon | 3 | אחר הצהריים
עֶרֶב | erev | evening | 1
לַיְלָה | laila | night | 1
חֲצוֹת | chatzot | midnight | 2
סוֹף שָׁבוּעַ | sof shavua | weekend | 2
תַּאֲרִיךְ | ta'arich | date | 2
יוֹם הֻלֶּדֶת | yom huledet | birthday | 2 | יום הולדת
חַג | chag | holiday; festival | 1
יוֹם רִאשׁוֹן | yom rishon | Sunday | 1
יוֹם שֵׁנִי | yom sheni | Monday | 1
יוֹם שְׁלִישִׁי | yom shlishi | Tuesday | 2
יוֹם רְבִיעִי | yom revi'i | Wednesday | 2
יוֹם חֲמִישִׁי | yom chamishi | Thursday | 2
יוֹם שִׁשִּׁי | yom shishi | Friday | 2 | יום שישי
שַׁבָּת | shabat | Saturday; Sabbath | 1
יָנוּאָר | yanuar | January | 1
פֶבְּרוּאָר | februar | February | 2
מֶרְץ | mertz | March | 1
אַפְּרִיל | april | April | 1
מַאי | mai | May | 1
יוּנִי | yuni | June | 1
יוּלִי | yuli | July | 1
אוֹגוּסְט | ogust | August | 1
סֶפְּטֶמְבֶּר | september | September | 1
אוֹקְטוֹבֶּר | oktober | October | 1
נוֹבֶמְבֶּר | november | November | 1
דֵּצֶמְבֶּר | detzember | December | 1
אָבִיב | aviv | spring (season) | 2
קַיִץ | kaitz | summer | 2
סְתָו | stav | autumn; fall | 2 | סתיו
חֹרֶף | choref | winter | 2 | חורף
עוֹנָה | ona | season | 2
עָבָר | avar | past | 2
עָתִיד | atid | future | 2
מֻקְדָּם | mukdam | early | 2 | מוקדם
מְאֻחָר | me'uchar | late | 2 | מאוחר
לוּחַ שָׁנָה | luach shana | calendar | 3
הַתְחָלָה | hatchala | beginning; start | 2
סוֹף | sof | end | 1
אֶמְצַע | emtza | middle | 2
הַלַּיְלָה | halaila | tonight | 2
הַשָּׁנָה | hashana | this year | 2
כָּל יוֹם | kol yom | every day | 1
`);

  t('Weather and nature', `
מֶזֶג אֲוִיר | mezeg avir | weather | 3 | מזג אוויר
שֶׁמֶשׁ | shemesh | sun | 1
יָרֵחַ | yareach | moon | 2
כּוֹכָב | kochav | star | 2
שָׁמַיִם | shamaim | sky | 2 | שמיים
עָנָן | anan | cloud | 2
גֶּשֶׁם | geshem | rain | 1
שֶׁלֶג | sheleg | snow | 2
רוּחַ | ruach | wind; spirit | 1
סְעָרָה | se'ara | storm | 3
עֲרָפֶל | arafel | fog | 3
חֹם | chom | heat; fever | 1 | חום
קֹר | kor | cold (noun) | 1 | קור
טֶמְפֶּרָטוּרָה | temperatura | temperature | 2
אֲוִיר | avir | air | 2 | אוויר
אֵשׁ | esh | fire | 1
אוֹר | or | light | 1
צֵל | tzel | shadow; shade | 2
יָם | yam | sea | 1
אֲגַם | agam | lake | 2
נָהָר | nahar | river | 2
הַר | har | mountain | 1
גִּבְעָה | giv'a | hill | 2
עֵמֶק | emek | valley | 2
מִדְבָּר | midbar | desert | 2
יַעַר | ya'ar | forest | 2
עֵץ | etz | tree; wood | 1
פֶּרַח | perach | flower | 2
דֶּשֶׁא | deshe | grass; lawn | 2
עָלֶה | ale | leaf | 2
צֶמַח | tzemach | plant | 2
אֶבֶן | even | stone | 1
חוֹל | chol | sand | 1
אֲדָמָה | adama | earth; ground; soil | 2
אִי | i | island | 1
שָׂדֶה | sade | field | 2
גַּל | gal | wave | 1
טֶבַע | teva | nature | 2
קֶשֶׁת | keshet | rainbow; bow | 2
רַעַם | ra'am | thunder | 2
בָּרָק | barak | lightning | 2
נוֹף | nof | landscape; view | 2
בֹּץ | botz | mud | 2 | בוץ
`);

  t('Animals', `
חַיָּה | chaya | animal | 1
כֶּלֶב | kelev | dog | 1
חָתוּל | chatul | cat | 1
סוּס | sus | horse | 1
פָּרָה | para | cow | 1
כֶּבֶשׂ | keves | sheep | 2
עֵז | ez | goat | 1
חֲמוֹר | chamor | donkey | 2
גָּמָל | gamal | camel | 1
חֲזִיר | chazir | pig | 2
תַּרְנְגֹלֶת | tarnegolet | chicken; hen | 3 | תרנגולת
תַּרְנְגוֹל | tarnegol | rooster | 3
צִפּוֹר | tzipor | bird | 2 | ציפור
בַּרְוָז | barvaz | duck | 2 | ברווז
עַכְבָּר | achbar | mouse | 2
אַרְנָב | arnav | rabbit | 2
אַרְיֵה | arye | lion | 2
דֹּב | dov | bear | 1 | דוב
זְאֵב | ze'ev | wolf | 2
שׁוּעָל | shu'al | fox | 2
קוֹף | kof | monkey | 1
פִּיל | pil | elephant | 1
נָמֵר | namer | tiger | 2
זֶבְרָה | zebra | zebra | 1
נָחָשׁ | nachash | snake | 2
צְפַרְדֵּעַ | tzfardea | frog | 3
צָב | tzav | turtle | 1
תַּנִּין | tanin | crocodile | 2
דְּבוֹרָה | dvora | bee | 2
זְבוּב | zvuv | fly | 2
יַתּוּשׁ | yatush | mosquito | 2
נְמָלָה | nemala | ant | 2
פַּרְפַּר | parpar | butterfly | 2
עַכָּבִישׁ | akavish | spider | 3
יוֹנָה | yona | dove; pigeon | 2
נֶשֶׁר | nesher | eagle; vulture | 2
תֻּכִּי | tuki | parrot | 2 | תוכי
דּוֹלְפִין | dolfin | dolphin | 1
כָּרִישׁ | karish | shark | 2
לִוְיָתָן | livyatan | whale | 3 | לווייתן
גּוּר | gur | puppy; cub | 2
חַיַּת מַחְמָד | chayat machmad | pet | 3 | חיית מחמד
`);

  t('Phrases', `
שָׁלוֹם | shalom | hello; goodbye; peace | 1
לְהִתְרָאוֹת | lehitraot | goodbye; see you | 3
תּוֹדָה | toda | thank you; thanks | 1
תּוֹדָה רַבָּה | toda raba | thank you very much | 1
בְּבַקָּשָׁה | bevakasha | please; you're welcome | 2
סְלִיחָה | slicha | sorry; excuse me | 1
בֹּקֶר טוֹב | boker tov | good morning | 1 | בוקר טוב
עֶרֶב טוֹב | erev tov | good evening | 1
לַיְלָה טוֹב | laila tov | good night | 1
בְּהַצְלָחָה | behatzlacha | good luck | 3
מַזָּל טוֹב | mazal tov | congratulations | 1
בְּתֵאָבוֹן | bete'avon | bon appetit | 3
לְחַיִּים | lechaim | cheers | 2
בָּרוּךְ הַבָּא | baruch haba | welcome | 2
מַה שְּׁלוֹמְךָ | ma shlomcha | how are you (to a man) | 2
מַה נִּשְׁמָע | ma nishma | what's up; how are things | 2
בְּסֵדֶר | beseder | OK; all right | 1
אֵין בְּעָיָה | ein be'aya | no problem | 2
לֹא חָשׁוּב | lo chashuv | never mind | 2
חַג שָׂמֵחַ | chag sameach | happy holiday | 2
שַׁבָּת שָׁלוֹם | shabat shalom | Shabbat shalom; good Sabbath | 1
שָׁנָה טוֹבָה | shana tova | happy new year | 1
יוֹם הֻלֶּדֶת שָׂמֵחַ | yom huledet sameach | happy birthday | 3 | יום הולדת שמח
רְפוּאָה שְׁלֵמָה | refu'a shlema | get well soon | 3
נִתְרָאֶה | nitra'e | see you | 2
נָעִים מְאֹד | na'im me'od | nice to meet you | 2 | נעים מאוד
בְּשִׂמְחָה | besimcha | with pleasure; gladly | 2
רַק רֶגַע | rak rega | one moment; just a moment | 1
יֹפִי | yofi | great; nice | 1 | יופי
דַּי | dai | quite; that's enough; stop it | 1
בֶּטַח | betach | sure; of course (casual) | 1
בְּוַדַּאי | bevadai | certainly | 3 | בוודאי
בּוֹא נֵלֵךְ | bo nelech | let's go | 2
עַל לֹא דָּבָר | al lo davar | you're welcome; don't mention it | 3
אֵין דָּבָר | ein davar | it's nothing; never mind | 2
כָּל הַכָּבוֹד | kol hakavod | well done | 2
נְסִיעָה טוֹבָה | nesi'a tova | have a good trip | 3
`);

  t('Free time', `
סְפּוֹרְט | sport | sport | 1
כַּדּוּרֶגֶל | kaduregel | football; soccer | 2
כַּדּוּרְסַל | kadursal | basketball | 2
טֶנִיס | tenis | tennis | 1
יוֹגָה | yoga | yoga | 1
מִשְׂחָק | mischak | game | 2
כַּדּוּר | kadur | ball; pill | 1
קְבוּצָה | kvutza | team; group | 2
מוּזִיקָה | muzika | music | 1
שִׁיר | shir | song; poem | 1
גִּיטָרָה | gitara | guitar | 1
פְּסַנְתֵּר | psanter | piano | 3
כִּנּוֹר | kinor | violin | 2 | כינור
תֹּף | tof | drum | 1 | תוף
רִקּוּד | rikud | dance | 2 | ריקוד
מְסִבָּה | mesiba | party | 2 | מסיבה
תַּחְבִּיב | tachbiv | hobby | 2
קוֹנְצֶרְט | kontzert | concert | 1
אָמָּנוּת | omanut | art | 3 | אומנות
צִלּוּם | tzilum | photography; photo | 2 | צילום
שְׂחִיָּה | schiya | swimming | 3 | שחייה
רִיצָה | ritza | running; run | 2
אִמּוּן | imun | training; workout | 2 | אימון
תַּחֲרוּת | tacharut | competition; contest | 2
נִצָּחוֹן | nitzachon | victory; win | 3 | ניצחון
שַׂחְקָן | sachkan | player; actor | 2
אוֹהֵד | ohed | fan | 2
חֲדַר כֹּשֶׁר | chadar kosher | gym | 2 | חדר כושר
שַׁחְמָט | shachmat | chess | 2
קְלָפִים | klafim | cards | 2
פֶסְטִיבָל | festival | festival | 1
פֶּסַח | pesach | Passover | 1
חֲנֻכָּה | chanuka | Hanukkah | 1 | חנוכה
פּוּרִים | purim | Purim | 1
רֹאשׁ הַשָּׁנָה | rosh hashana | Rosh Hashanah | 2
יוֹם כִּפּוּר | yom kipur | Yom Kippur | 2 | יום כיפור
סֻכּוֹת | sukot | Sukkot | 2 | סוכות
שָׁבוּעוֹת | shavuot | Shavuot | 2
יִשְׂרָאֵל | yisra'el | Israel | 1
יְרוּשָׁלַיִם | yerushalaim | Jerusalem | 2
תֵּל אָבִיב | tel aviv | Tel Aviv | 1
`);

  t('People', `
אִישׁ | ish | man; person | 1
אִשָּׁה | isha | woman; wife | 1 | אישה
אָדָם | adam | person; human | 1
בֶּן אָדָם | ben adam | human being; person | 2
גֶּבֶר | gever | man | 1
יֶלֶד | yeled | boy; child | 1
יַלְדָּה | yalda | girl | 1
תִּינוֹק | tinok | baby | 2
תִּינֹקֶת | tinoket | baby girl | 3 | תינוקת
חָבֵר | chaver | friend (m.); boyfriend | 1
חֲבֵרָה | chavera | friend (f.); girlfriend | 2
שָׁכֵן | shachen | neighbour | 2
אוֹרֵחַ | oreach | guest | 2
אֲנָשִׁים | anashim | people | 1
נָשִׁים | nashim | women | 2
שֵׁם | shem | name | 1
שֵׁם פְּרָטִי | shem prati | first name | 2
שֵׁם מִשְׁפָּחָה | shem mishpacha | family name; surname | 2
גִּיל | gil | age | 1
בָּחוּר | bachur | young man; guy | 2
בַּחוּרָה | bachura | young woman | 2
נַעַר | na'ar | teenage boy; youth | 2
נַעֲרָה | na'ara | teenage girl | 3
מְבֻגָּר | mevugar | adult; grown-up | 3 | מבוגר
קָשִׁישׁ | kashish | elderly person | 3
זָר | zar | stranger; foreigner | 2
תּוֹשָׁב | toshav | resident | 3
אֶזְרָח | ezrach | citizen | 3
קָהָל | kahal | audience; crowd | 2
עַם | am | nation; people (a nation) | 2
`);

  t('Family', `
אִמָּא | ima | mom | 1
אַבָּא | aba | dad | 1
אֵם | em | mother | 2
אָב | av | father | 2
אָח | ach | brother | 1
אָחוֹת | achot | sister; nurse (f.) | 1
בֵּן | ben | son | 1
בַּת | bat | daughter | 1
סַבָּא | saba | grandfather | 1
סָבְתָא | savta | grandmother | 1
דּוֹד | dod | uncle | 1
דּוֹדָה | doda | aunt | 1
בֶּן דּוֹד | ben dod | cousin (m.) | 2
בַּת דּוֹד | bat dod | cousin (f.) | 2
בַּעַל | ba'al | husband | 2
רַעְיָה | ra'aya | wife (formal) | 3
בֶּן זוּג | ben zug | partner (m.); spouse | 2
הוֹרִים | horim | parents | 2
הוֹרֶה | hore | parent | 2
מִשְׁפָּחָה | mishpacha | family | 1
נֶכֶד | neched | grandson | 2
נֶכְדָּה | nechda | granddaughter | 2
אַחְיָן | achyan | nephew | 3 | אחיין
גִּיס | gis | brother-in-law | 3
חָמוֹת | chamot | mother-in-law | 3
קְרוֹב מִשְׁפָּחָה | krov mishpacha | relative | 3
תְּאוֹמִים | te'omim | twins | 3
חֲתֻנָּה | chatuna | wedding | 2 | חתונה
חָתָן | chatan | groom | 2
כַּלָּה | kala | bride | 2
נָשׂוּי | nasui | married | 2
רַוָּק | ravak | single (unmarried) | 3 | רווק
גָּרוּשׁ | garush | divorced | 3
הֵרָיוֹן | herayon | pregnancy | 3 | היריון
`);

  t('Body', `
גּוּף | guf | body | 1
רֹאשׁ | rosh | head | 1
פָּנִים | panim | face | 1
עַיִן | ayin | eye | 1
אֹזֶן | ozen | ear | 2 | אוזן
אַף | af | nose | 1
פֶּה | pe | mouth | 1
שֵׁן | shen | tooth | 1
לָשׁוֹן | lashon | tongue; language | 2
שָׂפָה | safa | language; lip | 1
שֵׂעָר | se'ar | hair | 2 | שיער
מֵצַח | metzach | forehead | 3
לֶחִי | lechi | cheek | 3
סַנְטֵר | santer | chin | 3
גַּבָּה | gaba | eyebrow | 3
זָקָן | zakan | beard | 2
שָׂפָם | safam | moustache | 3
צַוָּאר | tzavar | neck | 2 | צוואר
גָּרוֹן | garon | throat | 2
כָּתֵף | katef | shoulder | 2
גַּב | gav | back | 1
חָזֶה | chaze | chest | 2
בֶּטֶן | beten | stomach; belly | 1
יָד | yad | hand; arm | 1
כַּף יָד | kaf yad | palm; hand | 2
אֶצְבַּע | etzba | finger | 2
אֲגוּדָל | agudal | thumb | 3
זְרוֹעַ | zroa | arm | 3
מַרְפֵּק | marpek | elbow | 3
רֶגֶל | regel | leg; foot | 1
בֶּרֶךְ | berech | knee | 2
יָרֵךְ | yarech | thigh | 3
כַּף רֶגֶל | kaf regel | foot | 2
עָקֵב | akev | heel | 3
לֵב | lev | heart | 1
מֹחַ | moach | brain | 2 | מוח
רֵאָה | re'a | lung | 3 | ריאה
קֵבָה | keva | stomach (organ) | 3 | קיבה
עוֹר | or | skin; leather | 1
דָּם | dam | blood | 1
עֶצֶם | etzem | bone | 2
שְׁרִיר | shrir | muscle | 3
קוֹל | kol | voice; sound | 1
`);

  t('Health', `
רוֹפֵא | rofe | doctor | 1
רוֹפֵא שִׁנַּיִם | rofe shinayim | dentist | 2 | רופא שיניים
בֵּית חוֹלִים | beit cholim | hospital | 2
מִרְפָּאָה | mirpa'a | clinic | 3
קֻפַּת חוֹלִים | kupat cholim | health fund; clinic | 3 | קופת חולים
בֵּית מִרְקַחַת | beit mirkachat | pharmacy | 3
אַמְבּוּלַנְס | ambulans | ambulance | 1
תְּרוּפָה | trufa | medicine; drug | 2
וִיטָמִין | vitamin | vitamin | 1
מִרְשָׁם | mirsham | prescription | 3
כְּאֵב | ke'ev | pain; ache | 2
כּוֹאֵב | ko'ev | painful; hurting | 2
הִצְטַנְּנוּת | hitztanenut | cold (illness) | 3
שַׁפַּעַת | shapa'at | flu | 3
שִׁעוּל | shi'ul | cough | 3 | שיעול
מַחֲלָה | machala | illness; disease | 2
חוֹלֶה | chole | sick; patient | 1
בָּרִיא | bari | healthy | 1
בְּרִיאוּת | bri'ut | health | 2
תּוֹר | tor | appointment; queue; turn | 1
עָיֵף | ayef | tired | 1 | עייף
פֶּצַע | petza | wound | 2
פָּצוּעַ | patzua | injured | 3
בְּדִיקָה | bdika | test; check-up | 2
זְרִיקָה | zrika | injection | 3
חִסּוּן | chisun | vaccine | 3 | חיסון
טִפּוּל | tipul | treatment | 2 | טיפול
נִתּוּחַ | nituach | surgery; operation | 3 | ניתוח
תַּחְבֹּשֶׁת | tachboshet | bandage | 3 | תחבושת
חֵרוּם | cherum | emergency | 3 | חירום
`);

  t('Feelings', `
שָׂמֵחַ | sameach | happy; glad | 1
מְאֻשָּׁר | me'ushar | very happy; content | 2 | מאושר
עָצוּב | atzuv | sad | 1
כּוֹעֵס | ko'es | angry | 2
פַּחַד | pachad | fear | 2
מְפַחֵד | mefached | afraid | 2
מֻפְתָּע | mufta | surprised | 3 | מופתע
מְשֻׁעֲמָם | meshu'amam | bored | 3 | משועמם
מֻדְאָג | mudag | worried | 3 | מודאג
רָגוּעַ | ragua | calm | 2
נִרְגָּשׁ | nirgash | excited | 2
גֵּאֶה | ge'e | proud | 2
בּוֹדֵד | boded | lonely | 2
בַּיְשָׁן | baishan | shy | 2 | ביישן
עַצְבָּנִי | atzbani | irritable; annoyed | 2
לָחוּץ | lachutz | stressed | 2
מְרֻצֶּה | merutze | satisfied; pleased | 3 | מרוצה
מְאֻכְזָב | me'uchzav | disappointed | 3 | מאוכזב
מְבֻלְבָּל | mevulbal | confused | 3 | מבולבל
אַהֲבָה | ahava | love | 1
תִּקְוָה | tikva | hope | 2 | תקווה
הַרְגָּשָׁה | hargasha | feeling | 2
רֶגֶשׁ | regesh | emotion; feeling | 2
מַצַּב רוּחַ | matzav ruach | mood | 2
שִׂמְחָה | simcha | joy; happiness | 1
אֹשֶׁר | osher | happiness | 2 | אושר
עֶצֶב | etzev | sadness | 2
כַּעַס | ka'as | anger | 2
דְּאָגָה | de'aga | worry | 3
הַפְתָּעָה | hafta'a | surprise | 2
בּוּשָׁה | busha | shame | 2
קִנְאָה | kina | jealousy; envy | 3
לַחַץ | lachatz | stress; pressure | 2
חִיּוּךְ | chiyuch | smile | 2
צְחוֹק | tzchok | laughter | 2
דְּמָעוֹת | dma'ot | tears | 3
כֵּיף | kef | fun | 1
חֲלוֹם | chalom | dream | 1
רָצוֹן | ratzon | wish; will | 2
`);

  t('Character', `
אֹפִי | ofi | character | 2 | אופי
נֶחְמָד | nechmad | nice | 1
אָדִיב | adiv | kind; courteous | 2
חָבִיב | chaviv | pleasant; likeable | 2
חָכָם | chacham | smart; wise | 1
טִפְּשִׁי | tipshi | silly; foolish | 2 | טיפשי
מַצְחִיק | matzchik | funny | 1
רְצִינִי | retzini | serious | 2
עַצְלָן | atzlan | lazy | 2
חָרוּץ | charutz | hard-working; diligent | 2
מְנֻמָּס | menumas | polite | 3 | מנומס
יָשָׁר | yashar | honest; straight | 1
אַמִּיץ | amitz | brave | 2
שָׁקֵט | shaket | quiet | 1
יְדִידוּתִי | yediduti | friendly | 3
נָדִיב | nadiv | generous | 2
קַמְצָן | kamtzan | stingy | 3
סַבְלָנִי | savlani | patient | 2
סַבְלָנוּת | savlanut | patience | 2
עָדִין | adin | gentle; delicate | 2
סַקְרָן | sakran | curious | 2
עַקְשָׁן | akshan | stubborn | 3
אַחְרַאי | achrai | responsible | 3
מֻכְשָׁר | muchshar | talented | 3 | מוכשר
נֶאֱמָן | ne'eman | loyal; faithful | 3
צָנוּעַ | tzanua | modest | 3
אוֹפְּטִימִי | optimi | optimistic | 2
`);

  t('Clothes', `
בְּגָדִים | bgadim | clothes | 1
בֶּגֶד | beged | garment; piece of clothing | 1
חֻלְצָה | chultza | shirt | 1 | חולצה
מִכְנָסַיִם | michnasayim | trousers; pants | 2 | מכנסיים
שִׂמְלָה | simla | dress | 1
חֲצָאִית | chatza'it | skirt | 2
מְעִיל | me'il | coat; jacket | 1
סְוֶדֶר | sveder | sweater | 1 | סוודר
חֲלִיפָה | chalifa | suit | 2
גּוּפִיָּה | gufiya | undershirt; tank top | 2 | גופייה
תַּחְתּוֹנִים | tachtonim | underwear | 2
בֶּגֶד יָם | beged yam | swimsuit | 2
מַדִּים | madim | uniform | 3
נַעַל | na'al | shoe | 1
נַעֲלַיִם | na'alayim | shoes | 1 | נעליים
נַעֲלֵי סְפּוֹרְט | na'alei sport | sneakers; trainers | 2
נַעֲלֵי בַּיִת | na'alei bayit | slippers | 3
סַנְדָּלִים | sandalim | sandals | 1
מַגָּפַיִם | magafayim | boots | 3 | מגפיים
גַּרְבַּיִם | garbayim | socks | 2 | גרביים
כּוֹבַע | kova | hat | 1
צָעִיף | tza'if | scarf | 2
כְּפָפוֹת | kfafot | gloves | 2
חֲגוֹרָה | chagora | belt | 2
עֲנִיבָה | aniva | tie | 3
תִּיק | tik | bag | 1
אַרְנָק | arnak | wallet; purse | 2
מִשְׁקָפַיִם | mishkafayim | glasses | 2 | משקפיים
מִטְרִיָּה | mitriya | umbrella | 2 | מטרייה
שָׁעוֹן | sha'on | watch; clock | 1
טַבַּעַת | taba'at | ring | 2
תַּכְשִׁיט | tachshit | piece of jewellery | 3
שַׁרְשֶׁרֶת | sharsheret | necklace; chain | 3
עָגִיל | agil | earring | 2
צָמִיד | tzamid | bracelet | 3
כִּיס | kis | pocket | 1
כַּפְתּוֹר | kaftor | button | 2
רוֹכְסָן | rochsan | zipper | 3
שַׁרְווּל | sharvul | sleeve | 3
מִדָּה | mida | size | 1 | מידה
אָפְנָה | ofna | fashion | 3 | אופנה
כֻּתְנָה | kutna | cotton | 3 | כותנה
צֶמֶר | tzemer | wool | 2
`);

  t('Colours', `
צֶבַע | tzeva | colour; paint | 1
לָבָן | lavan | white | 1
שָׁחֹר | shachor | black | 1 | שחור
אָדֹם | adom | red | 1 | אדום
כָּחֹל | kachol | blue | 1 | כחול
יָרֹק | yarok | green | 1 | ירוק
צָהֹב | tzahov | yellow | 2 | צהוב
כָּתֹם | katom | orange | 2 | כתום
וָרֹד | varod | pink | 2 | ורוד
סָגֹל | sagol | purple | 2 | סגול
חוּם | chum | brown | 1
אָפֹר | afor | grey | 2 | אפור
תְּכֵלֶת | tchelet | light blue | 3
זָהָב | zahav | gold | 1
בָּהִיר | bahir | light (colour); bright | 2
כֵּהֶה | kehe | dark (colour) | 2
צִבְעוֹנִי | tzivoni | colourful | 3
`);

  t('Adjectives', `
גָּדוֹל | gadol | big; large | 1
קָטָן | katan | small; little | 1
עֲנָקִי | anaki | huge | 2
חָדָשׁ | chadash | new | 1
יָשָׁן | yashan | old (thing) | 1
זָקֵן | zaken | old (person) | 1
צָעִיר | tza'ir | young | 2
מְתֻלְתָּל | metultal | curly | 2 | מתולתל
טוֹב | tov | good | 1
רַע | ra | bad | 1
יָפֶה | yafe | beautiful; nice | 1
מְכֹעָר | mecho'ar | ugly | 3 | מכוער
אָרֹךְ | aroch | long | 1 | ארוך
קָצָר | katzar | short | 1
גָּבוֹהַּ | gavoha | tall; high | 1
נָמוּךְ | namuch | low; short (person) | 2
רָחָב | rachav | wide | 2
צַר | tzar | narrow | 2
עָבֶה | ave | thick | 2
דַּק | dak | thin (object); fine | 1
רָזֶה | raze | thin (person); slim | 2
שָׁמֵן | shamen | fat | 2
כָּבֵד | kaved | heavy | 2
קַל | kal | light; easy | 1
מָהִיר | mahir | fast; quick | 2
אִטִּי | iti | slow | 2 | איטי
חַם | cham | hot; warm | 1
קַר | kar | cold | 1
חָמִים | chamim | warm | 2
קָרִיר | karir | cool | 2
רָטֹב | ratov | wet | 2 | רטוב
יָבֵשׁ | yavesh | dry | 2
נָקִי | naki | clean | 1
מְלֻכְלָךְ | meluchlach | dirty | 3 | מלוכלך
מָלֵא | male | full | 1
רֵיק | rek | empty | 1
פָּתוּחַ | patuach | open | 1
סָגוּר | sagur | closed | 1
קָשֶׁה | kashe | hard; difficult | 1
רַךְ | rach | soft | 1
חָזָק | chazak | strong | 1
חַלָּשׁ | chalash | weak | 2
עָשִׁיר | ashir | rich | 2
עָנִי | ani | poor | 2
זוֹל | zol | cheap | 1
יָקָר | yakar | expensive; dear | 1
חִנָּם | chinam | free (of charge) | 2 | חינם
פָּנוּי | panui | free; available | 2
עָסוּק | asuk | busy | 2
תָּפוּס | tafus | occupied; taken | 2
חָשׁוּב | chashuv | important | 2
מְעַנְיֵן | me'anyen | interesting | 2 | מעניין
מְשַׁעֲמֵם | mesha'amem | boring | 3
שׁוֹנֶה | shone | different | 2
דּוֹמֶה | dome | similar | 2
שָׁוֶה | shave | equal; worth | 2 | שווה
מְיֻחָד | meyuchad | special | 2 | מיוחד
רָגִיל | ragil | regular; usual | 2
נוֹרְמָלִי | normali | normal | 1
פָּשׁוּט | pashut | simple | 1
מְסֻבָּךְ | mesubach | complicated | 3 | מסובך
נָכוֹן | nachon | right; correct | 1
לֹא נָכוֹן | lo nachon | wrong; incorrect | 1
אֲמִתִּי | amiti | real; true | 2 | אמיתי
אֶפְשָׁרִי | efshari | possible | 2
מוּכָן | muchan | ready | 1
בָּטוּחַ | batuach | sure; safe | 1
מְסֻכָּן | mesukan | dangerous | 2 | מסוכן
מְפֻרְסָם | mefursam | famous | 3 | מפורסם
פּוֹפּוּלָרִי | populari | popular | 1
מוֹדֶרְנִי | moderni | modern | 1
עַתִּיק | atik | ancient; antique | 2
קָרוֹב | karov | near; close | 1
רָחוֹק | rachok | far | 1
אַחֲרוֹן | acharon | last | 2
קוֹדֵם | kodem | previous | 2
נוֹסָף | nosaf | additional; another | 2
שָׁלֵם | shalem | whole; complete | 2
יָחִיד | yachid | single; only | 2
מָתוֹק | matok | sweet | 1
מָלוּחַ | maluach | salty | 2
חָמוּץ | chamutz | sour | 2
מַר | mar | bitter | 1
חָרִיף | charif | spicy; hot | 2
טָעִים | ta'im | tasty | 1
טָרִי | tari | fresh | 1
רוֹעֵשׁ | ro'esh | loud; noisy | 2
חָשׁוּךְ | chashuch | dark | 2
חַד | chad | sharp | 1
עָגֹל | agol | round | 2 | עגול
חָלָק | chalak | smooth | 2
עָמֹק | amok | deep | 2 | עמוק
מוּזָר | muzar | strange; weird | 2
נִפְלָא | nifla | wonderful | 2
נֶהְדָּר | nehedar | great; wonderful | 2
מַדְהִים | madhim | amazing | 2
נוֹרָא | nora | terrible; awful | 1
מְצֻיָּן | metzuyan | excellent | 2 | מצוין
מֻשְׁלָם | mushlam | perfect | 2 | מושלם
נוֹחַ | noach | comfortable; convenient | 2
נָעִים | na'im | pleasant | 1
מַתְאִים | matim | suitable; fitting | 2
בָּרוּר | barur | clear | 2
לְבַד | levad | alone | 1
שָׁבוּר | shavur | broken | 2
הָפוּךְ | hafuch | opposite; upside down | 2
אָהוּב | ahuv | beloved; favourite | 2
פְּרָטִי | prati | private | 2
אִישִׁי | ishi | personal | 2
כְּלָלִי | klali | general | 2
רָאשִׁי | rashi | main; chief | 2
טִבְעִי | tivi | natural | 2
חַי | chai | alive; living | 1
מֵת | met | dead | 1
רָעֵב | ra'ev | hungry | 1
צָמֵא | tzame | thirsty | 2
שָׂבֵעַ | savea | full (not hungry) | 2
עֵר | er | awake | 2
חַיָּב | chayav | must; obliged | 2 | חייב
`);

  t('Food', `
לֶחֶם | lechem | bread | 1
פִּתָּה | pita | pita | 1 | פיתה
אֹרֶז | orez | rice | 1 | אורז
פַּסְטָה | pasta | pasta | 1
בֵּיצָה | beitza | egg | 1
גְּבִינָה | gvina | cheese | 1
חֶמְאָה | chema | butter | 2
בָּשָׂר | basar | meat | 1
עוֹף | of | chicken | 1
דָּג | dag | fish | 1
מָרָק | marak | soup | 1
סָלָט | salat | salad | 1
כָּרִיךְ | karich | sandwich (formal) | 2
פִּיצָה | pitza | pizza | 1
חוּמוּס | chumus | hummus | 1
פָלָאפֶל | falafel | falafel | 1
סֻכָּר | sukar | sugar | 1 | סוכר
מֶלַח | melach | salt | 1
פִּלְפֵּל | pilpel | pepper | 1
שֶׁמֶן | shemen | oil | 1
קֶמַח | kemach | flour | 2
דְּבַשׁ | dvash | honey | 1
רִבָּה | riba | jam | 2 | ריבה
עוּגָה | uga | cake | 1
עוּגִיָּה | ugiya | cookie | 2 | עוגייה
שׁוֹקוֹלָד | shokolad | chocolate | 1
גְּלִידָה | glida | ice cream | 1
יוֹגוּרְט | yogurt | yogurt | 1
רֹטֶב | rotev | sauce | 2 | רוטב
זַיִת | zayit | olive | 2
אֱגוֹז | egoz | nut | 2
אֹכֶל | ochel | food | 1 | אוכל
אֲרוּחָה | arucha | meal | 2
אֲרוּחַת בֹּקֶר | aruchat boker | breakfast | 2 | ארוחת בוקר
אֲרוּחַת צָהֳרַיִם | aruchat tzohorayim | lunch | 3 | ארוחת צהריים
אֲרוּחַת עֶרֶב | aruchat erev | dinner | 2
קִנּוּחַ | kinuach | dessert | 3 | קינוח
חָטִיף | chatif | snack | 2
טַעַם | ta'am | taste; flavour | 2
מַתְכּוֹן | matkon | recipe | 3
מָנָה | mana | portion; dish | 2
טוֹסְט | tost | toasted sandwich; toast | 1
חֲבִיתָה | chavita | omelette | 2
שְׁנִיצֶל | shnitzel | schnitzel | 1
הַמְבּוּרְגֶּר | hamburger | hamburger | 1
טְחִינָה | tchina | tahini | 2
שַׁמֶּנֶת | shamenet | cream | 3
מַמְתָּק | mamtak | sweet; candy | 2
סֻכָּרִיָּה | sukariya | candy; lollipop | 3 | סוכרייה
תַּבְלִין | tavlin | spice | 3
לַחְמָנִיָּה | lachmaniya | roll; bun | 3 | לחמנייה
חַלָּה | chala | challah | 2
פְּרוּסָה | prusa | slice | 3
מָיוֹנֵז | mayonez | mayonnaise | 2
`);

  t('Fruit and vegetables', `
תַּפּוּחַ | tapuach | apple | 1
בָּנָנָה | banana | banana | 1
תַּפּוּז | tapuz | orange | 1
לִימוֹן | limon | lemon | 1
עֲנָבִים | anavim | grapes | 2
אֲבַטִּיחַ | avatiach | watermelon | 2
תּוּת | tut | strawberry | 1
אֲפַרְסֵק | afarsek | peach | 3
אַגָּס | agas | pear | 2
תָּמָר | tamar | date (fruit) | 2
רִמּוֹן | rimon | pomegranate | 2 | רימון
פְּרִי | pri | fruit | 1
יָרָק | yarak | vegetable | 1
עַגְבָנִיָּה | agvaniya | tomato | 2 | עגבנייה
מְלָפְפוֹן | melafefon | cucumber | 2
תַּפּוּחַ אֲדָמָה | tapuach adama | potato | 2
בָּצָל | batzal | onion | 2
שׁוּם | shum | garlic | 1
גֶּזֶר | gezer | carrot | 1
חַסָּה | chasa | lettuce | 2
חָצִיל | chatzil | eggplant | 2
תִּירָס | tiras | corn | 2
פִּטְרִיָּה | pitriya | mushroom | 3 | פטרייה
כְּרוּב | kruv | cabbage | 2
אָבוֹקָדוֹ | avokado | avocado | 1
מֶלוֹן | melon | melon | 1
דֻּבְדְּבָן | duvdevan | cherry | 3 | דובדבן
מַנְגּוֹ | mango | mango | 1
תְּאֵנָה | te'ena | fig | 3
קִשּׁוּא | kishu | zucchini | 3 | קישוא
אֲנָנָס | ananas | pineapple | 1
שְׁזִיף | shezif | plum | 3
בָּטָטָה | batata | sweet potato | 1
תֶּרֶד | tered | spinach | 3
`);

  t('Drinks', `
מַיִם | mayim | water | 1
קָפֶה | kafe | coffee | 1
תֵּה | te | tea | 1
חָלָב | chalav | milk | 1
מִיץ | mitz | juice | 1
יַיִן | yayin | wine | 1
בִּירָה | bira | beer | 1
לִימוֹנָדָה | limonada | lemonade | 1
מַשְׁקֶה | mashke | drink; beverage | 2
סוֹדָה | soda | soda water; sparkling water | 1
קָקָאוֹ | kakao | cocoa | 1
קֶרַח | kerach | ice | 2
שְׁתִיָּה | shtiya | drinks; drinking | 2 | שתייה
מִיץ תַּפּוּזִים | mitz tapuzim | orange juice | 2
קוֹלָה | kola | cola | 1
שׁוֹקוֹ | shoko | chocolate milk | 1
`);

  t('Kitchen and table', `
צַלַּחַת | tzalachat | plate | 2
כּוֹס | kos | glass; cup | 1
סֵפֶל | sefel | mug; cup | 2
מַזְלֵג | mazleg | fork | 2
סַכִּין | sakin | knife | 2
כַּף | kaf | spoon | 1
כַּפִּית | kapit | teaspoon | 2
בַּקְבּוּק | bakbuk | bottle | 2
סִיר | sir | pot | 1
מַחֲבַת | machavat | frying pan | 3
קְעָרָה | ke'ara | bowl | 2
מַפִּית | mapit | napkin | 2
תַּנּוּר | tanur | oven; heater | 2
מְקָרֵר | mekarer | fridge | 2
מִיקְרוֹגַל | mikrogal | microwave | 2
קוּמְקוּם | kumkum | kettle | 2
מַגָּשׁ | magash | tray | 2
תַּפְרִיט | tafrit | menu | 2
מֶלְצַר | meltzar | waiter | 2
חֶשְׁבּוֹן | cheshbon | bill (restaurant); account; arithmetic | 2
טִיפּ | tip | tip | 1
מִטְבָּח | mitbach | kitchen | 1
כִּיּוֹר | kiyor | sink | 3
מֵדִיחַ כֵּלִים | mediach kelim | dishwasher | 3
טַבָּח | tabach | cook; chef | 2
כִּירַיִם | kirayim | stove | 3 | כיריים
מַקְפִּיא | makpi | freezer | 3
`);

  t('Home', `
בַּיִת | bayit | house; home | 1
דִּירָה | dira | apartment | 1
חֶדֶר | cheder | room | 1
סָלוֹן | salon | living room | 1
חֲדַר שֵׁנָה | chadar shena | bedroom | 2
חֲדַר אַמְבַּטְיָה | chadar ambatya | bathroom | 3
שֵׁרוּתִים | sherutim | toilet; restroom | 2 | שירותים
מִקְלַחַת | miklachat | shower | 2
אַמְבַּטְיָה | ambatya | bath; bathtub | 2
מִרְפֶּסֶת | mirpeset | balcony | 2
גִּנָּה | gina | garden | 1 | גינה
חָצֵר | chatzer | yard | 2
קוֹמָה | koma | floor (storey) | 2
רִצְפָּה | ritzpa | floor (ground) | 2
תִּקְרָה | tikra | ceiling | 3
קִיר | kir | wall | 1
דֶּלֶת | delet | door | 1
חַלּוֹן | chalon | window | 1
גַּג | gag | roof | 1
מַדְרֵגוֹת | madregot | stairs | 2
מַעֲלִית | ma'alit | elevator | 2
מַפְתֵּחַ | mafteach | key | 2
מַנְעוּל | manul | lock | 3
כְּנִיסָה | knisa | entrance | 2
יְצִיאָה | yetzi'a | exit | 2
מִסְדְּרוֹן | misderon | corridor | 3
מוּסָךְ | musach | garage (car repair) | 2
בִּנְיָן | binyan | building | 2 | בניין
כְּתֹבֶת | ktovet | address | 2 | כתובת
שְׂכַר דִּירָה | schar dira | rent | 3
שְׁכוּנָה | shchuna | neighbourhood | 2
רָהִיט | rahit | piece of furniture | 3
פַּעֲמוֹן | pa'amon | bell; doorbell | 3
גָּדֵר | gader | fence | 2
שַׁעַר | sha'ar | gate | 2
מַחְסָן | machsan | storeroom | 3
מִקְלָט | miklat | shelter | 3
מַרְתֵּף | martef | basement | 3
חַשְׁמַל | chashmal | electricity | 2
בֶּרֶז | berez | tap; faucet | 2
אַסְלָה | asla | toilet bowl | 3
תֵּבַת דֹּאַר | tevat doar | mailbox | 3 | תיבת דואר
דַּיָּר | dayar | tenant | 3 | דייר
`);

  t('Things at home', `
שֻׁלְחָן | shulchan | table | 1 | שולחן
כִּסֵּא | kise | chair | 1 | כיסא
מִטָּה | mita | bed | 1 | מיטה
סַפָּה | sapa | sofa | 1
כֻּרְסָה | kursa | armchair | 3 | כורסה
אָרוֹן | aron | closet; cupboard | 1
מַדָּף | madaf | shelf | 2
מְגֵרָה | megera | drawer | 3 | מגירה
מְנוֹרָה | menora | lamp | 2
שָׁטִיחַ | shatiach | carpet; rug | 2
וִילוֹן | vilon | curtain | 2
מַרְאָה | mar'a | mirror | 2
תְּמוּנָה | tmuna | picture; photo | 1
כָּרִית | karit | pillow; cushion | 2
שְׂמִיכָה | smicha | blanket | 2
סָדִין | sadin | sheet | 2
מַגֶּבֶת | magevet | towel | 2
סַבּוֹן | sabon | soap | 1
שַׁמְפּוֹ | shampo | shampoo | 1
מִבְרֶשֶׁת שִׁנַּיִם | mivreshet shinayim | toothbrush | 3 | מברשת שיניים
מִשְׁחַת שִׁנַּיִם | mishchat shinayim | toothpaste | 3 | משחת שיניים
מַסְרֵק | masrek | comb | 2
מִבְרֶשֶׁת | mivreshet | brush | 2
מְכוֹנַת כְּבִיסָה | mechonat kvisa | washing machine | 3
מַזְגָּן | mazgan | air conditioner | 2
טֵלֵוִיזְיָה | televizya | television | 1 | טלוויזיה
רַדְיוֹ | radyo | radio | 1
קֻפְסָה | kufsa | box | 2 | קופסה
שַׂק | sak | sack | 2
פַּח | pach | bin; trash can | 1
נֵר | ner | candle | 1
צַעֲצוּעַ | tza'atzua | toy | 3
דָּבָר | davar | thing | 1
כְּלִי | kli | tool; utensil | 2
מִסְפָּרַיִם | misparayim | scissors | 3 | מספריים
נְיָר | neyar | paper | 2 | נייר
סוֹלְלָה | solela | battery | 3
שַׁלָּט | shalat | remote control | 2
אַשְׁפָּה | ashpa | trash; garbage | 2
כְּבִיסָה | kvisa | laundry | 2
נוּרָה | nura | light bulb | 2
חֶבֶל | chevel | rope | 2
סֻלָּם | sulam | ladder | 2 | סולם
פַּטִּישׁ | patish | hammer | 2
דְּלִי | dli | bucket | 2
`);

  t('City and places', `
עִיר | ir | city | 1
כְּפָר | kfar | village | 1
עֲיָרָה | ayara | town | 3 | עיירה
רְחוֹב | rechov | street | 1
כְּבִישׁ | kvish | road | 2
כִּכָּר | kikar | square | 2 | כיכר
פִּנָּה | pina | corner | 2 | פינה
גֶּשֶׁר | gesher | bridge | 2
פַּארְק | park | park | 1
חֲנוּת | chanut | store; shop | 1
סוּפֶּרְמַרְקֶט | supermarket | supermarket | 1
שׁוּק | shuk | market | 1
קַנְיוֹן | kanyon | mall | 1
מַאֲפִיָּה | ma'afiya | bakery | 3 | מאפייה
מִסְעָדָה | misada | restaurant | 2
בֵּית קָפֶה | beit kafe | cafe | 1
מָלוֹן | malon | hotel | 1
בַּנְק | bank | bank | 1
דֹּאַר | doar | post office; mail | 2 | דואר
מִשְׁטָרָה | mishtara | police | 2
שׁוֹטֵר | shoter | police officer | 2
סִפְרִיָּה | sifriya | library | 2 | ספרייה
מוּזֵאוֹן | muze'on | museum | 1 | מוזיאון
קוֹלְנוֹעַ | kolnoa | cinema | 2
תֵּאַטְרוֹן | te'atron | theatre | 2 | תיאטרון
בֵּית כְּנֶסֶת | beit kneset | synagogue | 2
כְּנֵסִיָּה | knesiya | church | 3 | כנסייה
מִסְגָּד | misgad | mosque | 3
תַּחֲנָה | tachana | station; stop | 2
תַּחֲנַת דֶּלֶק | tachanat delek | gas station | 3
בְּרֵכָה | brecha | pool | 2 | בריכה
חוֹף | chof | beach; coast | 1
מֶרְכָּז | merkaz | centre | 1
מָקוֹם | makom | place | 1
שֶׁלֶט | shelet | sign | 2
רַמְזוֹר | ramzor | traffic light | 2
מִדְרָכָה | midracha | sidewalk | 3
מְדִינָה | medina | country; state | 1
עִיר בִּירָה | ir bira | capital city | 2
עוֹלָם | olam | world | 1
מַפָּה | mapa | map; tablecloth | 1
גְּבוּל | gvul | border | 2
מִגְדָּל | migdal | tower | 2
גַּן חַיּוֹת | gan chayot | zoo | 2
מַכֹּלֶת | makolet | grocery store | 2 | מכולת
`);

  t('Shopping and money', `
כֶּסֶף | kesef | money; silver | 1
שֶׁקֶל | shekel | shekel | 1
מְחִיר | mechir | price | 1
מְזֻמָּן | mezuman | cash | 2 | מזומן
כַּרְטִיס אַשְׁרַאי | kartis ashrai | credit card | 3
עֹדֶף | odef | change (money) | 2 | עודף
מַטְבֵּעַ | matbea | coin; currency | 3
שְׁטָר | shtar | banknote | 2
הֲנָחָה | hanacha | discount | 2
מִבְצָע | mivtza | sale; special offer | 2
קַבָּלָה | kabala | receipt | 2
לָקוֹחַ | lakoach | customer; client | 2
מוֹכֵר | mocher | seller; salesman | 2
מַתָּנָה | matana | gift | 1
שַׂקִּית | sakit | bag (plastic) | 1
סַל | sal | basket | 1
עֲגָלָה | agala | cart; stroller | 2
הַמְחָאָה | hamcha'a | cheque (formal) | 3
מַס | mas | tax | 2
קֻפָּה | kupa | cash register; checkout | 2 | קופה
קְנִיּוֹת | kniyot | shopping | 2
אֲגוֹרָה | agora | agora (coin) | 2
דּוֹלָר | dolar | dollar | 1
תַּשְׁלוּם | tashlum | payment | 2
מוּצָר | mutzar | product | 2
כַּסְפּוֹמָט | kaspomat | ATM | 2
הַלְוָאָה | halva'a | loan | 3 | הלוואה
חוֹב | chov | debt | 3
רְשִׁימָה | reshima | list | 2
קוֹנֶה | kone | buyer; shopper | 2
חִסָּכוֹן | chisachon | savings | 3 | חיסכון
`);

  t('Transport and travel', `
מְכוֹנִית | mechonit | car | 1
אוֹטוֹ | oto | car | 1
אוֹטוֹבּוּס | otobus | bus | 1
רַכֶּבֶת | rakevet | train | 2
מוֹנִית | monit | taxi | 1
אוֹפַנַּיִם | ofanayim | bicycle | 2 | אופניים
אוֹפַנּוֹעַ | ofanoa | motorcycle | 3
מָטוֹס | matos | plane | 1
אֳנִיָּה | oniya | ship | 2 | אונייה
סִירָה | sira | boat | 2
מַשָּׂאִית | masa'it | truck | 3
שְׂדֵה תְּעוּפָה | sde te'ufa | airport | 3
נָמָל | namal | port | 2
כַּרְטִיס | kartis | ticket; card | 1
דַּרְכּוֹן | darkon | passport | 2
מִזְוָדָה | mizvada | suitcase | 3 | מזוודה
טִיּוּל | tiyul | trip; hike | 1
נְסִיעָה | nesi'a | journey; ride | 2
חֻפְשָׁה | chufsha | vacation; leave | 2 | חופשה
תַּיָּר | tayar | tourist | 1 | תייר
טִיסָה | tisa | flight | 2
נֶהָג | nehag | driver | 2
נוֹסֵעַ | nosea | passenger | 2
תַּחֲנַת אוֹטוֹבּוּס | tachanat otobus | bus stop | 2
רָצִיף | ratzif | platform | 3
קַו | kav | line; route | 1
פְּקָק | pkak | traffic jam; cork | 2
חֲנָיָה | chanaya | parking | 2
רִשָּׁיוֹן | rishayon | licence | 3 | רישיון
דֶּלֶק | delek | fuel | 2
גַּלְגַּל | galgal | wheel | 2
מוֹשָׁב | moshav | seat | 2
כִּוּוּן | kivun | direction | 2 | כיוון
צָפוֹן | tzafon | north | 2
דָּרוֹם | darom | south | 2
מִזְרָח | mizrach | east | 2
מַעֲרָב | ma'arav | west | 2
יָמִין | yamin | right (side) | 1
שְׂמֹאל | smol | left (side) | 1
דֶּרֶךְ | derech | way; road | 1
מֶרְחָק | merchak | distance | 3
קִילוֹמֶטֶר | kilometer | kilometre | 1
אֹהֶל | ohel | tent | 2 | אוהל
מַדְרִיךְ | madrich | guide | 2
וִיזָה | viza | visa | 1
הַזְמָנָה | hazmana | reservation; invitation | 2
חוּץ לָאָרֶץ | chutz la'aretz | abroad | 3
תַּרְמִיל | tarmil | backpack | 3
מַצְלֵמָה | matzlema | camera | 2
צֹמֶת | tzomet | junction | 2 | צומת
מִנְהָרָה | minhara | tunnel | 3
תְּאוּנָה | te'una | accident | 3
מָנוֹעַ | manoa | engine | 3
`);

  t('Everyday verbs', `
לִהְיוֹת | lihyot | to be | 1
לֶאֱכֹל | le'echol | to eat | 1 | לאכול
לִשְׁתּוֹת | lishtot | to drink | 1
לִישֹׁן | lishon | to sleep | 1 | לישון
לָקוּם | lakum | to get up | 1
לְהִתְעוֹרֵר | lehit'orer | to wake up | 3
לְהֵרָדֵם | leheradem | to fall asleep | 3 | להירדם
לִרְחֹץ | lirchotz | to wash | 2 | לרחוץ
לְהִתְרַחֵץ | lehitrachetz | to wash oneself; to bathe | 3
לְהִתְקַלֵּחַ | lehitkaleach | to shower | 3
לְהִתְלַבֵּשׁ | lehitlabesh | to get dressed | 2
לִלְבֹּשׁ | lilbosh | to wear; to put on | 2 | ללבוש
לְהוֹרִיד | lehorid | to take off; to take down | 2
לְצַחְצֵחַ | letzachtzeach | to brush (teeth); to polish | 3
לְהִסְתָּרֵק | lehistarek | to comb one's hair | 3
לְהִתְגַּלֵּחַ | lehitgaleach | to shave | 3
לְבַשֵּׁל | levashel | to cook | 2
לֶאֱפוֹת | le'efot | to bake | 2
לְטַגֵּן | letagen | to fry | 2
לְחַמֵּם | lechamem | to heat; to warm up | 2
לִמְזֹג | limzog | to pour (a drink) | 3 | למזוג
לִשְׁפֹּךְ | lishpoch | to pour; to spill | 2 | לשפוך
לִטְעֹם | lit'om | to taste | 2 | לטעום
לְהָרִיחַ | lehariach | to smell | 2
לְנַקּוֹת | lenakot | to clean | 2
לְסַדֵּר | lesader | to tidy; to arrange | 2
לְכַבֵּס | lechabes | to do laundry; to wash (clothes) | 2
לִשְׁטֹף | lishtof | to rinse; to wash (dishes) | 2 | לשטוף
לְגַהֵץ | legahetz | to iron | 3
לְקַפֵּל | lekapel | to fold | 3
לִתְלוֹת | litlot | to hang | 2
לָגוּר | lagur | to live (reside) | 1
לִחְיוֹת | lichyot | to live (be alive) | 2
לַעֲבֹד | la'avod | to work | 1 | לעבוד
לָנוּחַ | lanuach | to rest | 1
לָשֶׁבֶת | lashevet | to sit | 1
לַעֲמֹד | la'amod | to stand | 1 | לעמוד
לִשְׁכַּב | lishkav | to lie down | 2
לִפְתֹּחַ | liftoach | to open | 1 | לפתוח
לִסְגֹּר | lisgor | to close | 1 | לסגור
לִנְעֹל | lin'ol | to lock; to put on (shoes) | 3 | לנעול
לְהַדְלִיק | lehadlik | to turn on; to light | 2
לְכַבּוֹת | lechabot | to turn off; to put out | 2
לְהִשְׁתַּמֵּשׁ | lehishtamesh | to use | 2
לְהָכִין | lehachin | to prepare | 2
לְהִתְכּוֹנֵן | lehitkonen | to get ready | 3
לִנְשֹׁם | linshom | to breathe | 2 | לנשום
לְעַשֵּׁן | le'ashen | to smoke | 2
`);

  t('Movement verbs', `
לָלֶכֶת | lalechet | to go; to walk | 1
לָבוֹא | lavo | to come | 1
לְהַגִּיעַ | lehagia | to arrive; to reach | 2
לַחֲזֹר | lachazor | to return; to come back | 1 | לחזור
לְהִכָּנֵס | lehikanes | to enter | 2 | להיכנס
לָצֵאת | latzet | to go out; to leave | 1
לַעֲלוֹת | la'alot | to go up; to cost | 1
לָרֶדֶת | laredet | to go down; to get off | 1
לָרוּץ | larutz | to run | 1
לִקְפֹּץ | likpotz | to jump | 2 | לקפוץ
לָטוּס | latus | to fly (by plane) | 1
לָעוּף | la'uf | to fly (like a bird) | 2
לִנְהֹג | linhog | to drive | 2 | לנהוג
לִנְסֹעַ | linsoa | to travel; to go (by vehicle) | 1 | לנסוע
לְטַיֵּל | letayel | to hike; to take a trip | 2 | לטייל
לִשְׂחוֹת | lischot | to swim | 2
לְטַפֵּס | letapes | to climb | 2
לִרְכֹּב | lirkov | to ride | 2 | לרכוב
לִפֹּל | lipol | to fall | 1 | ליפול
לָזוּז | lazuz | to move | 1
לְהָזִיז | lehaziz | to move (something) | 2
לַעֲבֹר | la'avor | to pass; to cross; to move (house) | 1 | לעבור
לַחֲצוֹת | lachatzot | to cross | 3
לִפְנוֹת | lifnot | to turn | 2
לְהִסְתּוֹבֵב | lehistovev | to turn around; to walk around | 3
לַעֲצֹר | la'atzor | to stop | 2 | לעצור
לְהַמְשִׁיךְ | lehamshich | to continue | 2
לַעֲקֹב | la'akov | to follow | 3 | לעקוב
לְהִתְקָרֵב | lehitkarev | to approach; to come closer | 3
לִבְרֹחַ | livroach | to run away; to escape | 2 | לברוח
לְהָבִיא | lehavi | to bring | 1
לָקַחַת | lakachat | to take | 1
לָשִׂים | lasim | to put | 1
לְהַנִּיחַ | lehaniach | to put down; to place | 3
לְהָרִים | leharim | to lift; to pick up | 2
לָשֵׂאת | laset | to carry; to bear | 3
לִסְחֹב | lischov | to carry; to drag | 2 | לסחוב
לִמְשֹׁךְ | limshoch | to pull | 2 | למשוך
לִדְחֹף | lidchof | to push | 2 | לדחוף
לִזְרֹק | lizrok | to throw | 2 | לזרוק
לִתְפֹּס | litpos | to catch | 2 | לתפוס
לִשְׁלֹחַ | lishloach | to send | 1 | לשלוח
לַעֲזֹב | la'azov | to leave | 2 | לעזוב
`);

  t('Communication verbs', `
לוֹמַר | lomar | to say | 1
לְהַגִּיד | lehagid | to tell; to say | 1
לְדַבֵּר | ledaber | to speak; to talk | 1
לְסַפֵּר | lesaper | to tell (a story) | 1
לִשְׁאֹל | lish'ol | to ask | 1 | לשאול
לַעֲנוֹת | la'anot | to answer | 1
לְהִתְקַשֵּׁר | lehitkasher | to call (phone) | 2
לְצַלְצֵל | letzaltzel | to ring; to phone | 2
לִקְרֹא | likro | to read; to call | 1 | לקרוא
לִכְתֹּב | lichtov | to write | 1 | לכתוב
לְהַקְשִׁיב | lehakshiv | to listen | 2
לִשְׁמֹעַ | lishmoa | to hear | 1 | לשמוע
לְהַסְבִּיר | lehasbir | to explain | 2
לְתַרְגֵּם | letargem | to translate | 2
לִצְעֹק | litz'ok | to shout | 2 | לצעוק
לִלְחֹשׁ | lilchosh | to whisper | 3 | ללחוש
לִצְחֹק | litzchok | to laugh | 2 | לצחוק
לִבְכּוֹת | livkot | to cry | 2
לְחַיֵּךְ | lechayech | to smile | 2 | לחייך
לָשִׁיר | lashir | to sing | 1
לְהַזְמִין | lehazmin | to invite; to order | 2
לְהוֹדוֹת | lehodot | to thank; to admit | 3
לְהִתְנַצֵּל | lehitnatzel | to apologise | 3
לְהַבְטִיחַ | lehavtiach | to promise | 2
לְהַסְכִּים | lehaskim | to agree | 2
לְסָרֵב | lesarev | to refuse | 3
לְהִתְוַכֵּחַ | lehitvakeach | to argue | 3 | להתווכח
לָרִיב | lariv | to quarrel; to fight | 2
לְבָרֵךְ | levarech | to greet; to bless | 3
לְאַחֵל | le'achel | to wish | 3
לִפְגֹּשׁ | lifgosh | to meet | 1 | לפגוש
לְהִפָּגֵשׁ | lehipagesh | to meet up | 2 | להיפגש
לְהַצִּיג | lehatzig | to introduce; to present | 3
לְתָאֵר | leta'er | to describe | 3
לְבַקֵּשׁ | levakesh | to request; to ask for | 1
לְהַצִּיעַ | lehatzia | to suggest; to offer | 2
לְהַמְלִיץ | lehamlitz | to recommend | 3
לְהוֹדִיעַ | lehodia | to announce; to inform | 3
לְשׂוֹחֵחַ | lesocheach | to chat; to converse | 3
לְשַׁקֵּר | leshaker | to lie (tell a lie) | 2
לְהִתְלוֹנֵן | lehitlonen | to complain | 3
`);

  t('Thinking and feeling verbs', `
לַחְשֹׁב | lachshov | to think | 1 | לחשוב
לָדַעַת | lada'at | to know | 1
לְהַכִּיר | lehakir | to know (a person); to recognise | 2
לְהָבִין | lehavin | to understand | 1
לִזְכֹּר | lizkor | to remember | 2 | לזכור
לִשְׁכֹּחַ | lishkoach | to forget | 2 | לשכוח
לִלְמֹד | lilmod | to learn; to study | 1 | ללמוד
לְלַמֵּד | lelamed | to teach | 2
לְהַאֲמִין | leha'amin | to believe | 2
לְקַוּוֹת | lekavot | to hope | 2
לִרְצוֹת | lirtzot | to want | 1
לֶאֱהֹב | le'ehov | to love; to like | 1 | לאהוב
לִמְצֹא חֵן | limtzo chen | to please; to be liked | 3 | למצוא חן
לִשְׂנֹא | lisno | to hate | 2 | לשנוא
לְהַרְגִּישׁ | lehargish | to feel | 2
לְפַחֵד | lefached | to fear; to be afraid | 2
לִדְאֹג | lid'og | to worry | 2 | לדאוג
לִשְׂמֹחַ | lismoach | to be happy; to be glad | 2 | לשמוח
לִכְעֹס | lich'os | to be angry | 2 | לכעוס
לְהִתְרַגֵּשׁ | lehitragesh | to get excited | 3
לְהִתְבַּיֵּשׁ | lehitbayesh | to be ashamed; to be shy | 3 | להתבייש
לְקַנֵּא | lekane | to envy; to be jealous | 3
לְהַחְלִיט | lehachlit | to decide | 2
לִבְחֹר | livchor | to choose | 2 | לבחור
לְנַסּוֹת | lenasot | to try | 2
לְתַכְנֵן | letachnen | to plan | 3
לַחֲלֹם | lachalom | to dream | 2 | לחלום
לְדַמְיֵן | ledamyen | to imagine | 3 | לדמיין
לְנַחֵשׁ | lenachesh | to guess | 3
לִבְדֹּק | livdok | to check | 2 | לבדוק
לָשִׂים לֵב | lasim lev | to notice; to pay attention | 2
לֵהָנוֹת | lehanot | to enjoy | 2 | ליהנות
לִסְבֹּל | lisbol | to suffer | 3 | לסבול
לְהִתְגַּעְגֵּעַ | lehitga'gea | to miss; to long for | 3
לְהִתְפַּלֵּא | lehitpale | to be surprised; to wonder | 3
לְהַפְתִּיעַ | lehaftia | to surprise | 3
לְהַעֲדִיף | leha'adif | to prefer | 3
לְהִתְכַּוֵּן | lehitkaven | to intend; to mean | 3 | להתכוון
לְהִתְעַנְיֵן | lehit'anyen | to be interested | 3 | להתעניין
לְהִתְרַכֵּז | lehitrakez | to concentrate | 3
לְהִצְטַעֵר | lehitzta'er | to be sorry; to regret | 3
לְהִתְאַהֵב | lehit'ahev | to fall in love | 3
לִסְמֹךְ | lismoch | to trust; to rely | 3 | לסמוך
`);

  t('Action verbs', `
לַעֲשׂוֹת | la'asot | to do; to make | 1
לָתֵת | latet | to give | 1
לְקַבֵּל | lekabel | to get; to receive | 1
לִקְנוֹת | liknot | to buy | 1
לִמְכֹּר | limkor | to sell | 2 | למכור
לְשַׁלֵּם | leshalem | to pay | 1
לְהַרְוִיחַ | leharviach | to earn | 3 | להרוויח
לְבַזְבֵּז | levazbez | to waste; to spend (money) | 3
לַחְסֹךְ | lachsoch | to save (money) | 3 | לחסוך
לִשְׂכֹּר | liskor | to rent; to hire | 3 | לשכור
לְהַחְלִיף | lehachlif | to replace; to exchange | 2
לְהַחְזִיר | lehachzir | to return (give back) | 2
לִמְצֹא | limtzo | to find | 1 | למצוא
לְחַפֵּשׂ | lechapes | to look for; to search | 2
לְאַבֵּד | le'abed | to lose | 2
לִרְאוֹת | lir'ot | to see | 1
לְהִסְתַּכֵּל | lehistakel | to look | 2
לְהַרְאוֹת | lehar'ot | to show | 2
לַעֲזֹר | la'azor | to help | 1 | לעזור
לְשַׂחֵק | lesachek | to play (game); to act | 1
לְנַגֵּן | lenagen | to play (instrument) | 2
לִרְקֹד | lirkod | to dance | 2 | לרקוד
לְצַיֵּר | letzayer | to draw; to paint (a picture) | 2 | לצייר
לִצְבֹּעַ | litzboa | to paint; to colour | 2 | לצבוע
לִבְנוֹת | livnot | to build | 2
לִשְׁבֹּר | lishbor | to break | 2 | לשבור
לְתַקֵּן | letaken | to fix; to repair | 2
לַחְתֹּךְ | lachtoch | to cut | 2 | לחתוך
לְהַתְחִיל | lehatchil | to start; to begin | 1
לִגְמֹר | ligmor | to finish | 1 | לגמור
לְסַיֵּם | lesayem | to finish; to complete | 2 | לסיים
לְחַכּוֹת | lechakot | to wait | 1
לְשַׁנּוֹת | leshanot | to change | 2
לִסְפֹּר | lispor | to count | 2 | לספור
לִמְדֹּד | limdod | to measure; to try on | 3 | למדוד
לְנַצֵּחַ | lenatzeach | to win; to beat | 2
לְהַפְסִיד | lehafsid | to lose (a game) | 3
לְהַצְלִיחַ | lehatzliach | to succeed | 2
לִשְׁמֹר | lishmor | to keep; to guard | 2 | לשמור
לְבַקֵּר | levaker | to visit | 2
לַחְגֹּג | lachgog | to celebrate | 2 | לחגוג
לְצַלֵּם | letzalem | to photograph | 2
לְהַסְתִּיר | lehastir | to hide (something) | 3
לָגַעַת | laga'at | to touch | 2
לְהַחְזִיק | lehachzik | to hold | 2
לֶאֱסֹף | le'esof | to collect; to pick up | 2 | לאסוף
לְהוֹסִיף | lehosif | to add | 2
לְשַׁתֵּף | leshatef | to share | 3
לְהִשְׁתַּתֵּף | lehishtatef | to take part | 3
לְבַלּוֹת | levalot | to spend (time); to have fun | 2
לְמַלֵּא | lemale | to fill | 2
לְחַבֵּר | lechaber | to connect; to join | 3
לְאַרְגֵּן | le'argen | to organise | 2
לִגְנֹב | lignov | to steal | 2 | לגנוב
לְהַדְפִּיס | lehadpis | to print | 3
לְהַפְרִיעַ | lehafria | to disturb | 3
לְטַפֵּל | letapel | to take care of; to treat | 3
`);

  t('Modal and state verbs', `
לְהִצְטָרֵךְ | lehitztarech | to need; to have to | 3
לַהֲפֹךְ | lahafoch | to become; to turn over | 3 | להפוך
לְהִשָּׁאֵר | lehisha'er | to stay; to remain | 2 | להישאר
לִקְרוֹת | likrot | to happen | 2
לְהֵרָאוֹת | lehera'ot | to seem; to look (appear) | 3 | להיראות
לְהִתְקַיֵּם | lehitkayem | to exist; to take place | 3 | להתקיים
לְהִמָּצֵא | lehimatze | to be located; to be found | 3 | להימצא
לְהָחֵל | lehachel | to begin (formal) | 3
לְהַפְסִיק | lehafsik | to stop; to cease | 2
לְהִגָּמֵר | lehigamer | to end; to run out | 3 | להיגמר
לְהִשְׁתַּנּוֹת | lehishtanot | to change (oneself) | 3
לִגְדֹּל | ligdol | to grow; to grow up | 2 | לגדול
לִצְמֹחַ | litzmoach | to grow (plant) | 3 | לצמוח
לְהִתְבַּגֵּר | lehitbager | to grow up; to mature | 3
לְהִוָּלֵד | lehivaled | to be born | 3 | להיוולד
לְהִתְחַתֵּן | lehitchaten | to get married | 2
לָמוּת | lamut | to die | 1
לַחֲלוֹת | lachalot | to get sick | 2
לְהַבְרִיא | lehavri | to recover; to get well | 3
לִכְאֹב | lich'ov | to hurt; to ache | 2 | לכאוב
לְהִתְעַיֵּף | lehit'ayef | to get tired | 3 | להתעייף
לְהִתְרַגֵּל | lehitragel | to get used to | 3
לְאַחֵר | le'acher | to be late | 2
לְמַהֵר | lemaher | to hurry | 2
לְהִסְתַּדֵּר | lehistader | to manage; to get along | 3
לְהַסְפִּיק | lehaspik | to be enough; to manage in time | 3
`);

  t('Work', `
עֲבוֹדָה | avoda | work; job | 1
מִשְׂרָה | misra | job; position | 3
מִקְצוֹעַ | miktzoa | profession; school subject | 2
תַּפְקִיד | tafkid | role; position | 2
מִשְׂרָד | misrad | office | 2
מְנַהֵל | menahel | manager; boss | 2
בּוֹס | bos | boss | 1
עוֹבֵד | oved | worker; employee | 1
עָמִית | amit | colleague | 3
צֶוֶת | tzevet | team; staff | 2 | צוות
מַשְׂכֹּרֶת | maskoret | salary | 3 | משכורת
פְּגִישָׁה | pgisha | meeting; appointment | 2
יְשִׁיבָה | yeshiva | meeting (at work) | 2
חֶבְרָה | chevra | company; society | 2
מִפְעָל | mif'al | factory | 3
עֵסֶק | esek | business | 2
מְהַנְדֵּס | mehandes | engineer | 2
עוֹרֵךְ דִּין | orech din | lawyer | 2
שֵׁף | shef | chef | 1
חַקְלַאי | chaklai | farmer | 3
חַיָּל | chayal | soldier | 1 | חייל
כַּבַּאי | kabai | firefighter | 3
אָמָּן | oman | artist | 2 | אומן
זַמָּר | zamar | singer | 2
צַלָּם | tzalam | photographer | 2
סוֹפֵר | sofer | writer; author | 2
מְעַצֵּב | me'atzev | designer | 3
עִתּוֹנַאי | itonai | journalist | 3 | עיתונאי
מַדְעָן | mad'an | scientist | 2
מְתַכְנֵת | metachnet | programmer | 3
מַזְכִּירָה | mazkira | secretary (f.) | 2
מְנַקֶּה | menake | cleaner | 2
בַּנַּאי | banai | builder | 3
נַגָּר | nagar | carpenter | 3
חַשְׁמַלַּאי | chashmalai | electrician | 3
אִינְסְטָלָטוֹר | instalator | plumber | 2
וֵטֵרִינָר | veterinar | vet | 2
טַיָּס | tayas | pilot | 2 | טייס
סַפָּר | sapar | hairdresser; barber | 2
שׁוֹפֵט | shofet | judge; referee | 2
שׁוֹמֵר | shomer | guard | 1
נִסָּיוֹן | nisayon | experience; attempt | 3 | ניסיון
רֵאָיוֹן | re'ayon | interview | 3 | ריאיון
קַרְיֵרָה | karyera | career | 2 | קריירה
פְּרוֹיֶקְט | proyekt | project | 1
פֶּנְסְיָה | pensya | pension | 1
`);

  t('School', `
בֵּית סֵפֶר | beit sefer | school | 1
גַּן יְלָדִים | gan yeladim | kindergarten | 1
אוּנִיבֶרְסִיטָה | universita | university | 1
שִׁעוּר | shiur | lesson; class | 1 | שיעור
כִּתָּה | kita | classroom; class | 1 | כיתה
מוֹרֶה | more | teacher (m.) | 1
מוֹרָה | mora | teacher (f.) | 1
הַרְצָאָה | hartza'a | lecture | 3
תַּלְמִיד | talmid | pupil; student (school) | 1
תַּלְמִידָה | talmida | pupil (f.) | 1
סְטוּדֶנְט | student | student (university) | 1
שִׁעוּרֵי בַּיִת | shiurei bayit | homework | 2 | שיעורי בית
מִבְחָן | mivchan | exam; test | 2
בְּחִינָה | bechina | exam | 3
צִיּוּן | tziyun | grade; mark | 2
תְּעוּדָה | te'uda | certificate; report card | 3
שְׁאֵלָה | she'ela | question | 1
תְּשׁוּבָה | tshuva | answer | 1
תַּרְגִּיל | targil | exercise | 2
דֻּגְמָה | dugma | example | 2 | דוגמה
טָעוּת | ta'ut | mistake | 2
שְׁגִיאָה | shgia | error; mistake | 3
סֵפֶר | sefer | book | 1
מַחְבֶּרֶת | machberet | notebook | 2
עִפָּרוֹן | iparon | pencil | 2 | עיפרון
עֵט | et | pen | 1
טוּשׁ | tush | marker; felt-tip pen | 1
מַחַק | machak | eraser | 2
סַרְגֵּל | sargel | ruler | 2
קַלְמָר | kalmar | pencil case | 2
יַלְקוּט | yalkut | school bag | 3
דֶּבֶק | devek | glue | 2
לוּחַ | luach | board | 1
דַּף | daf | page; sheet | 1
עַמּוּד | amud | page; column | 2
מִלָּה | mila | word | 1 | מילה
מִשְׁפָּט | mishpat | sentence; trial | 2
אוֹת | ot | letter (of alphabet) | 1
אָלֶף בֵּית | alef bet | alphabet | 1
עִבְרִית | ivrit | Hebrew | 1
אַנְגְּלִית | anglit | English | 1
מָתֵמָטִיקָה | matematika | mathematics | 2
הִיסְטוֹרְיָה | historya | history | 1
גֵּאוֹגְרַפְיָה | geografya | geography | 1
מַדָּע | mada | science | 2
פִיזִיקָה | fizika | physics | 1
סִפְרוּת | sifrut | literature | 3
הַפְסָקָה | hafsaka | break; recess | 2
חֹפֶשׁ | chofesh | holiday; freedom | 2 | חופש
קוּרְס | kurs | course | 1
מִלּוֹן | milon | dictionary | 2 | מילון
סִפּוּר | sipur | story | 1 | סיפור
נוֹשֵׂא | nose | subject; topic | 2
יֶדַע | yeda | knowledge | 2
חִנּוּךְ | chinuch | education | 3 | חינוך
`);

  t('Technology and media', `
טֶלֶפוֹן | telefon | telephone | 1
טֶלֶפוֹן נַיָּד | telefon nayad | mobile phone | 2 | טלפון נייד
מַחְשֵׁב | machshev | computer | 1
מַחְשֵׁב נַיָּד | machshev nayad | laptop | 2 | מחשב נייד
טַאבְּלֶט | tablet | tablet | 1
אִינְטֶרְנֶט | internet | internet | 1
אִימֵיְל | imeil | email | 1 | אימייל
הוֹדָעָה | hoda'a | message; announcement | 2
מָסָךְ | masach | screen | 2
מִקְלֶדֶת | mikledet | keyboard | 3
אַפְּלִיקַצְיָה | aplikatzya | app; application | 2
תָּכְנָה | tochna | software | 3 | תוכנה
אֲתָר | atar | website; site | 2
סִיסְמָה | sisma | password | 2
קֹבֶץ | kovetz | file | 3 | קובץ
קִשּׁוּר | kishur | link | 3 | קישור
רֶשֶׁת | reshet | network; net | 2
וִידֵאוֹ | video | video | 1
סִרְטוֹן | sirton | video clip | 2
סֶרֶט | seret | film; movie | 1
חֲדָשׁוֹת | chadashot | news | 2
עִתּוֹן | iton | newspaper | 2 | עיתון
תָּכְנִית | tochnit | programme; plan | 2 | תוכנית
עָרוּץ | arutz | channel | 2
פִּרְסֹמֶת | pirsomet | advertisement | 3 | פרסומת
מַטְעֵן | mat'en | charger | 3
אָזְנִיּוֹת | ozniyot | headphones | 3 | אוזניות
רַמְקוֹל | ramkol | speaker; loudspeaker | 3
מִקְרוֹפוֹן | mikrofon | microphone | 1
מַדְפֶּסֶת | madpeset | printer | 3
רוֹבּוֹט | robot | robot | 1
`);

  // From the textbook "Hebrew from Scratch" (part 1): its dictionary words that were not in the list yet.
  t('Culture', `
אַגָּדָה | agada | legend; tale | 2
אוֹצָר | otzar | treasure | 3
אַמְפִיתֵאַטְרוֹן | amfite'atron | amphitheater | 3
פַנְטַזְיָה | fantazya | fantasy | 3
קָרִיקָטוּרָה | karikatura | caricature; cartoon | 3
תַּרְבּוּת | tarbut | culture | 2
`);
  t('Character', `
אֶגוֹאִיסְטִי | egoisti | selfish; egoistic | 2
אִידֵאָלִיסְט | ide'alist | idealist | 3
אִינְטֶלִיגֶנְטִי | inteligenti | intelligent | 2
אֱמֶת | emet | truth | 2
הוּמוֹר | humor | humor | 2
טִפֵּשׁ | tipesh | stupid; dumb | 1 | טיפש
מְשֻׁגָּע | meshuga | crazy; mad | 1 | משוגע
נוּדְנִיק | nudnik | nag; pest; annoying person | 2
סִימְפָּטִי | simpati | nice; likable | 2
פֶּסִימִי | pesimi | pessimistic; pessimist | 2
קַרְיֶירִיסְט | karyerist | careerist; career-oriented | 3
`);
  t('People', `
אֲדוֹנִי | adoni | sir; my lord | 3
אִינְטֶלֶקְטוּאָל | intelektu'al | intellectual | 3
אָקָדֵמַאי | akademai | university graduate; academic | 3
בֶּן בַּיִת | ben bayit | regular visitor; one of the family | 3
גְּבֶרֶת | gveret | lady; madam; mrs | 2
דּוֹקְטוֹר | doktor | doctor (title); PhD | 2
זָכָר | zachar | male; masculine (grammar) | 2
טוּרְקִי | turki | turkish | 2
יָדִיד | yadid | friend (just a friend) | 2
יִשְׂרְאֵלִי | yisre'eli | israeli | 1
מֶלֶךְ | melech | king | 2
מְשׁוֹרֵר | meshorer | poet | 3
מִתְנַדֵּב | mitnadev | volunteer (person) | 2
סִינִי | sini | Chinese | 2
סְפָרַדִּי | sfaradi | Sephardi; Spanish | 2
עִבְרִי | ivri | Hebrew (adjective) | 2
עוֹלֶה חָדָשׁ | ole chadash | new immigrant (to Israel) | 2
עֲרָבִי | aravi | Arab; Arabic | 2
פִילוֹסוֹף | filosof | philosopher | 2
פַּנְקִיסְט | pankist | punk (person) | 3
קֵיסָר | keisar | emperor | 2
סֻלְטָן | sultan | sultan | 3 | סולטן
`);
  t('Phrases', `
אַהְלָן | ahlan | hi (slang) | 1
אוֹקֵי | okei | okay; ok | 1 | אוקיי
אַחְלָה | achla | great; awesome (slang) | 1
אִם יִרְצֶה הַשֵּׁם | im yirtze hashem | God willing | 2
אֵיזֶה מַזָּל | eize mazal | what luck; how lucky | 1
אֵין בְּעַד מָה | ein be'ad ma | you're welcome; don't mention it | 2
בְּכֵיף | bekef | with pleasure; gladly (slang) | 1
בְּעֶזְרַת הַשֵּׁם | be'ezrat hashem | with God's help | 2
בָּרוּךְ הַשֵּׁם | baruch hashem | thank God | 1
דְּרִישַׁת שָׁלוֹם | drishat shalom | regards; greetings | 2
הַי | hai | hi | 1 | היי
הַלּוֹ | halo | hello (on the phone) | 1
וַאלָה | wala | really; no way; wow (slang) | 2 | וואלה
זֶהוּ | zehu | that's it | 1
זְהִירוּת | zehirut | caution; be careful | 2
כָּכָה כָּכָה | kacha kacha | so-so | 1
כָּל הָעוֹלָם | kol ha'olam | the whole world; everyone | 2
בְּלֵב שָׁלֵם | belev shalem | wholeheartedly | 3
לִבְרִיאוּת | livri'ut | bless you (after a sneeze); to your health | 1
מָה הַשָּׁעָה | ma hasha'a | what time is it | 1
מַה פִּתְאֹם | ma pit'om | no way; of course not | 2 | מה פתאום
מַה קָּרָה | ma kara | what happened | 1
מַה שְּׁמֵךְ | ma shmech | what is your name (to a woman) | 1
מַה שִּׁמְךָ | ma shimcha | what is your name (to a man) | 1
מַשֶּׁהוּ מַשֶּׁהוּ | mashehu mashehu | really something; something special (slang) | 2
תֵּן לִי | ten li | give me; let me | 1
לַעֲשׂוֹת עֵינַיִם | la'asot einayim | to make eyes at; to ogle | 3 | לעשות עיניים
לַעֲשׂוֹת חַיִּים | la'asot chaim | to have fun; to have a great time | 1
שְׁמִי | shmi | my name | 1
`);
  t('Adjectives', `
אוֹטוֹנוֹמִי | otonomi | autonomous | 3
אוּנִיבֶרְסָלִי | universali | universal | 3
אוֹרְגָנִי | organi | organic | 2
אִידֵאָלִי | ide'ali | ideal | 2
אֶלֶגַנְטִי | eleganti | elegant | 2
חָפְשִׁי | chofshi | free | 2 | חופשי
חָתִיךְ | chatich | good-looking; hot (slang) | 2
טְרָגִי | tragi | tragic | 3
מוּזִיקָלִי | muzikali | musical | 2
מֶרְכָּזִי | merkazi | central | 2
סִימֶטְרִי | simetri | symmetrical | 3
פּוֹסְט מוֹדֶרְנִי | post moderni | post-modern | 3
קְלָאסִי | klasi | classic; classical | 2
רֵאָלִי | re'ali | realistic; real | 3 | ריאלי
`);
  t('School', `
אֻלְפָּן | ulpan | ulpan (Hebrew school for new immigrants) | 1 | אולפן
בּוֹטָנִיקָה | botanika | botany | 3
תִּיכוֹן | tichon | high school | 2
גֶּרְמָנִית | germanit | German (language) | 1
זוֹאוֹלוֹגְיָה | zo'ologya | zoology | 3
יִידִישׁ | yidish | yiddish | 2
יַפָּנִית | yapanit | Japanese (language) | 2
כִּימִיקָל | kimikal | chemical | 3
לִמּוּדִים | limudim | studies | 2 | לימודים
מֶחְקָר | mechkar | research; study | 3
נְקֵבָה | nekeva | female; feminine (grammar) | 2
סִימֶטְרִיָּה | simetriya | symmetry | 3
סִימָן | siman | mark; sign (indication) | 2
סֶמֶסְטֶר | semester | semester | 2
סִינִית | sinit | Chinese (language) | 2
סְלֶנְג | sleng | slang | 2
סְפָרַדִּית | sfaradit | Spanish (language) | 1
עִגּוּל | igul | circle | 2 | עיגול
עֲרָבִית | aravit | Arabic (language) | 1
פּוֹלָנִית | polanit | Polish (language) | 2
פֹּעַל | po'al | verb | 2 | פועל
פּוֹרְטוּגָזִית | portugezit | Portuguese (language) | 2
פִילוֹסוֹפְיָה | filosofya | philosophy | 2
פְּרוֹפֶסוֹר | profesor | professor | 1
פִּתָּרוֹן | pitaron | solution | 2 | פתרון
צֶ׳כִית | chechit | Czech (language) | 2
צָרְפָתִית | tzarfatit | French (language) | 1
רַבִּים | rabim | plural (grammar); many | 2
רוֹמָנִית | romanit | Romanian (language) | 2
רוּסִית | rusit | Russian (language) | 1
שֵׁם עֶצֶם | shem etzem | noun | 2
שֵׁם תֹּאַר | shem to'ar | adjective | 2 | שם תואר
תֵּאוֹרְיָה | te'orya | theory | 2 | תיאוריה
תִּקּוּן | tikun | correction; repair | 2 | תיקון
`);
  t('Feelings', `
אוֹפְּטִימִיּוּת | optimiyut | optimism | 2
דִּילֶמָה | dilema | dilemma | 3
יַחַס | yachas | attitude; relationship; treatment | 3
מַזָּל | mazal | luck; star sign | 1
מַחְמָאָה | machma'a | compliment | 2
מַצָּב | matzav | situation; state; condition | 1
נוֹסְטַלְגְּיָה | nostalgya | nostalgia | 3
נֶפֶשׁ | nefesh | soul; mind | 2
צָרָה | tzara | trouble; misfortune | 2
שְׁטוּת | shtut | nonsense; silly thing | 2
`);
  t('Free time', `
אוֹפֶּרָה | opera | opera | 2
אֵירוֹבִּיקָה | erobika | aerobics | 2
בַּלֶּט | balet | ballet | 2
ג׳וֹגִינְג | joging | jogging | 2
דִּיסְקוֹטֶק | diskotek | disco; nightclub | 1
דַּמְקָה | damka | checkers; draughts | 2
טַאי צִ׳י | tai chi | tai chi | 3
טֶלֶפוֹן שָׁבוּר | telefon shavur | broken telephone (game); chinese whispers | 3
טֶקֶס | tekes | ceremony | 2
יוֹמָן | yoman | diary; journal; log | 2
מַחֲזֶה | machaze | play (theatre) | 3
מַחֲנֶה | machane | camp | 2
מָרָתוֹן | maraton | marathon | 2
סוֹנָטָה | sonata | sonata | 2
סִימְפוֹנְיָה | simfonya | symphony | 2
סְפּוֹרְטַאי | sportai | athlete; sportsman | 2
פִּיקְנִיק | piknik | picnic | 1
צִיּוּר | tziyur | painting; drawing | 1
צֶ׳לוֹ | chelo | cello | 2
צֶ׳מְבָּלוֹ | chembalo | harpsichord | 3
קוֹנְצֶ׳רְטוֹ | koncherto | concerto | 2
`);
  t('Food', `
אוֹרֶגָנוֹ | oregano | oregano | 3
בּוּרֶקַס | burekas | burekas (savory pastry) | 1
בָּזִילִיקוּם | bazilikum | basil | 3
בְּשָׂרִי | bsari | meat (dish); fleishig | 2
חֲלָבִי | chalavi | dairy | 2
טוּנָה | tuna | tuna | 1
מֶנְטָה | menta | mint | 2
מַרְגָּרִינָה | margarina | margarine | 1
מַרְוָה | marva | sage (herb) | 3 | מרווה
סֶנְדְוִיץ׳ | sendvitch | sandwich | 1 | סנדוויץ׳
צִ׳יפְּס | chips | french fries; chips | 1
קֶטְשׁוֹפּ | kechop | ketchup | 1
`);
  t('Numbers', `
אֶחָד | echad | one (m.) | 1
אַחַד עָשָׂר | achad asar | eleven (m.) | 2
אַלְפַּיִם | alpaim | two thousand | 2 | אלפיים
אַרְבָּעָה | arba'a | four (m.) | 1
אַרְבָּעָה עָשָׂר | arba'a asar | fourteen (m.) | 2
חֲמִשָּׁה | chamisha | five (m.) | 1 | חמישה
חֲמִשָּׁה עָשָׂר | chamisha asar | fifteen (m.) | 2 | חמישה עשר
עֲשִׂירִי | asiri | tenth | 2
שְׁבִיעִי | shvi'i | seventh | 2
שִׁבְעָה | shiv'a | seven (masculine) | 1
שִׁבְעָה עָשָׂר | shiv'a asar | seventeen (masculine) | 2
שִׁשָּׁה | shisha | six (masculine) | 1 | שישה
שִׁשָּׁה עָשָׂר | shisha asar | sixteen (masculine) | 2 | שישה עשר
שִׁשִּׁי | shishi | sixth | 2 | שישי
שְׁלוֹשָׁה | shlosha | three (masculine) | 1
שְׁלוֹשָׁה עָשָׂר | shlosha asar | thirteen (masculine) | 2
שְׁמוֹנָה עָשָׂר | shmona asar | eighteen (masculine) | 2
שְׁמִינִי | shmini | eighth | 2
שְׁנַיִם | shnayim | two (masculine) | 1 | שניים
שְׁנֵים עָשָׂר | shneim asar | twelve (masculine) | 2
שְׁתֵּי | shtei | two (feminine, before a noun) | 1
תְּשִׁיעִי | tshi'i | ninth | 2
תִּשְׁעָה | tish'a | nine (masculine) | 1
תִּשְׁעָה עָשָׂר | tish'a asar | nineteen (masculine) | 2
`);
  t('Little words', `
אֲחוֹרָה | achora | backwards; back | 2
אֲפִלּוּ | afilu | even | 2 | אפילו
בְּאֶמְצַע | be'emtza | in the middle (of) | 2
בְּעֵרֶךְ | be'erech | about; approximately | 1
בְּקֶשֶׁר | bekesher | regarding; in connection with | 2
גַּם וְגַם | gam vegam | both; this and that too | 2
הַבַּיְתָה | habaita | home (direction); homeward | 1
הִנֵּה | hine | here is; look | 1 | הינה
הָמוֹן | hamon | lots; a lot; crowd | 2
זֶה לָזֶה | ze laze | each other; to each other | 2
יָמִינָה | yamina | to the right | 1
כָּךְ | kach | so; thus; like this | 2
כָּל כָּךְ | kol kach | so; so much; such | 1
לְמַעְלָה | lemala | up; upstairs; upward | 1
לְמָשָׁל | lemashal | for example | 1
לְפִי | lefi | according to | 2
מֵאָז | me'az | since; since then | 2
מִחוּץ | michutz | outside of; beyond | 2
מִסָּבִיב | misaviv | around | 2
מְעַט | me'at | a little; few | 2
סוֹף סוֹף | sof sof | finally; at last | 2
עוֹד פַּעַם | od pa'am | again; once more | 1
הָעִירָה | ha'ira | to town; into town | 3
עַל שֵׁם | al shem | named after | 2
צַד | tzad | side | 2
קָדִימָה | kadima | forward; ahead | 2
רֹב | rov | most; majority | 2 | רוב
שְׂמֹאלָה | smola | to the left; left | 1 | שמאלה
בְּשֶׁקֶט | besheket | quietly; in silence | 1
תְּנַאי | tnai | condition; term | 2
`);
  t('Society', `
אִידֵאוֹלוֹגְיָה | ide'ologya | ideology | 3
אִסְלָאם | islam | Islam | 3 | איסלאם
אַנְטִישֵׁמִיּוּת | antishemiyut | antisemitism | 3
אֲרִיסְטוֹקְרָט | aristokrat | aristocrat | 3
אַשְׁכְּנַזִּי | ashkenazi | Ashkenazi (Jew of European descent) | 2
בֶּדוּאִי | bedu'i | Bedouin | 2
בֵּית יְלָדִים | beit yeladim | children's house (on a kibbutz) | 3
דֶּגֶל | degel | flag | 1
דֵּמוֹקְרָטִי | demokrati | democratic | 3
דָּת | dat | religion | 2
דָּתִי | dati | religious | 1
חֹק | chok | law | 3 | חוק
חִלּוֹנִי | chiloni | secular | 3 | חילוני
יִשְׂרְאֵלִיּוּת | yisre'eliyut | israeliness | 3
לֵגָלִי | legali | legal | 2
מוֹדֶרְנִיזַצְיָה | modernizatzya | modernization | 3
מֻסְלְמִי | muslemi | muslim | 2 | מוסלמי
מִלְחָמָה | milchama | war | 2
מֶמְשָׁלָה | memshala | government | 3
מִנְהָג | minhag | custom | 2
מָסֹרֶת | masoret | tradition | 2 | מסורת
נָאצִי | natzi | Nazi | 3
נוֹצְרִי | notzri | Christian | 2
נַצְרוּת | natzrut | Christianity | 3
נָשִׂיא | nasi | president | 2
סוֹצְיָאלִיסְטִי | sotzyalisti | socialist | 3
סֵמֶל | semel | symbol; emblem | 3
פּוֹלִיטִיקַאי | politikai | politician | 2
פּוֹלִיטִיקָה | politika | politics | 1
צָבָא | tzava | army | 1
צִבּוּרִי | tziburi | public | 2 | ציבורי
צִיּוֹנִי | tziyoni | zionist | 2
צַנְחָן | tzanchan | paratrooper | 3
קְהִלָּה | kehila | community | 2 | קהילה
קוֹמוּנָה | komuna | commune | 3
קוֹמוּנִיזְם | komunizm | communism | 3
קוֹנְגְּרֶס | kongres | congress | 3
קוֹנְפְלִיקְט | konflikt | conflict | 2
רֹאשׁ מֶמְשָׁלָה | rosh memshala | prime minister | 2 | ראש ממשלה
רֹאשׁ עִיר | rosh ir | mayor | 2 | ראש עיר
שֵׁבֶט | shevet | tribe | 3
שֵׁמִי | shemi | semitic | 3
`);
  t('Health', `
אֵיידְס | eids | AIDS | 3
דִּיאֶטָה | di'eta | diet | 1
כּוֹלֶרָה | kolera | cholera | 3
מֶדִיטַצְיָה | meditatzya | meditation | 2
סִיגַרְיָה | sigarya | cigarette | 1
פּוֹלְיוֹ | polyo | polio | 3
רְפוּאָה | refua | medicine (field) | 2
`);
  t('Question words', `
אֵילוּ | eilu | which (pl.) | 2
בֶּן כַּמָּה | ben kama | how old (to a male) | 1
מֵאַיִן | me'ayin | where from (formal) | 3
`);
  t('Technology and media', `
אִינְפוֹרְמַצְיָה | informatzya | information (older word) | 2
אֶלֶקְטְרוֹנִי | elektroni | electronic | 2
אֶלֶקְטְרוֹנִיקָה | elektronika | electronics | 2
אֶנֶרְגְּיָה | energya | energy | 2
דּוֹקוּמֶנְטָרִי | dokumentari | documentary | 2
טֶלֶפוֹן סֶלוּלָרִי | telefon selulari | cellular phone (formal); mobile phone | 2
מִבְרָק | mivrak | telegram | 3
מוֹדִיעִין | modi'in | information service; directory enquiries | 3
מוֹדָעָה | moda'a | notice; ad; advertisement | 2
מְכוֹנָה | mechona | machine | 1
מִכְתָּב | michtav | letter (mail) | 1
לְפַקְסֵס | lefakses | to fax | 3
פֶּלֶאפוֹן | pelefon | cell phone (everyday); mobile phone | 2
פַקְס | faks | fax | 3
קוֹמוּנִיקַצְיָה | komunikatzya | communication; media studies | 2
`);
  t('Transport and travel', `
אַכְסַנְיָה | achsanya | hostel; inn | 2
בָּרֶגֶל | baregel | on foot | 1
דְּיוּטִי פְרִי | dyuti fri | duty free (shop) | 2
טַקְסִי | taksi | taxi | 1
טְרֶמְפּ | tremp | hitchhike; ride; lift | 2
פַּסְפּוֹרְט | pasport | passport (colloquial) | 2
תַּיָּרוּת | tayarut | tourism | 2 | תיירות
`);
  t('Jewish life and holidays', `
אֱלֹהִים | elohim | God | 2 | אלוהים
אֱמוּנָה | emuna | faith; belief | 3
בֵּית הַמִּקְדָּשׁ | beit hamikdash | the Temple (in Jerusalem) | 3
בְּנֵי יִשְׂרָאֵל | bnei yisra'el | the Israelites; the children of Israel | 3
גַּן עֵדֶן | gan eden | paradise; Garden of Eden | 2
גְּנִיזָה | gniza | genizah (archive of old texts) | 3
הֲלָכָה | halacha | halacha; jewish law; rule | 3
חִנָּה | china | henna; henna party | 3 | חינה
חֲנֻכִּיָּה | chanukiya | hanukkah menorah | 2 | חנוכייה
טַלִּית | talit | tallit; prayer shawl | 3
יַהֲדוּת | yahadut | judaism | 2
יְהוּדִי | yehudi | jewish; jew | 1
כָּשֵׁר | kasher | kosher | 2
כְּתֻבָּה | ketuba | marriage contract; ketubah | 3 | כתובה
לוּחוֹת הַבְּרִית | luchot habrit | the tablets of the covenant | 3
מַאֲמִין | ma'amin | believer | 3
מְגִלָּה | megila | scroll; megillah | 3 | מגילה
מְזוּזָה | mezuza | mezuzah | 2
לְקַדֵּשׁ | lekadesh | to say kiddush; to sanctify | 3
מִקְדָּשׁ | mikdash | temple | 3
מִקְוֶה | mikve | mikveh; ritual bath | 3 | מקווה
מִשְׁנָה | mishna | Mishnah | 2
לְהִתְפַּלֵּל | lehitpalel | to pray | 2
נָבִיא | navi | prophet | 3
נֵס | nes | miracle | 2
סְבִיבוֹן | sevivon | dreidel; spinning top | 2
סֵדֶר פֶּסַח | seder pesach | Passover Seder | 2
הָעוֹלָם הַבָּא | ha'olam haba | the afterlife; the world to come | 3
עֵץ הַדַּעַת | etz hada'at | the tree of knowledge | 3
פָּסוּק | pasuk | verse (bible); sentence | 3
לָצוּם | latzum | to fast | 2
קָדוֹשׁ | kadosh | holy; saint | 2
קוֹנְסֶרְבָטִיבִי | konservativi | conservative (also of Judaism) | 2
קִדּוּשׁ | kidush | kiddush (blessing over wine) | 3 | קידוש
רַב | rav | rabbi | 2
רַבִּי | rabi | rebbe; rabbi (as a title) | 3
רֵפוֹרְמִי | reformi | reform (Judaism); reformist | 3
תֵּאוֹלוֹג | te'olog | theologian | 3 | תיאולוג
תּוֹרָה | tora | Torah; teaching | 2
תַּלְמוּד | talmud | Talmud | 2
תַּנַךְ | tanach | Bible (Hebrew Bible) | 2
תַּנַכִי | tanachi | biblical | 3
תְּפִלָּה | tfila | prayer | 2 | תפילה
`);
  t('Animals', `
אַקְוַרְיוּם | akvaryum | aquarium; fish tank | 2 | אקווריום
גִ׳ירָפָה | jirafa | giraffe | 2
הִיפּוֹפּוֹטָם | hipopotam | hippopotamus | 2
שִׁמְפַּנְזָה | shimpanza | chimpanzee | 3 | שימפנזה
`);
  t('Weather and nature', `
אֶקוֹלוֹגִי | ekologi | ecological | 3
בּוֹטָנִי | botani | botanical | 3
ג׳וּנְגֶּל | jungel | jungle | 2
חֹשֶׁךְ | choshech | darkness; dark | 2 | חושך
חָצָב | chatzav | squill (flower) | 3
טְרוֹפִּי | tropi | tropical | 3
מִינֶרָל | mineral | mineral | 2
מַעְיָן | ma'ayan | spring (of water) | 2 | מעיין
מְעָרָה | me'ara | cave | 2
נְחֹשֶׁת | nechoshet | copper | 3 | נחושת
סֶלַע | sela | rock; boulder | 2
סִתְוָנִית | sitvanit | autumn crocus | 3 | סתוונית
`);
  t('Work', `
אַרְכֵאוֹלוֹג | archeolog | archaeologist | 2
בַּמַּאי | bamai | director (film, theater) | 2
בְּעָיָה | be'aya | problem | 1
עֶזְרָה | ezra | help (noun) | 1
גֵּאוֹלוֹג | ge'olog | geologist | 3
גַּנָּן | ganan | gardener | 2
גְּרָפִיקַאי | grafikai | graphic designer | 2
הִיסְטוֹרְיוֹן | historyon | historian | 3
חוֹקֵר | choker | researcher; investigator | 3
חַקְלָאוּת | chakla'ut | agriculture; farming | 3
מוֹדֶל | model | model (version, theory) | 2
מַעֲטָפָה | ma'atafa | envelope | 2
סוֹצְיוֹלוֹג | sotzyolog | sociologist | 3
פִילוֹלוֹג | filolog | philologist | 3
פְּסִיכוֹלוֹג | psicholog | psychologist | 2
פָּקִיד | pakid | clerk; official | 2
שְׁבִיתָה | shvita | strike (work) | 2
`);
  t('City and places', `
אַרְמוֹן | armon | palace | 2
אֶרֶץ | eretz | land; country | 1
בּוּל | bul | stamp (postage); exactly (slang) | 2
גְּלוּיָה | gluya | postcard | 2
גַּן | gan | garden; park; kindergarten | 1
דֹּאַר אֲוִיר | doar avir | airmail | 3 | דואר אוויר
חוֹמָה | choma | wall (of a city); fortification | 3
טַיֶּלֶת | tayelet | promenade; boardwalk | 2 | טיילת
מָכוֹן | machon | institute | 3
סִינֶמָטֶק | sinematek | cinematheque; art cinema | 3
קִבּוּץ | kibutz | kibbutz | 1 | קיבוץ
קִיּוֹסְק | kiyosk | kiosk | 1
קָפֶטֶרְיָה | kafeterya | cafeteria | 1
`);
  t('Fruit and vegetables', `
אֶשְׁכּוֹלִית | eshkolit | grapefruit | 1
סֶלֶרִי | seleri | celery | 2
פֶּטְרוֹזִילְיָה | petrozilya | parsley | 2
`);
  t('Shopping and money', `
בּוּטִיק | butik | boutique | 3
חֲבִילָה | chavila | package; parcel | 2
טוֹן | ton | ton | 3
צֶ׳ק | chek | cheque; check | 2
קִילוֹ | kilo | kilo; kilogram | 1
`);
  t('Body', `
בְּלוֹנְדִּינִי | blondini | blond | 2
כֹּחַ | koach | strength; power; force | 2 | כוח
`);
  t('Time', `
בְּמֶשֶׁךְ | bemeshech | during; for (a period of time) | 2
בְּעוֹד | be'od | in (time from now); while | 2
חַיִּים | chaim | life | 1
יוֹמְיוֹם | yomyom | everyday life; daily | 2
לַסְּפִירָה | lasfira | ad; ce (of a date) | 3
מִיָּד | miyad | immediately; right away | 2
עוֹד מְעַט | od me'at | soon; in a little while | 1
הָעֶרֶב | ha'erev | this evening | 1
עֶרֶב שַׁבָּת | erev shabat | Sabbath eve; Friday evening | 1
הַשָּׁבוּעַ | hashavua | this week | 1
שְׁנוֹת הַחֲמִשִּׁים | shnot hachamishim | the fifties | 3 | שנות החמישים
שְׁנָתַיִם | shnatayim | two years | 2 | שנתיים
שְׁעָתַיִם | sha'atayim | two hours | 2 | שעתיים
תְּקוּפָה | tkufa | period; era | 2
`);
  t('Family', `
בֶּן מִשְׁפָּחָה | ben mishpacha | family member | 2
`);
  t('Home', `
גַּז | gaz | gas | 2
`);
  t('Clothes', `
גִ׳ינְס | jins | jeans | 1
טִי־שֶׁרְט | ti shert | t-shirt | 1
כָּאפִיָּה | kafiya | keffiyeh | 3 | כאפייה
כּוֹבַע טֶמְבֶּל | kova tembel | tembel hat | 3
`);
  t('Action verbs', `
לַהֲרֹג | laharog | to kill | 3 | להרוג
לִכְבֹּשׁ | lichbosh | to conquer; to capture | 3 | לכבוש
לְהַשְׁפִּיעַ | lehashpi'a | to influence; to affect | 3
לְהִתְנַדֵּב | lehitnadev | to volunteer | 2
לָשִׂים לְמִישֶׁהוּ רֶגֶל | lasim lemishehu regel | to trip someone up | 3
`);
  t('Communication verbs', `
וִכּוּחַ | vikuach | argument; debate | 3 | ויכוח
לְטַלְפֵּן | letalfen | to phone; to call | 2
לְרַכֵּל | lerachel | to gossip | 2
לְהִתְכַּתֵּב | lehitkatev | to correspond; to write to each other | 2
קֶשֶׁר | kesher | connection; tie; contact | 2
שִׂיחָה | sicha | conversation; call (phone) | 1
`);
  t('Colours', `
חָאקִי | chaki | khaki | 3
`);
  t('Thinking and feeling verbs', `
לַחְקֹר | lachkor | to research; to investigate | 3 | לחקור
רַעְיוֹן | ra'ayon | idea | 2
לִשְׁקֹל | lishkol | to weigh; to consider | 2 | לשקול
`);
  t('Things at home', `
חוֹר | chor | hole | 2
מַקֵּל | makel | stick; cane | 2
פֶּתֶק | petek | note (written) | 2
`);
  t('Modal and state verbs', `
כְּדַאי | kedai | worthwhile; advisable; it's worth it | 2
`);
  t('Pronouns', `
כְּלוּם | klum | nothing | 1
`);
  t('Drinks', `
מוֹקָה | moka | mocha | 3
קוֹקְטֵיל | kokteil | cocktail | 2 | קוקטייל
שַׁמְפַּנְיָה | shampanya | champagne | 2
`);
  t('Movement verbs', `
לַעֲלוֹת לָאָרֶץ | la'alot la'aretz | to immigrate to Israel; to make aliyah | 2
לִצְנֹחַ | litznoach | to parachute; to drop sharply | 3 | לצנוח
`);

  // the words the sentences, talks and stories had and the game did not teach (the owner: every word seen can be met)
  t('Little words', `
לְחוּד | lechud | separately | 2
כָּכָה | kacha | like this; so | 2
חוּץ מִזֶּה | chutz mize | besides (that); apart from that | 2
בְּאֹפֶן כְּלָלִי | be'ofen klali | generally; in general | 3 | באופן כללי
מִקְרֶה | mikre | case; incident | 3
נֶגֶד | neged | against | 2
לְתוֹךְ | letoch | into | 2
אֶלָּא | ela | but rather | 3
`);
  t('Pronouns', `
לִי | li | me (dative); to me | 1
לְךָ | lecha | you (dative); to you | 1
לוֹ | lo | him (dative); to him | 1
לָהּ | la | her (dative); to her | 1
אוֹתִי | oti | me (object) | 1
אִתִּי | iti | with me | 2 | איתי
אוֹתְךָ | otcha | you (object) | 1
לָנוּ | lanu | us (dative); to us | 1
אוֹתוֹ | oto | him | 1
אוֹתָהּ | ota | her (object) | 1
לָהֶם | lahem | them (dative); to them | 2
לָכֶם | lachem | you all (dative); to you all | 2
אוֹתָנוּ | otanu | us (object) | 2
אוֹתָם | otam | them (object) | 2
`);
  t('Phrases', `
בַּיי | bai | bye | 1 | ביי
`);
  t('City and places', `
פִּיצֶרְיָה | pitzeria | pizzeria | 1 | פיצרייה
אֵזוֹר | ezor | area; region | 2
`);
  t('Food', `
נַקְנִיקִיָּה | naknikiya | sausage; hot dog | 2 | נקניקייה
`);
  t('Free time', `
בָּלוֹן | balon | balloon | 1
גּוֹל | gol | goal (in sport) | 1
לַהֲקָה | lahaka | band (music) | 2
קִרְקָס | kirkas | circus | 1
`);
  t('Action verbs', `
לְהִשָּׂרֵף | lehisaref | to burn; to get burnt | 3 | להישרף
לִסְרֹג | lisrog | to knit | 3 | לסרוג
לְהַשְׁאִיר | lehash'ir | to leave (something) | 2
לְפַסְפֵס | lefasfes | to miss (a bus) | 2
לְהִסָּגֵר | lehisager | to close (by itself) | 3 | להיסגר
לִלְחֹץ | lilchotz | to press; to click | 2 | ללחוץ
לְהוֹצִיא | lehotzi | to take out | 2
`);
  t('Character', `
חוּשׁ הוּמוֹר | chush humor | sense of humour | 2
`);
  t('Clothes', `
גֶּרֶב | gerev | sock | 2
`);
  t('Adjectives', `
חָסֵר | chaser | missing | 2
רוֹמַנְטִי | romanti | romantic | 1
מֻזְמָן | muzman | invited | 2 | מוזמן
צוֹדֵק | tzodek | right (about something) | 2
`);
  t('Animals', `
דִּינוֹזָאוּר | dinosaur | dinosaur | 1
סָפָארִי | safari | safari | 1
`);
  t('Things at home', `
בּוּעָה | bu'a | bubble | 2
`);
  t('People', `
מְכַשֵּׁפָה | mechashefa | witch | 2
`);
  t('School', `
טֶקְסְט | tekst | text | 1
`);
  t('Thinking and feeling verbs', `
דֵּעָה | de'a | opinion | 2
`);
  t('Society', `
לִרְצֹחַ | lirtzoach | to murder | 3 | לרצוח
`);

  // A word that sounds like its English meaning (טמפרטורה temperatura, מרתון maraton, ג'ירפה jirafa) is an easy one,
  // whatever its level: it is guessed at sight. Its transliteration is compared with its own meaning.
  (function () {
    const plain = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(.*?\)/g, '').replace(/['\u2019-]/g, '').trim(); };
    const same = function (s) { return s.replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/ck/g, 'k').replace(/c/g, 'k').replace(/z/g, 's').replace(/y/g, 'i').replace(/w/g, 'v').replace(/th/g, 't').replace(/kh/g, 'h').replace(/(.)\1/g, '$1'); };
    const he = function (s) { return same(plain(s).replace(/(ia|a|it|i)$/, '')); };
    const en = function (s) { return same(plain(s).replace(/^to /, '').replace(/^(the|a|an) /, '').replace(/(y|e)$/, '')); };
    const ed = function (a, b) {
      let prev = [];
      for (let j = 0; j <= b.length; j++) prev[j] = j;
      for (let i = 1; i <= a.length; i++) {
        const cur = [i];
        for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        prev = cur;
      }
      return prev[b.length];
    };
    const not = { 'avir': 1, 'atik': 1, 'chor': 1, 'ketuba': 1, 'megila': 1, 'mikve': 1, 'kidush': 1, 'gniza': 1, 'halacha': 1, 'kikar': 1, 'menahel': 1, 'siman': 1, 'gan eden': 1, "yisre'eliyut": 1 };   // alike by chance only
    list.forEach(function (w) {
      if (!(w.diff > 1) || !w.tr || not[w.tr]) return;
      const a = he(w.tr);
      if (a.length < 2) return;
      const near = w.en.some(function (m) {
        const b = en(m);
        if (b.indexOf(' ') >= 0 && a.indexOf(' ') < 0) return false;
        return ed(a, b) / Math.max(a.length, b.length) <= 0.49;
      });
      if (near) { w.diff = 1; w.alike = true; }
    });
  })();

  // hp: the everyday spelling with nikud, for "Show vowel points" (he-points.js, made by he-points-make.js)
  (function () {
    let P = root.HE_POINTS;
    if (!P && typeof require === 'function') { try { P = require('./he-points.js'); } catch (e) { P = null; } }
    list.forEach(function (w) { w.hp = (P && P[w.id]) || w.de; });
    // the bedroom: everyday spelling with י (the id stays: saves)
    list.forEach(function (w) { if (w.id === 'חדר שנה') { w.de = 'חדר שינה'; w.deAlt = ['חדר שנה']; w.hp = 'חֲדַר שֵׁינָה'; } });
  })();

  if (typeof module !== 'undefined' && module.exports) module.exports = list;
  else root.WORDS_HE = list;
})(typeof self !== 'undefined' ? self : this);
