// node tools/forms.js <found>: forms.js, the forms of the words as the lines have them (buena = bueno, טובה = טוב), so that a word seen in any
// form is met (app.js textIds). <found>: a JSON of { de|es|he: [[form, word id], ...] } proposed by its endings; NOT and HAND below have the last say.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const NOT = {
  de: 'den ruht anrufst fünften',
  es: 'el la las los un gusto ramos ay cuanto noa tom ben mia sara ida directo mando carné partes estados base mejores alimento práctica rosas alas unas una trata',
  he: 'מאיה מיה למיה במיה ומיה אורי מיצי את אוי שימי הכנסת כנסת היינו שלומך עצמו שמיות מקנאת קורה ימים'
};
const HAND = {   // form=word id
  de: 'kam=kommen;saß=sitzen;gib=geben;nimm=nehmen;iss=essen;aß=essen;stand=stehen;lag=liegen;lagen=liegen;lief=laufen;hohe=hoch;lehrerin=Lehrer;ärztin=Arzt;nachbarin=Nachbar;nachbarinnen=Nachbar;chefin=Chef;schülerin=Schüler;freundinnen=Freundin;teurer=teuer;dunkler=dunkel;bewirbt=sich bewerben;geht\'s=gehen;drin=drinnen;eure=euer;größter=groß;größten=groß;schönste=schön;anrufst=anrufen;themen=Thema;wichtigste=wichtig;regnet=regnen',
  es: 'dilo=decir;desea=desear;era=ser;pase=pasar;mire=mirar;otros=otro;tus=tu;mis=mi;enfada=enfadarse;quedarte=quedarse;morados=morado;segunda=segundo;sudo=sudar;cargado=cargar;regaló=regalar;regala=regalar;tomates=tomate;animales=animal;manos=mano;hable=hablar;sentados=sentarse;sentado=sentarse;salada=salado;saladas=salado;sola=solo;caramelos=caramelo;meses=mes;dura=duro;duras=duro;duró=durar;pises=pisar;móviles=móvil;huele=oler;acuerdas=acordarse;pesa=pesar;fracasó=fracasar;daña=dañar;pies=pie;mañanas=mañana;sábados=sábado;hacía=hacer;previa=previo;frena=frenar;había=haber;segura=seguro~safe;enfadada=enfadado;financiera=financiero;refugiados=refugiado;vacía=vacío;estrecha=estrecho;invitados=invitado;ahorros=ahorro;bajos=bajo;mentiras=mentira;puertas=puerta;ocupada=ocupado;aliviada=aliviado;impresionada=impresionado;preocupada=preocupado;pesada=pesado;divertida=divertido;dibujos=dibujo;parecidos=parecido;nietas=nieta;naranjas=naranja;duele=doler;hecho=hacer;dicho=decir;haz=hacer;quería=querer;vayas=ir;vinieron=venir;tuvieron=tener;estarán=estar;estábamos=estar;siéntese=sentarse;muchísima=mucho;muchísimas=mucho;harías=hacer;hagas=hacer;confío=confiar;relajarme=relajarse;concentrarme=concentrarse;vigila=vigilar;jubilarte=jubilarse;casarte=casarse;mudarte=mudarse;inscribirme=inscribirse;dobla=doblar;alivian=aliviar;supongo=suponer;influye=influir;acabarán=acabar;despidieron=despedir;visteis=ver;supiera=saber;mantuvo=mantener;protestáis=protestar;resbalé=resbalar;apresurarnos=apresurarse;habría=haber;toques=tocar;necesitarían=necesitar;insiste=insistir;acerques=acercarse;apriete=apretar;arrepentir=arrepentirse;llegues=llegar;rasques=rascarse;invirtió=invertir;compuso=componer;noticia=noticias;mejores=mejor;callado=callado;echo=echar de menos;calcetín=calcetines;corrige=corregir;interesa=interesar;derritiendo=derretirse;contestó=responder;contestaré=responder;alas=ala;rosas=rosa;cumplo=cumplir;práctica=práctico;tinto=vino tinto;alimento=alimentar;huele=oler',
  he: 'היה=להיות;הייתה=להיות;והייתה=להיות;הייתי=להיות;היינו=להיות;יהיה=להיות;ימים=יום;שיניים=שן;השיניים=שן;ידיים=יד;הידיים=יד;רגליים=רגל;ורגליים=רגל;ברגליים=רגל;הרגליים=רגל;עיניים=עין;העיניים=עין;אוזניים=אוזן;פירות=פרי;עגבניות=עגבנייה;נשואה=נשוי;קח=לקחת;קחי=לקחת;תן=לתת;תני=לתת;בוא=לבוא;קורה=לקרות;הלכו=ללכת;כתוב=לכתוב;דיברו=לדבר;צחקו=לצחוק;וצחקו=לצחוק;רצו=לרצות;התחילו=להתחיל;הסתכלו=להסתכל;לחמניות=לחמנייה;ולחמניות=לחמנייה;פטריות=פטרייה;משקאות=משקה;ביישנית=ביישן;עצלנית=עצלן;סקרנית=סקרן;טעויות=טעות;דתייה=דתי;נוצרייה=נוצרי;ספרדייה=ספרדי;ספורטאים=ספורטאי;קמצנית=קמצן;יהודים=יהודי;אליו=אל;אלייך=אל;אליי=אל;אליה=אל;עליו=על;עליי=על;עליך=על;עליה=על;ועליה=על;עליהם=על;איתי=עם;איתו=עם;אגיד=להגיד;תגידי=להגיד;וטרייה=טרי;חופשייה=חופשי;טבעות=טבעת;ילדות=ילדה;ילדים=ילד;הילדים=ילד;לילדים=ילד;חברות=חברה;זקנה=זקן~zaken;מלאה=מלא;מלאים=מלא;השכנה=שכן;השכנות=שכן;והשכנה=שכן;מאושרים=מאושר;הדודים=דוד;קופת=קופה;מטבעות=מטבע;אנו=אנחנו;לקחתם=לקחת;להיסגר=לסגור;היחידה=יחיד;נשרף=להישרף;שטויות=שטות;תפסו=לתפוס;השאירה=להשאיר;העיזים=עז;חלו=לחלות;הוציא=להוציא;רצחו=לרצוח;הנאצים=נאצי;התאהבו=להתאהב;נסגרת=להיסגר;נסגרות=להיסגר;סורגת=לסרוג;רוץ=לרוץ;מפספס=לפספס;לוחץ=ללחוץ;גנבו=לגנוב;נשארו=להישאר;רעייתו=רעיה;מקנאת=לקנא;היסטוריונית=היסטוריון;אקדמאים=אקדמאי;לידם=ליד;יחל=להחל;החל=להחל;הדעה=דעה'
};
// what the game's own finder takes for another word (חדש is no חודש): these go before it. - : no word of the game
const FIX = {
  de: '',
  es: 'vamos=ir;tenis=tenis;cura=curar;fotografía=fotografía;menos=menos;visto=-;viste=-;salvo=-;cierto=-;huele=oler;acuerdas=acordarse;correo=-;fin=-',
  he: 'בואי=לבוא;חם=חם;וחם=חם;חדש=חדש;החדש=חדש;רבה=-;שנים=שנה;בשנים=שנה;החזיר=חזיר;ראה=לראות;הבריא=בריא;בדקה=דקה;שתים=-;השינה=שינה;למטה=למטה;משלם=לשלם;ומשלם=לשלם;בהרים=הר;השער=שער;אכל=לאכול;עדין=עדין;הרב=רב;ורב=-;פעמים=פעם;בירך=ירך;ואלה=אלה;לכבש=כבש;מזג=-'
};
module.exports = function (found, has) {
  const o = {}; ['de', 'es', 'he'].forEach(function (c) {
    const h = {}, no = new Set(NOT[c].split(' '));
    (found[c] || []).forEach(function (x) { if (!no.has(x[0]) && has(c, x[1])) h[x[0]] = x[1]; });
    HAND[c].split(';').forEach(function (x) { const i = x.indexOf('='), f = x.slice(0, i), id = x.slice(i + 1); if (has(c, id)) h[f] = id; else if (!h[f]) console.log(c, 'no word', id, 'for', f); });
    FIX[c].split(';').filter(Boolean).forEach(function (x) { const i = x.indexOf('='), f = x.slice(0, i), id = x.slice(i + 1); h[f] = has(c, id) ? id : '-'; });
    o[c] = Object.keys(h).sort().map(function (f) { return f + '=' + h[f]; }).join(';');
    console.log(c, Object.keys(h).length, 'forms');
  });
  fs.writeFileSync(path.join(root, 'forms.js'), "// KeyWord: the forms of its words as the sentences, talks and stories have them, form=word id (tools/forms.js): a word seen in any form is met (app.js textIds).\n(function (root) {\n  const F = " + JSON.stringify(o, null, 1) + ";\n  if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.KW_FORMS = F;\n})(typeof window !== 'undefined' ? window : this);\n");
};
if (require.main === module) {
  const S = {}; ['de', 'es', 'he'].forEach(function (c) { S[c] = new Set(require(path.join(root, 'stations-' + c + '.js')).flatMap(function (l) { return l.stations.flatMap(function (s) { return s.ids; }); })); });
  module.exports(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), function (c, id) { return S[c].has(id); });
}
