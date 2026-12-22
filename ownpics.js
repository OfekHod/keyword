// The game's own pictures (pics/o/<name>.webp, drawn by tools/pics/own.js): for the words that had only a plain emoji or a
// letter, above all the small early ones (I, very, also, who, Tuesday, seven). Only to look at (app.js lookPic: under the
// keys, in the seats, at the ride's end): the games that ask by a picture never use them. Matched by the word's first English
// meaning; a name in FACE has its own square picture for a round seat (pics/o/<name>-f.webp). test.js checks every file.
(function (root) {
  const T = {}, put = function (name, list) { list.split('|').forEach(function (e) { T[e] = name; }); };
  const P = {
    very: 'very|really', and: 'and|both|and (contrast)', also: 'also|too|as well|another', no: 'no|not|wrong|false|incorrect|to cancel|none|mistake|error|there is not|not allowed',
    yes: 'yes|correct|ok|okay|true|to be right|right (correct)|all right|of course|allowed|to confirm|to allow', now: 'now|right now|at the moment|moment|currently|just now', what: 'what|what (relative)', who: 'who|whom|whose|someone|somebody|who (relative)|whom (accusative)|whom (dative)',
    where: 'where|where to|where from|where (relative)|where from (formal)|where are you from', why: 'why|how come|what for', which: 'which|which (m.)|which (f.)|which (pl.)|which one|or|decision|to choose|to decide', how: 'how|how are you|how are things', when: 'when|when (conjunction)|what time is it|at what time|appointment|date (appointment)',
    howmuch: 'how much|how many|how much does it cost', many: 'many|much|a lot|a lot of|lots|very much|plenty|a lot (of)|quantity|majority|most', few: 'few|a few|a little|little|little (amount)|a bit|several|some|not much|minority',
    here: 'here|place|location|spot|address', there: 'there|over there|there (near you)|far|distance', short: 'short|short (length)|shorter', small: 'short (height)', price: 'price|to cost|discount|special offer', cheap: 'cheap|inexpensive|cheaper',
    year: 'year|year (as a period)|this year|annual|yearly', month: 'month|monthly|this month', date: 'date|date (calendar)', important: 'important|attention|caution|warning|essential', again: 'again|once more|to repeat|repetition|always the same',
    good: 'good|well|well done|well/ok|that is good|quality', best: 'best|the best|winner|better|to win|favourite', great: 'great|super|wonderful|perfect|victory|excellent|brilliant|success|awesome|fantastic', name: 'name|my name is|my name|what is your name|to be called|first name|name (first name)|surname|family name|last name|to introduce oneself',
    answer: 'answer|to answer|to reply|reply', nothing: 'nothing|empty|zero (nothing)', word: 'word|letter (of the alphabet)|letter (of alphabet)|alphabet|vocabulary|spelling|to spell', numbers: 'number|digit|numbers', soon: 'soon|to last|how long|for a long time|later|until|to spend (time)|see you soon|duration|still|while|see you later|patience|meanwhile|for a while',
    understand: 'to understand|idea|tip|advice|solution|i understand', thing: 'thing|this (thing)|that (thing)|product|object (thing)|package|parcel|something', only: 'only|special|alone (only)|unique|one of', up: 'up|above|upstairs|upwards|on top|on top of', down: 'down|below|downstairs|downwards',
    under: 'under|beneath|underneath', on: 'on|on/onto|on (top of)', inside: 'inside|in|in/into|in the|into the|into|within', letter: 'letter|letter (mail)|envelope|mail', together: 'together|with|to join|to connect|with (someone)|with whom|relationship|connection|to belong|to fit', part: 'part|missing|piece (part)',
    free: 'free|free (not busy)|free (not taken)|free (not busy, not taken)|freedom|available|independent', safe: 'safe|sure|certain|harmless|safety|security|surely|to protect|certainly|guarantee', exact: 'exactly|exact|goal|aim|centre|target|purpose|destination|precise|in the middle|in the middle (of)|middle',
    thenn: 'then|after|to become|after (+ sentence)|afterwards|after that|became|next|to change|to develop|development', before: 'before|before (+ sentence)|beforehand|earlier|previous', opposite: 'opposite|different|difference|other|the opposite|on the contrary|contrast', coin: 'coin|cheap money|tip (money)|change (money)|agora (coin)|shekel|kopeck|savings|to save (money)', euro: 'euro',
    stay: 'to stay|to remain', want: 'to want|to hope|wish|i want|i would like|hope|dream (wish)|would like', ready: 'ready|goal line|prepared|finally', bad: 'bad|badly|rotten|spoiled|worse', interesting: 'interesting|to be interested|to look for|interest|to examine|to search', easy: 'easy|light (weight)|simple|simply|easily',
    difficult: 'difficult|hard (difficult)|hard|challenge|effort', know: 'to know|to know (a fact)|smart|clever|intelligent|i know|knowledge', remember: 'to remember|memory|to remind', forget: 'to forget|i don\'t know|i don\'t understand', mind: 'experience|mind|to think about|memory (mind)', world: 'world|the whole world|country|land|earth|international|foreign country|abroad',
    minute: 'minute|minutes', sec: 'second (time)|seconds', weekend: 'weekend|at the weekend', everyday: 'daily|every day|everyday life|week|this week|weekly', morning: 'good morning|in the morning', noon: 'afternoon|good afternoon|in the afternoon|noon|midday|it is sunny|good day', evening: 'evening|good evening|this evening|in the evening', night: 'good night|tonight|night|at night|last night',
    between: 'between', beside: 'next to|beside|near|close|nearby|close to', behind: 'behind', front: 'in front of|in front', more: 'more|most (more)|to increase', less: 'less|fewer', all: 'everything|all|whole|entire|all of it', half: 'half', quarter: 'quarter',
    ruler: 'metre|centimetre|measure|length|size', north: 'north', east: 'east', south: 'south', west: 'west', right: 'to the right|right (direction)|on the right|right (side)', left: 'to the left|left|left (direction)|on the left|left (side)', hot: 'it is hot|it is hot (weather)|heat|to be hot (person)|heatwave|temperature|degree|thermometer', cold: 'it is cold|it is cold (weather)|cool|chilly',
    atom: 'physics|science|nuclear|atom', always: 'always', often: 'often|usually|frequently|most of the time|how often', sometimes: 'sometimes|from time to time', never: 'never', first: 'first|at first|first of all|beginning|the first|to begin with', second: 'second (order)|the second', third: 'third', last: 'last|the last|end|at the end',
    r4: 'fourth', r5: 'fifth', r6: 'sixth', r7: 'seventh', r8: 'eighth', r9: 'ninth', r10: 'tenth', today: 'today', yesterday: 'yesterday', tomorrow: 'tomorrow|see you tomorrow', aunt: 'aunt', uncle: 'uncle', cousin: 'cousin|cousin (m.)|cousin (male)', thanks: 'thank you|thank you very much|thanks|to thank|many thanks|grateful', welcome: 'you\'re welcome|don\'t mention it|nice to meet you|pleased to meet you', cousin_f: 'cousin (f.)|cousin (female)', everyone: 'everyone|everybody|people (everyone)',
    p_i: 'i|me|me (accusative)|me (dative)|myself|me (object)|me (after a preposition)', p_you: 'you', p_he: 'he|him|him (accusative)|him (dative)|to him|himself', p_she: 'she|her (accusative)|her (dative)|to her|her (object)|she/her', p_we: 'we|us', p_youall: 'you all', p_they: 'they|them|to them|they (men or mixed)|they (women)|they (m.)|they (f.)|them (object)',
    o_i: 'my|mine|my (plural)', o_you: 'your|yours', o_he: 'his', o_she: 'her|her (possessive)|hers', o_we: 'our|ours', o_they: 'their|theirs', o_youall: 'your all'
  };
  Object.keys(P).forEach(function (k) { put(k, P[k]); });
  'zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty'.split('|').forEach(function (e, i) { T[e] = 'n' + i; });
  'thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand'.split('|').forEach(function (e, i) { const n = 'n' + (i < 8 ? 30 + i * 10 : 1000); T[e] = T['a ' + e] = T['one ' + e] = n; });
  T.once = 'n1';
  // capital letters tell May from may, March from march
  const M = {}; 'January|February|March|April|May|June|July|August|September|October|November|December'.split('|').forEach(function (e, i) { M[e] = 'm' + (i + 1); });
  const DAYS = 'sunday|monday|tuesday|wednesday|thursday|friday|saturday'.split('|');
  const LANDS = { germany: 'germany|german', spain: 'spain|spanish', france: 'france|french', italy: 'italy|italian', russia: 'russia|russian', poland: 'poland|polish', greece: 'greece|greek', israel: 'israel|hebrew', china: 'china|chinese', uk: 'great britain|english', england: 'england|', usa: 'united states|american', japan: 'japan|japanese', ukraine: 'ukraine|ukrainian', turkey: 'turkey|turkish' };
  Object.keys(LANDS).forEach(function (k) { const v = LANDS[k].split('|'); T[v[0]] = 'c_' + k; if (v[1]) { T[v[1]] = T[v[1] + ' (language)'] = 'l_' + k; } });
  T.usa = T.america = T['the united states'] = 'c_usa'; T.uk = T['united kingdom'] = 'c_uk';
  // the word in its own language settles what the English leaves open ('' : no picture)
  const F = { 'אות': 'word', 'der buchstabe': 'word', 'קל': 'easy', 'leicht': 'easy', 'נכון': 'yes', 'שנייה': 'sec', 'die sekunde': 'sec', 'שני': 'second', 'zweite': 'second', 'zweiter': 'second', 'בעוד': '', 'הצטננות': '', 'חינם': '', 'kostenlos': '', 'היטב': 'good', 'הכי': 'best', 'φιλοδώρημα': 'coin', 'עודף': 'coin', 'диплом': '', 'umsteigen': '', 'ihr': 'p_youall', 'euch': 'p_youall', 'euer': 'o_youall', 'אתם': 'p_youall', 'אתן': 'p_youall', 'אתם/אתן': 'p_youall', 'שלכם': 'o_youall', 'שלכן': 'o_youall', 'klein': '', 'kurz': 'short', 'vorbei': '',
    'cousine': 'cousin_f', 'die cousine': 'cousin_f', 'prima': 'cousin_f', 'בת דודה': 'cousin_f', 'kuzynka': 'cousin_f', 'кузина': 'cousin_f', 'двоюродная сестра': 'cousin_f', 'ξαδέρφη': 'cousin_f', 'ξαδέλφη': 'cousin_f' };
  const FACE = {}; ('very and also short which how when howmuch where always often sometimes never small everyone weekend everyday before thenn between beside more less word numbers price cheap ruler answer only under on together part opposite letter name coin first second third last today yesterday tomorrow aunt uncle cousin cousin_f welcome').split(' ').forEach(function (k) { FACE[k] = 1; });
  // en: the English of the word; own: the word in the other language; week0: the week starts on Sunday (Hebrew)
  function of(en, own, week0) {
    const e0 = String(en || '').trim(), e = e0.toLowerCase(), o = String(own || '').trim().toLowerCase();
    if (F[o] !== undefined && !/^(also|das|die)$/.test(o)) return F[o] || null;
    if (M[e0.replace(/\s*\(month\)$/, '')]) return M[e0.replace(/\s*\(month\)$/, '')];
    const d = DAYS.indexOf(e.replace(/^on /, '')); if (d >= 0) return 'w' + (week0 ? d + 1 : d || 7);
    if (/^you(rs?)?\b/.test(e) && /^you(rs?)?( \(|$)/.test(e)) return (/^your/.test(e) ? 'o_' : 'p_') + (/several|plural|\bpl\b/.test(e) && !/one (person|owner)/.test(e) ? 'youall' : 'you');
    if (T[e]) return T[e];
    const b = e.replace(/\s*\((m|f|pl|masculine|feminine|m\. pl|f\. pl|m\. sg|f\. sg|plural|informal|formal|slang|casual|a person, a place|it)\.?\)$/, '');
    return (b !== e && T[b]) || null;
  }
  const names = {}; Object.keys(T).forEach(function (k) { names[T[k]] = 1; }); Object.keys(M).forEach(function (k) { names[M[k]] = 1; }); Object.keys(F).forEach(function (k) { if (F[k]) names[F[k]] = 1; });
  for (let i = 1; i < 8; i++) names['w' + i] = 1;
  const hasFace = function (n) { return !!FACE[n] || /^([nw]\d|[polc]_)/.test(n); };
  const api = { of: of, src: function (n) { return 'pics/o/' + n + '.webp'; }, face: function (n) { return 'pics/o/' + n + (hasFace(n) ? '-f' : '') + '.webp'; }, names: Object.keys(names) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KW_OWN_PICS = api;
})(this);
