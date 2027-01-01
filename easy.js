// KeyWord: the super easy words (the owner): a word nearly the same as its English one (Computer, hotel, music) is no part of the vocabulary, at any level:
// at no station, never asked, met or a friend, not counted; it is still seen and can be tapped in sentences, stories and talks. Picked by hand from
// the words alike.js scores .15 or less; not here: the everyday verbs (kommen, finden, bringen) and words that mislead (Land, Bank, Rest, banco).
// app.js: data.ignored answers for these ids too. tools/stations/mix.js leaves them out of the stations.
(function (root) {
  const E = {
    de: 'Wind|Moment|Restaurant|Café|warm|Musik|Glas|Euro|Ball|Hunger|Foto|Hotel|Baby|Toilette|Name|T-Shirt|Minute|Film|Bus|Pizza|Mann|Problem|Butter|Familie|Park|Limonade|' +
      'Israel|Cent|Telefon|Test|Ticket|Video|Finger|Ende|Text|Hand|super|Bäckerei|beste|Theater|Adresse|Mai|Oktober|August|April|Januar|Juli|September|Dezember|Taxi|Februar|' +
      'November|Sport|parken|Rezeption|Winter|Hamburger|Elefant|reservieren|blond|Sofa|Party|Konzert|Lampe|Kilo|Arm|Klasse|Orange|Pizzeria|Supermarkt|Hobby|Natur|Job|Gras|' +
      'total|Interesse|Kalender|Projekt|Qualität|Kiosk|Star|Garage|Portion|Appetit|Partner|hungrig|Training|bitter|Team|Basketball|Volleyball|Ski|Link|Tennis|Ring|organisieren|' +
      'romantisch|Rose|Club|international|Westen|Radio|Kontakt|Kultur|normal|Situation|Professor|Festival|Rucksack|Karotte|grillen|Cafeteria|Zigarette|aktiv|Hammer|Doktor|Liste|' +
      'Autor|Stress|Museum|Produkt|Homepage|Webseite|Tourist|Apartment|direkt|Poster|Service|Sand|elegant|Computer|Tablet|E-Mail|Passwort|privat|Internet|Kosmetik|online|Liter|' +
      'Batterie|Zirkus|notieren|Pullover|planen|Fax|Disco|fotografieren|Tonne|Picknick|Tipp|Mailbox|automatisch|Sack|Student|Motor|E-Book|Pilot|Kameramann|fantastisch|Band|' +
      'kulturell|Universität|joggen|packen|chatten|Workshop|Figur|Tour|Babysitter|Programm|Interview|circa|Artikel|Kredit|surfen|fit|Socke|Jeans|Halle|enden|intelligent|SMS|' +
      'Information|Instrument|Journalist|Tunnel|Partnerin|Gramm|Quiz|Giraffe|Postkarte|informieren|Kamera',
    he: 'שקל|ישראל|טלפון|מיליון|פלאפל|המבורגר|צ׳יפס|סופרמרקט|אוקטובר|לימונדה|אפריל|בוס|פברואר|ספטמבר|פארק|נובמבר|דצמבר|בורקס|בנק|מוזיקה|קילו|ספורט|טיפ|שניצל|קונצרט|בלון|גז|' +
      'דיאטה|פסטיבל|דולר|פרויקט|אוניברסיטה|דוקטור|רדיו|קיוסק|אמבולנס|דיוטי פרי|פספורט|קילומטר|נוסטלגיה|מנגו|ריאלי|מינרל|שמפו|סטודנט|ג׳וגינג|שק|דינוזאור|אינטרנט|לגלי|פופולרי|' +
      'טאבלט|פיקניק|פנטזיה|טמפרטורה|סינמטק|מרגרינה|טון|אידאליסט|אבוקדו|וידאו|דוקומנטרי|אנרגיה|שימפנזה|אורגנו|קריקטורה|מודרני|אירוביקה|ויטמין|סימפוניה|קונצ׳רטו|מפה|יוגורט|' +
      'אינטלקטואל|אידאלי|דולפין|רובוט|אינטליגנטי|בלט|אקווריום|תיאוריה|אולפן|יידיש|גרמנית|פורטוגזית|אלקטרוניקה|מתמטיקה|פיזיקה|היסטוריה|גאוגרפיה|מקרופון|בוטניקה|אשכנזי|פילוסופיה|' +
      'קוקטייל|זואולוגיה|היסטוריון|מרתון|איסלאם|קומונה|סולטן|צ׳ק|קרייריסט|אוניברסלי|הומור|פוליטיקה|אלגנטי|היפופוטם|סימטריה|סוציאליסטי|קיבוץ|סמסטר|קפטריה|תל אביב|פרופסור|פורים|' +
      'יום כיפור|מוזיקלי|נורמלי|סוכות|שבת שלום|קונפליקט|שבועות|מודל|פוליו|תלמוד|קונגרס|אידאולוגיה|קומוניזם|רפורמי|קונסרבטיבי|אריסטוקרט',
    es: 'terraza|restaurante|hotel|centro|plato|atención|reservar|problema|farmacia|familia|separado|sensación|teléfono|momento|animal|minuto|chocolate|vino|correcto|silencio|' +
      'concierto|taxi|texto|falso|nacionalidad|clase|zona|vegetariano|Argentina|Portugal|Italia|interesar|italiano|profesión|pasaporte|internacional|capital|región|mayo|julio|' +
      'alcohol|teatro|invitación|transporte|error|balcón|normalmente|tapas|visitar|América|televisión|Europa|música|elefante|seguridad|vocabulario|invitar|visita|persona|' +
      'hospital|parque|catedral|ocurrir|monumento|quiosco|mecánico|cereales|adulto|recepción|conversación|normal|planta|excelente|especial|ingrediente|producto|vacaciones|' +
      'calendario|aire|decisión|litro|cliente|secreto|aplicación|lista|operación|gramo|festival|perfecto|realmente|plan|inteligente|excepto|falafel|norte|oportunidad|posible|' +
      'diferente|relación|importante|resto|practicar|imposible|tipo|accidente|educación|opinión|situación|cultura|diferencia|planeta|serie|solución|universidad|delicioso|desierto|' +
      'urgente|maíz|metro|modelo|organizar|evento|sandalias|increíble|parte|exactamente|fantástico|mosquito|internet|wifi|diccionario|tráfico|insecto|centímetro|reciclar|paquete|' +
      'mapa|recomendar|novela|kilómetro|ambulancia|batería|dieta|comparar|programa|excursión|energía|tableta|describir|artista|moderno|arte|instrumento|guitarra|cantidad|actor|' +
      'curar|secretario|horrible|piloto|elegante|historia|dentista|turista|matemáticas|plástico|geografía|alergia|automático|experiencia|necesario|información|proyecto|generoso|' +
      'temperatura|futuro|expedición|generación|curioso|celebración|uniforme|limonada|calmar|garantía|helicóptero|actitud|adoptar|fino|interior|emergencia|admitir|contrato|urbano|' +
      'década|champán|túnel|cancelar|docena|confirmar|cementerio|salmón|ático|melón|abundante|insistir|víctima|límite|divorcio|alcohólico|preparado|responsable|responsabilidad|' +
      'turismo|ceremonia|honesto|atracción|acceso|ambición|estricto|emoción|expresar|explorar|histórico|función|versión|escapar|contacto|romántico|atractivo|admirar|aniversario|' +
      'candidato|especialmente|roca|micrófono|intención|volcán|depender|inmigrante|protestar|consumir|unidad|comunidad|respetar|definición|nación|académico|literatura|poema|' +
      'esencial|memoria|inteligencia|huracán|talento|nativo|conclusión|en mi opinión|competitivo|básico|princesa|victoria|exportar|economía|protesta|crédito|distancia|reciente|' +
      'anual|duración|episodio|presentación|presente|transportar|aplaudir|respeto|arrestar|analizar|experto|ilegal|violento|violencia|laboratorio|colección|inocente|prisionero|' +
      'religioso|continente|fotografía|elección|votar|voto|oficial|líquido|autoridad|religión|en total|debatir|fama|dragón|precisamente|rata|ofender|programar|justificar|' +
      'filosofía|relativamente|automáticamente|defensa|exacto|modificar|financiar|asignar|acusar|consolar|dividir|salario|realidad|frecuencia|básicamente|variar|clasificar|' +
      'constantemente|disco|rígido|ansiedad|sólido|lotería|melodía|literalmente|mortal|puro|ejecutivo|capacidad|finanzas|evaluación|colonia|fase|psicología|física|oxígeno|humano|' +
      'obesidad|masivo|gen|remedio|acompañar|combatir|ética|multiplicar|preciso|mito|diversidad|creatividad|agresivo|criatura|gráficos|coherente|terapia|completo|tropas|invadir|' +
      'agencia|adaptarse|proyectar|pensión|penalti'
  };
  const api = { of: function (c) { const o = {}; (E[c] || '').split('|').forEach(function (id) { if (id) o[id] = true; }); return o; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KW_EASY = api;
})(typeof self !== 'undefined' ? self : this);
