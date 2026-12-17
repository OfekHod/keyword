// KeyWord, Polish course: the vocabulary, A1 up to A2, for an English speaker.
// One line per word:  Polish | English meanings (";" between them, the main one first) | difficulty 1-3 | other accepted answers (";" between them)
// Polish has no articles: art is always ''. A noun is written in the nominative singular (or plural, if it has no singular: drzwi, spodnie),
// an adjective in the masculine nominative singular, a verb as its imperfective infinitive (robić, czytać).
// The other accepted answers are the perfective partner of a verb (zrobić for robić), the feminine of a person (nauczycielka)
// and common variants (dziś for dzisiaj).
// Each word becomes { id, de, art, en, lvl, topic, diff, deAlt }: de is the Polish word, art is ''.
// Check the list with: node pl-check.js
(function (root) {
  const list = [], ids = {};
  function parts(s) { return s ? s.split(';').map(function (x) { return x.trim(); }).filter(Boolean) : []; }
  function t(topic, text) {
    text.trim().split('\n').forEach(function (line) {
      const p = line.split('|').map(function (s) { return s.trim(); });
      const de = p[0], en = parts(p[1]);
      const w = { id: de, de: de, art: '', en: en, lvl: 'A2', topic: topic, diff: +p[2], deAlt: parts(p[3]) };
      if (p.length < 3 || p.length > 4) w.fields = p.length;   // a wrong number of fields: pl-check.js reports it
      if (ids[w.id]) w.id = de + '~' + en[0];   // two words written alike
      ids[w.id] = true;
      list.push(w);
    });
  }

  t('Numbers', `
zero | zero | 1
jeden | one | 1 | jedna; jedno
dwa | two | 1 | dwie
trzy | three | 1
cztery | four | 1
pięć | five | 1
sześć | six | 1
siedem | seven | 1
osiem | eight | 1
dziewięć | nine | 1
dziesięć | ten | 1
jedenaście | eleven | 1
dwanaście | twelve | 1
trzynaście | thirteen | 2
czternaście | fourteen | 2
piętnaście | fifteen | 2
szesnaście | sixteen | 2
siedemnaście | seventeen | 2
osiemnaście | eighteen | 2
dziewiętnaście | nineteen | 2
dwadzieścia | twenty | 1
dwadzieścia jeden | twenty-one | 2
trzydzieści | thirty | 2
czterdzieści | forty | 2
pięćdziesiąt | fifty | 2
sześćdziesiąt | sixty | 2
siedemdziesiąt | seventy | 2
osiemdziesiąt | eighty | 2
dziewięćdziesiąt | ninety | 2
sto | hundred | 1
dwieście | two hundred | 3
tysiąc | thousand | 1
milion | million | 3
pierwszy | first | 1
drugi | second (order) | 1
trzeci | third | 2
czwarty | fourth | 2
piąty | fifth | 2
szósty | sixth | 3
ostatni | last | 2
numer | number (of a house, a phone) | 1
liczba | number (amount, figure) | 2
połowa | half | 2
para | pair; couple | 2
procent | percent | 2
raz | once; time (occasion) | 2
dwa razy | twice | 2
`);

  t('Time', `
poniedziałek | Monday | 1
wtorek | Tuesday | 1
środa | Wednesday | 1
czwartek | Thursday | 1
piątek | Friday | 1
sobota | Saturday | 1
niedziela | Sunday | 1
styczeń | January | 1
luty | February | 1
marzec | March | 1
kwiecień | April | 1
maj | May | 1
czerwiec | June | 1
lipiec | July | 1
sierpień | August | 1
wrzesień | September | 1
październik | October | 1
listopad | November | 1
grudzień | December | 1
wiosna | spring | 1
lato | summer | 1
jesień | autumn; fall | 1
zima | winter | 1
pora roku | season | 3
dzień | day | 1
tydzień | week | 1
miesiąc | month | 1
rok | year | 1
godzina | hour; o'clock | 1
minuta | minute | 1
sekunda | second (time) | 2
chwila | moment; while | 1
wiek | century; age | 3
data | date (calendar) | 2
weekend | weekend | 1
rano | morning; in the morning | 1 | ranek
przedpołudnie | late morning; forenoon | 3
popołudnie | afternoon | 1
wieczór | evening | 1
noc | night | 1
dzisiaj | today | 1 | dziś
jutro | tomorrow | 1
wczoraj | yesterday | 1
pojutrze | the day after tomorrow | 3
przedwczoraj | the day before yesterday | 3
wczoraj wieczorem | last night | 3
dziś wieczorem | tonight | 2 | dzisiaj wieczorem
teraz | now | 1
zegar | clock | 1
zegarek | watch (on the wrist) | 1
kalendarz | calendar | 2
urodziny | birthday | 1
imieniny | name day | 3
przeszłość | past | 3
przyszłość | future | 3
początek | beginning; start | 1
koniec | end | 1
rozkład jazdy | timetable (transport) | 3
Boże Narodzenie | Christmas | 2 | Gwiazdka
Wigilia | Christmas Eve | 2
Wielkanoc | Easter | 3
pół godziny | half an hour | 2
kwadrans | quarter of an hour | 3
`);

  t('Family', `
rodzina | family | 1
ojciec | father | 1
matka | mother | 1
rodzice | parents | 1
tata | dad | 1 | tato
mama | mum; mom | 1
syn | son | 1
córka | daughter | 1
dzieci | children; kids | 1
brat | brother | 1
siostra | sister | 1
rodzeństwo | siblings; brothers and sisters | 2
dziadek | grandfather | 1
babcia | grandmother; granny | 1 | babka
dziadkowie | grandparents | 2
wnuk | grandson | 2
wnuczka | granddaughter | 2
wujek | uncle | 1 | stryj; wuj
ciocia | aunt | 1 | ciotka
kuzyn | cousin | 2 | kuzynka
siostrzeniec | nephew | 3 | bratanek
siostrzenica | niece | 3 | bratanica
mąż | husband | 1
żona | wife | 1
narzeczony | fiance | 3 | narzeczona
partner | partner | 2 | partnerka
teść | father-in-law | 3
teściowa | mother-in-law | 3
szwagier | brother-in-law | 3
szwagierka | sister-in-law | 3
krewny | relative | 3 | krewna
niemowlę | baby | 2 | dzidziuś; bobas
ślub | wedding | 2
wesele | wedding party; wedding reception | 3
żonaty | married (of a man) | 2 | zamężna
kawaler | bachelor; single man | 3 | panna
rozwiedziony | divorced | 3 | rozwiedziona
`);

  t('People', `
osoba | person | 1
ludzie | people | 1
mężczyzna | man | 1
kobieta | woman | 1
dziecko | child | 1
chłopiec | boy | 1
dziewczynka | girl (child) | 1
chłopak | boy (young man); boyfriend; guy | 1
dziewczyna | girl (young woman); girlfriend | 1
przyjaciel | friend (close) | 1 | przyjaciółka
kolega | friend; mate; colleague | 1 | koleżanka
pan | Mr; sir; gentleman | 1
pani | Mrs; madam; lady | 1
sąsiad | neighbour | 1 | sąsiadka
dorosły | adult; grown-up | 3 | dorosła
imię | first name; name | 1
nazwisko | surname | 2
życie | life | 1
śmierć | death | 3
grupa | group | 2
`);

  t('Body', `
ciało | body | 1
głowa | head | 1
twarz | face | 1
oko | eye | 1 | oczy
nos | nose | 1
usta | mouth | 1
ucho | ear | 1 | uszy
ząb | tooth | 1 | zęby
warga | lip | 3
włosy | hair | 1
szyja | neck | 2
ramię | shoulder | 3
plecy | back (body) | 1
klatka piersiowa | chest | 3
ręka | hand; arm | 1
dłoń | palm (of the hand); hand | 3
palec | finger; toe | 1
paznokieć | nail (finger) | 3
łokieć | elbow | 3
nadgarstek | wrist | 3
noga | leg | 1
kolano | knee | 2
stopa | foot | 2
kostka | ankle | 3
brzuch | belly; tummy; stomach | 1
żołądek | stomach (organ) | 3
serce | heart | 1
krew | blood | 3
kość | bone | 3
skóra | skin; leather | 3
mięsień | muscle | 3
mózg | brain | 3
gardło | throat | 3
broda | beard; chin | 3
wąsy | moustache | 3
głos | voice | 2
czoło | forehead | 3
policzek | cheek | 3
`);

  t('Health', `
zdrowie | health | 1
lekarz | doctor | 1 | lekarka; doktor
pielęgniarka | nurse | 2 | pielęgniarz
szpital | hospital | 1
apteka | pharmacy; chemist's | 1
dentysta | dentist | 2 | dentystka
chory | ill; sick | 1
zdrowy | healthy | 2
ból | pain; ache | 1
boleć | to hurt; to ache | 2
gorączka | fever; temperature (fever) | 2
kaszel | cough | 2
przeziębienie | cold (illness) | 2
katar | runny nose | 3
grypa | flu | 2
choroba | illness; disease | 3
rana | wound; injury | 3
lek | medicine; medication | 2 | lekarstwo
tabletka | pill; tablet | 2
recepta | prescription | 3
wizyta | appointment; visit | 3
karetka | ambulance | 3 | ambulans
pogotowie | emergency service | 3
wypadek | accident | 2
alergia | allergy | 3
ból głowy | headache | 2
w ciąży | pregnant | 3
plaster | plaster (sticking); band-aid | 3
krem | cream (for skin) | 2
operacja | operation | 3
szczepionka | vaccine | 3
ubezpieczenie | insurance | 3
termometr | thermometer | 3
leczyć | to treat; to cure | 3 | wyleczyć
kaszleć | to cough | 3
czuć się | to feel (well, ill) | 2 | poczuć się
opiekować się | to look after; to take care of | 3 | zaopiekować się
odpoczywać | to rest | 2 | odpocząć
stres | stress | 3
`);

  t('Food', `
jedzenie | food | 1
chleb | bread | 1
bułka | bread roll; bun | 1
ryż | rice | 1
makaron | pasta; noodles | 1
mięso | meat | 1
ryba | fish | 1
kurczak | chicken | 1
jajko | egg | 1 | jajo
ser | cheese | 1
owoc | fruit | 1 | owoce
warzywa | vegetables | 1 | warzywo
jabłko | apple | 1
pomarańcza | orange (fruit) | 1
banan | banana | 1
truskawka | strawberry | 1
winogrono | grape | 2 | winogrona
cytryna | lemon | 1
gruszka | pear | 2
brzoskwinia | peach | 2
arbuz | watermelon | 2
ananas | pineapple | 2
wiśnia | cherry (sour cherry) | 3 | czereśnia
śliwka | plum | 3
pomidor | tomato | 1
ziemniak | potato | 1 | kartofel
cebula | onion | 1
czosnek | garlic | 2
marchew | carrot | 2 | marchewka
sałata | lettuce | 2
ogórek | cucumber | 2
papryka | pepper (vegetable) | 3
pieprz | pepper (spice) | 3
kapusta | cabbage | 2
burak | beetroot | 3 | buraki
fasola | beans | 3
groszek | peas | 3
grzyb | mushroom | 2 | grzyby
kukurydza | corn; maize | 3
oliwka | olive | 3
olej | oil | 2
oliwa | olive oil | 3
sól | salt | 1
cukier | sugar | 1
masło | butter | 1
dżem | jam | 2
miód | honey | 2
mąka | flour | 3
szynka | ham | 2
kiełbasa | sausage | 2
wieprzowina | pork | 3
wołowina | beef | 3
kotlet | cutlet; chop | 2
stek | steak | 3
hamburger | hamburger; burger | 2
owoce morza | seafood | 3
tuńczyk | tuna | 3
zupa | soup | 1
barszcz | beetroot soup; borscht | 2
żurek | sour rye soup | 3
bigos | hunter's stew | 3
pierogi | dumplings | 1
sałatka | salad | 2
kanapka | sandwich | 1
omlet | omelette | 2
pizza | pizza | 1
frytki | chips; fries | 2
chipsy | crisps | 3
jogurt | yoghurt; yogurt | 2
twaróg | cottage cheese; curd cheese | 3
lody | ice cream | 1
czekolada | chocolate | 1
ciasto | cake; dough | 1
tort | gateau; layer cake | 3
ciastko | biscuit; cookie; pastry | 2
pączek | doughnut | 2
cukierek | sweet (candy) | 3
deser | dessert | 2
śmietana | cream (dairy); sour cream | 3
sos | sauce | 3
orzech | nut; walnut | 3
płatki | cereal; flakes | 2 | płatki śniadaniowe
tost | toast | 2
kawałek | piece | 2
smak | flavour; taste | 3
składnik | ingredient | 3
głód | hunger | 2
pragnienie | thirst | 3
głodny | hungry | 1
spragniony | thirsty | 2
pyszny | delicious | 1
smaczny | tasty | 2
słodki | sweet | 1
słony | salty | 2
gorzki | bitter | 3
ostry | spicy; hot (spicy); sharp | 2
surowy | raw | 3
smażony | fried | 3
wegetariański | vegetarian | 2
`);

  t('Drinks', `
napój | drink | 1
woda | water | 1
mleko | milk | 1
kawa | coffee | 1
herbata | tea | 1
sok | juice | 1
wino | wine | 1
piwo | beer | 1
wódka | vodka | 2
napój gazowany | fizzy drink; soft drink | 3
woda gazowana | sparkling water | 2 | woda z gazem
woda niegazowana | still water | 2 | woda bez gazu
kawa z mlekiem | white coffee; latte | 2
czerwone wino | red wine | 2
białe wino | white wine | 2
alkohol | alcohol | 3
kompot | fruit drink (homemade) | 3
butelka | bottle | 1
puszka | tin; can | 3
`);

  t('Eating', `
śniadanie | breakfast | 1
obiad | lunch; dinner (main midday meal) | 1
kolacja | supper; dinner (evening meal) | 1
posiłek | meal | 2
restauracja | restaurant | 1
bar | bar; pub | 1
kawiarnia | cafe; coffee shop | 1
kelner | waiter | 1 | kelnerka
kucharz | cook; chef | 3 | kucharka
karta dań | menu | 2 | menu; karta
danie | dish; course | 2
talerz | plate | 1
szklanka | glass (for drinking) | 1
filiżanka | cup | 2
kubek | mug | 1
kieliszek | wine glass; shot glass | 3
widelec | fork | 1
nóż | knife | 1
łyżka | spoon | 1
łyżeczka | teaspoon | 2
serwetka | napkin | 3
patelnia | frying pan | 3
garnek | pot (for cooking); saucepan | 3
piekarnik | oven | 3
kuchenka | cooker; stove | 3
mikrofalówka | microwave | 3
lodówka | fridge | 1
rachunek | bill; account | 1
napiwek | tip (money) | 3
rezerwacja | reservation; booking | 3
`);

  t('Home', `
dom | house; home | 1
mieszkanie | flat (home); apartment | 1
budynek | building | 2
blok | block of flats | 2
pokój | room; peace | 1
sypialnia | bedroom | 2
kuchnia | kitchen; cuisine | 1
salon | living room | 2 | pokój dzienny
jadalnia | dining room | 3
łazienka | bathroom | 1
toaleta | toilet | 1 | ubikacja
korytarz | corridor; hallway | 2
przedpokój | entrance hall | 3
wejście | entrance; way in | 1
drzwi | door | 1
okno | window | 1
ściana | wall (of a room, a building) | 1
sufit | ceiling | 3
dach | roof | 2
podłoga | floor (of a room) | 1
schody | stairs | 1
winda | lift; elevator | 2
balkon | balcony | 2
taras | terrace | 2
ogród | garden | 1
garaż | garage | 2
piwnica | basement; cellar | 3
podwórko | yard; courtyard | 3 | podwórze
klucz | key | 1
dzwonek | doorbell; bell | 3
piętro | floor (storey) | 2
czynsz | rent | 3
wynajmować | to rent; to let | 3 | wynająć
przeprowadzać się | to move house | 3 | przeprowadzić się
adres | address | 2
ogrzewanie | heating | 3
klimatyzacja | air conditioning | 3
światło | light | 1
prąd | electricity; current | 3
kran | tap; faucet | 3
właściciel | owner; landlord | 3 | właścicielka
śmieci | rubbish; trash | 2
`);

  t('Furniture', `
mebel | piece of furniture | 3 | meble
stół | table | 1
krzesło | chair | 1
łóżko | bed | 1
kanapa | sofa; couch | 1 | sofa
fotel | armchair | 2
szafa | wardrobe | 1
szafka | cupboard; cabinet | 2
półka | shelf | 2
szuflada | drawer | 3
biurko | desk | 1
lampa | lamp | 1
lustro | mirror | 1
dywan | carpet; rug | 3
zasłona | curtain | 3 | firanka
obraz | painting; picture | 2
poduszka | pillow; cushion | 3
koc | blanket | 3
kołdra | duvet; quilt | 3
prześcieradło | sheet (bed) | 3
prysznic | shower | 1
wanna | bathtub | 3
umywalka | washbasin | 3
zlew | sink (kitchen) | 3
ręcznik | towel | 1
mydło | soap | 1
szampon | shampoo | 2
szczoteczka do zębów | toothbrush | 2
pasta do zębów | toothpaste | 3
grzebień | comb | 3
szczotka | brush | 3
pralka | washing machine | 2
zmywarka | dishwasher | 3
żelazko | iron (for clothes) | 3
odkurzacz | vacuum cleaner | 3
żarówka | light bulb | 3
gniazdko | socket | 3
telewizor | television; TV | 1 | telewizja
radio | radio | 1
pudełko | box | 2
torba | bag | 1
rzecz | thing | 1
nożyczki | scissors | 3
budzik | alarm clock | 3
narzędzie | tool | 3
`);

  t('Clothes', `
ubranie | clothes | 1 | ubrania
koszula | shirt | 1
koszulka | T-shirt | 1
spodnie | trousers; pants | 1
dżinsy | jeans | 2 | jeansy
szorty | shorts | 2 | krótkie spodenki
spódnica | skirt | 1
sukienka | dress | 1
sweter | jumper; sweater | 2
kurtka | jacket | 1
płaszcz | coat | 1
garnitur | suit | 3
krawat | tie | 3
buty | shoes | 1 | but
adidasy | trainers; sneakers | 2 | trampki
kapcie | slippers | 3
kozaki | boots (high) | 3
sandały | sandals | 3
skarpetki | socks | 2 | skarpety
bielizna | underwear | 3
piżama | pyjamas | 2
strój kąpielowy | swimsuit | 3
kapelusz | hat | 2
czapka | cap; woolly hat | 1
szalik | scarf | 2
rękawiczki | gloves | 2
pasek | belt | 3
torebka | handbag | 2
plecak | backpack; rucksack | 1
okulary | glasses | 1
okulary przeciwsłoneczne | sunglasses | 2
kieszeń | pocket | 3
guzik | button | 3
zamek błyskawiczny | zip; zipper | 3
rozmiar | size | 2
moda | fashion | 2
pierścionek | ring | 3
naszyjnik | necklace | 3
kolczyki | earrings | 3
bransoletka | bracelet | 3
bawełna | cotton | 3
wełna | wool | 3
zakładać | to put on (clothes) | 2 | założyć
zdejmować | to take off (clothes) | 3 | zdjąć
ubierać się | to get dressed | 2 | ubrać się
przebierać się | to get changed | 3 | przebrać się
`);

  t('Colours', `
kolor | colour | 1
czerwony | red | 1
niebieski | blue | 1
zielony | green | 1
żółty | yellow | 1
czarny | black | 1
biały | white | 1
szary | grey | 1
brązowy | brown | 1
pomarańczowy | orange (colour) | 1
różowy | pink | 1
fioletowy | purple; violet | 2
granatowy | navy blue | 3
beżowy | beige | 3
srebrny | silver | 3
jasny | light (colour); bright | 1
ciemny | dark | 1
kolorowy | colourful | 2
`);

  t('City', `
miasto | city; town | 1
wieś | village; countryside | 1
dzielnica | district; neighbourhood | 2
osiedle | housing estate | 3
centrum | centre | 1
ulica | street | 1
aleja | avenue | 3
plac | square (in a town) | 1
rynek | market square; main square | 2
róg | corner (street) | 2
światła | traffic lights | 2 | sygnalizacja świetlna
chodnik | pavement; sidewalk | 3
przejście dla pieszych | pedestrian crossing; zebra crossing | 3 | pasy
skrzyżowanie | crossroads; junction | 3
rondo | roundabout | 3
most | bridge | 1
park | park | 1
targ | market | 2 | bazar
supermarket | supermarket | 1
sklep | shop; store | 1
centrum handlowe | shopping centre; mall | 2 | galeria
bank | bank | 1
ławka | bench | 2
poczta | post office; post | 2
kościół | church | 1
katedra | cathedral | 3
muzeum | museum | 2
kino | cinema | 1
teatr | theatre | 2
biblioteka | library | 1
księgarnia | bookshop | 2
ratusz | town hall | 3
komisariat | police station | 3
policja | police | 1
policjant | police officer | 2 | policjantka
parking | car park; parking | 2
stacja benzynowa | petrol station; gas station | 3
fontanna | fountain | 3
pomnik | monument; statue | 3
zamek | castle | 2
wieża | tower | 3
stadion | stadium | 2
basen | swimming pool | 1
siłownia | gym | 2
piekarnia | bakery | 2
sklep mięsny | butcher's | 3
warzywniak | greengrocer's | 3
strefa | zone | 3
miejsce | place; seat | 1
okolica | area; surroundings | 3
przedmieście | suburbs; outskirts | 3 | przedmieścia
plakat | poster | 3
znak | sign | 3
klub | club; nightclub | 2
`);

  t('Transport', `
transport | transport | 3
samochód | car | 1 | auto
autobus | bus | 1
pociąg | train | 1
metro | underground; metro | 1
samolot | plane | 1
statek | ship | 2
łódź | boat | 2 | łódka
rower | bicycle; bike | 1
motocykl | motorbike | 2 | motor
taksówka | taxi | 1
tramwaj | tram | 1
ciężarówka | lorry; truck | 2
dworzec | station (railway, bus) | 1
stacja | station (stop on a line) | 2
przystanek | stop (bus, tram) | 1
lotnisko | airport | 1
port | port; harbour | 3
peron | platform (train) | 3
bilet | ticket | 1
bilet powrotny | return ticket | 3
kierowca | driver | 1
pasażer | passenger | 3 | pasażerka
pieszy | pedestrian | 3
siedzenie | seat (in a vehicle) | 3
koło | wheel; circle | 3
silnik | engine | 3
benzyna | petrol; gas | 2
ruch | traffic; movement | 3
korek | traffic jam; cork | 3
autostrada | motorway | 3
droga | road; way | 1
ścieżka | path | 3
prawo jazdy | driving licence | 3
mandat | fine (penalty) | 3
opóźnienie | delay | 3
wyjście | exit; way out | 2
odjazd | departure | 3
przyjazd | arrival | 2
lot | flight | 2
prowadzić | to drive; to lead | 2 | poprowadzić
parkować | to park | 2 | zaparkować
wsiadać | to get on; to get in | 3 | wsiąść
wysiadać | to get off; to get out | 3 | wysiąść
przesiadać się | to change (trains, buses) | 3 | przesiąść się
kask | helmet | 3
prędkość | speed | 3
pieszo | on foot | 2 | na piechotę
`);

  t('Travel', `
podróż | journey; travel | 1
wycieczka | trip; excursion | 1
wakacje | holidays; vacation | 1
urlop | leave (from work); time off | 3
turysta | tourist | 2 | turystka
hotel | hotel | 1
nocleg | accommodation; place to stay | 3
walizka | suitcase | 1
bagaż | luggage | 2
paszport | passport | 2
dowód osobisty | identity card | 3 | dowód
mapa | map | 1
przewodnik | guide; guidebook | 3 | przewodniczka
plaża | beach | 1
wybrzeże | coast | 3
wyspa | island | 1
recepcja | reception | 3
pamiątka | souvenir | 3
pocztówka | postcard | 3 | kartka pocztowa
zdjęcie | photo; picture | 1 | fotografia
aparat | camera | 2 | aparat fotograficzny
namiot | tent | 3
cel | destination; goal | 3
informacja turystyczna | tourist information | 3
ulotka | leaflet; brochure | 3
podróżować | to travel | 1
zwiedzać | to visit (a place); to go sightseeing | 2 | zwiedzić
odwiedzać | to visit (a person) | 2 | odwiedzić
rezerwować | to book; to reserve | 2 | zarezerwować
zostawać | to stay; to remain | 2 | zostać
gubić się | to get lost | 3 | zgubić się
północ | north; midnight | 2
południe | south; noon; midday | 2
wschód | east; sunrise | 3
zachód | west; sunset | 3
w prawo | right (to the right) | 1 | na prawo
w lewo | left (to the left) | 1 | na lewo
prosto | straight (ahead) | 1
krajobraz | landscape; scenery | 3
widok | view | 3
kilometr | kilometre | 2
krem do opalania | sun cream; sunscreen | 3
`);

  t('School', `
szkoła | school | 1
liceum | secondary school; high school | 2
uniwersytet | university | 1 | uczelnia
klasa | class; classroom; year (at school) | 1
lekcja | lesson | 1
nauczyciel | teacher | 1 | nauczycielka
profesor | professor | 3 | profesorka
student | student | 1 | studentka
uczeń | pupil; schoolchild | 1 | uczennica
dyrektor | headteacher; director; manager | 3 | dyrektorka
książka | book | 1
zeszyt | notebook; exercise book | 1
długopis | pen | 1
ołówek | pencil | 1
gumka | rubber; eraser | 2
linijka | ruler | 2
papier | paper | 1
kartka | sheet (of paper); card | 2
tablica | board; blackboard | 2
słownik | dictionary | 2
strona | page; side | 1
słowo | word | 1
zdanie | sentence; opinion | 2
litera | letter (of the alphabet) | 2
alfabet | alphabet | 3
tekst | text | 2
pytanie | question | 1
odpowiedź | answer | 1
przykład | example | 1
ćwiczenie | exercise | 1
praca domowa | homework | 1 | zadanie domowe
egzamin | exam | 1
test | test | 2
ocena | mark; grade | 1
błąd | mistake; error | 1
przedmiot | subject (school); object | 3
matematyka | maths; mathematics | 2
historia | history; story | 2
geografia | geography | 3
biologia | biology | 3
fizyka | physics | 3
chemia | chemistry | 3
nauka | science; learning | 2
sztuka | art; play (theatre) | 2
język | language; tongue | 1
gramatyka | grammar | 3
słownictwo | vocabulary | 3
znaczenie | meaning | 3
kurs | course | 2
temat | topic; subject | 3
przerwa | break | 1
notatki | notes | 3 | notatka
zdawać | to take (an exam) | 3
powtarzać | to repeat; to revise | 2 | powtórzyć
tłumaczyć | to translate; to explain | 3 | przetłumaczyć
`);

  t('Work', `
praca | work; job | 1
biuro | office | 1
firma | company; firm | 2
fabryka | factory | 2
szef | boss | 1 | szefowa
pracownik | employee; worker | 3 | pracownica
pensja | salary; wages | 3 | wypłata
spotkanie | meeting | 2 | zebranie
rozmowa kwalifikacyjna | job interview | 3
zawód | profession; occupation | 3
klient | customer; client | 2 | klientka
doświadczenie | experience | 3
bezrobocie | unemployment | 3
zadanie | task | 3
sukces | success | 3
emeryt | pensioner; retired person | 3 | emerytka
zajęty | busy | 2
zarabiać | to earn | 3 | zarobić
prawnik | lawyer | 2 | prawniczka
inżynier | engineer | 2
dziennikarz | journalist | 3 | dziennikarka
pisarz | writer | 2 | pisarka
aktor | actor | 2 | aktorka
piosenkarz | singer | 2 | piosenkarka
artysta | artist | 2 | artystka
naukowiec | scientist | 3
sekretarka | secretary | 3 | sekretarz
sprzedawca | shop assistant; seller | 3 | sprzedawczyni
kasjer | cashier | 3 | kasjerka
fryzjer | hairdresser | 2 | fryzjerka
rolnik | farmer | 3 | rolniczka
strażak | firefighter | 2
pilot | pilot | 3
mechanik | mechanic | 3
hydraulik | plumber | 3
taksówkarz | taxi driver | 3
weterynarz | vet | 3
biznesmen | businessman | 3 | przedsiębiorca
programista | programmer | 2 | programistka
informatyk | IT specialist | 3
listonosz | postman | 3 | listonoszka
żołnierz | soldier | 3
`);

  t('Nature', `
przyroda | nature | 3 | natura
morze | sea | 1
rzeka | river | 1
jezioro | lake | 1
góra | mountain | 1 | góry
wzgórze | hill | 3
las | forest; wood | 1
pustynia | desert | 3
pole | field | 2
ziemia | earth; land; ground | 2
świat | world | 1
planeta | planet | 3
kosmos | space (outer) | 3
księżyc | moon | 1
gwiazda | star | 1
drzewo | tree | 1
kwiat | flower | 1
liść | leaf | 2
trawa | grass | 1
kamień | stone | 2
piasek | sand | 2
ogień | fire | 2
powietrze | air | 2
fala | wave | 3
gospodarstwo | farm | 3 | farma
środowisko | environment | 3
energia | energy | 3
złoto | gold | 3
drewno | wood (material) | 3
plastik | plastic | 3
szkło | glass (material) | 3
`);

  t('Weather', `
pogoda | weather | 1
klimat | climate | 3
słońce | sun | 1
deszcz | rain | 1
śnieg | snow | 1
wiatr | wind | 1
chmura | cloud | 1
burza | storm | 2
mgła | fog | 3
lód | ice | 2
mróz | frost | 3
tęcza | rainbow | 3
niebo | sky; heaven | 1
temperatura | temperature | 2
stopień | degree; step | 3
upał | heat; heatwave | 3
parasol | umbrella | 1 | parasolka
padać | to fall (rain, snow) | 2
pada deszcz | it is raining | 1 | pada
pada śnieg | it is snowing | 2
pochmurny | cloudy | 2
słoneczny | sunny | 2
wilgotny | humid; damp | 3
suchy | dry | 2
mokry | wet | 2
chłodny | cool; chilly | 3
jest gorąco | it is hot (weather) | 1
jest zimno | it is cold (weather) | 1
jest ciepło | it is warm | 1
świeci słońce | the sun is shining; it is sunny | 2
wieje wiatr | it is windy | 2
jest ładna pogoda | the weather is nice | 2 | jest ładnie
jest brzydka pogoda | the weather is bad | 2 | jest brzydko
`);

  t('Animals', `
zwierzę | animal | 1
zwierzę domowe | pet | 3 | zwierzątko
pies | dog | 1
kot | cat | 1
ptak | bird | 1
rybka | little fish; goldfish | 2
koń | horse | 1
krowa | cow | 1
świnia | pig | 1
owca | sheep | 1
koza | goat | 3
byk | bull | 3
królik | rabbit | 1
mysz | mouse | 1
kura | hen | 2
kogut | rooster; cock | 3
kaczka | duck | 1
lew | lion | 1
tygrys | tiger | 2
słoń | elephant | 2
małpa | monkey | 2
niedźwiedź | bear | 2
wilk | wolf | 3
lis | fox | 3
wiewiórka | squirrel | 3
bocian | stork | 3
sowa | owl | 3
wąż | snake | 3
żaba | frog | 3
żółw | turtle; tortoise | 3
delfin | dolphin | 3
owad | insect | 3
mucha | fly | 2
komar | mosquito | 3
pszczoła | bee | 3
pająk | spider | 3
motyl | butterfly | 3
skrzydło | wing | 3
ogon | tail | 3
dziki | wild | 3
`);

  t('Shopping', `
zakupy | shopping | 1
pieniądze | money | 1
cena | price | 1
złoty | zloty (Polish currency); golden | 1
grosz | grosz (1/100 of a zloty); penny | 2
euro | euro | 1
moneta | coin | 3
karta | card | 1
karta kredytowa | credit card | 2
gotówka | cash | 1
reszta | change (money); rest (remainder) | 2
bankomat | cash machine; ATM | 2
paragon | receipt | 3
zniżka | discount | 3 | rabat
wyprzedaż | sale (reductions) | 3
promocja | special offer; promotion | 2
prezent | present; gift | 1
produkt | product | 3
kilogram | kilogram; kilo | 1 | kilo
gram | gram | 2
dekagram | ten grams | 3 | deko
litr | litre | 2
paczka | packet; parcel | 2
lista | list | 2
kasa | till; checkout | 2
koszyk | basket | 3
wózek | trolley; cart | 3
przymierzalnia | fitting room | 3
tani | cheap | 1
drogi | expensive; dear | 1
darmowy | free (no cost) | 2 | za darmo
bogaty | rich | 1
biedny | poor | 1
otwarty | open | 1
zamknięty | closed | 1
kosztować | to cost | 1
płacić | to pay | 1 | zapłacić
kupować | to buy | 1 | kupić
sprzedawać | to sell | 1 | sprzedać
wydawać | to spend (money) | 2 | wydać
oszczędzać | to save (money) | 3 | zaoszczędzić
zwracać | to give back; to return | 3 | zwrócić
pożyczać | to lend; to borrow | 3 | pożyczyć
`);

  t('Feelings', `
miłość | love | 1
radość | joy | 1
szczęście | happiness; luck | 2
strach | fear | 1
złość | anger | 3
nadzieja | hope | 3
niespodzianka | surprise | 2
wstyd | shame; embarrassment | 3
sen | dream; sleep | 2
pocałunek | kiss | 2 | buziak
uścisk | hug | 3
szczęśliwy | happy | 1
zadowolony | pleased; satisfied | 2
smutny | sad | 1
wesoły | cheerful; merry | 2
zdenerwowany | upset; nervous; annoyed | 2
wściekły | furious | 3
spokojny | calm; quiet | 1
zmartwiony | worried | 2
przestraszony | scared; frightened | 3
zaskoczony | surprised | 3
zmęczony | tired | 1
znudzony | bored | 2
dumny | proud | 3
zakochany | in love | 3
samotny | lonely | 2
nieśmiały | shy | 3
zazdrosny | jealous | 3
śpiący | sleepy | 2
śmiać się | to laugh | 1 | zaśmiać się
płakać | to cry | 1 | zapłakać
uśmiechać się | to smile | 2 | uśmiechnąć się
nienawidzić | to hate | 3 | znienawidzić
martwić się | to worry | 3 | zmartwić się
bawić się | to play (as children do); to have fun | 2 | pobawić się
tęsknić | to miss (someone) | 3 | zatęsknić
bać się | to be afraid | 1
cieszyć się | to be glad; to look forward to | 3 | ucieszyć się
denerwować się | to get nervous; to get upset | 3 | zdenerwować się
jest mi zimno | I am cold | 2
jest mi gorąco | I am hot | 2
mieć rację | to be right | 3
spieszyć się | to be in a hurry; to hurry | 3 | śpieszyć się; pospieszyć się
`);

  t('Technology', `
komputer | computer | 1
laptop | laptop | 1
komórka | mobile phone | 1 | telefon komórkowy
telefon | telephone; phone | 1
tablet | tablet (computer) | 2
ekran | screen | 2
klawiatura | keyboard | 2
myszka | mouse (computer) | 2
drukarka | printer | 3
ładowarka | charger | 3
bateria | battery | 3
słuchawki | headphones; earphones | 3
internet | internet | 1
wifi | wifi | 2 | wi-fi
sieć | network; net | 3
media społecznościowe | social media | 3
strona internetowa | website | 2
link | link | 3
e-mail | email | 1 | mejl; email
wiadomość | message | 1
SMS | text message | 2 | esemes
hasło | password; slogan | 3
plik | file | 3
program | program; programme | 2
aplikacja | app; application | 2 | apka
gra komputerowa | video game; computer game | 2
wideo | video | 2
połączenie | call (phone); connection | 3
numer telefonu | phone number | 2
maszyna | machine | 3
online | online | 2 | w sieci
pobierać | to download | 3 | pobrać; ściągać; ściągnąć
wysyłać | to send | 2 | wysłać
dostawać | to get; to receive | 2 | dostać
drukować | to print | 3 | wydrukować
ładować | to charge (a battery); to load | 3 | naładować
klikać | to click | 3 | kliknąć
`);

  t('Hobbies', `
czas wolny | free time | 2 | wolny czas
hobby | hobby | 1
sport | sport | 1
piłka nożna | football; soccer | 1
koszykówka | basketball | 2
siatkówka | volleyball | 3
tenis | tennis | 2
pływanie | swimming | 2
taniec | dance; dancing | 2
piłka | ball | 1
mecz | match (game) | 2
drużyna | team | 2
zespół | band (music); group | 2
zawodnik | player (sport) | 2 | zawodniczka; gracz
trener | coach; trainer | 3 | trenerka
bramka | goal (in sport) | 2 | gol
wyścig | race | 3
nagroda | prize; award | 3
muzyka | music | 1
piosenka | song | 1
koncert | concert | 2
instrument | instrument | 3
gitara | guitar | 2
pianino | piano | 2 | fortepian
film | film; movie | 1
serial | series (TV) | 2
powieść | novel | 3
bajka | fairy tale; cartoon | 3
gazeta | newspaper | 1
czasopismo | magazine | 3 | magazyn
wiadomości | news | 2
reklama | advert; advertisement | 3
gra | game | 1
zabawka | toy | 1
szachy | chess | 3
rysunek | drawing | 2
impreza | party | 1 | przyjęcie
spacer | walk; stroll | 1
wędkowanie | fishing | 3
tańczyć | to dance | 1 | zatańczyć
śpiewać | to sing | 1 | zaśpiewać
pływać | to swim | 1 | popływać
rysować | to draw | 1 | narysować
malować | to paint | 1 | namalować
jeździć na nartach | to ski | 3
jeździć na rowerze | to cycle; to ride a bike | 2
spacerować | to go for a walk; to stroll | 2 | iść na spacer
uprawiać sport | to do sport | 3
`);

  t('Countries', `
kraj | country | 1
Polska | Poland | 1
Anglia | England | 1
Wielka Brytania | Great Britain; United Kingdom; UK | 2
Stany Zjednoczone | United States; USA | 1 | USA; Ameryka
Niemcy | Germany | 1
Francja | France | 1
Hiszpania | Spain | 1
Włochy | Italy | 1
Ukraina | Ukraine | 2
Czechy | Czech Republic; Czechia | 2
Rosja | Russia | 2
Chiny | China | 2
Europa | Europe | 2
Warszawa | Warsaw | 1
Kraków | Krakow; Cracow | 1
polski | Polish | 1
angielski | English | 1
niemiecki | German | 1
francuski | French | 1
hiszpański | Spanish | 1
włoski | Italian | 2
rosyjski | Russian | 2
ukraiński | Ukrainian | 2
chiński | Chinese | 3
europejski | European | 3
Polak | Pole (Polish man) | 2 | Polka
cudzoziemiec | foreigner | 3 | cudzoziemka; obcokrajowiec
za granicą | abroad | 2 | za granicę
narodowość | nationality | 3
granica | border | 3
flaga | flag | 3
stolica | capital (city) | 3
region | region | 3
międzynarodowy | international | 3
`);

  t('Society', `
pomysł | idea | 1
problem | problem | 1
rozwiązanie | solution | 3
powód | reason | 1
prawda | truth | 1
kłamstwo | lie | 3
kultura | culture | 3
rząd | government; row | 3
prawo | law; right (entitlement) | 3
wojna | war | 3
wolność | freedom; liberty | 3
zwyczaj | custom; habit | 3
opinia | opinion | 2
rada | advice; piece of advice | 3
pomoc | help | 1
przysługa | favour | 3
wina | fault; blame | 3
niebezpieczeństwo | danger | 3
bezpieczeństwo | safety; security | 3
informacja | information | 2
kształt | shape | 3
sposób | way (of doing); manner | 1
rodzaj | type; kind | 2 | typ
część | part | 1
bok | side | 3
wynik | result; score | 3
różnica | difference | 3
szansa | chance; opportunity | 2 | okazja
plan | plan | 2
decyzja | decision | 3
rozmowa | conversation; talk | 1
cisza | silence; quiet | 3
hałas | noise | 2
zapach | smell | 3
punkt | point; dot | 3
linia | line | 3
poziom | level | 3
sytuacja | situation | 3
związek | relationship; union | 3
przyjaźń | friendship | 3
edukacja | education | 3
większość | majority; most | 3
złodziej | thief | 3 | złodziejka
zaproszenie | invitation | 3
odwiedziny | visit (to someone) | 3
żart | joke | 2 | dowcip
tajemnica | secret; mystery | 3 | sekret
religia | religion | 3
polityka | politics; policy | 3
społeczeństwo | society | 3
państwo | state (nation); you (formal, several people) | 3
`);

  t('Adjectives', `
dobry | good | 1
zły | bad; angry | 1
duży | big; large | 1
kręcony | curly | 2
wielki | huge; great | 2
mały | small; little | 1
wysoki | tall; high | 1
niski | short (height); low | 1
długi | long | 1
krótki | short (length) | 1
gruby | fat; thick | 1
chudy | thin; skinny | 2
szczupły | slim | 2
przystojny | handsome; good-looking | 2
ładny | pretty; nice | 1
brzydki | ugly | 1
piękny | beautiful | 1
młody | young | 1
stary | old | 1
starszy | older; elderly | 1
nowy | new | 1
dawny | former; of old | 3
nowoczesny | modern | 2
łatwy | easy | 1
trudny | difficult; hard | 1
ważny | important | 1
ciekawy | interesting; curious | 1 | interesujący
nudny | boring | 1
zabawny | fun; amusing | 2
śmieszny | funny | 1
miły | nice (person); kind | 1
sympatyczny | likeable; friendly | 2
uprzejmy | polite; courteous | 3
przyjemny | pleasant | 2
niesympatyczny | unfriendly; unpleasant | 3
inteligentny | intelligent | 1
mądry | wise; clever | 2 | bystry
głupi | stupid; silly | 1
pracowity | hard-working | 3
leniwy | lazy | 1
poważny | serious | 1
hojny | generous | 3
odważny | brave | 3
czuły | affectionate; tender | 3
silny | strong | 1
słaby | weak | 1
szybki | fast; quick | 1
wolny | free (not busy, not taken); slow | 1
powolny | slow | 2
gorący | hot | 1
zimny | cold | 1
ciepły | warm | 1
czysty | clean | 1
brudny | dirty | 1
pełny | full | 1 | pełen
pusty | empty | 1
wygodny | comfortable | 2
twardy | hard (not soft) | 2
miękki | soft | 2
ciężki | heavy | 1
lekki | light (weight) | 1
szeroki | wide | 3
wąski | narrow | 3
głęboki | deep | 3
okrągły | round | 3
cichy | quiet (not loud) | 1
głośny | loud; noisy | 1
możliwy | possible | 1
niemożliwy | impossible | 2
potrzebny | necessary; needed | 2
bezpieczny | safe | 2
pewny | sure; certain | 2 | pewien
niebezpieczny | dangerous | 2
poprawny | correct; right | 2 | prawidłowy
fałszywy | false; fake | 3
prawdziwy | true; real | 2
taki sam | the same; identical | 2
inny | different; other | 1
podobny | similar | 2
normalny | normal | 1
dziwny | strange; weird | 1
rzadki | rare | 3
specjalny | special | 2
typowy | typical | 3
sławny | famous | 2 | znany
elegancki | elegant; smart | 3
idealny | perfect; ideal | 2
świetny | great; excellent | 1
wspaniały | wonderful; magnificent | 2
fantastyczny | fantastic | 2
doskonały | excellent; superb | 3
niesamowity | incredible; amazing | 3
okropny | awful; horrible | 2 | straszny
ulubiony | favourite | 1
lepszy | better | 1
najlepszy | best | 1
gorszy | worse | 2
następny | next | 1 | kolejny
główny | main | 3
jedyny | only (the one and only); unique | 3
prosty | simple; straight | 1
skomplikowany | complicated | 3
przydatny | useful | 3 | użyteczny
zepsuty | broken | 2
żywy | alive; lively | 3
martwy | dead | 3
pilny | urgent; diligent | 3
gotowy | ready | 1
prywatny | private | 3
publiczny | public | 3
`);

  t('Verbs', `
być | to be | 1
mieć | to have | 1
musieć | to have to; must | 1
móc | can; to be able to | 1
chcieć | to want | 1
wiedzieć | to know (a fact) | 1
znać | to know (a person, a place) | 1
umieć | to know how to; can (a skill) | 2 | potrafić
robić | to do; to make | 1 | zrobić
iść | to go (on foot); to walk | 1 | pójść
chodzić | to go (on foot, regularly); to walk about | 1
jechać | to go (by vehicle); to ride | 1 | pojechać
jeździć | to go (by vehicle, regularly); to drive about | 2
przychodzić | to come (on foot) | 1 | przyjść
przyjeżdżać | to come (by vehicle); to arrive | 2 | przyjechać
mówić | to speak; to say | 1 | powiedzieć
rozmawiać | to talk; to chat | 1 | porozmawiać
widzieć | to see | 1 | zobaczyć
patrzeć | to look (at) | 1 | popatrzeć; spojrzeć
oglądać | to watch | 1 | obejrzeć
słyszeć | to hear | 1 | usłyszeć
słuchać | to listen | 1 | posłuchać
dawać | to give | 1 | dać
kłaść | to put (lay down) | 2 | położyć
brać | to take | 1 | wziąć
nosić | to carry; to wear | 1
przynosić | to bring | 1 | przynieść
jeść | to eat | 1 | zjeść
pić | to drink | 1 | wypić
gotować | to cook | 1 | ugotować
przygotowywać | to prepare | 2 | przygotować
mieszkać | to live (reside) | 1
żyć | to live (be alive) | 1
pracować | to work | 1
uczyć się | to learn; to study | 1 | nauczyć się
studiować | to study (at university) | 2
uczyć | to teach | 1 | nauczyć
czytać | to read | 1 | przeczytać
pisać | to write | 1 | napisać
rozumieć | to understand | 1 | zrozumieć
myśleć | to think | 1 | pomyśleć
wierzyć | to believe | 2 | uwierzyć
pytać | to ask (a question) | 1 | zapytać
odpowiadać | to answer; to reply | 1 | odpowiedzieć
prosić | to ask for; to request | 1 | poprosić
potrzebować | to need | 1
lubić | to like | 1 | polubić
kochać | to love | 1 | pokochać
woleć | to prefer | 2
podobać się | to be pleasing; to appeal to | 3 | spodobać się
dzwonić | to call (phone); to ring | 1 | zadzwonić
nazywać się | to be called | 1
wychodzić | to go out; to leave | 1 | wyjść
wchodzić | to enter; to go in | 1 | wejść
wracać | to return; to come back | 1 | wrócić
spędzać | to spend (time) | 2 | spędzić
zostawiać | to leave (behind) | 3 | zostawić
otwierać | to open | 1 | otworzyć
zamykać | to close; to shut | 1 | zamknąć
zaczynać | to start; to begin | 1 | zacząć
kończyć | to finish; to end | 1 | skończyć
czekać | to wait | 1 | poczekać; zaczekać
mieć nadzieję | to hope | 3
szukać | to look for | 1 | poszukać
znajdować | to find | 1 | znaleźć
gubić | to lose (a thing) | 2 | zgubić
wygrywać | to win | 2 | wygrać
przegrywać | to lose (a game) | 3 | przegrać
grać | to play (a game, an instrument) | 1 | zagrać
spać | to sleep | 1
budzić się | to wake up | 2 | obudzić się
wstawać | to get up | 1 | wstać
kłaść się spać | to go to bed | 2 | położyć się spać; iść spać
brać prysznic | to have a shower | 2 | wziąć prysznic
kąpać się | to have a bath; to bathe | 2 | wykąpać się
myć | to wash | 1 | umyć
myć się | to wash oneself | 2 | umyć się
sprzątać | to clean; to tidy up | 1 | posprzątać
siadać | to sit down | 2 | usiąść
siedzieć | to sit; to be sitting | 1
stać | to stand | 1
leżeć | to lie (be lying down) | 3
biegać | to run | 1 | biec; pobiec
skakać | to jump | 3 | skoczyć
spadać | to fall | 3 | spaść; upadać; upaść
latać | to fly | 3 | lecieć
przechodzić | to cross; to go through | 2 | przejść
skręcać | to turn | 2 | skręcić
używać | to use | 1 | użyć
pomagać | to help | 1 | pomóc
zmieniać | to change | 1 | zmienić
próbować | to try; to taste | 1 | spróbować
starać się | to try hard; to make an effort | 3 | postarać się
pamiętać | to remember | 1 | zapamiętać
zapominać | to forget | 1 | zapomnieć
czuć | to feel; to smell | 2 | poczuć
wydawać się | to seem | 3
rodzić się | to be born | 3 | urodzić się
umierać | to die | 1 | umrzeć
rosnąć | to grow | 3 | urosnąć
brać ślub | to get married | 3 | wziąć ślub
zapraszać | to invite | 2 | zaprosić
świętować | to celebrate | 3 | obchodzić
wybierać | to choose | 2 | wybrać
decydować | to decide | 3 | zdecydować
wyjaśniać | to explain | 2 | wyjaśnić
liczyć | to count | 3 | policzyć
opowiadać | to tell (a story) | 3 | opowiedzieć
ćwiczyć | to practise; to exercise | 2 | poćwiczyć
pokazywać | to show | 1 | pokazać
polecać | to recommend | 3 | polecić
pozwalać | to allow; to let | 3 | pozwolić
psuć | to break; to spoil | 3 | zepsuć
naprawiać | to fix; to repair | 3 | naprawić
budować | to build | 3 | zbudować
tworzyć | to create | 3 | stworzyć
kroić | to cut; to slice | 2 | pokroić
włączać | to switch on; to turn on | 3 | włączyć
wyłączać | to switch off; to turn off | 3 | wyłączyć
rzucać | to throw | 3 | rzucić
ciągnąć | to pull | 3 | pociągnąć
pchać | to push | 3 | pchnąć
dodawać | to add | 3 | dodać
wyjmować | to take out | 3 | wyjąć
trzymać | to hold; to keep | 2 | potrzymać
podpisywać | to sign | 3 | podpisać
wypełniać | to fill in (a form); to fill | 3 | wypełnić
przyjmować | to accept; to receive (guests) | 3 | przyjąć
proponować | to offer; to suggest | 3 | zaproponować
dzielić się | to share | 3 | podzielić się
brać udział | to take part | 3 | wziąć udział
organizować | to organise | 3 | zorganizować
trwać | to last | 3
spóźniać się | to be late | 2 | spóźnić się
zdarzać się | to happen | 3 | zdarzyć się
znaczyć | to mean | 3
przeszkadzać | to bother; to disturb | 3 | przeszkodzić
działać | to work (machine); to act | 3
śnić | to dream (while asleep) | 3
kłócić się | to argue; to quarrel | 3 | pokłócić się
witać | to greet; to welcome | 3 | przywitać
przedstawiać | to introduce; to present | 3 | przedstawić
przepraszać | to apologise | 2 | przeprosić
wybaczać | to forgive | 3 | wybaczyć
kłamać | to lie (not tell the truth) | 3 | skłamać
kraść | to steal | 3 | ukraść
palić | to smoke; to burn | 3 | zapalić
spotykać | to meet | 2 | spotkać; spotykać się
poznawać | to get to know; to meet (for the first time) | 2 | poznać
robić zakupy | to do the shopping | 2 | zrobić zakupy
iść na zakupy | to go shopping | 2 | pójść na zakupy
zgadzać się | to agree | 3 | zgodzić się
mylić się | to be wrong; to make a mistake | 3 | pomylić się
relaksować się | to relax | 3 | zrelaksować się
jest | there is (also he, she, it is); there are | 1 | są
nie ma | there is no; there isn't | 2
trzeba | it is necessary; one must | 1
można | one can; it is allowed | 1
nie wolno | it is not allowed; one must not | 3
`);

  t('Adverbs', `
bardzo | very | 1
dobrze | well; OK | 1
źle | badly | 1
tutaj | here | 1 | tu
tam | there | 1
blisko | near; nearby; close | 1
daleko | far | 1
na górze | upstairs; at the top | 2
na dole | downstairs; at the bottom | 2
w środku | inside | 2 | wewnątrz
na zewnątrz | outside | 2
wszędzie | everywhere | 2
gdzieś | somewhere | 2
nigdzie | nowhere | 3
zawsze | always | 1
nigdy | never | 1
czasami | sometimes | 1 | czasem
często | often | 1
rzadko | rarely; seldom | 1
codziennie | every day; daily | 1
zwykle | usually; normally | 1 | zazwyczaj
prawie | almost | 1
już | already | 1
już nie | no longer; not any more | 3
jeszcze | still; yet | 1
jeszcze nie | not yet | 2
wkrótce | soon | 2 | niedługo
zaraz | in a moment; right away | 2
od razu | at once; immediately | 2 | natychmiast
późno | late | 1
wcześnie | early | 1
później | later | 1
potem | then; afterwards | 1
wcześniej | earlier; before | 2
wtedy | then (at that time) | 2
kiedyś | once (in the past); some day | 3
nagle | suddenly | 3
w końcu | at last; finally | 2 | wreszcie
znowu | again | 1 | znów; jeszcze raz
też | also; too | 1 | także; również
tak | yes | 1
nie | no; not | 1
może | maybe; perhaps | 1
chyba | probably; I guess | 2 | prawdopodobnie
na pewno | certainly; for sure | 2
tylko | only; just | 1
właśnie | exactly; just (now) | 2
naprawdę | really | 1
szybko | quickly; fast | 1
wolno | slowly | 2 | powoli
cicho | quietly | 3
razem | together | 1
poza tym | besides; apart from that | 3
w ten sposób | like this; this way | 3 | tak
przynajmniej | at least | 3 | co najmniej
niedawno | recently | 3
przede wszystkim | above all; first of all | 3
mniej więcej | more or less | 2
w domu | at home | 1
`);

  t('Prepositions', `
w | in | 1 | we
na | on; at | 1
do | to; into; until | 1
z | with; from (out of) | 1 | ze
bez | without | 1
dla | for | 1
przez | through; across; by | 1
o | about; at (a time) | 1
od | from; since | 1
po | after | 1
przed | before; in front of | 1
za | behind; in (time) | 1
pod | under | 1
nad | above; over | 2
między | between; among | 1 | pomiędzy
obok | next to; beside | 1
przy | by; near; at | 2
naprzeciwko | opposite | 2
u | at (someone's place) | 2
około | approximately; about | 2
podczas | during | 2
przeciwko | against | 3 | przeciw
według | according to | 3
zamiast | instead of | 3
oprócz | except; apart from | 3 | poza
aż do | all the way to; as far as | 3
wokół | around | 3 | dookoła
wzdłuż | along | 3
dzięki | thanks to | 3
z powodu | because of | 3
`);

  t('Conjunctions', `
i | and | 1 | oraz
a | and (contrast); whereas | 1
albo | or | 1 | lub
ale | but | 1
bo | because | 1 | ponieważ
że | that (conjunction) | 1
jeśli | if | 1 | jeżeli
kiedy | when | 1 | gdy
chociaż | although | 1 | choć
podczas gdy | while; whereas | 3
ani | nor; neither | 2
więc | so (therefore) | 1
dlatego | that is why; therefore | 2
na przykład | for example | 1
jednak | however | 3 | jednakże
żeby | so that; in order to | 2 | aby
zanim | before (conjunction) | 3
jako | as (in the role of) | 3
`);

  t('Question words', `
co | what | 1
kto | who | 1
jak | how | 1
gdzie | where | 1
dlaczego | why | 1 | czemu
ile | how much; how many | 1
który | which; which one | 1 | która; które
jaki | what kind of; what is it like | 1 | jaka; jakie
czyj | whose | 3 | czyja; czyje
dokąd | where to | 1
skąd | where from | 1
jak długo | how long | 2
po co | what for | 3
o której | at what time | 2 | o której godzinie
czy | whether (starts a yes-no question) | 2
`);

  t('Pronouns', `
ja | I | 1
ty | you (informal, one person) | 1
on | he | 1
ona | she | 1
ono | it | 2
my | we | 1
wy | you (several people) | 1
oni | they (men or mixed) | 1
one | they (women or things) | 2
mnie | me | 1 | mi
ciebie | you (object, informal) | 2 | cię; ci
go | him; it (object) | 2 | jego; niego
ją | her (object) | 2 | nią
nas | us | 2
was | you (object, several people) | 3
ich | their; them | 1
się | oneself; himself; herself | 2
mój | my; mine | 1 | moja; moje
twój | your (informal, one owner) | 1 | twoja; twoje
jego | his | 1
jej | her (possessive) | 1
nasz | our | 1 | nasza; nasze
wasz | your (several owners) | 2 | wasza; wasze
swój | one's own | 3 | swoja; swoje
ten | this | 1 | ta
to | this (thing); it; that | 1
tamten | that (over there) | 2 | tamta; tamto
te | these | 2 | ci
ze mną | with me | 2
z tobą | with you | 2
coś | something | 1
ktoś | someone; somebody | 1
nic | nothing | 1
nikt | nobody; no one | 1
wszystko | everything | 1
wszyscy | everyone; everybody | 1 | wszystkie
każdy | each; every | 1 | każda; każde
jakiś | some; a (certain) | 2 | jakaś; jakieś
żaden | none; no (not any) | 2 | żadna; żadne
oba | both | 3 | obaj; obie
cały | whole; entire; all | 2 | cała; całe
sam | alone; by oneself | 1 | sama; samo
`);

  t('Quantities', `
dużo | a lot; much; many | 1 | wiele
mało | little; few | 1
trochę | a little; a bit | 1
więcej | more | 1
mniej | less; fewer | 1
dość | enough; quite | 2 | wystarczająco
za dużo | too much; too many | 2 | zbyt dużo
zbyt | too (excessively) | 3
tyle | so much; so many | 3
kilka | a few; several | 1
parę | a couple of | 3
pół | half (a) | 1
więcej niż | more than | 2
ilość | quantity; amount | 3
waga | weight; scales | 3
wysokość | height | 3
metr | metre | 2
centymetr | centimetre | 3
`);

  t('Phrases', `
cześć | hi; hello (informal); bye | 1
dzień dobry | good morning; good afternoon; hello (formal) | 1
dobry wieczór | good evening | 1
dobranoc | good night | 1
do widzenia | goodbye | 1
do zobaczenia | see you | 1
do jutra | see you tomorrow | 1
na razie | see you later; bye for now | 2
pa | bye | 1 | pa pa
dziękuję | thank you | 1 | dzięki
dziękuję bardzo | thank you very much | 1 | bardzo dziękuję
proszę | please; here you are | 1
nie ma za co | you're welcome; don't mention it | 1
przepraszam | sorry; excuse me | 1
przykro mi | I'm sorry | 1
w porządku | all right; OK | 1 | okej
oczywiście | of course | 1 | jasne
co słychać | how are things; what's new | 1
jak się masz | how are you | 1
jak się nazywasz | what is your name | 1
nazywam się | my name is | 1 | mam na imię
miło mi | pleased to meet you; nice to meet you | 1 | bardzo mi miło
witamy | welcome | 2 | witaj; witajcie
nawzajem | likewise; same to you | 2
gratulacje | congratulations | 1 | gratuluję
wszystkiego najlepszego | happy birthday; all the best | 1
sto lat | may you live long (birthday wish) | 2
wesołych świąt | merry Christmas; happy holidays | 2
szczęśliwej podróży | have a good trip | 2
powodzenia | good luck | 2
smacznego | enjoy your meal | 1
na zdrowie | cheers; bless you | 1
nic nie szkodzi | it doesn't matter; no problem | 2
nie wiem | I don't know | 1
nie rozumiem | I don't understand | 1
chyba tak | I think so | 2
lubię | I like | 1
chciałbym | I would like | 2 | chciałabym; poproszę
ile kosztuje | how much does it cost | 1 | ile to kosztuje
która godzina | what time is it | 1 | która jest godzina
jak się mówi | how do you say | 2
szkoda | what a pity; a pity | 1
super | super; cool; great | 1
pomocy | help (shout) | 3 | ratunku
chodź | come on; come here | 3
słucham | pardon; I'm listening | 3
halo | hello (on the phone) | 2
`);

  // A word that looks like its English meaning (telefon, operacja, fantastyczny, parkować) is an easy one,
  // whatever its textbook level: it is guessed at sight. Compared with its own meaning, so false friends do not count.
  // The Polish word is folded to English spelling first: letters without their marks (ł to l), sz to sh, cz to ch, w to v,
  // -cja to -tion, -yka to -ics, and the endings of adjectives (-owy, -ny, -ski) and verbs (-ować, -ać, -ić) cut off.
  (function () {
    const plain = function (s) { return s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\(.*?\)/g, '').trim(); };
    const same = function (s) { return s.replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/x/g, 'ks').replace(/c/g, 'k').replace(/z/g, 's').replace(/y/g, 'i').replace(/v/g, 'b').replace(/(.)\1/g, '$1'); };
    const pl = function (s) {
      s = plain(s).replace(/ sie$/, '').replace(/cja$/, 'tion').replace(/(yk|ik)a$/, 'ics').replace(/(yczn|iczn)y$/, 'ic')
        .replace(/(owy|ny|ski|cki|ki|y)$/, '').replace(/(owac|ac|ic|yc|ec)$/, '').replace(/owka$/, 'i')
        .replace(/sz/g, 'sh').replace(/cz/g, 'ch').replace(/rz/g, 'r').replace(/w/g, 'v').replace(/j/g, 'y').replace(/ia$/, 'y');
      return same(s).replace(/[oaei]$/, '');
    };
    const en = function (s) { return same(plain(s).replace(/^to /, '').replace(/^(the|a|an) /, '')).replace(/e$/, ''); };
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
    const not = { 'poczta': 1, 'żołnierz': 1, 'mróz': 1, 'ekran': 1, 'ładować': 1, 'twardy': 1, 'rzadki': 1, 'gorszy': 1, 'budować': 1, 'cały': 1 };   // alike by chance only
    list.forEach(function (w) {
      if (w.diff <= 1 || not[w.de]) return;
      const a = pl(w.de);
      if (a.length < 3) return;
      const near = w.en.some(function (m) {
        const b = en(m);
        if (b.indexOf(' ') >= 0 && a.indexOf(' ') < 0) return false;
        return ed(a, b) / Math.max(a.length, b.length) <= 0.42;
      });
      if (near) { w.diff = 1; w.alike = true; }
    });
  })();

  root.WORDS_PL = list;
  if (typeof module !== 'undefined' && module.exports) module.exports = list;
})(typeof self !== 'undefined' ? self : this);
