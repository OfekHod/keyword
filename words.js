// KeyWord vocabulary, in the order words are introduced.
// w(german, article, english meanings separated by "|", level, other accepted German answers)
// The first English meaning is the main one; text in (parentheses) is a hint and is not required.
// Levels are estimates against the Goethe-Institut lists, not an official tagging.
(function (root) {
  const list = [];
  function w(de, art, en, lvl, deAlt) {
    list.push({ id: de, de: de, art: art || '', en: en.split('|'), lvl: lvl, deAlt: deAlt || [] });
  }

  // --- first notes
  w('denken', '', 'to think', 'A2');
  w('bringen', '', 'to bring', 'A1');
  w('hungrig', '', 'hungry', 'A1');
  w('süß', '', 'sweet|cute', 'A2');
  w('Kollege', 'der', 'colleague|coworker', 'A1');
  w('wer', '', 'who', 'A1');
  w('arbeiten', '', 'to work', 'A1');
  w('lieber', '', 'rather|prefer', 'A1');

  // --- 23/11
  w('wichtig', '', 'important', 'A1');
  w('richtig', '', 'correct|right', 'A1');
  w('glauben', '', 'to believe|think', 'A1');
  w('kommen', '', 'to come', 'A1');
  w('spät', '', 'late', 'A1');
  w('Uhr', 'die', 'clock|watch|o\'clock', 'A1');
  w('Abend', 'der', 'evening', 'A1');
  w('frei', '', 'free', 'A1');
  w('übermorgen', '', 'the day after tomorrow|day after tomorrow', 'A2');
  w('Dienstag', 'der', 'Tuesday', 'A1');
  w('Mittwoch', 'der', 'Wednesday', 'A1');
  w('Donnerstag', 'der', 'Thursday', 'A1');
  w('leider', '', 'unfortunately', 'A1');
  w('Leid', 'das', 'misery|suffering|sorrow|misfortune', 'B1');
  w('nach', '', 'after|to', 'A1');
  w('Beispiel', 'das', 'example', 'A1');
  w('Lied', 'das', 'song', 'A1');
  w('Stunde', 'die', 'hour', 'A1');

  // --- 24/11
  w('jetzt', '', 'now', 'A1');
  w('müde', '', 'tired', 'A1');
  w('noch', '', 'still|yet', 'A1');
  w('Arbeit', 'die', 'work|job', 'A1');
  w('sehr', '', 'very', 'A1');
  w('schwer', '', 'hard|difficult|heavy', 'A1');
  w('sogar', '', 'even', 'A2');
  w('langsam', '', 'slow|slowly', 'A1');
  w('laufen', '', 'to run|walk', 'A1');
  w('heute', '', 'today', 'A1');
  w('weil', '', 'because', 'A2');
  w('schnell', '', 'fast|quick|quickly', 'A1');
  w('aber', '', 'but', 'A1');
  w('lang', '', 'long', 'A1');
  w('Lauf', 'der', 'run (noun)|race', 'B1');

  // --- 25/11
  w('kaufen', '', 'to buy', 'A1');
  w('oft', '', 'often', 'A1');
  w('sehen', '', 'to see|watch', 'A1');
  w('Film', 'der', 'film|movie', 'A1');
  w('Kino', 'das', 'cinema|movie theater', 'A1');
  w('bekommen', '', 'to receive|get', 'A1');
  w('Geschenk', 'das', 'present|gift', 'A1');
  w('von', '', 'from|of', 'A1');
  w('Mann', 'der', 'man|husband', 'A1');
  w('trinken', '', 'to drink', 'A1');
  w('Wasser', 'das', 'water', 'A1');
  w('täglich', '', 'daily|every day', 'A2');
  w('telefonieren', '', 'to phone|call|talk on the phone', 'A1');
  w('Frau', 'die', 'woman|wife', 'A1');
  w('Tag', 'der', 'day', 'A1');
  w('Kunst', 'die', 'art', 'A2');
  w('Künstler', 'der', 'artist', 'A2');
  w('schlafen', '', 'to sleep', 'A1');
  w('Nacht', 'die', 'night', 'A1');
  w('Informatik', 'die', 'computer science', 'B1');
  w('einfach', '', 'simple|easy|simply', 'A1');
  w('viel', '', 'much|a lot|many', 'A1');
  w('gehen', '', 'to go|walk', 'A1');
  w('treffen', '', 'to meet', 'A1');
  w('Freundin', 'die', 'girlfriend|friend (female)', 'A1');
  w('toll', '', 'great', 'A1');
  w('finden', '', 'to find', 'A1');
  w('Freizeit', 'die', 'free time|leisure|spare time', 'A1');
  w('Wochenende', 'das', 'weekend', 'A1');
  w('Familie', 'die', 'family', 'A1');
  w('Schwester', 'die', 'sister', 'A1');

  // --- 30/11
  w('Wetterhexe', 'die', 'weather witch', 'B1');
  w('man', '', 'one (impersonal)|you|people', 'A1');
  w('können', '', 'can|to be able to|be able', 'A1');
  w('Hausdach', 'das', 'rooftop|house roof', 'B1');
  w('manchmal', '', 'sometimes', 'A1');
  w('zeigen', '', 'to show', 'A1');
  w('Richtung', 'die', 'direction', 'A2');
  w('Wind', 'der', 'wind', 'A1');
  w('deshalb', '', 'therefore|for this reason|that\'s why|so', 'A2');
  w('geben', '', 'to give', 'A1');
  w('stark', '', 'strong|heavy', 'A2');
  w('Regen', 'der', 'rain', 'A1');
  w('Hagel', 'der', 'hail', 'B1');
  w('Gewitter', 'das', 'thunderstorm|storm', 'A2');
  w('Wolke', 'die', 'cloud', 'A2');
  w('dunkel', '', 'dark', 'A2');
  w('Himmel', 'der', 'sky|heaven', 'A2');
  w('bald', '', 'soon', 'A1');
  w('müssen', '', 'must|to have to|have to', 'A1');
  w('gegen', '', 'against', 'A1');
  w('tun', '', 'to do', 'A1', ['machen']);
  w('machen', '', 'to make|do', 'A1');
  w('warum', '', 'why', 'A1');
  w('Winter', 'der', 'winter', 'A1');
  w('vor', '', 'before|in front of|ago', 'A1');
  w('Jahr', 'das', 'year', 'A1');
  w('kalt', '', 'cold', 'A1');
  w('manche', '', 'some', 'A2');
  w('Figur', 'die', 'figure', 'A2');
  w('hübsch', '', 'pretty', 'A2');
  w('Angst', 'die', 'fear', 'A2');
  w('Mensch', 'der', 'person|human|human being', 'A1');
  w('Jahrhundert', 'das', 'century', 'B1');
  w('uns', '', 'us', 'A1');
  w('kühl', '', 'cool|chilly', 'A2');
  w('wissen', '', 'to know', 'A1');
  w('Eiszeit', 'die', 'ice age', 'B1');
  w('damals', '', 'at that time|back then', 'B1');
  w('gab', '', 'gave', 'A2');
  w('Dorf', 'das', 'village', 'A2');
  w('schlecht', '', 'bad', 'A1');
  w('Bauer', 'der', 'farmer', 'B1');
  w('gefährlich', '', 'dangerous', 'A2');
  w('wütend', '', 'angry|furious', 'B1');
  w('Gericht', 'das', 'court|dish', 'A2');
  w('niemand', '', 'no one|nobody|no-one', 'A2');
  w('ändern', '', 'to change', 'A2');
  w('hoffen', '', 'to hope', 'A2');
  w('Beruf', 'der', 'profession|job|occupation', 'A1');
  w('dauern', '', 'to last|take (time)', 'A1');
  w('Flug', 'der', 'flight', 'A2');
  w('Glück', 'das', 'luck|happiness', 'A1');
  w('ob', '', 'whether|if', 'A2');
  w('bleiben', '', 'to stay|remain', 'A1');
  w('wirklich', '', 'really', 'A2');
  w('Frage', 'die', 'question', 'A1');

  // --- 03/12
  w('Flugzeug', 'das', 'plane|airplane|aeroplane', 'A1');
  w('Donner', 'der', 'thunder', 'B1');
  w('genau', '', 'exactly|exact', 'A2');
  w('rufen', '', 'to call|shout', 'A2');
  w('ungefährlich', '', 'harmless|not dangerous', 'B1');
  w('kurz', '', 'short', 'A1');
  w('suchen', '', 'to seek|search|look for', 'A1');
  w('ihr', '', 'you (plural)', 'A1');
  w('brauchen', '', 'to need', 'A1');
  w('bezahlen', '', 'to pay (for something)', 'A1');
  w('hören', '', 'to hear|listen', 'A1');
  w('fragen', '', 'to ask', 'A1');
  w('leben', '', 'to live', 'A1');
  w('warten', '', 'to wait', 'A1');
  w('hatte', '', 'had', 'A2', ['hatten']);
  w('Dach', 'das', 'roof', 'A2');
  w('wenig', '', 'few|little', 'A1');
  w('Urlaub', 'der', 'vacation|holiday', 'A1');
  w('erste', '', 'first', 'A1', ['zuerst']);
  w('Stock', 'der', 'floor|storey|story', 'A1');
  w('dann', '', 'then', 'A1');
  w('beide', '', 'both', 'A2', ['beiden']);
  w('nichts', '', 'nothing', 'A1');
  w('nur', '', 'only', 'A1');
  w('Brief', 'der', 'letter', 'A1');
  w('sicher', '', 'safe|secure|sure|certain', 'A2');
  w('fahren', '', 'to drive|go|ride', 'A1');
  w('fuhr', '', 'drove|went', 'A2');

  // --- 07/12
  w('trank', '', 'drank', 'A2');
  w('nehmen', '', 'to take', 'A1');
  w('nahm', '', 'took', 'A2');
  w('werden', '', 'to become', 'A1');
  w('wurde', '', 'became', 'A2');
  w('klug', '', 'smart|clever|intelligent', 'A2');
  w('Wetter', 'das', 'weather', 'A1');
  w('zuerst', '', 'at first|first|first of all', 'A2');
  w('gestern', '', 'yesterday', 'A1');
  w('Bericht', 'der', 'report', 'B1');
  w('lesen', '', 'to read', 'A1');
  w('Angestellte', 'der', 'employee', 'A2');
  w('verbringen', '', 'to spend (time)', 'A2');
  w('Heimatland', 'das', 'home country|homeland', 'B1');
  w('Meer', 'das', 'sea|ocean', 'A1');

  // --- topics. New words are introduced topic by topic, in the order given here.
  // A topic larger than the "max group size" setting is split into parts automatically.
  const TOPICS = {
    'Days & calendar': 'Tag Nacht Abend Stunde Uhr Dienstag Mittwoch Donnerstag Wochenende Jahr Jahrhundert',
    'When & how often': 'heute gestern übermorgen jetzt bald spät dann zuerst damals oft manchmal täglich noch',
    'Weather': 'Wetter Wind Regen Wolke Himmel Winter kalt kühl Gewitter Donner Hagel Eiszeit Wetterhexe',
    'People & family': 'Mann Frau Familie Schwester Freundin Kollege Mensch Künstler Angestellte Bauer',
    'Work & study': 'Arbeit arbeiten Beruf Beispiel Frage Brief Bericht Informatik Gericht',
    'Free time': 'Freizeit Film Kino Lied Kunst Urlaub Geschenk laufen Lauf Figur',
    'Travel & places': 'fahren fuhr Flug Flugzeug Meer Dorf Heimatland Richtung Stock Dach Hausdach',
    'Food & drink': 'Wasser trinken trank hungrig süß',
    'Feelings & qualities': 'müde toll hübsch klug Glück Angst hoffen wütend Leid',
    'Describing things': 'wichtig richtig frei schwer einfach langsam schnell lang kurz erste schlecht stark dunkel genau sicher gefährlich ungefährlich',
    'Thinking & talking': 'denken glauben wissen fragen hören lesen zeigen rufen telefonieren',
    'Being & changing': 'können müssen werden wurde hatte bleiben leben dauern ändern',
    'Doing things': 'kommen gehen bringen kaufen sehen bekommen schlafen treffen finden suchen geben gab nehmen nahm machen tun brauchen bezahlen warten verbringen',
    'Question & linking words': 'wer warum ob weil aber deshalb nach von vor gegen',
    'Who & how much': 'man ihr uns niemand nichts manche beide viel wenig',
    'Little words': 'sehr nur sogar lieber leider wirklich'
  };
  const lookup = {};
  list.forEach(function (x) { lookup[x.id] = x; });
  const ordered = [];
  Object.keys(TOPICS).forEach(function (name) {
    TOPICS[name].split(' ').forEach(function (id) {
      const x = lookup[id];
      if (!x || x.topic) throw new Error('Topic "' + name + '": unknown or repeated word "' + id + '"');
      x.topic = name;
      ordered.push(x);
    });
  });
  list.forEach(function (x) { if (!x.topic) { x.topic = 'General'; ordered.push(x); } });
  list.length = 0;
  ordered.forEach(function (x) { list.push(x); });

  if (typeof module !== 'undefined' && module.exports) module.exports = list;
  else root.WORDS = list;
})(typeof self !== 'undefined' ? self : this);
