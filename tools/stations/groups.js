// Every word's group, once for the whole game (the owner: "give every word a topic", so a word of the station's own theme never hides as an
// "other" word): from the word list's own topics, and by its meaning where that topic says nothing (verbs, adjectives). '' = small and
// everyday words that fit anywhere. theme(id): the groups a station is about. onTopic(c, station, word), group(c, word)
const C = require('./content.js');
const G = {
  numbers: 'Numbers|Numbers 0–10|Numbers 11–20|Big numbers', months: 'Months', time: 'Days & calendar|Time', colours: 'Colours', weather: 'Weather|A2 · Weather words',
  nature: 'Nature & animals|Weather and nature|Nature|Animals', people: 'People & family|Relatives & people|Family|People', food: 'Food & drink|Food|Fruit & vegetables|Eating out|A2 · Food & kitchen|Fruit and vegetables|Drinks|Kitchen and table|Eating',
  home: 'Home|Furniture & things|Around the house|A2 · Home & belongings|Things at home|Furniture', city: 'In the city|Directions|In a building|City and places|City',
  travel: 'Travel & places|Stations & airports|Hotel & sightseeing|A2 · Traffic & travel|Transport and travel|Transport|Travel', money: 'Shopping & money|Shopping and money|Shopping',
  clothes: 'Clothes|A2 · Clothes & accessories', body: 'Body|Health|A2 · Body & health', school: 'School & learning|School', work: 'Work & study|A2 · School & work|Forms & offices|Work',
  media: 'Media & messages|Phone & office|A2 · Media & technology|Technology and media|Technology', free: 'Free time|A2 · Free time & events|A2 · Sport|A2 · Hobbies & sport verbs|Hobbies|Culture',
  feelings: 'Feelings|A2 · Feelings & reactions', character: 'Character|A2 · Describing people', personal: 'Personal details', society: 'Society', jewish: 'Jewish life and holidays', countries: 'Countries', greet: 'Greetings & phrases',
}, OF = {}; Object.keys(G).forEach(g => G[g].split('|').forEach(t => { OF[t] = g; }));
// what a theme's words mean, for the words whose topic says nothing
const RX = {
  food: 'cook|fry|bak(e|ing)|taste|eat|drink|cut|smell|burn|delicious|tasty|sweet|sour|bitter|spicy|salt(y|ed)?|hungry|thirsty|boil|pour|peel|mix|fresh|ripe|warm up|oven|pan|dessert|meal|breakfast|lunch|dinner|vegetarian|frozen|chop|recipe',
  home: 'clean|dirty|wash|tidy|iron|sweep|fold|hang( up)?|rubbish|rent|move (in|out|house)|furnish|repair|fix|broken|shower|lock|paint|vacuum|furniture|lamp|wet|dry|housework|turn (on|off)|plug',
  travel: 'drive|fly|flight|arriv\\w*|depart\\w*|ticket|journey|trip|travel|get (on|off|in|out)|board|land|take off|platform|delay|suitcase|pack|tourist|tour|visit|sightsee\\w*|motorway|change trains|straight( ahead)?|cross',
  money: 'buy|sell|pay|cheap|expensive|cost|price|spend|save|sale|size|try on|exchange|discount|customer|shop|bill|cash|free of charge|bargain|quality|receipt',
  school: 'learn|stud(y|ies)|exam|read|write|explain|spell|teach|calculate|repeat|understand|mark|grade|pass|fail|translat\\w*|homework|lesson|language|word|letter|question|answer',
  media: 'click|print|type|send|message|download|upload|call|phone|film|record|broadcast|online|digital|screen|email|save \\(file\\)|text', free: 'win|lose|play|train|jump|run|kick|throw|swim|dance|sing|score|goal|match|hike|sport|catch|compete|race|beat',
  body: 'hurt|ill|sick|pain|cure|heal|cough|pregnant|healthy|fever|bleed|wound|treat|examine|breathe|medicine', time: 'early|late|punctual|on time|appointment|cancel|postpone|calendar|weekly|daily|midnight|noon|soon',
  people: 'married|single|marry|bride|groom|wedding|divorced|relative|grand\\w*|born|give birth|bring up|couple|engaged', weather: 'rain|snow|windy|sunny|cloudy|cold|hot|warm|cool|storm|foggy',
  feelings: 'love|hate|sad|happy|angry|afraid|fear|worry|cry|laugh|jealous|proud|nervous|calm|excited|surprised|disappointed|argue|quarrel|shout|apologi[sz]e|forgive|hug|kiss|miss|lie|insult|blame|complain|annoy\\w*',
  work: 'apply|hire|earn|employ\\w*|unemployed|sign|contract|salary|career|manage|boss|retire|office|form|fill in|deadline|colleague', society: 'vote|elect\\w*|government|law|steal|arrest|protest|strike|war|crime|peace|kill|judge|threaten|protect',
  personal: 'name|address|born|nationality|surname|be called|spell', city: 'turn|cross|building|park|street|town|centre|corner|nearby|next to|opposite|near|far', nature: 'plant|grow|animal|tree|flower|pollut\\w*|recycl\\w*|feed', clothes: 'wear|put on|take off|fit|elegant|fashion\\w*|dress|knit|sew',
};
// a wedding is more than its family words
const OWN = { wedding: 'gold|elegant|romantic|love|fall in love|tears?|singer|suit|tie|congratulat\\w*|bless|happiness|joy|photograph(er)?|to film|ceremony|dance|rose|ring|necklace|kiss|hug|celebrate|invite|guest|festive|dress', cafe: 'table|chair|waiter|order|cup|glass|spoon', toilet: 'where|here|there|left|right', often: 'always|often|never|sometimes|usually|daily|again|every|once|twice|rarely|seldom|times', phone: 'call|say|speak|hear|number', 'call-back': 'call|say|speak|hear|number', numbers: 'many|count' };
const TH = `clothes:clothes,colours airport:travel job:work animals:nature hello:greet greetings:greet call-back:media relatives-2:people stranger: debate:society how-are-you:feelings invite: cafe:food numbers-1:numbers,money bill:money,food toilet:home,city name:personal from:city,countries bus:travel,time sos:body family:people eat:food phone:media understand:school slow:school numbers-3:numbers address:personal countries:countries
peoples-es:countries months:months seasons:weather often: morning:home evening:home fruit:food hobbies:free look:body town:city holiday:travel party:free relatives:people shop-2:money cook:food people-2:people housework:home sweet:food date:time table:food wedding:people snack:food,nature travel:travel
clinic:body town-2:city,travel move:home computer:media events:free match:free fix:home car:travel apply:work story-1:nature holiday-2:travel argue:feelings office:work news:media exam:school numbers-m:numbers numbers-m2:numbers clothes-2:clothes feelings-2:feelings hurt:body nature:nature plane:travel
animals-2:nature bathroom:home,body messages:media art:free plans: love:feelings translate:school bank:money politics:society israel:travel holidays:jewish shabbat:jewish bible:jewish history:society,jewish fruit-2:food happened: return:money flat:home symptoms:body change-plans: complain: interview:work advice:feelings
true-feelings:feelings hotline:media romance:feelings outdoors:nature,weather planet:nature studies:school success:school,work work-life:work costs:money,work online:media show-time:free crime:society vote:society your-view:society disagree: convince:feelings bargain:money mix-up: make-peace:feelings raise:work
headlines:society,media funny-story:feelings dreams:feelings startup:work degree:school discovery:nature climate:nature,weather city-life:city film-3:free crime-2:society war:society travel-3:travel politics-2:society teamwork:work`, THEME = {};
TH.split(/\s+/).forEach(x => { const [a, b] = x.split(':'); THEME[a] = b ? b.split(',') : []; });
const re = {}, rx = (k, s) => re[k] || (re[k] = new RegExp('^(to |be |the |a )*(' + s + ')\\b', 'i'));
const memo = {}, KEY = c => memo[c] || (memo[c] = { g: {}, t: {} });
// (by hand: words the lists put elsewhere)
const HAND = { de: { witzig: 'character', Kaffee: 'food', Glas: 'food', Kellner: 'food', Tisch: 'home', Stuhl: 'home' }, he: {}, es: { propina: 'money', 'cumpleaños': 'people' } };
function group(c, w) { const m = KEY(c).g; if (w in m) return m[w]; if (HAND[c][w] !== undefined) return (m[w] = HAND[c][w]); const x = C.BY[c][w], t = OF[x.topic]; if (t) return (m[w] = t); const en = (x.en || [])[0] || ''; for (const g in RX) if (rx(g, RX[g]).test(en)) return (m[w] = g); return (m[w] = ''); }
function onTopic(c, st, w) { const m = KEY(c).t, k = st + '|' + w; if (k in m) return m[k]; const th = THEME[st]; if (!th) throw Error('groups.js: no theme for ' + st); const en = C.BY[c][w].en || []; return (m[k] = th.includes(group(c, w)) || (!OF[C.BY[c][w].topic] || OWN[st]) && en.slice(0, 2).some(e => th.some(g => !OF[C.BY[c][w].topic] && RX[g] && rx(g, RX[g]).test(e)) || !!OWN[st] && rx('own ' + st, OWN[st]).test(e))); }
module.exports = { group, onTopic, THEME };
