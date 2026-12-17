// KeyWord, Russian course: the vocabulary, A1 up to A2, for an English speaker.
// One line per word:  Russian | English meanings (";" between them, the main one first) | difficulty 1-3 | other accepted answers (";" between them)
// The Russian word carries its stress: a combining acute (U+0301) after the stressed vowel (молоко́, ма́ма, говори́ть).
// A word of one syllable has no mark, and ё is always stressed so it needs none. Russian has no articles: art is always ''.
// Nouns are in the nominative singular, adjectives in the masculine, verbs in the imperfective infinitive.
// The other accepted answers are the feminine of a person (подруга for друг) and a perfective partner meaning the same (сделать).
// Each word becomes { id, de, tr, art, en, lvl, topic, diff, deAlt }: de is the word typed (no stress mark, ё kept),
// tr a plain Latin transliteration with the stress shown (molokó, máma, govorít', yólka).
// Check the list with: node ru-check.js
(function (root) {
  const list = [], ids = {};
  const STRESS = /\u0301/g;
  const LAT = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y',
    'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f',
    'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': "'", 'э': 'e', 'ю': 'yu', 'я': 'ya'
  };
  // Latin letters for one word, the stress written as an acute on its vowel; ё of a longer word shows its stress too.
  function latin(word) {
    const syllables = (word.match(/[аеёиоуыэюя]/gi) || []).length;
    let r = '';
    for (let i = 0; i < word.length; i++) {
      const c = word[i], low = c.toLowerCase();
      if (c === '\u0301') { r = r.slice(0, -1) + (r.slice(-1) + '\u0301').normalize('NFC'); continue; }
      let m = LAT[low];
      if (m === undefined) { r += c; continue; }
      if (low === 'ё' && syllables > 1) m = 'yó';
      if (c !== low && m) m = m[0].toUpperCase() + m.slice(1);
      r += m;
    }
    return r;
  }
  function translit(s) { return s.split(/([ -])/).map(latin).join(''); }
  function parts(s) { return s ? s.split(';').map(function (x) { return x.replace(STRESS, '').trim(); }).filter(Boolean) : []; }
  function t(topic, text) {
    text.trim().split('\n').forEach(function (line) {
      const p = line.split('|').map(function (s) { return s.trim(); });
      const de = p[0].replace(STRESS, ''), en = parts(p[1]);
      const w = { id: de, de: de, tr: translit(p[0]), art: '', en: en, lvl: 'A2', topic: topic, diff: +p[2], deAlt: parts(p[3]) };
      if (p.length < 3 || p.length > 4) w.fields = p.length;   // a wrong number of fields: ru-check.js reports it
      if (ids[w.id]) w.id = de + '~' + en[0];   // two words written alike (none at present: kept for safety)
      ids[w.id] = true;
      list.push(w);
    });
  }

  t('Numbers', `
ноль | zero | 1 | нуль
оди́н | one | 1 | одна; одно
два | two | 1 | две
три | three | 1
четы́ре | four | 1
пять | five | 1
шесть | six | 1
семь | seven | 1
во́семь | eight | 1
де́вять | nine | 1
де́сять | ten | 1
оди́ннадцать | eleven | 1
двена́дцать | twelve | 1
трина́дцать | thirteen | 2
четы́рнадцать | fourteen | 2
пятна́дцать | fifteen | 2
шестна́дцать | sixteen | 2
семна́дцать | seventeen | 2
восемна́дцать | eighteen | 2
девятна́дцать | nineteen | 2
два́дцать | twenty | 1
два́дцать оди́н | twenty-one | 2
три́дцать | thirty | 2
со́рок | forty | 2
пятьдеся́т | fifty | 2
шестьдеся́т | sixty | 2
се́мьдесят | seventy | 2
во́семьдесят | eighty | 2
девяно́сто | ninety | 2
сто | hundred | 1
две́сти | two hundred | 3
ты́сяча | thousand | 1
миллио́н | million | 3
пе́рвый | first | 1
второ́й | second (order) | 1
тре́тий | third | 2
четвёртый | fourth | 2
пя́тый | fifth | 2
шесто́й | sixth | 3
после́дний | last | 2
но́мер | number | 1 | число
полови́на | half | 2
па́ра | pair; couple | 2
проце́нт | percent | 2
раз | time (occasion) | 2
оди́н раз | once | 2
два́жды | twice | 2 | два раза
ци́фра | digit; figure | 3
че́тверть | quarter | 2
`);

  t('Time', `
понеде́льник | Monday | 1
вто́рник | Tuesday | 1
среда́ | Wednesday | 1
четве́рг | Thursday | 1
пя́тница | Friday | 1
суббо́та | Saturday | 1
воскресе́нье | Sunday | 1
янва́рь | January | 1
февра́ль | February | 1
март | March | 1
апре́ль | April | 1
май | May | 1
ию́нь | June | 1
ию́ль | July | 1
а́вгуст | August | 1
сентя́брь | September | 1
октя́брь | October | 1
ноя́брь | November | 1
дека́брь | December | 1
весна́ | spring | 2
ле́то | summer | 1
о́сень | autumn; fall | 2
зима́ | winter | 1
вре́мя го́да | season | 2
вре́мя | time | 1
день | day | 1
неде́ля | week | 1
ме́сяц | month | 1
год | year | 1
час | hour; o'clock | 1
мину́та | minute | 1
секу́нда | second (time) | 2
моме́нт | moment | 1
век | century | 3
да́та | date (calendar) | 2
су́тки | day (24 hours) | 3
выходны́е | weekend | 1
у́тро | morning | 1
ве́чер | evening | 1
ночь | night | 1
по́лдень | noon; midday | 3
по́лночь | midnight | 3
сего́дня | today | 1
за́втра | tomorrow | 1
вчера́ | yesterday | 1
послеза́втра | the day after tomorrow | 3
позавчера́ | the day before yesterday | 3
сейча́с | now | 1 | теперь
у́тром | in the morning | 2
днём | in the afternoon; during the day | 2
ве́чером | in the evening | 2
но́чью | at night | 2
часы́ | clock; watch | 1
календа́рь | calendar | 2
день рожде́ния | birthday | 1
про́шлое | past | 3
бу́дущее | future | 3
нача́ло | beginning; start | 3
коне́ц | end | 2
расписа́ние | timetable; schedule | 2
Рождество́ | Christmas | 2
Но́вый год | New Year | 1
Па́сха | Easter | 3
пра́здник | holiday (festival); celebration | 2
полчаса́ | half an hour | 2
ро́вно | exactly; sharp (time) | 3
`);

  t('Family', `
семья́ | family | 1
оте́ц | father | 1
мать | mother | 1
роди́тели | parents | 1
па́па | dad | 1
ма́ма | mum; mom | 1
сын | son | 1
дочь | daughter | 1 | дочка
де́ти | children | 1
ребёнок | child; baby | 1
брат | brother | 1
сестра́ | sister | 1
де́душка | grandfather | 1 | дед
ба́бушка | grandmother | 1
внук | grandson | 2
вну́чка | granddaughter | 2
дя́дя | uncle | 1
тётя | aunt | 1
двою́родный брат | cousin | 2 | двоюродная сестра
племя́нник | nephew | 3
племя́нница | niece | 3
муж | husband | 1
жена́ | wife | 1
па́рень | guy; boyfriend | 1
де́вушка | young woman; girlfriend | 1
неве́ста | bride; fiancee | 3
жени́х | groom; fiance | 3
тёща | mother-in-law (wife's mother) | 3
свекро́вь | mother-in-law (husband's mother) | 3
тесть | father-in-law (wife's father) | 3
ро́дственник | relative | 3 | родственница
близнецы́ | twins | 3
сва́дьба | wedding | 3
жена́т | married (of a man) | 2
за́мужем | married (of a woman) | 3
разведённый | divorced | 3 | разведена
`);

  t('People', `
челове́к | person; human | 1
лю́ди | people | 1
мужчи́на | man | 1
же́нщина | woman | 1
ма́льчик | boy | 1
де́вочка | girl | 1
друг | friend | 1 | подруга
сосе́д | neighbour | 2 | соседка
гость | guest | 2
знако́мый | acquaintance | 3 | знакомая
взро́слый | adult | 3
стари́к | old man | 2
стару́шка | old woman | 3
молодёжь | young people; youth | 3
господи́н | gentleman; Mr | 3
госпожа́ | lady; Mrs | 3
и́мя | name (first name) | 1
фами́лия | surname | 2
во́зраст | age | 2
гру́ппа | group | 2
жизнь | life | 1
смерть | death | 3
`);

  t('Body', `
те́ло | body | 1
голова́ | head | 1
лицо́ | face | 1
глаз | eye | 1
нос | nose | 1
рот | mouth | 1
у́хо | ear | 1
зуб | tooth | 2
язы́к | tongue; language | 2
губа́ | lip | 3
во́лосы | hair | 1
ше́я | neck | 2
плечо́ | shoulder | 3
спина́ | back (body) | 2
грудь | chest; breast | 3
рука́ | hand; arm | 1
па́лец | finger; toe | 2
но́готь | nail (finger) | 3
ло́коть | elbow | 3
запя́стье | wrist | 3
нога́ | leg; foot | 1
коле́но | knee | 2
ступня́ | foot (sole) | 3
живо́т | belly; tummy | 2
желу́док | stomach | 3
се́рдце | heart | 2
кровь | blood | 3
кость | bone | 3
ко́жа | skin | 3
мы́шца | muscle | 3
мозг | brain | 3
го́рло | throat | 3
борода́ | beard | 3
усы́ | moustache | 3
бровь | eyebrow | 3
го́лос | voice | 2
лоб | forehead | 3
щека́ | cheek | 3
`);

  t('Health', `
здоро́вье | health | 1
врач | doctor | 1 | доктор
медсестра́ | nurse | 2 | медбрат
больни́ца | hospital | 1
апте́ка | pharmacy; chemist's | 2
зубно́й врач | dentist | 2 | стоматолог
больно́й | ill; sick | 1
здоро́вый | healthy | 3
боль | pain; ache | 2
головна́я боль | headache | 2
боле́ть | to be ill; to hurt | 2
температу́ра | temperature; fever | 2
ка́шель | cough | 2
просту́да | cold (illness) | 2
грипп | flu | 2
боле́знь | illness; disease | 3
ра́на | wound | 3
тра́вма | injury | 3
перело́м | fracture; broken bone | 3
лека́рство | medicine; medication | 2
табле́тка | pill; tablet | 3
реце́пт | prescription; recipe | 3
витами́н | vitamin | 3
приём | appointment (doctor) | 3
поликли́ника | clinic | 3
пацие́нт | patient | 3 | пациентка
ана́лиз | test (medical) | 3
у́кол | injection; shot | 3
пла́стырь | plaster; band-aid | 3
аллерги́я | allergy | 3
дие́та | diet | 3
ско́рая по́мощь | ambulance | 3 | скорая
ка́шлять | to cough | 3
лечи́ть | to treat; to cure | 3 | вылечить
дыша́ть | to breathe | 3
чу́вствовать себя́ | to feel (well, ill) | 2
умира́ть | to die | 3 | умереть
кури́ть | to smoke | 3
отдыха́ть | to rest | 2 | отдохнуть
сон | sleep; dream | 2
`);

  t('Food', `
еда́ | food | 1
хлеб | bread | 1
молоко́ | milk | 1
сыр | cheese | 1
ма́сло | butter; oil | 1
яйцо́ | egg | 1
мя́со | meat | 1
ку́рица | chicken | 1
ры́ба | fish | 1
говя́дина | beef | 2
свини́на | pork | 2
колбаса́ | sausage | 2
соси́ска | frankfurter; wiener | 3
ветчина́ | ham | 2
котле́та | cutlet; patty | 2
стейк | steak | 3
шашлы́к | kebab; shashlik | 3
креве́тка | shrimp; prawn | 3
лосо́сь | salmon | 3
икра́ | caviar | 3
сала́т | salad | 1
о́вощи | vegetables | 1
фру́кты | fruit | 1
я́блоко | apple | 1
гру́ша | pear | 2
бана́н | banana | 1
апельси́н | orange (fruit) | 1
лимо́н | lemon | 2
виногра́д | grapes | 2
клубни́ка | strawberry | 2
ви́шня | cherry | 2
сли́ва | plum | 3
пе́рсик | peach | 3
абрико́с | apricot | 3
анана́с | pineapple | 3
арбу́з | watermelon | 3
ды́ня | melon | 3
я́года | berry | 3
оре́х | nut | 3
карто́шка | potato | 1 | картофель
помидо́р | tomato | 1
огуре́ц | cucumber | 2
лук | onion | 2
чесно́к | garlic | 3
морко́вь | carrot | 2
капу́ста | cabbage | 2
пе́рец | pepper | 3
гриб | mushroom | 2
фасо́ль | beans | 3
горо́х | peas | 3
кукуру́за | corn; maize | 3
оли́вка | olive | 3
рис | rice | 1
макаро́ны | pasta | 1
мука́ | flour | 3
хло́пья | cereal; flakes | 3
суп | soup | 1
борщ | borscht | 2
ка́ша | porridge | 2
блины́ | pancakes | 2
пельме́ни | dumplings | 2
пиро́г | pie | 2
пирожо́к | small pie; pastry | 3
бу́лка | bun; roll | 2
бато́н | loaf (white bread) | 3
бутербро́д | sandwich | 1
пи́цца | pizza | 1
гамбу́ргер | hamburger | 2
торт | cake | 1
пече́нье | biscuit; cookie | 2
шокола́д | chocolate | 1
конфе́та | candy; sweet | 2
моро́женое | ice cream | 1
десе́рт | dessert | 2
са́хар | sugar | 1
соль | salt | 2
мёд | honey | 2
варе́нье | jam | 2
смета́на | sour cream | 2
творо́г | cottage cheese | 3
йо́гурт | yogurt | 2
кефи́р | kefir | 3
сли́вки | cream | 3
со́ус | sauce | 2
ке́тчуп | ketchup | 2
майоне́з | mayonnaise | 3
у́ксус | vinegar | 3
заку́ска | snack; starter | 3
`);

  t('Drinks', `
вода́ | water | 1
чай | tea | 1
ко́фе | coffee | 1
сок | juice | 1
пи́во | beer | 1
вино́ | wine | 1
во́дка | vodka | 2
напи́ток | drink | 2
лимона́д | lemonade; soda | 2
минера́льная вода́ | mineral water | 2 | минералка
газиро́вка | fizzy drink | 3
кака́о | cocoa; hot chocolate | 3
компо́т | compote; fruit drink | 3
квас | kvass | 3
кокте́йль | cocktail; milkshake | 3
шампа́нское | champagne | 3
лёд | ice | 2
`);

  t('Eating', `
за́втрак | breakfast | 1
обе́д | lunch | 1
у́жин | dinner; supper | 1
меню́ | menu | 1
официа́нт | waiter | 1 | официантка
счёт | bill; check | 1
ча́евые | tip (money) | 3
нож | knife | 1
ви́лка | fork | 1
ло́жка | spoon | 1
таре́лка | plate | 1
ча́шка | cup | 1
стака́н | glass (for drinking) | 1
буты́лка | bottle | 2
салфе́тка | napkin | 3
кастрю́ля | pot; saucepan | 3
сковорода́ | frying pan | 3
блю́до | dish | 2
по́рция | portion | 3
столо́вая | canteen; dining room | 3
вку́сный | tasty; delicious | 1
сла́дкий | sweet | 2
солёный | salty | 3
о́стрый | spicy; sharp | 3
го́рький | bitter | 3
ки́слый | sour | 3
голо́дный | hungry | 1
сы́тый | full (after eating) | 3
`);

  t('Home', `
дом | house; home | 1
кварти́ра | flat; apartment | 1
ко́мната | room | 1
ку́хня | kitchen | 1
спа́льня | bedroom | 1
ва́нная | bathroom | 1
туале́т | toilet | 1
гости́ная | living room | 1
коридо́р | hall; corridor | 2
балко́н | balcony | 2
сад | garden | 1
окно́ | window | 1
дверь | door | 1
пол | floor | 1
потоло́к | ceiling | 3
стена́ | wall | 2
кры́ша | roof | 3
эта́ж | storey; floor (level) | 2
ле́стница | stairs; ladder | 2
лифт | lift; elevator | 2
ключ | key | 1
гара́ж | garage | 2
подъе́зд | entrance (of a block of flats) | 3
а́дрес | address | 1
двор | yard; courtyard | 2
забо́р | fence | 3
да́ча | dacha; country house | 2
свет | light | 1
электри́чество | electricity | 3
газ | gas | 3
отопле́ние | heating | 3
убо́рка | cleaning | 3
му́сор | rubbish; garbage | 2
ремо́нт | repair; renovation | 3
аре́нда | rent | 3
хозя́ин | owner; host | 3 | хозяйка
до́ма | at home | 1
домо́й | home (direction) | 2
`);

  t('Furniture', `
ме́бель | furniture | 2
стол | table | 1
стул | chair | 1
кре́сло | armchair | 2
дива́н | sofa; couch | 1
крова́ть | bed | 1
шкаф | wardrobe; cupboard | 1
по́лка | shelf | 2
ла́мпа | lamp | 1
зе́ркало | mirror | 2
ковёр | carpet; rug | 2
занаве́ска | curtain | 3 | штора
карти́на | picture; painting | 2
телеви́зор | television; TV | 1
холоди́льник | fridge; refrigerator | 1
плита́ | cooker; stove | 2
духо́вка | oven | 3
микроволно́вка | microwave | 3
ча́йник | kettle; teapot | 2
стира́льная маши́на | washing machine | 2
посудомо́ечная маши́на | dishwasher | 3
посу́да | dishes | 2
ра́ковина | sink | 3
ва́нна | bath; bathtub | 2
душ | shower | 1
кран | tap; faucet | 3
полоте́нце | towel | 2
мы́ло | soap | 2
шампу́нь | shampoo | 3
зубна́я щётка | toothbrush | 2
расчёска | comb | 3
поду́шка | pillow; cushion | 2
одея́ло | blanket | 2
простыня́ | sheet (bed) | 3
ве́шалка | hanger; coat rack | 3
я́щик | drawer | 3
коро́бка | box | 2
утю́г | iron (for clothes) | 3
пылесо́с | vacuum cleaner | 3
ва́за | vase | 3
розе́тка | socket (electric) | 3
батаре́я | radiator; battery | 3
`);

  t('Clothes', `
оде́жда | clothes | 1
руба́шка | shirt | 1
футбо́лка | T-shirt | 1
брю́ки | trousers; pants | 1
джи́нсы | jeans | 1
ю́бка | skirt | 1
пла́тье | dress | 1
блу́зка | blouse | 3
сви́тер | sweater; jumper | 2
ку́ртка | jacket | 1
пальто́ | coat | 1
костю́м | suit | 2
ша́пка | hat (winter); cap | 1
шля́па | hat | 2
шарф | scarf | 2
перча́тки | gloves | 2
носки́ | socks | 1
ту́фли | shoes (dress shoes) | 1
боти́нки | ankle boots | 2
сапоги́ | boots | 2
кроссо́вки | trainers; sneakers | 1
та́почки | slippers | 2
о́бувь | footwear | 3
шо́рты | shorts | 2
ма́йка | vest; tank top | 3
трусы́ | underpants; knickers | 3
пижа́ма | pyjamas | 2
купа́льник | swimsuit | 3
реме́нь | belt | 2
га́лстук | tie | 2
су́мка | bag | 1
рюкза́к | backpack; rucksack | 2
кошелёк | wallet; purse | 2
зо́нтик | umbrella | 2 | зонт
очки́ | glasses (spectacles) | 2
кольцо́ | ring | 2
се́рьги | earrings | 3
ожере́лье | necklace | 3
карма́н | pocket | 2
пу́говица | button | 3
разме́р | size | 2
мо́да | fashion | 2
мо́дный | fashionable | 3
носи́ть | to wear; to carry (regularly) | 2
надева́ть | to put on (clothes) | 2 | надеть
снима́ть | to take off; to rent | 2 | снять
одева́ться | to get dressed | 2 | одеться
`);

  t('Colours', `
цвет | colour | 1
кра́сный | red | 1
си́ний | blue (dark) | 1
голубо́й | light blue | 1
зелёный | green | 1
жёлтый | yellow | 1
чёрный | black | 1
бе́лый | white | 1
се́рый | grey | 1
кори́чневый | brown | 1
ро́зовый | pink | 1
ора́нжевый | orange (colour) | 2
фиоле́товый | purple; violet | 2
све́тлый | light (colour); bright | 2
тёмный | dark | 2
золото́й | golden; gold | 3
сере́бряный | silver | 3
`);

  t('City', `
го́род | city; town | 1
у́лица | street | 1
пло́щадь | square | 2
центр | centre; center | 1
райо́н | district; area | 2
магази́н | shop; store | 1
ры́нок | market | 1
суперма́ркет | supermarket | 1
торго́вый центр | shopping centre; mall | 2
банк | bank | 1
по́чта | post office; mail | 1
рестора́н | restaurant | 1
кафе́ | cafe | 1
бар | bar | 2
гости́ница | hotel | 1 | отель
музе́й | museum | 1
теа́тр | theatre | 1
кино́ | cinema; movies | 1 | кинотеатр
библиоте́ка | library | 1
це́рковь | church | 2
собо́р | cathedral | 3
дворе́ц | palace | 3
кремль | kremlin; fortress | 3
па́мятник | monument | 3
ба́шня | tower | 3
фонта́н | fountain | 3
парк | park | 1
зоопа́рк | zoo | 2
стадио́н | stadium | 2
бассе́йн | swimming pool | 2
спортза́л | gym | 2
парикма́херская | hairdresser's | 3
кио́ск | kiosk | 3
заво́д | factory; plant | 3
зда́ние | building | 2
мост | bridge | 2
доро́га | road; way | 1
тротуа́р | pavement; sidewalk | 3
перекрёсток | crossroads; intersection | 3
светофо́р | traffic lights | 2
у́гол | corner | 2
поли́ция | police | 2
пешехо́д | pedestrian | 3
жи́тель | inhabitant; resident | 3 | жительница
при́город | suburb | 3
дере́вня | village | 2
ме́сто | place; seat | 1
`);

  t('Transport', `
тра́нспорт | transport | 2
маши́на | car; machine | 1 | автомобиль
авто́бус | bus | 1
тролле́йбус | trolleybus | 3
трамва́й | tram | 2
метро́ | metro; underground; subway | 1
по́езд | train | 1
электри́чка | suburban train | 3
самолёт | plane; aeroplane | 1
велосипе́д | bicycle; bike | 1
мотоци́кл | motorbike; motorcycle | 2
такси́ | taxi | 1
грузови́к | lorry; truck | 3
кора́бль | ship | 2
ло́дка | boat | 2
аэропо́рт | airport | 1
вокза́л | railway station | 1
ста́нция | station | 2
остано́вка | stop (bus, tram) | 1
платфо́рма | platform | 2
ваго́н | carriage; railway car | 3
порт | port; harbour | 3
биле́т | ticket | 1
води́тель | driver | 2
пассажи́р | passenger | 2
переса́дка | change (of train); transfer | 3
шоссе́ | highway; motorway | 3
про́бка | traffic jam; cork | 2
ава́рия | accident; crash | 3
бензи́н | petrol; gas (fuel) | 3
парко́вка | car park; parking | 2
права́ | driving licence | 3
ско́рость | speed | 2
колесо́ | wheel | 3
пешко́м | on foot | 1
е́хать | to go (by vehicle) | 1 | поехать
е́здить | to go (by vehicle, regularly) | 2
води́ть | to drive; to lead | 2
лете́ть | to fly | 2 | полететь
опа́здывать | to be late | 2 | опоздать
сади́ться | to sit down; to get on | 2 | сесть
выходи́ть | to go out; to get off | 2 | выйти
`);

  t('Travel', `
путеше́ствие | journey; travel | 1
пое́здка | trip | 2
о́тпуск | holiday; vacation | 1
кани́кулы | holidays (school) | 2
тури́ст | tourist | 1 | туристка
па́спорт | passport | 1
ви́за | visa | 2
чемода́н | suitcase | 1
бага́ж | luggage; baggage | 2
ка́рта | map; card | 1
гид | guide | 2
экску́рсия | tour; excursion | 2
достопримеча́тельность | sight; tourist attraction | 3
сувени́р | souvenir | 2
фотогра́фия | photo; photograph | 1 | фото
пляж | beach | 1
пала́тка | tent | 3
рейс | flight | 2
вы́лет | departure (flight) | 3
прилёт | arrival (flight) | 3
тамо́жня | customs | 3
вход | entrance | 1
вы́ход | exit; way out | 1
информа́ция | information | 2
о́чередь | queue; line | 2
за грани́цей | abroad | 2 | за рубежом
иностра́нец | foreigner | 3 | иностранка
путеше́ствовать | to travel | 1
брони́ровать | to book; to reserve | 2 | забронировать
посеща́ть | to visit | 2 | посетить
приезжа́ть | to arrive (by vehicle) | 2 | приехать
уезжа́ть | to leave (by vehicle) | 2 | уехать
фотографи́ровать | to take photos | 2 | сфотографировать
`);

  t('School', `
шко́ла | school | 1
учи́тель | teacher | 1 | учительница
учени́к | pupil; schoolchild | 1 | ученица
студе́нт | student | 1 | студентка
класс | class; classroom; grade | 1
уро́к | lesson | 1
дома́шнее зада́ние | homework | 1
экза́мен | exam | 1
контро́льная | test (at school) | 3
отме́тка | mark; grade | 2 | оценка
кни́га | book | 1
тетра́дь | notebook; exercise book | 1
ру́чка | pen; handle | 1
каранда́ш | pencil | 1
ла́стик | rubber; eraser | 2
лине́йка | ruler | 3
доска́ | board; blackboard | 2
па́рта | desk (at school) | 2
слова́рь | dictionary | 2
сло́во | word | 1
предложе́ние | sentence; offer | 2
вопро́с | question | 1
отве́т | answer | 1
оши́бка | mistake; error | 1
приме́р | example | 2
упражне́ние | exercise | 2
текст | text | 2
страни́ца | page | 1
бу́ква | letter (of the alphabet) | 2
матема́тика | maths; mathematics | 2
исто́рия | history; story | 2
геогра́фия | geography | 2
биоло́гия | biology | 3
фи́зика | physics | 3
хи́мия | chemistry | 3
литерату́ра | literature | 3
нау́ка | science | 2
зна́ние | knowledge | 3
переме́на | break (between lessons) | 3
университе́т | university | 1
институ́т | institute; college | 3
факульте́т | faculty | 3
курс | course | 2
ле́кция | lecture | 2
профе́ссор | professor | 3
дипло́м | degree; diploma | 3
учи́ться | to study (be a student); to learn | 1
изуча́ть | to study (a subject) | 2 | изучить
учи́ть | to learn (by heart); to teach | 2 | выучить
объясня́ть | to explain | 2 | объяснить
повторя́ть | to repeat; to revise | 2 | повторить
переводи́ть | to translate | 2 | перевести
сдава́ть | to take (an exam) | 3
`);

  t('Work', `
рабо́та | work; job | 1
профе́ссия | profession; occupation | 2
о́фис | office | 1
колле́га | colleague | 2
нача́льник | boss | 2 | начальница
компа́ния | company | 2 | фирма
би́знес | business | 2
клие́нт | client; customer | 2 | клиентка
прое́кт | project | 2
собра́ние | meeting | 2 | совещание
догово́р | contract; agreement | 3
зарпла́та | salary; wages | 2
о́пыт | experience | 3
резюме́ | CV; resume | 3
пе́нсия | pension; retirement | 3
инжене́р | engineer | 2
программи́ст | programmer | 2
юри́ст | lawyer | 3 | адвокат
продаве́ц | shop assistant; seller | 2 | продавщица
полице́йский | police officer | 2
пожа́рный | firefighter | 3
по́вар | cook; chef | 2
строи́тель | builder | 3
журнали́ст | journalist | 3 | журналистка
архите́ктор | architect | 3
бизнесме́н | businessman | 3
ме́неджер | manager | 2
секрета́рь | secretary | 3
актёр | actor | 2 | актриса
музыка́нт | musician | 3
худо́жник | artist; painter | 3 | художница
писа́тель | writer | 3 | писательница
фе́рмер | farmer | 3
рабо́чий | worker | 3
пенсионе́р | pensioner; retiree | 3 | пенсионерка
безрабо́тный | unemployed | 3
рабо́тать | to work | 1
зараба́тывать | to earn | 3 | заработать
`);

  t('Nature', `
приро́да | nature | 1
мо́ре | sea | 1
океа́н | ocean | 2
река́ | river | 1
о́зеро | lake | 1
гора́ | mountain | 1
холм | hill | 3
лес | forest; woods | 1
по́ле | field | 2
де́рево | tree | 1
цвето́к | flower | 1
ро́за | rose | 3
трава́ | grass | 2
лист | leaf; sheet (of paper) | 2
ка́мень | stone; rock | 2
песо́к | sand | 2
о́стров | island | 2
бе́рег | shore; bank (of a river) | 3
пусты́ня | desert | 3
пейза́ж | landscape | 3
не́бо | sky | 1
со́лнце | sun | 1
луна́ | moon | 2
звезда́ | star | 2
плане́та | planet | 3
земля́ | earth; land; ground | 2
мир | world; peace | 1
во́здух | air | 2
ого́нь | fire | 2
`);

  t('Weather', `
пого́да | weather | 1
дождь | rain | 1
снег | snow | 1
ве́тер | wind | 1
о́блако | cloud | 2 | туча
тума́н | fog | 2
гроза́ | thunderstorm | 3
гром | thunder | 3
мо́лния | lightning | 3
бу́ря | storm | 3
ра́дуга | rainbow | 3
жара́ | heat | 2
хо́лод | cold (weather) | 2
моро́з | frost | 2
тёплый | warm | 1
холо́дный | cold | 1
жа́ркий | hot (weather) | 1
со́лнечный | sunny | 1
дождли́вый | rainy | 2
о́блачный | cloudy | 2
ве́треный | windy | 2
мо́крый | wet | 2
сухо́й | dry | 2
прогно́з пого́ды | weather forecast | 2 | прогноз
гра́дус | degree (temperature) | 2
кли́мат | climate | 3
идёт дождь | it is raining | 1
идёт снег | it is snowing | 2
хо́лодно | it is cold | 1
жа́рко | it is hot | 1
тепло́ | it is warm; warmth | 2
`);

  t('Animals', `
живо́тное | animal | 1
соба́ка | dog | 1
ко́шка | cat | 1 | кот
пти́ца | bird | 1
ло́шадь | horse | 1
коро́ва | cow | 1
свинья́ | pig | 2
овца́ | sheep | 2
коза́ | goat | 3
пету́х | rooster; cock | 3
у́тка | duck | 2
мышь | mouse | 2
кры́са | rat | 3
медве́дь | bear | 1
волк | wolf | 2
лиса́ | fox | 2
за́яц | hare | 2
кро́лик | rabbit | 2
бе́лка | squirrel | 3
слон | elephant | 2
лев | lion | 2
тигр | tiger | 2
обезья́на | monkey | 2
жира́ф | giraffe | 3
змея́ | snake | 2
лягу́шка | frog | 3
черепа́ха | turtle; tortoise | 3
насеко́мое | insect | 3
му́ха | fly (insect) | 3
кома́р | mosquito | 3
пчела́ | bee | 3
ба́бочка | butterfly | 3
пау́к | spider | 3
кит | whale | 3
дельфи́н | dolphin | 3
аку́ла | shark | 3
попуга́й | parrot | 3
`);

  t('Shopping', `
де́ньги | money | 1
цена́ | price | 1
рубль | rouble | 1
копе́йка | kopeck | 3
до́ллар | dollar | 2
е́вро | euro | 2
дорого́й | expensive; dear | 1
дешёвый | cheap | 1
ски́дка | discount | 2
распрода́жа | sale | 2
ка́сса | checkout; cash desk | 2
чек | receipt | 2
сда́ча | change (money) | 2
нали́чные | cash | 2
креди́тная ка́рта | credit card | 2
поку́пка | purchase; shopping | 2
покупа́тель | customer; buyer | 2
това́р | goods; product | 3
паке́т | bag (plastic); packet | 2
корзи́на | basket | 3
теле́жка | trolley; cart | 3
витри́на | shop window | 3
приме́рочная | fitting room | 3
отде́л | department | 3
бу́лочная | bakery | 3
откры́то | open (of a shop) | 2
закры́то | closed (of a shop) | 2
беспла́тный | free (no cost) | 2
вы́бор | choice | 2
покупа́ть | to buy | 1 | купить
продава́ть | to sell | 1 | продать
плати́ть | to pay | 1 | заплатить
сто́ить | to cost | 1
выбира́ть | to choose | 2 | выбрать
ме́рить | to try on | 3 | примерить; померить
меня́ть | to change; to exchange | 2 | поменять
`);

  t('Feelings', `
чу́вство | feeling | 2
настрое́ние | mood | 2
счастли́вый | happy | 1
сча́стье | happiness | 2
рад | glad | 1 | рада
гру́стный | sad | 1
грусть | sadness | 3
дово́льный | pleased; satisfied | 2
уста́лый | tired | 1
серди́тый | angry | 2
споко́йный | calm | 2
не́рвный | nervous | 2
испу́ганный | scared; frightened | 3
удивлённый | surprised | 3
интере́сный | interesting | 1
ску́чный | boring | 2
ревни́вый | jealous | 3
одино́кий | lonely | 3
влюблённый | in love | 3
сты́дно | ashamed (it is shameful) | 3
любо́вь | love | 1
ра́дость | joy | 2
страх | fear | 2
наде́жда | hope | 3
улы́бка | smile | 2
смех | laughter | 3
слёзы | tears | 3
пробле́ма | problem | 1
нра́виться | to like (to be liked) | 1 | понравиться
ненави́деть | to hate | 2
боя́ться | to be afraid; to fear | 2
наде́яться | to hope | 2
волнова́ться | to worry; to be nervous | 2
пла́кать | to cry | 2 | заплакать
смея́ться | to laugh | 2 | засмеяться
улыба́ться | to smile | 2 | улыбнуться
серди́ться | to be angry | 3 | рассердиться
скуча́ть | to miss; to be bored | 3 | соскучиться
`);

  t('Technology', `
компью́тер | computer | 1
ноутбу́к | laptop | 1
телефо́н | telephone; phone | 1
моби́льный телефо́н | mobile phone; cell phone | 1 | мобильник
смартфо́н | smartphone | 2
планше́т | tablet (device) | 2
интерне́т | internet | 1
сайт | website | 2
электро́нная по́чта | email | 1 | имейл
сообще́ние | message | 1
письмо́ | letter (mail) | 1
приложе́ние | app; application | 2
програ́мма | program; programme | 2
файл | file | 2
паро́ль | password | 2
экра́н | screen | 2
клавиату́ра | keyboard | 3
мы́шка | mouse (computer) | 3
при́нтер | printer | 3
ка́мера | camera | 2 | фотоаппарат
ви́део | video | 2
ра́дио | radio | 2
на́ушники | headphones | 3
заря́дка | charger; exercises | 3
сеть | network | 3
социа́льные се́ти | social media | 2 | соцсети
звоно́к | call (phone); bell | 2
звони́ть | to call (on the phone); to phone | 1 | позвонить
нажима́ть | to press; to click | 3 | нажать
включа́ть | to turn on; to switch on | 2 | включить
выключа́ть | to turn off; to switch off | 2 | выключить
`);

  t('Hobbies', `
хо́бби | hobby | 2
спорт | sport | 1
футбо́л | football; soccer | 1
баскетбо́л | basketball | 2
те́ннис | tennis | 2
хокке́й | ice hockey | 2
пла́вание | swimming | 2
бег | running | 2
лы́жи | skis; skiing | 2
коньки́ | skates | 3
ша́хматы | chess | 2
трениро́вка | training; workout | 2
игра́ | game | 1
мяч | ball | 1
кома́нда | team | 2
матч | match (game) | 3
му́зыка | music | 1
пе́сня | song | 1
та́нец | dance | 2
гита́ра | guitar | 2
пиани́но | piano | 2
конце́рт | concert | 1
фильм | film; movie | 1
мультфи́льм | cartoon | 2
сериа́л | TV series | 2
рома́н | novel | 3
журна́л | magazine | 2
газе́та | newspaper | 1
вы́ставка | exhibition | 3
рыба́лка | fishing | 3
игру́шка | toy | 2
ку́кла | doll | 3
вечери́нка | party | 1
пода́рок | present; gift | 1
о́тдых | rest; relaxation | 2
свобо́дное вре́мя | free time | 2
игра́ть | to play | 1 | сыграть
петь | to sing | 1 | спеть
танцева́ть | to dance | 1 | станцевать
рисова́ть | to draw; to paint | 2 | нарисовать
пла́вать | to swim | 1
бе́гать | to run | 1
гуля́ть | to walk; to go for a walk | 1 | погулять
гото́вить | to cook; to prepare | 1 | приготовить
собира́ть | to collect; to gather | 3 | собрать
пра́здновать | to celebrate | 3 | отпраздновать
`);

  t('Countries', `
страна́ | country | 1
Росси́я | Russia | 1
А́нглия | England | 1
Великобрита́ния | Great Britain; UK | 2
Аме́рика | America; USA | 1 | США
Фра́нция | France | 1
Герма́ния | Germany | 1
Ита́лия | Italy | 1
Испа́ния | Spain | 1
Кита́й | China | 2
Япо́ния | Japan | 2
Украи́на | Ukraine | 2
Евро́па | Europe | 2
Москва́ | Moscow | 1
Санкт-Петербу́рг | St Petersburg | 2 | Петербург; Питер
ру́сский | Russian | 1 | русская
англи́йский | English | 1
америка́нский | American | 2
францу́зский | French | 1
неме́цкий | German | 1
италья́нский | Italian | 2
испа́нский | Spanish | 2
кита́йский | Chinese | 3
япо́нский | Japanese | 3
европе́йский | European | 3
иностра́нный | foreign | 2
столи́ца | capital (city) | 3
грани́ца | border | 3
флаг | flag | 3
`);

  t('Society', `
иде́я | idea | 1
пра́вда | truth | 1
ложь | lie (untruth) | 3
по́мощь | help | 1
вещь | thing | 1
де́ло | matter; affair | 2
причи́на | reason; cause | 2
мне́ние | opinion | 2
сове́т | advice; council | 3
реше́ние | decision; solution | 3
разгово́р | conversation | 2
шум | noise | 2
тишина́ | silence | 3
за́пах | smell | 3
тип | type; kind | 2
часть | part | 2
сторона́ | side | 3
результа́т | result | 3
ра́зница | difference | 3
возмо́жность | opportunity; chance | 3
план | plan | 2
пра́вило | rule | 2
привы́чка | habit | 3
то́чка | point; dot; full stop | 3
ли́ния | line | 3
у́ровень | level | 3
ситуа́ция | situation | 3
отноше́ния | relationship; relations | 3
дру́жба | friendship | 3
образова́ние | education | 3
большинство́ | majority; most | 3
приглаше́ние | invitation | 3
шу́тка | joke | 3
секре́т | secret | 3
опа́сность | danger | 3
безопа́сность | safety; security | 3
собы́тие | event | 2
но́вости | news | 1
культу́ра | culture | 2
тради́ция | tradition; custom | 3
рели́гия | religion | 3
Бог | God | 2
о́бщество | society | 3
наро́д | people (nation) | 3
населе́ние | population | 3
госуда́рство | state (country) | 3
прави́тельство | government | 3
президе́нт | president | 2
поли́тика | politics; policy | 3
вы́боры | elections | 3
зако́н | law | 3
пра́во | right (legal) | 3
свобо́да | freedom; liberty | 2
война́ | war | 2
а́рмия | army | 3
солда́т | soldier | 3
граждани́н | citizen | 3 | гражданка
престу́пник | criminal | 3
вор | thief | 3
суд | court | 3
эконо́мика | economy; economics | 3
эколо́гия | ecology; environment | 3
загрязне́ние | pollution | 3
кри́зис | crisis | 3
катастро́фа | disaster; catastrophe | 3
`);

  t('Adjectives', `
большо́й | big; large | 1
ма́ленький | small; little | 1
но́вый | new | 1
ста́рый | old | 1
кудря́вый | curly | 2
молодо́й | young | 1
хоро́ший | good | 1
плохо́й | bad | 1
краси́вый | beautiful; pretty | 1
некраси́вый | ugly | 2
высо́кий | tall; high | 1
ни́зкий | low; short (height) | 2
дли́нный | long | 1
коро́ткий | short | 1
до́лгий | long (time) | 3
широ́кий | wide; broad | 2
у́зкий | narrow | 2
то́лстый | fat; thick | 2
худо́й | thin; slim | 2
тяжёлый | heavy | 2
лёгкий | light (weight); easy | 1
тру́дный | difficult; hard | 1 | сложный
просто́й | simple | 2
бы́стрый | fast; quick | 1
ме́дленный | slow | 1
горя́чий | hot | 1
чи́стый | clean | 1
гря́зный | dirty | 1
по́лный | full | 2
пусто́й | empty | 2
откры́тый | open | 2
закры́тый | closed; shut | 2
бога́тый | rich | 2
бе́дный | poor | 2
ва́жный | important | 1
ну́жный | necessary; needed | 2
весёлый | cheerful; fun | 1
смешно́й | funny | 1
у́мный | clever; smart | 1
глу́пый | stupid; silly | 2
до́брый | kind | 1
злой | evil; mean | 2
ми́лый | nice; sweet (cute) | 2
прия́тный | pleasant | 2
ве́жливый | polite | 3
гру́бый | rude | 3
хра́брый | brave | 3
лени́вый | lazy | 2
серьёзный | serious | 2
ти́хий | quiet | 2
гро́мкий | loud | 2
си́льный | strong | 1
сла́бый | weak | 2
пра́вильный | correct; right | 1
непра́вильный | wrong | 2
пра́вый | right (side) | 2
ле́вый | left | 2
гото́вый | ready | 1
за́нятый | busy | 2
свобо́дный | free (not busy) | 2
изве́стный | famous; well-known | 2
люби́мый | favourite; beloved | 1
сле́дующий | next | 1
настоя́щий | real; present | 2
ра́зный | different | 2
одина́ковый | same; identical | 2
похо́жий | similar; alike | 3
обы́чный | usual; ordinary | 2
стра́нный | strange; odd | 2
норма́льный | normal | 2
гла́вный | main | 2
отли́чный | excellent | 2
прекра́сный | wonderful; beautiful | 2
ужа́сный | terrible; awful | 2
лу́чший | best; better | 2
ху́дший | worst; worse | 3
опа́сный | dangerous | 2
безопа́сный | safe | 3
стра́шный | scary; frightening | 2
возмо́жный | possible | 2
невозмо́жный | impossible | 3
бли́зкий | close; near | 2
далёкий | distant; far | 2
све́жий | fresh | 2
я́ркий | bright | 3
мя́гкий | soft | 3
твёрдый | hard (firm) | 3
кре́пкий | strong (of a drink); firm | 3
глубо́кий | deep | 3
кру́глый | round | 3
ста́рший | older; senior | 2
мла́дший | younger; junior | 2
ре́дкий | rare | 3
ча́стный | private | 3
о́бщий | common; shared | 3
по́здний | late | 3
совреме́нный | modern | 2
стари́нный | antique; old (of things) | 3
ую́тный | cosy; cozy | 3
живо́й | alive; lively | 3
мёртвый | dead | 3
чужо́й | someone else's; alien | 3
`);

  t('Verbs', `
быть | to be | 1
име́ть | to have (formal) | 3
есть | to eat | 1 | съесть
пить | to drink | 1 | выпить
де́лать | to do; to make | 1 | сделать
идти́ | to go (on foot); to walk | 1 | пойти
ходи́ть | to go (on foot, regularly) | 1
приходи́ть | to come | 1 | прийти
уходи́ть | to leave; to go away | 1 | уйти
входи́ть | to enter; to go in | 2 | войти
переходи́ть | to cross | 3 | перейти
подходи́ть | to approach; to suit | 3 | подойти
проходи́ть | to pass; to go through | 3 | пройти
возвраща́ться | to return; to come back | 1 | вернуться
мочь | to be able to; can | 1 | смочь
уме́ть | to know how to | 2
хоте́ть | to want | 1 | захотеть
до́лжен | must; to have to | 1 | должна
знать | to know | 1
говори́ть | to speak; to talk; to say | 1 | сказать
расска́зывать | to tell (a story) | 1 | рассказать
ви́деть | to see | 1 | увидеть
смотре́ть | to watch; to look at | 1 | посмотреть
слы́шать | to hear | 2 | услышать
слу́шать | to listen | 1 | послушать
чу́вствовать | to feel | 2 | почувствовать
дава́ть | to give | 1 | дать
брать | to take | 1 | взять
класть | to put (down flat) | 2 | положить
ста́вить | to put (upright); to place | 2 | поставить
нести́ | to carry (in hands) | 2
приноси́ть | to bring | 2 | принести
держа́ть | to hold; to keep | 2
жить | to live | 1
люби́ть | to love | 1
чита́ть | to read | 1 | прочитать
писа́ть | to write | 1 | написать
понима́ть | to understand | 1 | понять
ду́мать | to think | 1 | подумать
по́мнить | to remember | 2
вспомина́ть | to recall | 3 | вспомнить
забыва́ть | to forget | 2 | забыть
узнава́ть | to find out; to recognise | 2 | узнать
спра́шивать | to ask | 1 | спросить
отвеча́ть | to answer; to reply | 1 | ответить
проси́ть | to ask for; to request | 2 | попросить
помога́ть | to help | 1 | помочь
иска́ть | to look for; to search | 1
находи́ть | to find | 1 | найти
находи́ться | to be located | 3
теря́ть | to lose | 2 | потерять
открыва́ть | to open | 1 | открыть
закрыва́ть | to close; to shut | 1 | закрыть
начина́ть | to begin; to start | 1 | начать
зака́нчивать | to finish; to end | 2 | закончить
продолжа́ть | to continue; to go on | 2 | продолжить
ждать | to wait | 1 | подождать
сиде́ть | to sit (be seated) | 1
стоя́ть | to stand | 1
лежа́ть | to lie (be lying) | 2
спать | to sleep | 1
просыпа́ться | to wake up | 1 | проснуться
встава́ть | to get up; to stand up | 1 | встать
ложи́ться | to lie down; to go to bed | 2 | лечь
мыть | to wash | 2 | помыть; вымыть
мы́ться | to wash (oneself) | 2 | помыться
чи́стить | to clean; to brush | 2 | почистить
убира́ть | to tidy up | 2 | убрать
стира́ть | to do the laundry; to erase | 3 | постирать; стереть
гла́дить | to iron; to stroke | 3 | погладить
корми́ть | to feed | 3 | покормить
за́втракать | to have breakfast | 2 | позавтракать
обе́дать | to have lunch | 2 | пообедать
у́жинать | to have dinner | 2 | поужинать
ре́зать | to cut | 2 | порезать; разрезать
вари́ть | to boil; to cook | 3 | сварить
жа́рить | to fry | 3 | пожарить
зака́зывать | to order | 2 | заказать
пока́зывать | to show | 1 | показать
отправля́ть | to send | 2 | отправить; послать
получа́ть | to get; to receive | 1 | получить
звать | to call (someone over); to summon | 2 | позвать
называ́ться | to be called (named) | 2
приглаша́ть | to invite | 2 | пригласить
встреча́ть | to meet | 1 | встретить
знако́миться | to get acquainted | 3 | познакомиться
реша́ть | to decide; to solve | 2 | решить
про́бовать | to try; to taste | 2 | попробовать
стара́ться | to try hard; to make an effort | 2 | постараться
зна́чить | to mean | 2
ве́рить | to believe | 2 | поверить
каза́ться | to seem | 3 | показаться
жела́ть | to wish | 3 | пожелать
мечта́ть | to dream | 3
сове́товать | to advise | 3 | посоветовать
обеща́ть | to promise | 3 | пообещать
благодари́ть | to thank | 2 | поблагодарить
извиня́ться | to apologise | 2 | извиниться
целова́ть | to kiss | 3 | поцеловать
обнима́ть | to hug | 3 | обнять
соглаша́ться | to agree | 2 | согласиться
спо́рить | to argue | 3 | поспорить
ссо́риться | to quarrel | 3 | поссориться
дружи́ть | to be friends | 3
шути́ть | to joke | 3 | пошутить
болта́ть | to chat | 3 | поболтать
крича́ть | to shout | 3 | крикнуть
выи́грывать | to win | 2 | выиграть
прои́грывать | to lose (a game) | 3 | проиграть
расти́ | to grow | 2 | вырасти
станови́ться | to become | 2 | стать
случа́ться | to happen | 2 | случиться
остава́ться | to stay; to remain | 2 | остаться
оставля́ть | to leave (something) | 2 | оставить
переезжа́ть | to move (house) | 3 | переехать
спеши́ть | to hurry | 2 | поспешить
занима́ться | to do (sport, study) | 2
ката́ться | to ride (for fun) | 3 | покататься
пры́гать | to jump | 2 | прыгнуть
па́дать | to fall | 2 | упасть
броса́ть | to throw | 3 | бросить
лови́ть | to catch | 3 | поймать
поднима́ть | to lift; to pick up | 3 | поднять
тро́гать | to touch | 3 | потрогать
пря́тать | to hide | 3 | спрятать
стро́ить | to build | 3 | построить
чини́ть | to fix; to repair | 3 | починить
проверя́ть | to check | 2 | проверить
счита́ть | to count; to consider | 2 | посчитать
тра́тить | to spend (money) | 2 | потратить
проводи́ть | to spend (time) | 3 | провести
по́льзоваться | to use | 2 | воспользоваться
печа́тать | to print; to type | 3 | напечатать
ошиба́ться | to make a mistake | 2 | ошибиться
жа́ловаться | to complain | 3 | пожаловаться
интересова́ться | to be interested in | 3
привыка́ть | to get used to | 3 | привыкнуть
забо́титься | to take care of | 3 | позаботиться
спаса́ть | to save; to rescue | 3 | спасти
убива́ть | to kill | 3 | убить
меша́ть | to disturb; to stir | 3 | помешать
разреша́ть | to allow; to permit | 3 | разрешить
запреща́ть | to forbid | 3 | запретить
жени́ться | to marry (of a man) | 3
па́хнуть | to smell (of) | 3
`);

  t('Adverbs', `
о́чень | very | 1
хорошо́ | well; good | 1
пло́хо | badly | 1
бы́стро | quickly; fast | 1
ме́дленно | slowly | 1
здесь | here | 1 | тут
там | there | 1
сюда́ | here (direction) | 2
туда́ | there (direction) | 2
бли́зко | near; close | 2
ря́дом | nearby; next door | 2
далеко́ | far; far away | 1
впереди́ | ahead; in front | 3
сза́ди | behind (at the back) | 3
наверху́ | upstairs; above | 3
внизу́ | downstairs; below | 3
внутри́ | inside | 2
снару́жи | outside | 2
напра́во | to the right | 1
нале́во | to the left | 1
пря́мо | straight on; straight | 1
всегда́ | always | 1
никогда́ | never | 1
иногда́ | sometimes | 1
ча́сто | often | 1
ре́дко | rarely; seldom | 2
обы́чно | usually | 1
уже́ | already | 1
ещё | still; yet; more | 1
ещё не | not yet | 2
ско́ро | soon | 1
ра́но | early | 1
по́здно | late (adverb) | 1
ра́ньше | before; earlier | 1
пото́м | then; later | 1
тогда́ | then (at that time) | 2
сра́зу | at once; immediately | 2
вдруг | suddenly | 3
пря́мо сейча́с | right now | 2
снача́ла | at first; first | 2
наконе́ц | finally; at last | 2
до́лго | for a long time | 2
неда́вно | recently | 2
сно́ва | again | 1 | опять
ещё раз | once more | 2
то́же | also; too | 1 | также
то́лько | only; just | 1
не | not | 1
коне́чно | of course; certainly | 1
мо́жет быть | maybe; perhaps | 1
наве́рное | probably | 2
действи́тельно | really; indeed | 3
то́чно | for sure; exactly | 2
осо́бенно | especially | 3
почти́ | almost; nearly | 2
совсе́м | completely; quite | 2
сли́шком | too (excessively) | 2
вме́сте | together | 1
ти́хо | quietly | 2
гро́мко | loudly | 2
легко́ | easily; it is easy | 2
тру́дно | it is hard; with difficulty | 2
мо́жно | it is allowed; may | 1
нельзя́ | it is not allowed; must not | 1
ну́жно | it is necessary; need | 1 | надо
везде́ | everywhere | 2
нигде́ | nowhere | 2
где-то | somewhere | 3
кро́ме того́ | besides; moreover | 3
по кра́йней ме́ре | at least | 3
бо́лее и́ли ме́нее | more or less | 2
`);

  t('Prepositions', `
в | in; into | 1
на | on; onto | 1
под | under | 1
над | above; over | 2
за | behind; for | 2
пе́ред | in front of; before | 2
ме́жду | between | 2
о́коло | about (approximately); near | 2
с | with | 1
без | without | 1
для | for | 1
из | from; out of | 1
от | from (a person); away from | 2
до | until; up to; before | 2
по́сле | after | 1
че́рез | through; across; in (time) | 2
к | to; towards | 1
у | at; by (someone's place) | 2
о | about (a topic) | 2 | об
про | about (colloquial) | 3
по | along; by; on | 2
вме́сто | instead of | 3
кро́ме | except | 3
напро́тив | opposite | 3
ми́мо | past (going by) | 3
вокру́г | around | 3
среди́ | among | 3
про́тив | against | 3
из-за́ | because of; from behind | 3
`);

  t('Conjunctions', `
и | and | 1
а | and (contrast); whereas | 1
но | but | 1
и́ли | or | 1
потому́ что | because | 1
поэ́тому | so; therefore | 1
е́сли | if | 1
что́бы | in order to; so that | 2
хотя́ | although | 2
ли | whether | 3
как бу́дто | as if | 3
зато́ | but then; on the other hand | 3
так как | since; as | 3
ина́че | otherwise | 3
`);

  t('Question words', `
что | what; that (conjunction) | 1
кто | who | 1
где | where | 1
куда́ | where to | 1
отку́да | where from | 2
когда́ | when | 1
почему́ | why | 1
заче́м | what for | 2
как | how | 1
ско́лько | how much; how many | 1
како́й | which; what kind of | 1
чей | whose | 2
кото́рый | which (one) | 3
`);

  t('Pronouns', `
я | I | 1
ты | you (informal, one person) | 1
вы | you (formal or plural) | 1
он | he | 1
она́ | she | 1
оно́ | it | 2
мы | we | 1
они́ | they | 1
меня́ | me | 1
тебя́ | you (object, informal) | 1
его́ | him; his | 1
её | her; hers | 1
нас | us | 2
вас | you (object, formal or plural) | 2
их | them; their | 2
мне | to me | 2
тебе́ | to you | 2
себя́ | oneself; myself | 3
мой | my; mine | 1 | моя; моё; мои
твой | your (informal) | 1 | твоя; твоё; твои
наш | our; ours | 1 | наша; наше; наши
ваш | your (formal or plural) | 1 | ваша; ваше; ваши
свой | one's own | 3 | своя; своё
э́тот | this | 1 | эта; эти
тот | that | 1 | та; те
э́то | this is; it is | 1
тако́й | such; so | 2
весь | whole; all (the) | 2 | вся
всё | everything; all | 1
все | everyone; everybody | 1
ка́ждый | each; every | 1
друго́й | other; another; different | 1
сам | myself (emphatic); himself | 3 | сама
о́ба | both | 3 | обе
что-то | something | 1
кто-то | someone; somebody | 1
что-нибу́дь | anything | 3
кто-нибу́дь | anybody; anyone | 3
како́й-то | some (kind of) | 3
ничего́ | nothing | 1
никто́ | nobody; no one | 1
никако́й | none; no (not any) | 2
любо́й | any | 2
не́сколько | several; a few | 2
`);

  t('Quantities', `
мно́го | a lot; much; many | 1
ма́ло | little; few | 1
немно́го | a little; a bit | 1 | чуть-чуть
бо́льше | more | 1
ме́ньше | less; fewer | 1
доста́точно | enough | 2
сли́шком мно́го | too much; too many | 2
так | like this; so | 1
сто́лько | so much; so many | 3
коли́чество | quantity; amount | 2
кусо́к | piece; slice | 2
шту́ка | piece (item); thing (counted) | 3
вес | weight | 3
рост | height | 3
грамм | gram | 3
килогра́мм | kilogram | 2 | кило
литр | litre | 2
метр | metre | 2
сантиме́тр | centimetre | 3
киломе́тр | kilometre | 2
`);

  t('Phrases', `
да | yes | 1
нет | no | 1
приве́т | hello; hi | 1
здра́вствуйте | hello (formal) | 1 | здравствуй
до свида́ния | goodbye | 1
пока́ | bye; while; until | 1
до́брое у́тро | good morning | 1
до́брый день | good afternoon; good day | 1
до́брый ве́чер | good evening | 1
споко́йной но́чи | good night | 1
спаси́бо | thank you; thanks | 1
большо́е спаси́бо | thank you very much | 1
пожа́луйста | please; you're welcome | 1
не́ за что | don't mention it | 2
извини́те | excuse me; sorry | 1 | извини
прости́те | forgive me; I'm sorry | 2 | прости
ла́дно | OK; all right | 1
как дела́ | how are you; how are things | 1
как тебя́ зову́т | what is your name | 1 | как вас зовут
меня́ зову́т | my name is | 1
о́чень прия́тно | pleased to meet you | 1
добро́ пожа́ловать | welcome | 2
поздравля́ю | congratulations | 2
с днём рожде́ния | happy birthday | 1
с Но́вым го́дом | happy New Year | 1
счастли́вого пути́ | have a good trip | 2
уда́чи | good luck | 2
прия́тного аппети́та | enjoy your meal | 2
ничего́ стра́шного | it doesn't matter; never mind | 2
я не зна́ю | I don't know | 1
я не понима́ю | I don't understand | 1
я ду́маю | I think | 2
мне нра́вится | I like (it) | 1
я хочу́ | I want | 1
у меня́ есть | I have | 1
ско́лько сто́ит | how much does it cost | 1
кото́рый час | what time is it | 1 | сколько времени
как сказа́ть | how do you say | 2
жаль | what a pity; pity | 2 | как жаль
отли́чно | great; excellent (adverb) | 2
дава́й | let's; come on | 2 | давайте
алло́ | hello (on the phone) | 2
слу́шай | listen; hey | 3 | слушайте
ну | well (filler) | 3
помоги́те | help (shout) | 3 | помоги
`);

  // A word that looks like its English meaning (телефон, такси, проблема) is an easy one, whatever its textbook level:
  // it is guessed at sight. Its transliteration is compared with its own meaning, so false friends do not count.
  (function () {
    const plain = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/'/g, '').toLowerCase().replace(/\(.*?\)/g, '').trim(); };
    const same = function (s) { return s.replace(/ph/g, 'f').replace(/th/g, 't').replace(/kh/g, 'h').replace(/qu/g, 'k').replace(/ck/g, 'k').replace(/x/g, 'ks').replace(/c/g, 'k').replace(/z/g, 's').replace(/w/g, 'v').replace(/y/g, 'i').replace(/(.)\1/g, '$1'); };
    const ru = function (s) { return same(plain(s).replace(/tsiya$/, 'tion').replace(/siya$/, 'sion').replace(/iya$/, 'y').replace(/(yy|iy|oy)$/, '').replace(/(ovat|irovat)$/, '').replace(/i?ya$/, 'a')).replace(/[aoei]$/, ''); };
    const en = function (s) { return same(plain(s).replace(/^to /, '').replace(/^(the|a|an) /, '').replace(/ous$/, '')).replace(/e$/, ''); };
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
    const not = { 'щека': 1, 'домой': 1, 'холод': 1, 'аренда': 1, 'шестой': 1, 'свежий': 1 };   // alike by chance only
    list.forEach(function (w) {
      if (w.diff <= 1 || not[w.de]) return;
      const a = ru(w.tr);
      if (a.length < 3) return;
      const near = w.en.some(function (m) {
        const b = en(m);
        if (b.indexOf(' ') >= 0 && a.indexOf(' ') < 0) return false;
        return ed(a, b) / Math.max(a.length, b.length) <= 0.42;
      });
      if (near) { w.diff = 1; w.alike = true; }
    });
  })();

  root.WORDS_RU = list;
  if (typeof module !== 'undefined' && module.exports) module.exports = list;
})(typeof self !== 'undefined' ? self : this);
