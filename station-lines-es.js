// KeyWord: what the Spanish stations are practised with (the owner), written and drawn for the game; made by tools/stations/build.js from
// tools/stations/content/: change those, not this. S: sentences [text, meaning, word ids, station, picture]; Q: questions as in qa.js,
// then station, picture; T: one story a station (stories.js). Pictures: pics/st/s-<station>-<picture, s0.., q>.webp, or a full name (a talk's
// living scene t-<c>-<station>-<n>, live.js; or a sentence at no station). course.js puts them in the game's lists.
(function (root) {
  const D = {
  S: [
    ["¡Hola, Diego!","Hi, Diego!",["hola"],"hello","t-es-hello-0"],
    ["¡Bienvenida, Lucía!","Welcome, Lucía!",["bienvenido"],"hello","t-es-hello-1"],
    ["¡Adiós, Diego!","Bye, Diego!",["adiós"],"hello","t-es-hello-4"],
    ["Perdón, no entiendo.","Sorry, I don't understand.",["perdón","no entiendo"],"slow","t-es-slow-1"],
    ["¡Despacio, por favor!","Slowly, please!",["despacio","por favor"],"slow","t-es-slow-2"],
    ["Hablo un poco de español.","I speak a little Spanish.",["hablar","un poco","de","español"],"slow","t-es-slow-4"],
    ["Quiero un café, por favor.","I'd like a coffee, please.",["querer","café","por favor"],"cafe","t-es-cafe-1"],
    ["¡Y una tarta, por favor!","And a cake, please!",["y","tarta","por favor"],"cafe","t-es-cafe-4"],
    ["¡Un café y una tarta!","A coffee and a cake, here you are!",["café","y","tarta"],"cafe","t-es-cafe-5"],
    ["¡Uno, dos, tres, cuatro, cinco!","One, two, three, four, five!",["uno","dos","tres","cuatro","cinco"],"numbers-1","t-es-numbers-1-2"],
    ["¡Aquí tiene, diez euros!","Here you go, ten euros!",["aquí","tener","diez","euro"],"numbers-1","t-es-numbers-1-3"],
    ["¡Muchas gracias!","Thank you very much!",["muchas gracias"],"numbers-1","t-es-numbers-1-4"],
    ["¡La cuenta, por favor!","The bill, please!",["cuenta","por favor"],"bill","t-es-bill-0"],
    ["¡Esto es para usted!","That is for you!",["esto","ser","para","usted"],"bill","t-es-bill-3"],
    ["¡Gracias, hasta luego!","Thank you, goodbye!",["gracias","hasta luego"],"bill","t-es-bill-4"],
    ["¡A la izquierda no, a la derecha!","Not left, right!",["a","izquierda","no","derecha"],"toilet","t-es-toilet-1"],
    ["El hotel está aquí.","The hotel is here.",["hotel","estar","aquí"],"toilet","t-es-toilet-3"],
    ["¡Ah, ahí está! ¡Gracias!","Ah, there it is! Thanks!",["ahí","estar","gracias"],"toilet","t-es-toilet-4"],
    ["Soy Lucía.","I'm Lucía.",["ser","yo"],"name","t-es-name-0"],
    ["¡Mucho gusto, Diego!","Nice to meet you, Diego!",["encantado"],"name","t-es-name-2"],
    ["¡Oh, perdón!","Oh, sorry!",["perdón"],"name","t-es-name-4"],
    ["¡Yo también vivo aquí!","I live here too!",["yo","también","vivir","aquí"],"from","t-es-from-2"],
    ["Madrid es una ciudad bonita.","Madrid is a beautiful city.",["ser","ciudad","bonito"],"from","t-es-from-3"],
    ["¡Me encanta Madrid!","I love Madrid!",["encantar","me"],"from","t-es-from-4"],
    ["Un billete a Sevilla, por favor.","A ticket to Seville, please.",["billete","a","por favor"],"bus","t-es-bus-1"],
    ["¡Atención, llega el tren!","Look out, the train is coming!",["llegar","tren"],"bus","t-es-bus-3"],
    ["¡Suban, por favor!","Please get on!",["subir","por favor"],"bus","t-es-bus-4"],
    ["¡Necesito ayuda!","I need help!",["necesitar","ayuda"],"sos","t-es-sos-0"],
    ["Esto le ayuda.","This helps you.",["esto","le","ayudar"],"sos","t-es-sos-3"],
    ["¡Gracias por la ayuda!","Thanks for the help!",["gracias","por","ayuda"],"sos","t-es-sos-4"]
  ],
  Q: [
    [1,"¿Café?","Coffee?",["café"],"¡Sí, [gracias]!","Yes, please!",["sí","gracias"],"hello","t-es-hello-2"],
    [1,"¿Agua?","Water?",["agua"],"[No], [gracias].","No, thank you.",["no","gracias"],"hello","t-es-hello-3"],
    [1,"¿Habla inglés?","Do you speak English?",["hablar","inglés"],"[Sí], un poco.","Yes, a little.",["sí","un poco"],"slow","t-es-slow-3"],
    [1,"¿Entiende?","Do you understand?",["entender"],"¡[Sí], [ahora] entiendo!","Yes, now I understand!",["sí","ahora","entender"],"slow","t-es-slow-5"],
    [1,"¿Con leche?","With milk?",["con","leche"],"No, [sin] leche, por favor.","No, without milk, please.",["no","sin","leche","por favor"],"cafe","t-es-cafe-2"],
    [1,"¿Con azúcar?","With sugar?",["con","azúcar"],"[Sí], por [favor].","Yes, please.",["sí","por favor"],"cafe","t-es-cafe-3"],
    [1,"¿Cuánto cuesta?","How much is that?",["cuánto cuesta","cuánto","costar"],"Cuesta [ocho] euros.","That's eight euros.",["costar","ocho","euro"],"numbers-1","t-es-numbers-1-0"],
    [1,"¿Cuántos?","How many?",["cuántos"],"¡[Cinco], por [favor]!","Five, please!",["cinco","por favor"],"numbers-1","t-es-numbers-1-1"],
    [1,"¿Juntos o separados?","Together or separately?",["juntos","o"],"[Juntos], por [favor].","Together, please.",["juntos","por favor"],"bill","t-es-bill-1"],
    [1,"¿Efectivo o tarjeta?","Cash or card?",["efectivo","o","tarjeta"],"Con [tarjeta], por favor.","By card, please.",["con","tarjeta","por favor"],"bill","t-es-bill-2"],
    [1,"¿Dónde está el baño?","Where is the toilet?",["dónde","estar","baño"],"Allí, a la [izquierda].","There, on the left.",["allí","a","izquierda"],"toilet","t-es-toilet-0"],
    [1,"Perdón, ¿dónde está la estación?","Excuse me, where is the station?",["perdón","dónde","estar","estación de tren"],"Todo [recto] y a la [derecha].","Straight ahead and then right.",["recto","y","derecha"],"toilet","t-es-toilet-2"],
    [1,"¿Cómo te llamas?","What's your name?",["cómo te llamas","llamarse"],"Me [llamo] Diego.","My name is Diego.",["me llamo","llamarse"],"name","t-es-name-1"],
    [1,"¿Eres Carmen?","Are you Carmen?",["ser"],"[No], [soy] Lucía.","No, I'm Lucía.",["no","ser"],"name","t-es-name-3"],
    [1,"¿De dónde eres?","Where are you from?",["de dónde","ser"],"[Soy] de Madrid.","I'm from Madrid.",["ser","de"],"from","t-es-from-0"],
    [1,"¿Dónde vives?","Where do you live?",["dónde","vivir"],"[Aquí], en la [ciudad].","Here, in the city.",["aquí","en","ciudad"],"from","t-es-from-1"],
    [1,"¿El tren va a Sevilla?","Does the train go to Seville?",["tren","ir","a"],"[Sí], a Sevilla.","Yes, to Seville.",["sí","a"],"bus","t-es-bus-0"],
    [1,"¿Cuándo sale el tren?","When does the train leave?",["cuándo","salir","tren"],"A las [diez].","At ten.",["a","diez"],"bus","t-es-bus-2"],
    [1,"¿Cuál es el problema?","What is the problem?",["cuál","ser","problema"],"Estoy [enferma].","I'm ill.",["estar","enfermo"],"sos","t-es-sos-1"],
    [1,"¿Dónde hay un médico?","Where is there a doctor?",["dónde","hay","médico"],"[Aquí], a la [izquierda].","Here, on the left.",["aquí","a","izquierda"],"sos","t-es-sos-2"]
  ],
  T: [

  ] };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.KW_LINES = root.KW_LINES || {}, root.KW_LINES.es = D;
})(typeof self !== 'undefined' ? self : this);
