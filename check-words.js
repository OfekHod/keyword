// KeyWord: the words of the level check (intro.js LOGIC.tiers), by hand (the owner: "a bit too harsh", an A2 to B1 player called a
// beginner): only common words everyone at that level has met, none that looks like its meaning. The course's ids, by level: the first
// words, A1, A2, then B1 and B2 (Spanish). A course not here takes any word of the level.
(function (root) {
  const W = {
    de: [
      'ich nein danke Wasser Brot Haus gut klein groß essen trinken schlafen heute Mann Frau Kind Hund Katze Tag Nacht ja bitte Mutter Vater rot kalt heiß Milch gehen kommen Auto Buch Tür Tisch zwei drei hallo Freund Name Kaffee',
      'Frühstück einkaufen Schuh Hemd Küche Schlafzimmer teuer billig müde krank Zug Bahnhof Fahrkarte Schlüssel Regen Schnee schwimmen kochen arbeiten lernen fragen schreiben lesen Woche Monat Montag Morgen Abend immer oft Bruder Schwester Tochter Sohn Hose Stuhl Fenster Kartoffel Apfel Käse links rechts langsam schnell helfen brauchen verstehen Geld bezahlen Arzt Kopf Hand glücklich traurig Straße Stadt fahren suchen finden Sommer Winter Geburtstag Geschenk',
      'vergessen erklären wichtig vielleicht plötzlich verlieren gewinnen Erfahrung Gesundheit Meinung deshalb trotzdem obwohl versuchen Wohnung umziehen Unfall Krankheit Prüfung Vertrag Nachricht schicken bekommen vorsichtig gefährlich ruhig laut Wald Brücke Traum träumen Angst glauben hoffen empfehlen sparen Miete Werkstatt Gespräch lügen aufhören Vorschlag Verspätung zufrieden böse erreichen bestehen'
    ],
    he: [
      'אני לא כן תודה מים לחם בית ילד ילדה טוב גדול קטן אבא אמא כלב חתול יום לילה היום מחר שלום אדום חלב קפה ספר~sefer שולחן דלת חבר לאכול לשתות לישון חם קר אחת שתיים איפה אוטו חדר',
      'בוקר ערב ארוחה מטבח חולצה נעל נעליים מכנסיים יקר זול עייף חולה רכבת תחנה כרטיס מפתח גשם שלג לשחות לבשל לעבוד ללמוד לשאול לכתוב לקרוא שבוע חודש תמיד לפעמים אח אחות בן בת כיסא חלון תפוח גבינה ימינה שמאלה לאט מהר לעזור להבין כסף לשלם רופא ראש יד שמח עצוב רחוב עיר לנסוע לחפש למצוא קיץ חורף מתנה שמש ים עבודה משפחה שעה',
      'לשכוח להסביר חשוב אולי פתאום להפסיד לנצח ניסיון בריאות לכן לנסות להחליט דירה תאונה מחלה מבחן הודעה לשלוח לקבל מסוכן שקט יער גשר חלום לחלום פחד להאמין להמליץ לחסוך להפסיק מרוצה להתרגש להצליח לבחור עתיד עבר בעיה קשה קל משרד חנות להזמין להבטיח להתחיל לסיים חבילה מכתב'
    ],
    es: [
      'yo no sí gracias agua pan casa bueno grande pequeño comer beber dormir hoy hombre mujer niño perro gato día noche hola madre padre rojo frío leche ir venir coche libro puerta mesa dos tres amigo nombre café mañana adiós',
      'desayuno comprar camisa cocina dormitorio caro barato cansado enfermo tren billete llave lluvia nieve nadar cocinar trabajar aprender preguntar escribir leer semana mes lunes siempre hermano hermana hija hijo silla ventana manzana queso izquierda derecha despacio rápido ayudar necesitar dinero pagar cabeza mano feliz triste calle ciudad buscar encontrar verano invierno regalo cumpleaños',
      'olvidar explicar quizás perder ganar salud consejo intentar decidir piso mudarse enfermedad mensaje enviar recibir peligroso tranquilo ruido bosque puente sueño miedo creer esperar recomendar ahorrar alquiler mentir éxito retraso basura cuchara sucio limpio prestar romper elegir vecino cita viaje aburrido enfadado',
      'desarrollar conseguir ambiente empresa sueldo entrevista vergüenza confianza enamorarse discutir quejarse mejorar aumentar evitar compartir apoyar medio riesgo esfuerzo contaminación reciclar juventud despedir costumbre amenaza ley gobierno pobreza herir convencer',
      'delito juicio alivio soportar atreverse realizar elogiar susto comprensivo desacuerdo fundar trampa agarrar rasgo enfoque rechazar fracaso exigir destacar lograr'
    ]
  };
  const X = {};
  Object.keys(W).forEach(function (c) { X[c] = W[c].map(function (t) { return t.split(' ').map(function (i) { return i.replace(/_/g, ' '); }); }); });
  if (typeof module !== 'undefined' && module.exports) module.exports = X;
  else root.KW_CHECK_WORDS = X;
})(typeof self !== 'undefined' ? self : this);
